"""Assemble the optional ODbL city in a private UE project. No installers, no admin rights."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import argparse, json, os, shutil, sys, tempfile, time, urllib.request
from adapter import base, check_content, check_data, lock, mirror_files, MOD, validate
from connected import CITY_MODE_COOK, compose_files, connect, ground, templates
from preflight import engine_inputs, project_inputs, runtime_inputs
from readiness import inspect_city
import packs
from runtime_source import check_source, digest, linked, refresh
from runtime_atlas import changes, refresh_atlas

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

def required_bytes(cache, *, low_disk=False, copied_bytes=0):
    """Additional space on the volume holding CityTemp, Runtime and the cache."""
    entries=[r for group in packs.manifest().values() for r in group]
    size=sum(r['size'] for r in entries)
    # A pinned, plain tar bounds the member bytes. Only private-stage Content is
    # hardlinked into Runtime, so this amount is counted once, not two times.
    missing=[]
    for row in entries:
        path=cache/row['name']
        if not path.is_file() or path.stat().st_size!=row['size']:
            missing.append(row['size'])
    # Free space already excludes prior cache data. In compact mode incomplete
    # .part files are left untouched, so budget one entire new part from scratch.
    downloads=max(missing,default=0) if low_disk else sum(missing)
    return size+downloads+max(12*GIB,8*GIB+copied_bytes)

def preflight_source(project, source):
    """Exercise the same module merge as the installer without a download or Runtime."""
    if (source/'unreal/BakuDrive.uproject').is_file():
        source=source/'unreal'
    original,overlay=validate(source)
    compose_files(overlay,project)
    return len(original)

def prepare(root,engine,cache,output,installer,code=developer_source,*,low_disk=False):
    if output.exists(): raise FileExistsError('Runtime artıq var. Əvvəl mövcud nüsxəni ayrıca saxla.')
    if cache.is_symlink() or getattr(cache,'is_junction',lambda:False)(): raise ValueError('Cache link')
    layout=engine_inputs(engine)
    folders=[*layout.values(),*(root.parent/name for name in ('Tools','Atlas','Notices','Content/Scene','Source'))]
    copied=sum(p.stat().st_size for folder in folders for p in folder.rglob('*') if p.is_file())
    required=required_bytes(cache,low_disk=low_disk,copied_bytes=copied)
    if shutil.disk_usage(root).free<required:
        raise OSError('Diskdə ən azı %d bayt boş yer lazımdır (%.2f GB).'%(required,required/1e9))
    cache.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='CityTemp-',dir=root) as tmp:
        dev=Path(tmp)/'developer'
        ue=dev/'unreal'
        ue.mkdir(parents=True)
        # Avoid downloading 19.6 GB onto a volume where assembly cannot succeed.
        probe=Path(tmp)/'probe'
        probe.touch()
        try:
            os.link(probe,Path(tmp)/'probe-link')
        except OSError as exc:
            raise OSError('Hard link dəstəyi tələb olunur. Yerli NTFS diskindən istifadə et.') from exc
        project_inputs(root.parent)
        print('1/3  Mənbə kodu yoxlanır',flush=True)
        code(cache,ue)
        # Detect incompatible local targets, plugins and configuration before
        # downloading either pack. connect() repeats this against the staged inputs.
        preflight_source(root.parent,ue)
        print('2/3  Yerli şəhər və model paketləri yoxlanır',flush=True)
        if low_disk:
            installer(cache,dev,low_disk=True)
        else:
            installer(cache,dev)
        print('3/3  Qala və Bakı birləşdirilir',flush=True)
        return connect(dev,output,root.parent,engine,private_stage=True)

def city_mode_cooked(path):
    """Follow the generated array entry through section changes, clear and remove."""
    key, target = CITY_MODE_COOK.decode().strip()[1:].split('=', 1)
    active = present = False
    for line in path.read_text(encoding='utf-8-sig').splitlines():
        line = line.strip()
        if line.startswith('['):
            active = line.casefold() == '[/script/unrealed.projectpackagingsettings]'
        elif active and '=' in line:
            name, value = line.split('=', 1)
            name = name.strip().casefold()
            op = name[:1] if name.startswith(('+', '.', '-', '!')) else ''
            if name[len(op):] != key.casefold():
                continue
            if op == '!':
                present = False
            elif value.strip() == target:
                present = op != '-'
    return present


def refresh_packaging(runtime):
    """Upgrade only the known pre-Blueprint configuration, even without a cache."""
    path = runtime / 'Config/DefaultGame.ini'
    marker = runtime / 'Qala.source'
    def read_current():
        if (any(linked(p) for p in (runtime, marker, path.parent, path))
                or marker.read_text('ascii') != lock['commit']):
            raise ValueError('Runtime mənbəyi fərqlidir')
        return path.read_bytes()

    previous = read_current()
    if city_mode_cooked(path):
        return None
    # Exact LF-normalized DefaultGame.ini produced before d2b7ada8.
    if digest(previous) != '8a06e4958130c0bc2c904f926d4b60ebffc79e97d9dc57836c3d93be2228cbcb':
        raise ValueError('DefaultGame.ini fərqlidir. Yerli dəyişikliklər saxlanıldı.')
    rule = CITY_MODE_COOK.rstrip(b'\n') + (b'\r\n' if previous.endswith(b'\r\n') else b'\n')
    with tempfile.TemporaryDirectory(prefix='Combined-cook-', dir=runtime.parent) as tmp:
        staged = Path(tmp) / path.name
        staged.write_bytes(previous + rule)
        if not city_mode_cooked(staged):
            raise ValueError('BP_VehicleAdvGameMode')
        backup = Path(tempfile.mkdtemp(prefix='Qala-build-cook-', dir=runtime.parent)) / path.name
        backup.write_bytes(previous)
        if backup.read_bytes() != previous or read_current() != previous:
            raise ValueError('DefaultGame.ini yeniləmə zamanı dəyişdi')
        staged.replace(path)
        return backup


def check(runtime, source=None):
    if (runtime/'Qala.source').read_text('ascii')!=lock['commit']:raise ValueError('Şəhər mənbəyi fərqlidir')
    runtime_inputs(runtime)
    check_source(runtime, source)
    if not city_mode_cooked(runtime/'Config/DefaultGame.ini'):
        print('! BP_VehicleAdvGameMode üçün paketləmə qaydası çatışmır. UE_Baki/OXU.md faylına bax.')
    changed = changes(runtime)
    if changed:
        print('! K xəritəsi fərqlidir. --refresh-atlas seçiminə bax.', ', '.join(changed))
    content=runtime/'Content'
    check_content(content)
    print(ground(content),'Ground')
    report=inspect_city(content)
    print(json.dumps(report,indent=2,ensure_ascii=False))
    if report['errors']:raise ValueError('Şəhər resursları natamamdır')

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--engine',type=Path)
    args.add_argument('--check',action='store_true')
    args.add_argument('--refresh-packaging',action='store_true',help='add the city Blueprint cook rule to a known legacy installation')
    args.add_argument('--refresh-atlas',action='store_true',help='replace only the K map, keeping its previous folder')
    args.add_argument('--refresh-source',action='store_true',help='offline C++ refresh with backup')
    args.add_argument('--source',type=Path,help='local pinned developer source instead of cache')
    args.add_argument('--preflight',action='store_true',help='offline project and optional template checks')
    args.add_argument('--download',action='store_true',help='download the pinned developer packs, about 19.6 GB')
    args.add_argument('--low-disk',action='store_true',help='verify then consume one temporary part at a time. New downloads are not retained for restart.')
    o=args.parse_args()
    if sum((o.download,o.check,o.preflight,o.refresh_source,o.refresh_atlas,o.refresh_packaging)) != 1:args.error('Select one action')
    if o.source and not (o.check or o.refresh_source or o.preflight):
        args.error("Use --source with --preflight, --check or --refresh-source")
    if o.low_disk and (not o.download or o.check):args.error('--low-disk requires --download')
    if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(errors='replace')
    try:
        runtime=base/'Runtime'
        if o.preflight:
            blocks,textures=project_inputs(base.parent)
            print('Yerli girişlər:',blocks,'səhnə hissəsi,',textures,'tekstura')
            if o.source:
                count=preflight_source(base.parent,o.source)
                print('Baku Drive:', count, 'mənbə faylı yoxlandı. QalaQapisi və BakuDrive modulları yaddaşda birləşdirildi.')
                print('UE kompilyasiyası və şəhər paketlərinin yüklənməsi aparılmadı.')
            if o.engine:
                print('UE şablonları:',len(engine_inputs(o.engine)))
            else:
                print('UE şablonları yoxlanmadı. --engine ilə mühərrik yolunu ver.')
        elif o.check:check(runtime,o.source)
        elif o.refresh_packaging:
            backup=refresh_packaging(runtime)
            if backup:print('Əvvəlki DefaultGame.ini saxlanıldı:',backup)
            else:print('Şəhər üçün paketləmə qaydası aktivdir.')
        elif o.refresh_atlas:
            backup=refresh_atlas(runtime)
            if backup:print('Əvvəlki K xəritəsi saxlanıldı:',backup)
            else:print('K xəritəsi aktualdır.')
        elif o.refresh_source:
            backup=refresh(runtime,o.source)
            if backup:print('Əvvəlki kod saxlanıldı:',backup)
            else:print('Kod aktualdır.')
        elif o.download and o.engine:
            n=prepare(base,o.engine,base/'.cache-city',runtime,packs.install,low_disk=o.low_disk)
            print('Ground:',n)
            print('UE_Baki/Runtime/Baslat.cmd')
        else:args.error('Choose --check or --download --engine PATH')
    except (OSError,ValueError,RuntimeError) as error:
        print('Qala:',str(error))
        sys.exit(1)
