"""Export and verify an uncooked, two-module project without redistributing UE templates.

The exported source uses the same installer and original developer packs as a
repository checkout. No GitHub fetches of C++ are needed on the receiving PC.
"""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import tempfile

from adapter import base, check_vehicle_policy, lock, mirror_files, validate
from preflight import project_inputs, runtime_inputs
from runtime_source import STAMP, linked, stamp

INDEX = 'UE_Baki/Native.json'
ROOT_FILES = ('QalaQapisi.uproject', 'Baslat.cmd', 'Baslat.command', 'Baslat-Brauzer.cmd',
              'BASLAT.md', 'Brauzer.md', 'OXU.txt', 'README.md', '.gitignore')


def is_native(project):
    # A missing index must not make a combined release fall back to the network.
    return (project / INDEX).exists() or (project / 'Source/BakuDrive').exists()


def inventory(folder):
    names = list(ROOT_FILES)
    for sub in ('Source', 'Config'):
        for p in (folder / sub).rglob('*'):
            if linked(p):
                raise ValueError(str(p))
            if p.is_file():
                names.append(p.relative_to(folder).as_posix())
    files = {}
    for name in names:
        p = folder / name
        if linked(p) or not p.is_file():
            raise FileNotFoundError(str(p))
        files[name] = p.read_bytes()
    return files


def hashes(files):
    return {name: hashlib.sha256(data).hexdigest() for name, data in files.items()}


def read(project):
    """Only actual project files can enter the build, never paths supplied by JSON."""
    index = project / INDEX
    if linked(index) or not index.is_file():
        raise FileNotFoundError(str(index))
    record = json.loads(index.read_bytes())
    runtime_inputs(project)
    files = inventory(project)
    if (not isinstance(record, dict) or record.get('upstream') != lock['commit']
            or record.get('files') != hashes(files)):
        raise ValueError('Birləşdirilmiş C++ kodu və ya konfiqurasiya dəyişib. Orijinal arxivi ayrıca çıxart.')
    stamp(files, project)
    return files


def read_current(project):
    # read() also serves the migration test, which needs the original old files.
    files = read(project)
    check_vehicle_policy(files.get('Source/BakuDrive/QalaPolicy.h', b''))
    return files


def export(project, source, output):
    from connected import compose_files
    if (source / 'unreal/BakuDrive.uproject').is_file():
        source /= 'unreal'
    if output.exists() or linked(output):
        raise FileExistsError(str(output))
    for path in (source, project):
        if path.resolve() in output.resolve().parents:
            raise ValueError('Ayrı çıxış qovluğu seç.')
    project_inputs(project)
    original, overlay = validate(source)
    files = compose_files(overlay, project)
    del files['Source/' + STAMP]  # The receiving project stamps its own inputs.
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        folder = Path(temp) / 'Qala'
        mirror_files(folder, files)
        for name in ('Tools', 'Atlas', 'Notices'):
            shutil.copytree(project / name, folder / name, ignore=shutil.ignore_patterns('__pycache__', '*.pyc'))
        scene = Path('Content/Scene')
        (folder / scene).mkdir(parents=True)
        for actor in ('enemy', 'horse', 'rider'):
            for suffix in ('.qgm', '.anim'):
                path = scene / (actor + suffix)
                shutil.copyfile(project / path, folder / path)
        helper = folder / 'UE_Baki'
        helper.mkdir()
        for name in ('adapter.py', 'connected.py', 'native_project.py', 'packs.py', 'packs.json',
                     'preflight.py', 'runtime_source.py', 'runtime_atlas.py', 'readiness.py',
                     'install_city.py', 'windows_city.py', 'city_upgrade.py', 'upstream.json', 'QalaFoot.inl', 'QalaPolicy.h',
                     'OXU.md', 'CREDITS.md', 'EPIC.md', 'LICENSE'):
            shutil.copyfile(base / name, helper / name)
        shutil.copyfile(base / 'Baki-Tam.cmd', folder / 'Baki-Tam.cmd')
        shutil.copyfile(base / 'ILK-ADDIM.txt', folder / 'ILK-ADDIM.txt')
        (folder / 'Tests').mkdir()
        shutil.copyfile(project / 'Tests/CityRun.py', folder / 'Tests/CityRun.py')
        data = dict(upstream=lock['commit'], verified_inputs=len(original), files=hashes(files))
        (folder / INDEX).write_text(json.dumps(data, indent=2, sort_keys=True), encoding='utf8')
        read_current(folder)
        folder.rename(output)
    print(output, len(original), 'Baku Drive inputs,', len(files), 'merged project files')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    opts = parser.parse_args()
    export(base.parent, opts.source, opts.output)
