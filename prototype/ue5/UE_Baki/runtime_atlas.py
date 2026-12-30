"""Update the local map opened by K. No UE packages, network or rebuild."""
from pathlib import Path
import tempfile

from adapter import lock, mirror_files
from preflight import _file
from runtime_source import linked

SCRIPTS = ('Data.js', 'Passages.js', 'Relief.js', 'Trees.js', 'Landmarks.js', 'City3D.js')
FILES = ('Baki.html', 'ODbL.md', *SCRIPTS)


def changes(runtime, *, project=None):
    local = (project or runtime.parent.parent) / 'Atlas'
    installed = runtime / 'Atlas'
    return [name for name in FILES if not (installed / name).is_file()
            or not (local / name).is_file()
            or (installed / name).read_bytes() != (local / name).read_bytes()]


def _read(folder, fresh):
    if linked(folder) or not folder.is_dir():
        raise ValueError(str(folder))
    if fresh:
        files = {name: _file(folder / name).read_bytes() for name in FILES}
        for name in SCRIPTS:
            if files['Baki.html'].count(f'src="{name}"'.encode()) != 1:
                raise ValueError('Baki.html — ' + name)
        return files
    # Preserve modified versions as a unit. Never relocate unrelated files.
    files = {}
    for path in folder.iterdir():
        if path.name not in FILES or linked(path) or not path.is_file():
            raise ValueError(str(path))
        files[path.name] = path.read_bytes()
    return files


def refresh_atlas(runtime, *, project=None):
    if linked(runtime) or _file(runtime / 'Qala.source').read_text('ascii') != lock['commit']:
        raise ValueError('Runtime mənbəyi fərqlidir')
    source = (project or runtime.parent.parent) / 'Atlas'
    folder = runtime / 'Atlas'
    files = _read(source, True)
    previous = _read(folder, False)
    if previous == files:
        return None
    with tempfile.TemporaryDirectory(prefix='Atlas-stage-', dir=runtime.parent) as tmp:
        staged = Path(tmp) / 'Atlas'
        mirror_files(staged, files)
        if _read(staged, True) != files or _read(source, True) != files or _read(folder, False) != previous:
            raise ValueError('Yeniləmə zamanı Atlas dəyişdi')
        backup = Path(tempfile.mkdtemp(prefix='Qala-map-', dir=runtime.parent)) / 'Atlas'
        folder.rename(backup)
        try:
            staged.rename(folder)
        except OSError:
            backup.rename(folder)
            raise
        return backup
