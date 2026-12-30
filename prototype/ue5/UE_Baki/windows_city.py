"""Interactive entry point for the full UE 5.8 project on Windows."""
import os
from pathlib import Path
import subprocess
import sys

# The Python bundled with some editor installations isolates the module path.
sys.path.insert(0, str(Path(__file__).resolve().parent))
import install_city as city


def run_engine(folder, engine, mode):
    # No user-supplied strings in the command. The engine comes from the
    # process environment, the shell's working directory selects the project.
    args = {'check': '--check', 'editor': '--editor', 'game': ''}[mode]
    command = Path(os.environ['SystemRoot']) / 'System32/cmd.exe'
    env = dict(os.environ, QALA_UE_ROOT=str(engine))
    subprocess.run([str(command), '/d', '/v:off', '/c', r'.\Baslat.cmd', *args.split()],
                   cwd=folder, env=env, check=True)


def start(engine, storage=None, *, source=None, ask=input, run=run_engine):
    project = city.base.parent
    root = city.storage_root(storage, engine)
    runtime, cache = root / 'Runtime', root / '.cache-city'
    print('Bakı  •  Unreal Engine 5.8  • ', runtime)
    if not runtime.exists():
        run(project, engine, 'check')
        city.project_inputs(project)
        if city.native_project.is_native(project):
            city.native_project.read_current(project)
        if source is not None:
            # A user's already prepared developer project can contain Epic's
            # optional people and walking assets. Copy those as supplied.
            print('Yerli Baku Drive mənbəyi', source)
            if ask('Hazır şəhəri ayrıca qovluğa köçürmək üçün Y yaz. ').strip().upper() != 'Y':
                return
            source = source.resolve(strict=True)
            if source == root or source in root.parents or root in source.parents:
                raise ValueError('Baku Drive mənbəyi və çıxış qovluğu ayrı olmalıdır.')
            root.mkdir(parents=True, exist_ok=True)
            city.connect(source, runtime, project, engine)
        else:
            keep, free = city.space_plan(root, cache, project, engine)
            temp, _ = city.space_plan(root, cache, project, engine, low_disk=True)
            rows = [r for group in city.packs.manifest().values() for r in group]
            print(f'Boş yer {free/1e9:.2f} GB. Tam paket {len(rows)} hissə, {sum(r["size"] for r in rows)/1e9:.2f} GB.')
            print('Baku Drive by orzazade, https://github.com/orzazade/baku-drive')
            print('Hər iki seçim eyni şəhəri, modelləri və teksturaları quraşdırır.')
            print(f'Y   Arxivləri saxla və fasilədən sonra davam et · {keep/1e9:.2f} GB')
            print(f'S   Yeni arxivləri açdıqca sil · {temp/1e9:.2f} GB')
            print('Şeyder keşi və yığma üçün əlavə yer lazım ola bilər.')
            if free < temp:
                raise OSError('Boş yer çatmır. Başqa yerli NTFS diskində qovluq seç.')
            choice = ask('Endirmə və quraşdırma üçün Y və ya S yaz. Enter ləğv edir. ').strip().upper()
            if choice not in ('Y', 'S'):
                return
            city.prepare(root, engine, cache, runtime, city.packs.install,
                         project=project, low_disk=choice == 'S')
    city.check(runtime, project=project)
    run(runtime, engine, 'check')
    print('Layihə', runtime / 'QalaQapisi.uproject')
    choice = ask('Enter · Unreal Editor     O · Oyunu aç     N · Çıx   ').strip().upper()
    if choice in ('', 'O'):
        run(runtime, engine, 'game' if choice else 'editor')


def main():
    if os.name != 'nt':
        raise OSError('Bu başlanğıc faylı Windows üçündür.')
    root = os.getenv('QALA_UE_ROOT')
    if not root:
        raise ValueError('UE 5.8 yolunu QALA_UE_ROOT ilə göstər.')
    storage = os.getenv('QALA_STORAGE')
    if not storage:
        print('Enter · standart qovluq', city.base)
        storage = input(r'Başqa disk üçün tam qovluq yolunu yaz, məsələn D:\QalaCity    ').strip().strip('"')
    existing = os.getenv('QALA_BAKU_SOURCE')
    start(Path(root).resolve(), Path(storage) if storage else None,
          source=Path(existing) if existing else None)


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(errors='replace')
    try:
        main()
    except (OSError, RuntimeError, ValueError, EOFError, subprocess.CalledProcessError) as exc:
        sys.exit('Qala — ' + str(exc))
