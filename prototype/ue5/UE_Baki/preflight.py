"""Read-only checks before the optional city transfer. No Unreal or HTTP imports."""
from html.parser import HTMLParser
import hashlib
import json
import re
import sys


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
    # These are the two fixed target templates consumed and emitted by
    # compose_files. Do not infer an active module from a quoted substring.
    merged = (project / 'Source/BakuDrive').is_dir()
    call = ('ExtraModuleNames.AddRange(new string[] { "QalaQapisi", "BakuDrive" });'
            if merged else 'ExtraModuleNames.Add("QalaQapisi");')
    for suffix in ('', 'Editor'):
        target = project / f'Source/QalaQapisi{suffix}.Target.cs'
        code = re.sub(r'/\*.*?\*/|//[^\n]*', ' ', target.read_text('utf-8-sig'), flags=re.S)
        # Conditional target registrations need UBT to resolve. Neither
        # shipped template uses them, so do not certify them offline.
        if (re.search(r'^\s*#if\b', code, re.M) or code.count('ExtraModuleNames') != 1
                or call not in [line.strip() for line in code.splitlines()]):
            raise ValueError(f'{target} — {call}')


MAP_SCRIPTS = ('Data.js', 'Passages.js', 'Relief.js', 'Trees.js', 'Landmarks.js', 'City3D.js')


class _MapScripts(HTMLParser):
    """Check the synchronous script sequence used by the shipped K map."""

    def __init__(self):
        super().__init__()
        self.order = []
        self.inert = 0
        self.pending = False

    def handle_starttag(self, tag, attrs):
        if tag in ('template', 'noscript'):
            self.inert += 1
        if tag == 'script' and not self.inert:
            self.pending = True
            if not attrs:
                self.order.append(None)  # inline bootstrap
            elif len(attrs) == 1 and attrs[0][0] == 'src' and attrs[0][1]:
                self.order.append(attrs[0][1])
            else:
                raise ValueError('Baki.html — skript atributları yanlışdır')

    def handle_endtag(self, tag):
        if tag == 'script':
            self.pending = False
        if tag in ('template', 'noscript') and self.inert:
            self.inert -= 1


def check_map_scripts(html, *, legacy=False):
    scripts = _MapScripts()
    scripts.feed(html.decode('utf-8-sig'))
    scripts.close()
    expected = [*MAP_SCRIPTS[:2], None, *MAP_SCRIPTS[2:]]
    if legacy:
        expected.remove('Passages.js')
    for name in expected:
        if name and scripts.order.count(name) != 1:
            raise ValueError('Baki.html — ' + name)
    if scripts.pending or scripts.order != expected:
        raise ValueError('Baki.html — xəritə skriptlərinin sırası yanlışdır')


def project_inputs(project):
    source_inputs(project)
    for name in ('Tools/Prepare.py', 'Tools/Scenes.py', 'Atlas/Baki.html', 'Atlas/Data.js',
                 'Atlas/Landmarks.js', 'Atlas/Relief.js', 'Atlas/Trees.js', 'Atlas/City3D.js',
                 'Config/DefaultGame.ini', 'Baslat.cmd', 'Baslat.command', 'Baslat-Brauzer.cmd'):
        _file(project / name)
    # Older installations have neither the Passages file nor its script tag.
    passages = project / 'Atlas/Passages.js'
    if passages.exists() or passages.is_symlink():
        _file(passages)
    check_map_scripts((project / 'Atlas/Baki.html').read_bytes(), legacy=not passages.exists())
    cfg = json.loads(_file(project / 'QalaQapisi.uproject').read_text(encoding='utf-8-sig'))
    if not isinstance(cfg, dict) or cfg.get('EngineAssociation') != '5.8':
        raise ValueError('QalaQapisi.uproject — UE 5.8')
    # Fail before copying packages or fetching the city sources.
    _project_dependencies(cfg)
    for actor in ('enemy', 'horse', 'rider'):
        for suffix, magic in (('.qgm', b'QGM1'), ('.anim', b'QAN1')):
            _file(project / 'Content/Scene' / (actor + suffix), magic)
    return _worlds(project / 'Tools/Worlds'), _textures(project / 'Tools/SourceArt')


