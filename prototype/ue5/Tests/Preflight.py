"""Offline transfer boundary tests. Synthetic templates, no editor or external source."""
import hashlib
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
from unittest.mock import Mock, patch
import zlib

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT / 'UE_Baki'))
import adapter
import install_city as city
import connected
from Readiness import make_fixture


def stage_inputs(project):
    scene = project / 'Content/Scene'
    scene.mkdir(parents=True)
    for actor in ('rider', 'enemy', 'horse'):
        (scene / (actor + '.qgm')).write_bytes(b'QGM1synthetic')
        (scene / (actor + '.anim')).write_bytes(b'QAN1synthetic')
    tools = project / 'Tools'
    art = tools / 'SourceArt'
    art.mkdir(parents=True)
    for name in ('Scenes.py', 'Prepare.py'):
        shutil.copyfile(PROJECT / 'Tools' / name, tools / name)
    (art / 'materials.json').write_text('[{"base":"", "normal":"", "orm":"", "r":1, "m":0}]')
    for name in ('white.png', 'flat.png', 'orm.png'):
        (art / name).write_bytes(b'\x89PNG\r\n\x1a\nsynthetic')
    worlds = tools / 'Worlds'
    worlds.mkdir()
    records = {}
    for name in ('yard', 'lane', 'quarter'):
        raw = b'QGM1' + name.encode()
        data = zlib.compress(raw)
        (worlds / (name + '.000')).write_bytes(data)
        records[name] = dict(bytes=len(raw), sha256=hashlib.sha256(raw).hexdigest(),
                             blocks=[hashlib.sha256(data).hexdigest()])
    (worlds / 'index.json').write_text(json.dumps(records))


