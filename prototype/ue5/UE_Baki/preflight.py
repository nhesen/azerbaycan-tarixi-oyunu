"""Read-only checks before the optional city transfer. No Unreal or HTTP imports."""
import hashlib
import json
import re


def _file(path, magic=None):
    if path.is_symlink() or not path.is_file():
        raise FileNotFoundError(str(path))
    with path.open('rb') as stream:
        header = stream.read(64)
    if (not header or header.startswith(b'version https://git-lfs.github.com/spec/')
            or (magic is not None and not header.startswith(magic))):
        raise ValueError('Natamam yerli fayl: ' + str(path))
    return path


def _worlds(folder):
    # Runtime regenerates the environments. An already restored local .qgm
    # must not conceal a missing or damaged compressed block in the source.
    index = _file(folder / 'index.json')
    data = json.loads(index.read_text(encoding='ascii'))
    if not isinstance(data, dict) or set(data) != {'yard', 'lane', 'quarter'}:
        raise ValueError(str(index))
    total = 0
    for name, entry in data.items():
        if (not isinstance(entry, dict) or type(entry.get('bytes')) is not int
                or not 0 < entry['bytes'] <= 180000000
                or not re.fullmatch('[0-9a-f]{64}', str(entry.get('sha256')))
                or not isinstance(entry.get('blocks'), list) or not entry['blocks']):
            raise ValueError(f'{index} — {name}')
        for i, expected in enumerate(entry['blocks']):
            block = _file(folder / f'{name}.{i:03d}')
            if block.stat().st_size > 3000000 or hashlib.sha256(block.read_bytes()).hexdigest() != expected:
                raise ValueError('Səhnə hissəsi zədələnib: ' + str(block))
            total += 1
    return total


def _textures(folder):
    index = _file(folder / 'materials.json')
    rows = json.loads(index.read_text(encoding='utf-8-sig'))
    if not isinstance(rows, list) or not rows:
        raise ValueError(str(index))
    names = {'white.png', 'flat.png', 'orm.png'}
    for i, row in enumerate(rows):
        if not isinstance(row, dict):
            raise ValueError(f'{index} — {i}')
        for slot in ('base', 'normal', 'orm'):
            name = row.get(slot)
            if name == '':
                continue
            if not isinstance(name, str) or not re.fullmatch(r'[a-zA-Z0-9_]+\.(png|jpe?g)', name, re.I):
                raise ValueError(f'{index} — {i} {slot}')
            names.add(name)
        for factor in ('r', 'm'):
            value = row.get(factor)
            if type(value) not in (int, float) or not 0 <= value <= 1:
                raise ValueError(f'{index} — {i} {factor}')
    for name in sorted(names):
        _file(folder / name, b'\x89PNG\r\n\x1a\n' if name.lower().endswith('.png') else b'\xff\xd8\xff')
    return len(names)


def source_inputs(project):
    """Required Qala files for both a fresh build and an offline source refresh."""
    for name in ('Source/QalaQapisi.Target.cs', 'Source/QalaQapisi/QalaQapisi.cpp',
                 'Source/QalaQapisi/QalaDuel.h', 'Source/QalaQapisi/QalaMesh.h',
                 'Source/QalaQapisi/QalaPlay.h', 'Source/QalaQapisi/QalaStage.h',
                 'Source/QalaQapisi/QalaVisual.h',
                 'Source/QalaQapisi/QalaPlay.cpp', 'Source/QalaQapisiEditor.Target.cs',
                 'Source/QalaQapisi/QalaQapisi.Build.cs'):
        _file(project / name)


