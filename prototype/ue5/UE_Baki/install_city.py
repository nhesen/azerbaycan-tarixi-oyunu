"""Assemble the optional ODbL city in a private UE project. No installers, no admin rights."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import argparse, json, os, shutil, stat, sys, tempfile, time, urllib.request
from adapter import base, check_content, check_data, lock, mirror_files, MOD, validate, vehicle_policy
from connected import CITY_MODE_COOK, compose_files, connect, ground, templates
from preflight import engine_inputs, project_inputs, runtime_inputs
from readiness import inspect_city
import packs
import native_project
from runtime_source import check_marker, check_source, digest, linked, refresh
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
    if native_project.is_native(project):
        native_project.read_current(project)
    else:
        compose_files(overlay,project)
    return len(original)

def _redirected(path):
    # pathlib.is_junction was introduced in 3.12. Some UE Python builds
    # are older. Do not walk through a Windows reparse point on those either.
    if os.name != 'nt':
        return linked(path)
    try:
        return bool(path.lstat().st_file_attributes & stat.FILE_ATTRIBUTE_REPARSE_POINT)
    except FileNotFoundError:
        return False


def storage_root(storage, engine=None):
    """Keep cache, private staging and Runtime together, apart from the inputs."""
    root = base if storage is None else storage
    if storage is not None:
        if (not root.is_absolute() or not root.name or root.drive.startswith('\\\\')
                or '..' in root.parts):
            raise ValueError('--storage üçün tam yerli qovluq yolu göstər.')
        for parent in (*reversed(root.parents), root):
            if _redirected(parent):
                raise ValueError('Link: ' + str(parent))
        root = root.resolve()
        for source in (base.parent, engine):
            if source is not None:
                path = source.resolve()
                if root == path or root in path.parents or path in root.parents:
                    raise ValueError('--storage üçün layihə və mühərrikdən ayrı qovluq seç.')
    for path in (root, root/'.cache-city', root/'Runtime'):
        if _redirected(path) or (path.exists() and not path.is_dir()):
            raise ValueError('Yerli qovluq tələb olunur: ' + str(path))
    return root


def space_plan(root, cache, project, engine, *, low_disk=False):
    """Read-only estimate. An absent storage folder consumes its parent's volume."""
    layout=engine_inputs(engine) if engine is not None else {}
    folders=[*layout.values(),*(project/name for name in ('Tools','Atlas','Notices','Content/Scene','Source'))]
    copied=sum(p.stat().st_size for folder in folders for p in folder.rglob('*') if p.is_file())
    required=required_bytes(cache,low_disk=low_disk,copied_bytes=copied)
    volume = root
    while not volume.exists() and volume != volume.parent:
        volume = volume.parent
    if not volume.is_dir():
        raise NotADirectoryError(str(volume))
    return required, shutil.disk_usage(volume).free


def prepare(root,engine,cache,output,installer,code=developer_source,*,low_disk=False,project=None):
    project = project or root.parent
    if output.exists() or linked(output): raise FileExistsError('Runtime artıq var. Əvvəl mövcud nüsxəni ayrıca saxla.')
    if linked(cache) or linked(root): raise ValueError('Cache link')
    required, free = space_plan(root, cache, project, engine, low_disk=low_disk)
    if free<required:
        raise OSError('Diskdə ən azı %d bayt boş yer lazımdır (%.2f GB).'%(required,required/1e9))
    root.mkdir(parents=True,exist_ok=True)
    # The source and archive providers create their own download caches.
    # An external offline pack directory must never be created or changed.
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
        project_inputs(project)
        print('1/3  Mənbə kodu yoxlanır',flush=True)
        # An exported PC project already includes both modules. Validate it
        # before any network request, and again during final assembly.
        if native_project.is_native(project):
            native_project.read_current(project)
        else:
            vehicle_policy()
            code(cache,ue)
            preflight_source(project,ue)
        print('2/3  Yerli şəhər və model paketləri yoxlanır',flush=True)
        if low_disk:
            installer(cache,dev,low_disk=True)
        else:
            installer(cache,dev)
        print('3/3  Qala və Bakı birləşdirilir',flush=True)
        return connect(ue,output,project,engine,private_stage=True)