def _runtime_settings(path, section, expected):
    """Check scalar settings without rejecting repeated UE array entries."""
    _file(path)
    fields = {key.casefold(): [] for key in expected}
    active = False
    for line in path.read_text(encoding='utf-8-sig').splitlines():
        line = line.strip()
        if line.startswith('['):
            active = line.casefold() == section.casefold()
        elif active and '=' in line:
            key, value = line.split('=', 1)
            key = key.strip().casefold()
            if key in fields:
                fields[key].append(value.strip())
    for key, value in expected.items():
        if fields[key.casefold()] != [value]:
            raise ValueError(f'{path} — {key}={value} bir dəfə göstərilməlidir')


# Both launchers build Development. On an inspection host without UE,
# require at least one common desktop platform across the entire project.
PHASES = {'EarliestPossible', 'PostConfigInit', 'PostSplashScreen', 'PreEarlyLoadingScreen',
          'PreLoadingScreen', 'PreDefault', 'Default', 'PostDefault', 'PostEngineInit'}


def _filter(item, field, options):
    values = item.get(field, [])
    if not isinstance(values, list) or not all(isinstance(v, str) and v for v in values):
        raise ValueError(f"QalaQapisi.uproject — {item['Name']} {field}")
    if field.endswith('DenyList'):
        return options.difference(values)
    return options.intersection(values) if values else options


def _project_dependencies(cfg, merged=False):
    platforms = {'win32': {'Win64'}, 'darwin': {'Mac'}}.get(sys.platform, {'Win64', 'Mac'})
    modules = ['QalaQapisi']
    plugins = ['ProceduralMeshComponent', 'PythonScriptPlugin', 'EditorScriptingUtilities']
    if merged:
        modules.append('BakuDrive')
        plugins.append('ChaosVehiclesPlugin')
    for group, names in [('Modules', modules), ('Plugins', plugins)]:
        entries = cfg.get(group)
        if not isinstance(entries, list) or not all(isinstance(e, dict) and
                isinstance(e.get('Name'), str) for e in entries):
            raise ValueError('QalaQapisi.uproject — ' + group)
        # The pinned city relies on the engine default for EnhancedInput.
        # Respect that default but catch an explicit incompatible override.
        if group == 'Plugins' and any(e['Name'].casefold() == 'enhancedinput' for e in entries):
            names.append('EnhancedInput')
        for name in names:
            matches = [e for e in entries if e['Name'].casefold() == name.casefold()]
            if len(matches) != 1 or matches[0]['Name'] != name:
                raise ValueError('QalaQapisi.uproject — ' + name)
            item = matches[0]
            targets = {'Editor'} if name in ('PythonScriptPlugin', 'EditorScriptingUtilities') else {'Game', 'Editor'}
            allowed, configs = targets, {'Development'}
            for suffix in ('AllowList', 'DenyList'):
                allowed = _filter(item, 'Target' + suffix, allowed)
                configs = _filter(item, 'TargetConfiguration' + suffix, configs)
                platforms = _filter(item, 'Platform' + suffix, platforms)
            # UE 5.8 module and plugin descriptors may defer all platforms
            # to extensions. This combined project supplies no such extensions.
            if item.get('HasExplicitPlatforms') is True and not item.get('PlatformAllowList'):
                if group == 'Modules' or not item.get('SupportedTargetPlatforms'):
                    raise ValueError(f'QalaQapisi.uproject — {name} HasExplicitPlatforms')
            platforms = _filter(item, 'SupportedTargetPlatforms', platforms)
            phase = item.get('LoadingPhase', 'Default')
            if ((group == 'Modules' and (item.get('Type') != 'Runtime' or
                    not isinstance(phase, str) or phase not in PHASES))
                    or (group == 'Plugins' and item.get('Enabled') is not True)
                    or targets != allowed or not configs or not platforms):
                raise ValueError(f"QalaQapisi.uproject — {name} (Development, {', '.join(sorted(targets))})")


