"""Assemble the optional ODbL city in a private UE project. No installers, no admin rights."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import argparse, json, os, shutil, sys, tempfile, time, urllib.request
from adapter import base, check_data, lock, mirror_files, MOD, validate
from connected import connect, ground, templates
from readiness import inspect_city

GIB=1024**3

def get_code(name):
    # The public project already contains licensed visual modules, relative to the same commit.
    local=base/'visual'/Path(name).name
    if name.startswith(MOD) and local.is_file():
        return name,check_data(local.read_bytes(),name)
    url='https://raw.githubusercontent.com/orzazade/baku-drive/'+lock['commit']+'/unreal/'+name
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url,timeout=45) as result:
                data=result.read(4096*1024+1)
            return name,check_data(data,name)
        except OSError:
            if attempt==2:raise
            time.sleep(attempt+1)

def developer_source(cache,ue):
    names=list(lock['files'])
    if any('..' in name or '\\' in name or ':' in name or name.startswith('/') for name in names):
        raise ValueError('Invalid source path')
    cache.mkdir(exist_ok=True)
    if cache.is_symlink():raise ValueError(str(cache))
    source=cache/lock['commit']
    if source.exists():
        original,_=validate(source)
    else:
        with ThreadPoolExecutor(max_workers=5) as tasks:
            original=dict(tasks.map(get_code,names))
        with tempfile.TemporaryDirectory(dir=cache) as td:
            folder=Path(td)/'verified'
            mirror_files(folder,original)
            validate(folder)
            folder.rename(source)
    mirror_files(ue,original)

def prepare(root,engine,cache,output,installer,code=developer_source):
    if output.exists(): raise FileExistsError('Runtime artıq var. Əvvəl mövcud nüsxəni ayrıca saxla.')
    if cache.is_symlink(): raise ValueError('Cache link')
    for name,p in templates(engine,root/'MissingTemplates').items():
        if not p.is_dir():raise FileNotFoundError('UE Templates — '+name+' '+str(p))
    if not (engine/'Templates/TP_VehicleAdv/Content/VehicleTemplate/Blueprints/BP_VehicleAdvGameMode.uasset').is_file():
        raise FileNotFoundError('TP_VehicleAdv nümunə rejimi tapılmadı')
    manifest=json.loads((base/'packs.json').read_text())
    entries=[p for group in manifest.values() for p in group]
    size=sum(p['size'] for p in entries)
    cached=sum(min(p['size'],(cache/p['name']).stat().st_size) for p in entries if (cache/p['name']).is_file())
    required=2*size-cached+12*GIB
    if shutil.disk_usage(root).free<required:
        raise OSError('Diskdə ən azı %.1f GB boş yer lazımdır.'%(required/1e9))
    cache.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='CityTemp-',dir=root) as tmp:
        dev=Path(tmp)/'developer'
        ue=dev/'unreal'
        ue.mkdir(parents=True)
        print('1/3  Mənbə kodu yoxlanır',flush=True)
        code(cache,ue)
        validate(ue)
        print('2/3  Yerli şəhər və model paketləri yoxlanır',flush=True)
        installer(cache,dev)
        print('3/3  Qala və Bakı birləşdirilir',flush=True)
        return connect(dev,output,root.parent,engine,private_stage=True)

def check(runtime):
    if (runtime/'Qala.source').read_text('ascii')!=lock['commit']:raise ValueError('Şəhər mənbəyi fərqlidir')
    content=runtime/'Content'
    print(ground(content),'Ground')
    report=inspect_city(content)
    print(json.dumps(report,indent=2,ensure_ascii=False))
    if report['errors']:raise ValueError('Şəhər resursları natamamdır')

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--engine',type=Path)
    args.add_argument('--check',action='store_true')
    args.add_argument('--download',action='store_true',help='download the pinned developer packs, about 19.6 GB')
    o=args.parse_args()
    if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(errors='replace')
    try:
        runtime=base/'Runtime'
        if o.check:check(runtime)
        elif o.download and o.engine:
            import packs
            n=prepare(base,o.engine,base/'.cache-city',runtime,packs.install)
            print('Ground:',n)
            print('UE_Baki/Runtime/Baslat.cmd')
        else:args.error('Choose --check or --download --engine PATH')
    except (OSError,ValueError,RuntimeError) as error:
        print('Qala:',str(error))
        sys.exit(1)