def prepare_offline(root, engine, archives, *, source=None, project=None):
    """Join local v1 split archives to the native export or a pinned checkout.

    install_city.py --offline-packs PATH --engine UE_ROOT [--source BAKU_DRIVE]
    """
    project = project or base.parent
    if engine is None:
        raise ValueError('--offline-packs üçün --engine tələb olunur.')
    native = native_project.is_native(project)
    if not native and source is None:
        source = root / '.cache-city' / lock['commit']
        if not source.is_dir():
            raise ValueError('Baku Drive kodu üçün --source yolunu göstər.')
    for folder in (archives, source):
        if folder is not None:
            if _redirected(folder) or not folder.is_dir():
                raise NotADirectoryError(str(folder))
            if folder.resolve() in (root.resolve(), *root.resolve().parents):
                raise ValueError('Çıxış qovluğu yerli mənbə və ya arxiv qovluğunun içində ola bilməz.')
    packs.offline_layout(archives)
    if native and source is not None:
        preflight_source(project, source)

    def local_code(_, ue):
        folder = source / 'unreal' if (source / 'unreal/BakuDrive.uproject').is_file() else source
        original, _overlay = validate(folder)
        mirror_files(ue, original)

    def local_packs(folder, dev):
        return packs.install(folder, dev, offline=True)

    return prepare(root, engine, archives, root / 'Runtime', local_packs, local_code, project=project)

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
    def read_current():
        check_marker(runtime)
        if linked(path.parent) or linked(path):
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


def check(runtime, source=None, *, project=None):
    check_marker(runtime)
    runtime_inputs(runtime)
    check_source(runtime, source, project=project)
    if not city_mode_cooked(runtime/'Config/DefaultGame.ini'):
        print('! BP_VehicleAdvGameMode üçün paketləmə qaydası çatışmır. UE_Baki/OXU.md faylına bax.')
    changed = changes(runtime, project=project)
    if changed:
        print('! K xəritəsi fərqlidir. --refresh-atlas seçiminə bax.', ', '.join(changed))
    content=runtime/'Content'
    check_content(content)
    print(ground(content),'Ground')
    report=inspect_city(content)
    print(json.dumps(report,indent=2,ensure_ascii=False))
    if report['errors']:raise ValueError('Şəhər resursları natamamdır')