class BeforeDownload(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.project = Path(tmp.name) / 'Qala Test'
        self.root = self.project / 'UE_Baki'
        self.root.mkdir(parents=True)
        for directory in ('Config', 'Source', 'Atlas', 'Notices'):
            shutil.copytree(PROJECT / directory, self.project / directory)
        for path in PROJECT.iterdir():
            if path.is_file():
                shutil.copyfile(path, self.project / path.name)
        stage_inputs(self.project)
        self.engine = Path(tmp.name) / 'UE 5.8'
        version = self.engine / 'Engine/Build/Build.version'
        version.parent.mkdir(parents=True)
        version.write_text('{"MajorVersion":5,"MinorVersion":8}')
        self.layout = city.templates(self.engine, None)
        for folder in self.layout.values():
            folder.mkdir(parents=True)
            (folder / 'Example.uasset').write_bytes(b'example')
        self.mode = self.layout['VehicleTemplate'] / 'Blueprints/BP_VehicleAdvGameMode.uasset'
        self.mode.parent.mkdir()
        self.mode.write_bytes(bytes.fromhex('c1832a9e') + bytes(150))
        self.source = Mock()
        self.packs = Mock(side_effect=AssertionError('unexpected bulk download'))

    def attempt(self):
        free = shutil.disk_usage(self.root)._replace(free=150 * city.GIB)
        with patch.object(shutil, 'disk_usage', return_value=free):
            city.prepare(self.root, self.engine, self.root / 'cache',
                         self.root / 'Runtime', self.packs, code=self.source)

    def tearDown(self):
        self.packs.assert_not_called()
        self.assertFalse((self.root / 'Runtime').exists())
        self.assertFalse(list(self.root.glob('CityTemp-*')))

    def test_material_commandlet_plugins_before_transfer(self):
        path = self.project / 'QalaQapisi.uproject'
        original = path.read_bytes()
        for name in ('PythonScriptPlugin', 'EditorScriptingUtilities'):
            for case in ('disabled', 'game_only', 'denied', 'duplicate', 'invalid_list', 'missing'):
                cfg = json.loads(original)
                plugins = cfg['Plugins']
                item = next(it for it in plugins if it['Name'] == name)
                if case == 'disabled':
                    item['Enabled'] = False
                elif case == 'game_only':
                    item['TargetAllowList'] = ['Game']
                elif case == 'denied':
                    item['TargetDenyList'] = ['Editor']
                elif case == 'duplicate':
                    plugins.append(item.copy())
                elif case == 'invalid_list':
                    item['TargetAllowList'] = 'Editor'
                else:
                    plugins.remove(item)
                path.write_text(json.dumps(cfg))
                with self.subTest(name=name, case=case), self.assertRaisesRegex(ValueError, name):
                    self.attempt()
        self.source.assert_not_called()
        self.packs.assert_not_called()
        path.write_bytes(original)
        city.project_inputs(self.project)

    def test_map_scripts_before_transfer(self):
        page = self.project / 'Atlas/Baki.html'
        html = page.read_bytes()
        for name in ('Data.js', 'Passages.js', 'City3D.js'):
            tag = f'<script src="{name}"></script>'.encode()
            self.assertIn(tag, html)
            page.write_bytes(html.replace(tag, b'<!--' + tag + b'-->'))
            with self.subTest(name=name), self.assertRaisesRegex(ValueError, name):
                self.attempt()
        self.source.assert_not_called()
        # A legacy atlas without the passages layer remains installable.
        (page.parent / 'Passages.js').unlink()
        page.write_bytes(html.replace(b'<script src="Passages.js"></script>', b''))
        city.project_inputs(self.project)

    def test_common_launcher_platform(self):
        import preflight
        cfg = json.loads((self.project/'QalaQapisi.uproject').read_bytes())
        python = next(p for p in cfg['Plugins'] if p['Name'] == 'PythonScriptPlugin')
        python['PlatformAllowList'] = ['Win64']
        with patch.object(sys, 'platform', 'win32'):
            preflight._project_dependencies(cfg)
        with patch.object(sys, 'platform', 'darwin'), self.assertRaisesRegex(ValueError, 'PythonScriptPlugin'):
            preflight._project_dependencies(cfg)
        with patch.object(sys, 'platform', 'linux'):
            preflight._project_dependencies(cfg)
            cfg['Modules'][0]['PlatformDenyList'] = ['Win64']
            with self.assertRaisesRegex(ValueError, 'PythonScriptPlugin'):
                preflight._project_dependencies(cfg)

    def test_project(self):
        blocks, textures = city.project_inputs(PROJECT)
        self.assertGreater(blocks, 0)
        self.assertGreater(textures, 0)
        self.assertEqual(city.project_inputs(self.project), (3, 3))

    def test_inactive_target_registration(self):
        for suffix in ('', 'Editor'):
            path = self.project / f'Source/QalaQapisi{suffix}.Target.cs'
            original = path.read_bytes()
            call = b'ExtraModuleNames.Add("QalaQapisi");'
            for bad in (b'// ' + call, b'/*\n' + call + b'\n*/', b'#if false\n' + call + b'\n#endif'):
                path.write_bytes(original.replace(call, bad))
                with self.subTest(target=suffix, bad=bad), self.assertRaisesRegex(ValueError, 'Target.cs'):
                    city.project_inputs(self.project)
            path.write_bytes(original)

    def test_bad_local_input(self):
        for name, replacement in [
            ('Tools/Worlds/yard.000', b'wrong digest'),
            ('Tools/Worlds/index.json', b'{}'),
            ('Tools/SourceArt/white.png', b'version https://git-lfs.github.com/spec/v1'),
            ('Tools/SourceArt/materials.json', b'[{}]'),
            ('Content/Scene/rider.qgm', b'QAN1wrong format'),
            ('Content/Scene/enemy.anim', b''),
            ('Atlas/City3D.js', None),
            ('Atlas/Passages.js', None),
        ]:
            with self.subTest(name=name):
                path = self.project / name
                old = path.read_bytes()
                if replacement is None:
                    path.unlink()
                else:
                    path.write_bytes(replacement)
                with self.assertRaises((OSError, ValueError)):
                    self.attempt()
                self.source.assert_not_called()
                path.write_bytes(old)

    def test_missing_qala_build_inputs(self):
        for name in ('Source/QalaQapisi.Target.cs', 'Source/QalaQapisi/QalaPlay.h',
                     'Source/QalaQapisi/QalaQapisi.cpp', 'Source/QalaQapisi/QalaStage.h'):
            path = self.project / name
            old = path.read_bytes()
            path.unlink()
            try:
                with self.subTest(name=name), self.assertRaises(FileNotFoundError):
                    city.project_inputs(self.project)
            finally:
                path.write_bytes(old)

    def test_missing_template_cannot_be_masked(self):
        (self.root / 'MissingTemplates/Input').mkdir(parents=True)
        (self.layout['Input'] / 'Example.uasset').unlink()
        with self.assertRaisesRegex(FileNotFoundError, 'Input'):
            self.attempt()
        self.source.assert_not_called()

    def test_pointer_instead_of_mode(self):
        self.mode.write_bytes(b'version https://git-lfs.github.com/spec/v1')
        with self.assertRaisesRegex(ValueError, 'BP_VehicleAdvGameMode'):
            self.attempt()
        self.source.assert_not_called()

    def test_enabled_population_rejected_without_upstream(self):
        policy = self.root / 'QalaPolicy.h'
        original = (PROJECT / 'UE_Baki/QalaPolicy.h').read_bytes()
        with patch.object(city, 'base', self.root), patch('adapter.base', self.root):
            policy.write_bytes(original)
            city.main(['--preflight'])
            for flag in (b'BusesEnabled', b'CiviliansEnabled'):
                with self.subTest(flag=flag):
                    policy.write_bytes(original.replace(flag + b'() { return false;',
                                                        flag + b'() { return true;'))
                    with self.assertRaises(SystemExit) as error:
                        city.main(['--preflight'])
                    self.assertEqual(error.exception.code, 1)
                    with self.assertRaisesRegex(ValueError, 'QalaPolicy.h'):
                        self.attempt()
                    self.source.assert_not_called()

    def test_offline_assembly(self):
        # Simulate the upstream module boundary, not the local Qala code or
        # composition. Do not download a checkout, game or editor for this test.
        overlay = {
            city.MOD + 'QalaPolicy.h': (PROJECT / 'UE_Baki/QalaPolicy.h').read_bytes(),
            'BakuDrive.uproject': b'{"EngineAssociation":"5.8","Modules":[{"Name":"BakuDrive","Type":"Runtime"}],"Plugins":[{"Name":"ChaosVehiclesPlugin","Enabled":true}]}',
            'Config/DefaultInput.ini': (b'[/Script/Engine.InputSettings]\n'
                b'DefaultPlayerInputClass=/Script/EnhancedInput.EnhancedPlayerInput\n'
                b'DefaultInputComponentClass=/Script/EnhancedInput.EnhancedInputComponent\n'),
            'Config/DefaultEngine.ini': (b'[/Script/EngineSettings.GameMapsSettings]\n'
                b'GameDefaultMap=Test\nEditorStartupMap=Test\nGlobalDefaultGameMode=Test\n'
                b'[CoreRedirects]\n+PackageRedirects=(OldName="/Script/TP_VehicleAdv",NewName="/Script/BakuDrive")\n'
                + b''.join((f'+ClassRedirects=(OldName="/Script/TP_VehicleAdv.TP_VehicleAdv{suffix}",'
                            f'NewName="/Script/BakuDrive.BakuDrive{suffix}")\n').encode('ascii')
                           for suffix in ('GameMode', 'Pawn', 'PlayerController', 'SportsCar', 'SportsWheelFront',
                                          'SportsWheelRear', 'UI', 'WheelFront', 'WheelRear'))),
            'Config/DefaultGame.ini': b'[/Script/UnrealEd.ProjectPackagingSettings]\n',
            city.MOD + 'BakuDrive.Build.cs': b'// synthetic module rules',
            city.MOD + 'BakuDrive.cpp': b'IMPLEMENT_PRIMARY_GAME_MODULE( FDefaultGameModuleImpl, BakuDrive, "BakuDrive" );'
        }
        for name in ('BakuLight.cpp', 'BakuNight.cpp', 'BakuMetro.cpp', 'BakuMap.cpp', 'BakuPeople.cpp'):
            overlay[city.MOD + name] = (PROJECT / 'UE_Baki/visual' / name).read_bytes()

        self.source.side_effect = lambda cache, ue: city.mirror_files(ue, overlay)

        def fixture(cache, dev, *, low_disk):
            self.assertTrue(low_disk)
            content = dev / 'unreal/Content'
            make_fixture(content)
            for name in ('Baku.umap', 'Ground_0.umap'):
                (content / 'City' / name).write_bytes(self.mode.read_bytes())

        free = shutil.disk_usage(self.root)._replace(free=150 * city.GIB)
        target = self.root / 'TestBuild'
        with patch.object(shutil, 'disk_usage', return_value=free), patch.object(
                city, 'validate', return_value=({}, overlay)), patch.object(
                connected, 'validate', return_value=({}, overlay)), patch(
                'urllib.request.urlopen', side_effect=AssertionError('network')):
            self.assertEqual(city.prepare(self.root, self.engine, self.root / 'cache',
                target, fixture, code=self.source, low_disk=True), 1)
        self.source.assert_called_once()
        # The direct, local composer must not publish an incomplete Runtime,
        # even if the verified inputs change during a long installation.
        broken = self.root / 'Incomplete'
        with tempfile.TemporaryDirectory(dir=self.root) as dev:
            fixture(None, Path(dev), low_disk=True)
            (self.project / 'Source/QalaQapisi/QalaVisual.h').unlink()
            with patch.object(shutil, 'disk_usage', return_value=free), patch.object(
                    connected, 'validate', return_value=({}, overlay)), self.assertRaisesRegex(
                        FileNotFoundError, 'QalaVisual.h'):
                connected.connect(Path(dev) / 'unreal', broken, self.project, self.engine)
            self.assertFalse(broken.exists())
            self.assertFalse(list(self.root.glob('Combined-*')))
        self.assertEqual((target / 'Qala.source').read_text(), city.lock['commit'])
        self.assertEqual(city.project_inputs(target), (3, 3))
        self.assertIn('BakuDrive', (target / 'Source/QalaQapisiEditor.Target.cs').read_text())
        # The installed files alone remain complete, but the working project
        # lost QalaVisual.h during the failed second composition.
        with self.assertRaisesRegex(ValueError, 'QalaVisual.h'):
            city.check(target)
        shutil.copyfile(PROJECT / 'Source/QalaQapisi/QalaVisual.h',
                        self.project / 'Source/QalaQapisi/QalaVisual.h')
        city.check(target)
        for name in ('Source/BakuDrive/BakuDrive.cpp', 'Content/Scene/horse.anim',
                     'Source/QalaQapisi/QalaVisual.h', 'Config/DefaultEngine.ini'):
            path = target / name
            old = path.read_bytes()
            path.unlink()
            try:
                with self.subTest(runtime=name), self.assertRaises(FileNotFoundError):
                    city.check(target)
            finally:
                path.write_bytes(old)
        for suffix in ('', 'Editor'):
            path = target / f'Source/QalaQapisi{suffix}.Target.cs'
            original = path.read_bytes()
            for before, after in ((b'"QalaQapisi", ', b''), (b'ExtraModuleNames', b'// ExtraModuleNames'),
                                  (b', "BakuDrive"', b' /* "BakuDrive" */')):
                path.write_bytes(original.replace(before, after))
                with self.subTest(target=suffix, edit=before), self.assertRaisesRegex(ValueError, 'Target.cs'):
                    city.runtime_inputs(target)
            path.write_bytes(original)
        editor = target / 'Source/QalaQapisiEditor.Target.cs'
        editor.write_bytes((self.project / 'Source/QalaQapisiEditor.Target.cs').read_bytes())
        with self.assertRaisesRegex(ValueError, 'Target.cs'):
            city.check(target)
        game = target / 'QalaQapisi.uproject'
        cfg = json.loads(game.read_bytes())
        cfg['Modules'].pop()
        game.write_text(json.dumps(cfg))
        with self.assertRaisesRegex(ValueError, 'BakuDrive'):
            city.check(target)

    def test_truncated_pedestrian_module_before_packs(self):
        foot = (PROJECT / 'UE_Baki/QalaFoot.inl').read_text(encoding='utf8')
        prefix, ahead = foot.split('bool UBakuHelp::QalaFootAhead(', 1)
        # Simulate both a copy ending at the first closing brace of a complete
        # method and one that also includes the next method's leading comments.
        near = prefix[:prefix.rindex('}') + 1]
        self.assertEqual(adapter.pedestrian_source(), foot)
        for broken in (near, prefix, foot + foot, foot[:foot.rindex('}')].rstrip(),
                       prefix + '/* bool UBakuHelp::QalaFootAhead(' + ahead + ' */'):
            (self.root / 'QalaFoot.inl').write_text(broken, encoding='utf8')
            with self.subTest(length=len(broken)), patch.object(adapter, 'base', self.root):
                with self.assertRaisesRegex(ValueError, 'QalaFoot.inl'):
                    adapter.pedestrian_source()

    def test_merge_failure_precedes_pack_request(self):
        with patch.object(city, 'validate', return_value=({}, {})), patch.object(
                city, 'compose_files', side_effect=ValueError('bad target')):
            with self.assertRaisesRegex(ValueError, 'bad target'):
                self.attempt()
        self.source.assert_called_once()


if __name__ == '__main__':
    unittest.main()