def game_dependencies(cfg):
    _project_dependencies(cfg, merged=True)


def _vehicle_redirects(path):
    """Check the template parents in the pinned Baku Drive DefaultEngine.ini."""
    classes = ('GameMode', 'Pawn', 'PlayerController', 'SportsCar', 'SportsWheelFront',
               'SportsWheelRear', 'UI', 'WheelFront', 'WheelRear')
    expected = {'packageredirects': {'/Script/TP_VehicleAdv': '/Script/BakuDrive'},
                'classredirects': {'/Script/TP_VehicleAdv.TP_VehicleAdv' + name:
                                   '/Script/BakuDrive.BakuDrive' + name for name in classes}}
    entries = {key: [] for key in expected}
    active = False
    for raw in path.read_text(encoding='utf-8-sig').splitlines():
        line = raw.strip()
        if line.startswith('['):
            active = line.casefold() == '[coreredirects]'
        elif active and '=' in line:
            key, value = line.split('=', 1)
            key = key.strip().casefold()
            op = key[:1] if key.startswith(('!', '+', '-', '.')) else ''
            rows = entries.get(key[len(op):])
            if rows is None:
                continue
            value = value.strip()
            if op in ('!', ''):
                rows.clear()
            if op == '-':
                rows[:] = [row for row in rows if row != value]
            elif op != '!':
                rows.append(value)
    for key, targets in expected.items():
        found = {}
        for row in entries[key]:
            # Parent redirects emitted by the pinned template use exactly
            # two comma-separated fields. Dict conversion alone hides repeats.
            pairs = re.findall(r'\b(OldName|NewName)\s*=\s*"([^"]+)"', row)
            if not any(key == 'OldName' and value in targets for key,value in pairs):
                continue
            field = r'(?:OldName|NewName)\s*=\s*"[^"]+"'
            if not re.fullmatch(rf'\(\s*{field}\s*,\s*{field}\s*\)', row):
                raise ValueError(f'{path} — [CoreRedirects] yönləndirmə forması yanlışdır')
            fields = dict(pairs)
            old = fields['OldName']
            if fields.get('NewName') != targets[old]:
                raise ValueError(f'{path} — [CoreRedirects] {old} üçün hədəf yanlışdır')
            found[old] = targets[old]
        for missing in targets.keys() - found.keys():
            raise ValueError(f'{path} — [CoreRedirects] {missing} üçün yönləndirmə yoxdur')


def runtime_inputs(project):
    project_inputs(project)
    cfg = json.loads((project / 'QalaQapisi.uproject').read_text(encoding='utf-8-sig'))
    game_dependencies(cfg)
    for name in ('Source/BakuDrive/BakuDrive.cpp',
                 'Source/BakuDrive/BakuDrive.Build.cs'):
        _file(project / name)
    _runtime_settings(project / 'Config/DefaultEngine.ini', '[/Script/EngineSettings.GameMapsSettings]', {
        'GameDefaultMap': '/Engine/Maps/Entry',
        'EditorStartupMap': '/Engine/Maps/Entry',
        'GlobalDefaultGameMode': '/Script/QalaQapisi.QalaGameMode',
    })
    _vehicle_redirects(project / 'Config/DefaultEngine.ini')
    # BakuDrivePawn binds actions only on an Enhanced Input component.
    _runtime_settings(project / 'Config/DefaultInput.ini', '[/Script/Engine.InputSettings]', {
        'DefaultPlayerInputClass': '/Script/EnhancedInput.EnhancedPlayerInput',
        'DefaultInputComponentClass': '/Script/EnhancedInput.EnhancedInputComponent',
    })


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