def project_inputs(project):
    source_inputs(project)
    for name in ('Tools/Prepare.py', 'Tools/Scenes.py', 'Atlas/Baki.html', 'Atlas/Data.js',
                 'Atlas/Landmarks.js', 'Atlas/Relief.js', 'Atlas/Trees.js', 'Atlas/City3D.js',
                 'Config/DefaultGame.ini', 'Baslat.cmd', 'Baslat.command', 'Baslat-Brauzer.cmd'):
        _file(project / name)
    # Older installed atlases predate this optional layer. Only require it
    # where the installed page actually loads it.
    if b'src="Passages.js"' in (project / 'Atlas/Baki.html').read_bytes():
        _file(project / 'Atlas/Passages.js')
    cfg = json.loads(_file(project / 'QalaQapisi.uproject').read_text(encoding='utf-8-sig'))
    if not isinstance(cfg, dict) or cfg.get('EngineAssociation') != '5.8':
        raise ValueError('QalaQapisi.uproject — UE 5.8')
    modules = cfg.get('Modules')
    if not isinstance(modules, list) or sum(isinstance(m, dict) and m.get('Name') == 'QalaQapisi'
                                            for m in modules) != 1:
        raise ValueError('QalaQapisi.uproject — QalaQapisi')
    for actor in ('enemy', 'horse', 'rider'):
        for suffix, magic in (('.qgm', b'QGM1'), ('.anim', b'QAN1')):
            _file(project / 'Content/Scene' / (actor + suffix), magic)
    return _worlds(project / 'Tools/Worlds'), _textures(project / 'Tools/SourceArt')


def _startup_maps(path):
    """Read just the scalar startup settings, preserving repeated UE array entries."""
    expected = {
        'GameDefaultMap': '/Engine/Maps/Entry',
        'EditorStartupMap': '/Engine/Maps/Entry',
        'GlobalDefaultGameMode': '/Script/QalaQapisi.QalaGameMode',
    }
    fields = {key.casefold(): [] for key in expected}
    active = False
    for line in path.read_text(encoding='utf-8-sig').splitlines():
        line = line.strip()
        if line.startswith('['):
            active = line.casefold() == '[/script/enginesettings.gamemapssettings]'
        elif active and '=' in line:
            key, value = line.split('=', 1)
            key = key.strip().casefold()
            if key in fields:
                fields[key].append(value.strip())
    for key, value in expected.items():
        if fields[key.casefold()] != [value]:
            raise ValueError(f'{path} — {key}={value} bir dəfə göstərilməlidir')


def game_dependencies(cfg):
    """Both modules and their required plugins must run in Game and Editor."""
    for group, names in [('Modules', ('QalaQapisi', 'BakuDrive')),
                         ('Plugins', ('ProceduralMeshComponent', 'ChaosVehiclesPlugin'))]:
        entries = cfg.get(group)
        if not isinstance(entries, list) or not all(isinstance(e, dict) for e in entries):
            raise ValueError('QalaQapisi.uproject — ' + group)
        for name in names:
            matches = [e for e in entries if e.get('Name') == name]
            if len(matches) != 1:
                raise ValueError('QalaQapisi.uproject — ' + name)
            item = matches[0]
            allow = item.get('TargetAllowList', [])
            deny = item.get('TargetDenyList', [])
            required = {'Game', 'Editor'}
            if ((group == 'Modules' and item.get('Type') != 'Runtime')
                    or (group == 'Plugins' and item.get('Enabled') is not True)
                    or not isinstance(allow, list) or not isinstance(deny, list)
                    or any(t in deny or (allow and t not in allow) for t in required)):
                raise ValueError(f'QalaQapisi.uproject — {name} (Game, Editor)')


def runtime_inputs(project):
    project_inputs(project)
    cfg = json.loads((project / 'QalaQapisi.uproject').read_text(encoding='utf-8-sig'))
    game_dependencies(cfg)
    for name in ('Config/DefaultEngine.ini', 'Source/BakuDrive/BakuDrive.cpp',
                 'Source/BakuDrive/BakuDrive.Build.cs'):
        _file(project / name)
    _startup_maps(project / 'Config/DefaultEngine.ini')
    for name in ('QalaQapisi.Target.cs', 'QalaQapisiEditor.Target.cs'):
        target = project / 'Source' / name
        if not re.search(r'ExtraModuleNames\.AddRange\([^;]*"BakuDrive"', target.read_text('utf8')):
            raise ValueError(f'{target} — BakuDrive')


def engine_inputs(engine):
    from connected import templates, valid_package
    # Always inspect the engine's own templates. Do not let a coincidental
    # local directory named MissingTemplates hide a missing dependency.
    layout = templates(engine, None)
    for folder in layout.values():
        if not folder.is_dir() or not any(folder.iterdir()):
            raise FileNotFoundError('UE Templates — ' + str(folder))
    valid_package(layout['VehicleTemplate'] / 'Blueprints/BP_VehicleAdvGameMode.uasset')
    return layout