def main(argv=None):
    args=argparse.ArgumentParser()
    args.add_argument('--engine',type=Path)
    args.add_argument('--storage',type=Path,help='absolute local folder for cache, staging and Runtime outside the project')
    args.add_argument('--plan',action='store_true',help='estimate local free space requirements without writing or downloading')
    args.add_argument('--check',action='store_true')
    args.add_argument('--refresh-packaging',action='store_true',help='add the city Blueprint cook rule to a known legacy installation')
    args.add_argument('--refresh-atlas',action='store_true',help='replace only the K map, keeping its previous folder')
    args.add_argument('--refresh-source',action='store_true',help='offline C++ refresh with backup')
    args.add_argument('--source',type=Path,help='local pinned developer source instead of cache')
    args.add_argument('--preflight',action='store_true',help='offline project and optional template checks')
    args.add_argument('--download',action='store_true',help='download the pinned developer packs, about 19.6 GB')
    args.add_argument('--offline-packs',type=Path,metavar='DIR',
                      help='install all 11 local city.tar.* and models.tar.* parts without HTTP. '
                           'Use --engine UE_ROOT and, for a source checkout, --source BAKU_DRIVE')
    args.add_argument('--low-disk',action='store_true',help='verify then consume one temporary part at a time. New downloads are not retained for restart.')
    o=args.parse_args(argv)
    if sum((o.plan,o.download,o.offline_packs is not None,o.check,o.preflight,o.refresh_source,o.refresh_atlas,o.refresh_packaging)) != 1:args.error('Select one action')
    if o.source and not (o.check or o.refresh_source or o.preflight or o.offline_packs):
        args.error("Use --source with --preflight, --offline-packs, --check or --refresh-source")
    if o.low_disk and not (o.download or o.plan):args.error('--low-disk requires --download or --plan')
    if o.storage and o.preflight:args.error('Use --storage with --plan, --download, --offline-packs, --check or a refresh action')
    if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(errors='replace')
    try:
        root=base if o.preflight else storage_root(o.storage,o.engine)
        runtime=root/'Runtime'
        cache=root/'.cache-city'
        if o.preflight:
            blocks,textures=project_inputs(base.parent)
            print('Yerli girişlər:',blocks,'səhnə hissəsi,',textures,'tekstura')
            if native_project.is_native(base.parent):
                native_project.read_current(base.parent)
                print('QalaQapisi və BakuDrive modulları, C++ faylları və konfiqurasiya yoxlandı.')
            else:
                vehicle_policy()
            if o.source:
                count=preflight_source(base.parent,o.source)
                print('Baku Drive:', count, 'mənbə faylı yoxlandı. QalaQapisi və BakuDrive modulları yaddaşda birləşdirildi.')
                print('UE kompilyasiyası və şəhər paketlərinin yüklənməsi aparılmadı.')
            if o.engine:
                print('UE şablonları:',len(engine_inputs(o.engine)))
            else:
                print('UE şablonları yoxlanmadı. --engine ilə mühərrik yolunu ver.')
        elif o.plan:
            print('Qovluq:',root)
            if runtime.exists():
                print('Runtime artıq var. --check ilə yoxla.')
                return
            required, free = space_plan(root, cache, base.parent, o.engine, low_disk=o.low_disk)
            print('Rejim:', 'S (--low-disk)' if o.low_disk else 'Y')
            print(f'Boş yer {free/1e9:.2f} GB. Tələb olunur {required/1e9:.2f} GB ({required} bayt).')
            if not o.engine:
                print('İlkin hesabdır. Yerli UE şablonlarını nəzərə almaq üçün --engine yolunu göstər.')
            if free < required:
                print(f'Əlavə {(required-free)/1e9:.3f} GB ({required-free} bayt) lazımdır.')
                if not o.low_disk:print('Qənaətli rejimi --plan --low-disk ilə yoxla.')
            else:
                print('İlkin hesablamaya görə yer çatır. Yığma və şeyder keşi əlavə yer tuta bilər.')
        elif o.check:check(runtime,o.source,project=base.parent)
        elif o.refresh_packaging:
            backup=refresh_packaging(runtime)
            if backup:print('Əvvəlki DefaultGame.ini saxlanıldı:',backup)
            else:print('Şəhər üçün paketləmə qaydası aktivdir.')
        elif o.refresh_atlas:
            backup=refresh_atlas(runtime,project=base.parent)
            if backup:print('Əvvəlki K xəritəsi saxlanıldı:',backup)
            else:print('K xəritəsi aktualdır.')
        elif o.refresh_source:
            backup=refresh(runtime,o.source,project=base.parent)
            if backup:print('Əvvəlki kod saxlanıldı:',backup)
            else:print('Kod aktualdır.')
        elif o.offline_packs or (o.download and o.engine):
            if o.offline_packs:
                n=prepare_offline(root,o.engine,o.offline_packs,source=o.source,project=base.parent)
            else:
                n=prepare(root,o.engine,cache,runtime,packs.install,low_disk=o.low_disk,project=base.parent)
            print('Ground:',n)
            print(runtime/'Baslat.cmd')
        else:args.error('--download requires --engine PATH')
    except (OSError,ValueError,RuntimeError) as error:
        print('Qala:',str(error))
        sys.exit(1)

if __name__=='__main__':
    main()
