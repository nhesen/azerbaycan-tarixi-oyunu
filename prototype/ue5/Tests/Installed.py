"""Offline installation tests. Run with a local, pinned developer checkout.

All map files and engine templates are intentionally synthetic. The real HTTP
client, archive downloads, Unreal Editor and game executable are never used.
"""
from contextlib import redirect_stdout
import hashlib
import io
import json
import os
from pathlib import Path
import shutil
import sys
import tarfile
import tempfile
import unittest
from unittest.mock import Mock, patch
from Readiness import make_fixture

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT / 'UE_Baki'))
import install_city as city


def marker(path):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(bytes.fromhex('c1832a9e') + b'LAYOUT TEST ONLY' * 10)


def hashes(base):
    return {p.relative_to(base): hashlib.sha256(p.read_bytes()).digest()
            for p in base.rglob('*') if p.is_file()}


class Install(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.source, _ = city.validate(REFERENCE)

    def setUp(self):
        area = tempfile.TemporaryDirectory()
        self.addCleanup(area.cleanup)
        self.project = Path(area.name) / 'Test Qala'
        self.root = self.project / 'UE_Baki'
        self.cache = self.root / '.cache-city'
        self.output = self.root / 'Runtime'
        self.pinned = self.cache / city.lock['commit']
        self.cache.mkdir(parents=True)
        (self.cache / 'keep').write_bytes(b'untouched')
        self.engine = Path(area.name) / 'UE 5.8'
        version = self.engine / 'Engine/Build/Build.version'
        version.parent.mkdir(parents=True)
        version.write_bytes(b'{"MajorVersion":5,"MinorVersion":8}')
        layout = city.templates(self.engine, self.root / 'Absent')
        for folder in layout.values():
            marker(folder / 'Sample.uasset')
        self.mode = layout['VehicleTemplate'] / 'Blueprints/BP_VehicleAdvGameMode.uasset'
        marker(self.mode)
        self.engine_before = hashes(self.engine)
        self.free = shutil.disk_usage(self.root)._replace(free=200 * city.GIB)
        net = patch('urllib.request.urlopen', side_effect=self.local_file)
        self.http = net.start()
        self.addCleanup(net.stop)
        self.install = Mock(side_effect=self.fixture)
        self.bad_code = False

    def local_file(self, url, **kwargs):
        prefix = 'https://raw.githubusercontent.com/orzazade/baku-drive/' + city.lock['commit'] + '/unreal/'
        self.assertTrue(url.startswith(prefix), url)
        key = url[len(prefix):]
        return io.BytesIO(b'wrong' if self.bad_code and key == 'BakuDrive.uproject' else self.source[key])

    def fixture(self, cache, dev):
        self.assertEqual(cache, self.cache)
        self.stage = dev / 'unreal/Content'
        make_fixture(self.stage)
        for level in ['Baku', 'Ground_0', 'Ground_1']:
            marker(self.stage / 'City' / (level + '.umap'))
        self.original = hashes(self.stage)

    def prepare(self, *, low_disk=False):
        with patch.object(shutil, 'disk_usage', return_value=self.free), redirect_stdout(io.StringIO()):
            return city.prepare(self.root, self.engine, self.cache, self.output, self.install, low_disk=low_disk)

    def tearDown(self):
        self.assertEqual((self.cache / 'keep').read_bytes(), b'untouched')
        self.assertFalse(list(self.root.glob('CityTemp-*')))
        self.assertFalse(list(self.root.glob('Combined-*')))

    def test_no_space(self):
        self.free = self.free._replace(free=0)
        with self.assertRaises(OSError):
            self.prepare()
        self.http.assert_not_called()
        self.install.assert_not_called()
        self.assertFalse(self.output.exists())

    def test_disk_estimates(self):
        self.assertEqual(city.required_bytes(self.cache), 52_055_420_928)
        self.assertEqual(city.required_bytes(self.cache,low_disk=True), 34_462_455_808)
        self.assertEqual(city.required_bytes(self.cache,low_disk=True,copied_bytes=5*city.GIB),
                         34_462_455_808+city.GIB)
        # Synthetic sizes only. Account for complete files, leave partial files out.
        manifest={'models':[{'name':'m','size':42}], 'city':[{'name':'c','size':71}]}
        with patch.object(city.packs,'manifest',return_value=manifest):
            (self.cache/'c').write_bytes(bytes(71))
            (self.cache/'m.part').write_bytes(bytes(39))
            self.assertEqual(city.required_bytes(self.cache,low_disk=True),12*city.GIB+113+42)
            (self.cache/'m').write_bytes(bytes(42))
            self.assertEqual(city.required_bytes(self.cache,low_disk=True),12*city.GIB+113)

    def test_low_disk_space_and_link_checks_before_download(self):
        self.free=self.free._replace(free=city.required_bytes(self.cache,low_disk=True)-1)
        with self.assertRaisesRegex(OSError,'34462455808'):
            self.prepare(low_disk=True)
        self.free=self.free._replace(free=self.free.free+1)
        with self.assertRaisesRegex(OSError,'52055420928'):
            self.prepare()
        with patch.object(os,'link',side_effect=OSError('unsupported')):
            with self.assertRaisesRegex(OSError,'NTFS'):
                self.prepare(low_disk=True)
        self.http.assert_not_called()
        self.install.assert_not_called()
        self.assertFalse(self.output.exists())

    def test_normal_mode_requires_hardlinks_before_transfers(self):
        self.free=self.free._replace(free=city.required_bytes(self.cache))
        with patch.object(os,'link',side_effect=OSError('unsupported')):
            with self.assertRaisesRegex(OSError,'NTFS'):
                self.prepare()
        self.http.assert_not_called()
        self.install.assert_not_called()
        self.assertFalse(self.output.exists())

    def split_release(self):
        # Eleven tiny uncompressed tar parts, the real locked source and the
        # same transfer, unpack, verify and link paths used by the CLI.
        self.stage_project()
        self.fixture(self.cache, self.project/'Synthetic')
        manifest,blobs={},{}
        for name,count in [('models',3),('city',8)]:
            manifest[name]=[]
            buffer=io.BytesIO()
            with tarfile.open(fileobj=buffer,mode='w') as tar:
                for rel in sorted(self.original):
                    if (rel.parts[0]=='City')!=(name=='city'):
                        continue
                    arcname=rel if name=='city' else Path('unreal/Content')/rel
                    tar.add(self.stage/rel,arcname=arcname.as_posix())
            raw=buffer.getvalue()
            for i in range(count):
                piece=name+'.tar.'+chr(97+i)
                chunk=raw[i*len(raw)//count:(i+1)*len(raw)//count]
                blobs[piece]=chunk
                manifest[name].append(dict(name=piece,size=len(chunk),id=1,
                    sha256=hashlib.sha256(chunk).hexdigest()))
        return manifest, blobs

    def test_offline_parts_from_separate_volume(self):
        manifest, blobs = self.split_release()
        archives = self.project.parent / 'Bakı' / 'target' / 'packs'
        archives.mkdir(parents=True)
        for name, data in blobs.items():
            (archives / name).write_bytes(data)
        release = hashes(archives)
        native = self.project.parent / 'Combined source'
        (self.project / 'Tests').mkdir()
        shutil.copyfile(PROJECT / 'Tests/CityRun.py', self.project / 'Tests/CityRun.py')
        source = REFERENCE.parent if REFERENCE.name == 'unreal' else REFERENCE
        with redirect_stdout(io.StringIO()):
            city.native_project.export(self.project, REFERENCE, native)
        self.http.side_effect = AssertionError('HTTP source request')
        with patch.object(city.packs, 'manifest', return_value=manifest), \
                patch.object(shutil, 'disk_usage', return_value=self.free), \
                patch.object(city.packs, '_part', side_effect=AssertionError('HTTP pack request')), \
                redirect_stdout(io.StringIO()):
            for name, project, options in (
                    ('checkout', self.project, ['--source', str(source)]),
                    ('native', native, [])):
                destination = self.project.parent / name
                runtime = destination / 'Runtime'
                with self.subTest(name=name), patch.object(city, 'base', project / 'UE_Baki'):
                    command = ['--engine', str(self.engine), '--storage', str(destination),
                               '--offline-packs', str(archives)]
                    if name == 'checkout':
                        with self.assertRaises(SystemExit):
                            city.main(command)  # Do not fetch missing source code.
                        self.assertFalse(destination.exists())
                    city.main(command + options)
                    city.main(['--check', '--storage', str(destination)])
                    self.assertEqual(hashes(archives), release)
                    self.assertEqual(hashes(self.engine), self.engine_before)
                    self.assertEqual(list(destination.iterdir()), [runtime])
                    self.assertTrue((runtime / 'Source/BakuDrive/BakuDrive.cpp').is_file())
                    for rel, digest in self.original.items():
                        self.assertEqual(hashlib.sha256((runtime / 'Content' / rel).read_bytes()).digest(),
                                         digest)
        self.http.assert_not_called()

    def test_low_disk_end_to_end(self):
        manifest, blobs = self.split_release()
        def download(partial,row,url):
            self.assertEqual(list(partial.parent.iterdir()),[])
            partial.write_bytes(blobs.pop(row['name']))
        self.install=city.packs.install
        with patch.object(city.packs,'manifest',return_value=manifest), patch.object(
                city.packs,'_download',side_effect=download):
            self.assertEqual(self.prepare(low_disk=True),2)
        self.assertFalse(blobs)
        self.assertEqual({p.name for p in self.cache.iterdir()},{'keep',city.lock['commit']})
        for rel,digest in self.original.items():
            stored=self.output/'Content'/rel
            self.assertEqual(hashlib.sha256(stored.read_bytes()).digest(),digest)
            self.assertEqual(stored.stat().st_nlink,1)
        with redirect_stdout(io.StringIO()):
            city.check(self.output)

    def test_missing_engine_template(self):
        self.mode.unlink()
        with self.assertRaises(FileNotFoundError):
            self.prepare()
        self.http.assert_not_called()
        self.install.assert_not_called()

    def test_modified_source_response(self):
        self.stage_project()
        self.bad_code = True
        with self.assertRaises(ValueError):
            self.prepare()
        self.install.assert_not_called()
        self.assertFalse(self.pinned.exists())
        self.assertFalse(self.output.exists())

    def test_modified_cache(self):
        self.stage_project()
        city.mirror_files(self.pinned, self.source)
        changed = self.pinned / 'BakuDrive.uproject'
        changed.write_bytes(b'local edit')
        with self.assertRaises(ValueError):
            self.prepare()
        self.http.assert_not_called()
        self.install.assert_not_called()
        self.assertEqual(changed.read_bytes(), b'local edit')

    def test_unsafe_pedestrian_layer(self):
        self.stage_project()

        def invalid_walk(cache, dev):
            self.fixture(cache, dev)
            path = self.stage / 'City/Data/walks.bin'
            # A correct header and payload size with NaN at the last spot.
            path.write_bytes(path.read_bytes()[:-4] + bytes.fromhex('0000c07f'))

        self.install.side_effect = invalid_walk
        with self.assertRaisesRegex(ValueError, 'walks.bin'):
            self.prepare()
        self.assertFalse(self.output.exists())

    def test_invalid_local_metro_door(self):
        self.stage_project()

        def bad_gate(cache, dev):
            self.fixture(cache, dev)
            path = self.stage / 'Metro/Data/metro.json'
            data = json.loads(path.read_bytes())
            data['gates'][0]['door'] = len(data['stations'][0]['inside']['doors'])
            path.write_text(json.dumps(data))

        self.install.side_effect = bad_gate
        with self.assertRaisesRegex(ValueError, 'qapı indeksi'):
            self.prepare()
        self.assertFalse(self.output.exists())

    def test_bad_dependency(self):
        self.stage_project()
        def incomplete(cache, dev):
            self.fixture(cache, dev)
            (self.stage / 'Metro/Data/metro.json').write_bytes(b'{}')

        self.install.side_effect = incomplete
        with self.assertRaisesRegex(ValueError, 'metro.json'):
            self.prepare()
        self.assertFalse(self.stage.exists())
        self.assertFalse(self.output.exists())

    def stage_project(self):
        # Use the real Qala configuration and code with tiny stand-ins for its large binary inputs.
        for path in PROJECT.iterdir():
            if path.is_file():
                shutil.copyfile(path, self.project / path.name)
        for directory in ('Config', 'Source', 'Notices', 'Atlas'):
            if (PROJECT / directory).is_dir():
                shutil.copytree(PROJECT / directory, self.project / directory)
        from Preflight import stage_inputs
        stage_inputs(self.project)

    def test_offline_map_update(self):
        self.stage_project()
        self.prepare()
        self.http.reset_mock()
        self.install.reset_mock()
        shutil.rmtree(self.pinned)
        original = hashes(self.output)
        folder = self.output / 'Atlas'
        for name in ('City3D.js', 'Landmarks.js'):
            (folder / name).write_bytes(b'// previous edition')
        old = hashes(folder)
        text = io.StringIO()
        with redirect_stdout(text):
            city.check(self.output)
        self.assertIn('--refresh-atlas', text.getvalue())
        self.assertEqual(hashes(folder), old)
        backup = city.refresh_atlas(self.output)
        self.assertEqual(hashes(backup), old)
        self.assertEqual(hashes(self.output), original)
        self.assertIsNone(city.refresh_atlas(self.output))
        self.assertEqual(len(list(self.root.glob('Qala-map-*'))), 1)
        self.http.assert_not_called()
        self.install.assert_not_called()

    def test_map_update_requires_active_scripts_in_order(self):
        self.stage_project()
        self.prepare()
        page = self.project / 'Atlas/Baki.html'
        html = page.read_bytes()
        data = b'<script src="Data.js"></script>'
        passages = b'<script src="Passages.js"></script>'
        self.assertIn(data, html)
        before = hashes(self.output)
        for case, broken in (
                ('comment', html.replace(data, b'<!--' + data + b'-->')),
                ('late', html.replace(data, b'') + data),
                ('duplicate', html + b"<SCRIPT SRC='Data.js'></SCRIPT>"),
                ('async', html.replace(passages, b'<script async src="Passages.js"></script>')),
                ('inert', html.replace(data, b'<template>' + data + b'</template>'))):
            with self.subTest(case=case):
                page.write_bytes(broken)
                with self.assertRaisesRegex(ValueError, 'Baki.html'):
                    city.refresh_atlas(self.output)
                self.assertEqual(hashes(self.output), before)
        page.write_bytes(html + b'<!--' + data + b'-->')
        city.refresh_atlas(self.output)
        self.assertEqual((self.output / 'Atlas/Baki.html').read_bytes(), page.read_bytes())

    def test_map_update_guards(self):
        self.stage_project()
        self.prepare()
        folder = self.output / 'Atlas'
        local = self.project / 'Atlas'
        (folder / 'Landmarks.js').write_bytes(b'// local edition')
        before = hashes(self.output)
        html = (local / 'Baki.html').read_bytes()
        (local / 'Baki.html').write_bytes(html.replace(b'Passages.js', b'unknown.js'))
        with self.assertRaisesRegex(ValueError, 'Passages.js'):
            city.refresh_atlas(self.output)
        (local / 'Baki.html').write_bytes(html)
        extra = folder / 'UserFile'
        extra.write_bytes(b'untouched')
        with self.assertRaisesRegex(ValueError, 'UserFile'):
            city.refresh_atlas(self.output)
        self.assertEqual(extra.read_bytes(), b'untouched')
        extra.unlink()
        rename = Path.rename

        def deny_stage(path, dest):
            if path.parent.name.startswith('Atlas-stage-'):
                raise PermissionError('locked')
            return rename(path, dest)

        with patch.object(Path, 'rename', deny_stage), self.assertRaises(PermissionError):
            city.refresh_atlas(self.output)
        self.assertEqual(hashes(self.output), before)
        self.assertFalse(list(self.root.glob('Atlas-stage-*')))

    def test_installed_enhanced_input(self):
        self.stage_project()
        self.prepare()
        path = self.output / 'Config/DefaultInput.ini'
        original = path.read_text(encoding='utf-8-sig')
        self.http.reset_mock()
        shutil.rmtree(self.pinned)
        path.unlink()
        with redirect_stdout(io.StringIO()):
            with self.assertRaisesRegex(FileNotFoundError, 'DefaultInput.ini'):
                city.check(self.output)
            for broken in ('', original.replace('EnhancedPlayerInput', 'PlayerInput'),
                           original.replace('EnhancedInputComponent', 'InputComponent'),
                           original.replace('Engine.InputSettings', 'Elsewhere')):
                with self.subTest(size=len(broken)), self.assertRaisesRegex(ValueError, 'DefaultInput.ini'):
                    path.write_text(broken, encoding='utf-8')
                    city.check(self.output)
            # Preserve local axis tuning and repeated UE array entries.
            custom = original.replace('Sensitivity=0.070000', 'Sensitivity=0.090000')
            path.write_bytes(custom.replace('\n', '\r\n').encode('utf-8-sig'))
            city.check(self.output)
            self.assertEqual(path.read_text(encoding='utf-8-sig'), custom)
        self.http.assert_not_called()

    def test_startup_config(self):
        self.stage_project()
        self.prepare()
        path = self.output / 'Config/DefaultEngine.ini'
        saved = path.read_text(encoding='utf-8')
        section = '[/Script/EngineSettings.GameMapsSettings]'
        entry = 'GameDefaultMap=/Engine/Maps/Entry'
        mode = 'GlobalDefaultGameMode=/Script/QalaQapisi.QalaGameMode'
        self.assertIn(entry, saved)
        self.assertIn(mode, saved)
        self.http.reset_mock()
        shutil.rmtree(self.pinned)
        for key, broken in [
                ('GameDefaultMap', saved.replace(entry, 'GameDefaultMap=/Game/City/Baku.Baku')),
                ('EditorStartupMap', saved.replace('EditorStartupMap=', ';EditorStartupMap=')),
                ('GlobalDefaultGameMode', saved.replace(mode, 'GlobalDefaultGameMode=None')),
                ('GameDefaultMap', saved + '\n' + section + '\ngamedefaultmap = /Game/City/Baku.Baku\n'),
                ('GameDefaultMap', saved.replace(entry, '') + '\n[Elsewhere]\n' + entry + '\n')]:
            with self.subTest(key=key), redirect_stdout(io.StringIO()):
                path.write_text(broken, encoding='utf8')
                with self.assertRaisesRegex(ValueError, key):
                    city.check(self.output)
                self.assertEqual(path.read_text(encoding='utf8'), broken)
        # Unrelated settings and UE array syntax must remain valid.
        valid = saved + '\n[Elsewhere]\n' + entry + '\n+Paths=X\n+Paths=Y\n'
        path.write_bytes(valid.replace('\n', '\r\n').encode('utf-8-sig'))
        with redirect_stdout(io.StringIO()):
            city.check(self.output)
        self.http.assert_not_called()

    def test_vehicle_blueprint_redirects(self):
        self.stage_project()
        self.prepare()
        path = self.output / 'Config/DefaultEngine.ini'
        original = path.read_text(encoding='utf8')
        rows = [s for s in original.splitlines() if s.startswith('+') and '/Script/TP_VehicleAdv' in s]
        self.assertEqual(len(rows), 10)
        self.http.reset_mock()
        shutil.rmtree(self.pinned)
        # A stamped installation should detect a broken parent reference even
        # if the local Baku Drive checkout and source cache have been removed.
        with redirect_stdout(io.StringIO()):
            for row in rows:
                key, value = row[1:].split('=', 1)
                wrong = row.replace('/Script/BakuDrive', '/Script/Missing')
                for defect in (';' + row, wrong, row + '\n' + wrong,
                               row.replace(',NewName', ' NewName'),
                               row.replace(',NewName', ',NewName="Other",NewName'),
                               row + '\n-' + key + '=' + value, row + '\n!' + key + '=ClearArray'):
                    with self.subTest(row=row, defect=defect):
                        text = original.replace(row, defect)
                        path.write_text(text, encoding='utf8')
                        with self.assertRaisesRegex(ValueError, 'CoreRedirects'):
                            city.check(self.output)
                        self.assertEqual(path.read_text(encoding='utf8'), text)
            path.write_text(original.replace('[CoreRedirects]', '[Elsewhere]'), encoding='utf8')
            with self.assertRaisesRegex(ValueError, 'CoreRedirects'):
                city.check(self.output)
            extra = '\n[CoreRedirects]\n+ClassRedirects=(OldName="A",NewName="B")\n'
            valid = original.replace('NewName=', ' NewName = ') + extra + '[Elsewhere]\n!ClassRedirects=ClearArray\n'
            path.write_bytes(valid.replace('\n', '\r\n').encode('utf-8-sig'))
            city.check(self.output)
        self.http.assert_not_called()

    def test_local_code_preflight_without_packages(self):
        self.stage_project()
        local = self.root / 'Baku Drive'
        city.mirror_files(local / 'unreal', self.source)
        before = hashes(self.project)
        for folder in (local, local / 'unreal'):
            with self.subTest(folder=folder):
                self.assertEqual(city.preflight_source(self.project, folder), 171)
        self.assertEqual(hashes(self.project), before)
        gameplay = local / 'unreal/Source/BakuDrive/BakuDrivePawn.cpp'
        gameplay.write_bytes(b'incomplete')
        with self.assertRaisesRegex(ValueError, 'BakuDrivePawn.cpp'):
            city.preflight_source(self.project, local)
        self.assertFalse(self.output.exists())
        self.http.assert_not_called()
        self.install.assert_not_called()

    def test_explicit_desktop_platforms(self):
        self.stage_project()
        self.prepare()
        path = self.output / 'QalaQapisi.uproject'
        original = path.read_bytes()
        self.http.reset_mock()
        for name in ('QalaQapisi', 'BakuDrive', 'ChaosVehiclesPlugin'):
            cfg = json.loads(original)
            entry = next(e for e in cfg['Modules'] + cfg['Plugins'] if e['Name'] == name)
            entry['HasExplicitPlatforms'] = True
            with self.subTest(name=name), redirect_stdout(io.StringIO()):
                for fields in ({}, {'PlatformAllowList': []}):
                    entry.update(fields)
                    path.write_text(json.dumps(cfg))
                    with self.subTest(fields=fields), self.assertRaisesRegex(ValueError, name):
                        city.check(self.output)
                entry['HasExplicitPlatforms'] = False
                path.write_text(json.dumps(cfg))
                city.check(self.output)
                entry.update(HasExplicitPlatforms=True, PlatformAllowList=['Win64', 'Mac'])
                if name == 'ChaosVehiclesPlugin':
                    entry['SupportedTargetPlatforms'] = ['Win64', 'Mac']
                path.write_text(json.dumps(cfg))
                city.check(self.output)
        self.http.assert_not_called()

    def test_game_modules_and_plugins(self):
        self.stage_project()
        self.prepare()
        self.http.reset_mock()
        for folder, check in [(self.project, lambda: city.preflight_source(self.project, REFERENCE)),
                              (self.output, lambda: city.check(self.output))]:
            path = folder / 'QalaQapisi.uproject'
            original = path.read_bytes()
            for name, field, value in [
                ('QalaQapisi', 'Type', 'Editor'),
                ('BakuDrive', 'Type', 'Editor'),
                ('BakuDrive', 'LoadingPhase', 'None'),
                ('QalaQapisi', 'LoadingPhase', 'None'),
                ('BakuDrive', 'LoadingPhase', 'INVALID'),
                ('PythonScriptPlugin', 'PlatformDenyList', ['Win64','Mac']),
                ('PythonScriptPlugin', 'SupportedTargetPlatforms', ['Android']),
                ('EditorScriptingUtilities', 'PlatformAllowList', ['Linux']),
                ('ChaosVehiclesPlugin', 'TargetConfigurationDenyList', ['Development']),
                ('ProceduralMeshComponent', 'TargetConfigurationAllowList', ['Shipping']),
                ('PythonScriptPlugin', 'TargetDenyList', [False]),
                ('PythonScriptPlugin', 'Enabled', False),
                ('EditorScriptingUtilities', 'TargetDenyList', ['Editor']),
                ('ProceduralMeshComponent', 'Enabled', False),
                ('EnhancedInput', 'Enabled', False),
                ('ChaosVehiclesPlugin', 'Enabled', False),
                ('ChaosVehiclesPlugin', 'TargetAllowList', ['Editor']),
            ]:
                cfg = json.loads(original)
                entries = cfg['Modules'] if field in ('Type', 'LoadingPhase') else cfg['Plugins']
                entry = next((item for item in entries if item['Name'] == name), None)
                if entry is None:
                    entry = {'Name': name, 'Enabled': True}
                    entries.append(entry)
                entry[field] = value
                path.write_text(json.dumps(cfg))
                with self.subTest(folder=folder, name=name, field=field), self.assertRaisesRegex(ValueError, name):
                    check()
                path.write_bytes(original)
        self.http.assert_not_called()

    def test_city_packaging_section_boundary(self):
        self.stage_project()
        path = self.project / 'Config/DefaultGame.ini'
        original = path.read_bytes()
        tail = b'[Unrelated]\nFlag=True\n'
        path.write_bytes(original + tail)
        self.prepare()
        contents = (self.output / 'Config/DefaultGame.ini').read_bytes()
        self.assertTrue(contents.endswith(tail))
        self.assertEqual(contents.count(city.CITY_MODE_COOK), 1)
        self.assertIn(city.CITY_MODE_COOK, contents.split(tail)[0])
        path.write_bytes(tail)
        with self.assertRaisesRegex(ValueError, 'packaging'):
            city.preflight_source(self.project, REFERENCE)

    def test_offline_packaging_upgrade(self):
        self.stage_project()
        self.prepare()
        self.http.reset_mock()
        shutil.rmtree(self.pinned)
        path = self.output / 'Config/DefaultGame.ini'
        current = path.read_bytes()
        original = hashes(self.output)
        self.assertIsNone(city.refresh_packaging(self.output))
        legacy = current.removesuffix(city.CITY_MODE_COOK)
        edited = legacy + b'; local change\n'
        path.write_bytes(edited)
        with self.assertRaisesRegex(ValueError, 'DefaultGame.ini'):
            city.refresh_packaging(self.output)
        self.assertEqual(path.read_bytes(), edited)
        path.write_bytes(legacy)
        with patch.object(Path, 'replace', side_effect=PermissionError('busy')), self.assertRaises(PermissionError):
            city.refresh_packaging(self.output)
        self.assertEqual(path.read_bytes(), legacy)
        for newline in (b'\r\n', b'\n'):
            previous = legacy.replace(b'\n', newline)
            path.write_bytes(previous)
            backup = city.refresh_packaging(self.output)
            self.assertEqual(backup.read_bytes(), previous)
            self.assertEqual(path.read_bytes(), current.replace(b'\n', newline))
            self.assertIsNone(city.refresh_packaging(self.output))
        self.assertFalse(list(self.root.glob('Combined-cook-*')))
        self.assertEqual(hashes(self.output), original)
        self.http.assert_not_called()

    def test_city_rule_must_be_active_in_packaging(self):
        self.stage_project()
        self.prepare()
        self.http.reset_mock()
        path = self.output / 'Config/DefaultGame.ini'
        original = path.read_bytes()
        rule = city.CITY_MODE_COOK
        clear = b'!DirectoriesToAlwaysCook=ClearArray\n'
        remove = b'-' + rule[1:]
        for replacement, warn in [(b'[Other]\n' + rule, True), (rule + clear, True),
                                  (rule + remove, True), (rule + b'[Other]\n' + clear, False),
                                  (clear + rule, False), (rule + remove + rule, False),
                                  (b'  ' + rule.replace(b'=', b' = ', 1), False)]:
            with self.subTest(replacement=replacement), redirect_stdout(io.StringIO()) as messages:
                path.write_bytes(original.replace(rule, replacement))
                city.check(self.output)
                self.assertEqual('BP_VehicleAdvGameMode' in messages.getvalue(), warn)
        self.http.assert_not_called()

    def test_city_mode_packaging_and_legacy_config(self):
        self.stage_project()
        self.prepare()
        path = self.output / 'Config/DefaultGame.ini'
        rule = b'+DirectoriesToAlwaysCook=(Path="/Game/VehicleTemplate/Blueprints")\n'
        settings = path.read_bytes().split(b'[/Script/UnrealEd.ProjectPackagingSettings]')[1]
        self.assertEqual(settings.count(rule), 1)
        self.assertIn(b'+MapsToCook=(FilePath="/Game/City/Baku")', settings)
        self.assertIn(b'+MapsToCook=(FilePath="/Engine/Maps/Entry")', settings)
        # Source-only updates must preserve old config and refuse unrelated edits.
        old = path.read_bytes().replace(rule, b'')
        path.write_bytes(old)
        source = self.project / 'Source/QalaQapisi/QalaPlay.cpp'
        source.write_bytes(source.read_bytes() + b'\n// update\n')
        self.http.reset_mock()
        self.assertIsNotNone(city.refresh(self.output))
        self.assertEqual(path.read_bytes(), old)
        with redirect_stdout(io.StringIO()) as messages:
            city.check(self.output)
        self.assertIn('BP_VehicleAdvGameMode', messages.getvalue())
        modified = old + b'; local configuration\n'
        path.write_bytes(modified)
        with self.assertRaisesRegex(ValueError, 'DefaultGame.ini'):
            city.refresh(self.output)
        self.assertEqual(path.read_bytes(), modified)
        self.http.assert_not_called()

    def test_redirected_runtime_marker(self):
        self.stage_project()
        self.prepare()
        marker = self.output / 'Qala.source'
        external = self.root / 'external'
        try:
            external.symlink_to(marker)
        except OSError as error:
            self.skipTest(str(error))
        external.unlink()
        marker.rename(external)
        marker.symlink_to(external)
        before = hashes(self.output)
        for action in (city.check, city.refresh, city.refresh_atlas, city.refresh_packaging):
            with self.subTest(action=action.__name__), self.assertRaises(ValueError):
                action(self.output)
        self.assertEqual(hashes(self.output), before)

    def test_marker_changed_during_refresh(self):
        self.stage_project()
        self.prepare()
        marker = self.output / 'Qala.source'
        for module, action, relative in (
                ('runtime_source', city.refresh, 'Source/QalaQapisi/QalaPlay.cpp'),
                ('runtime_atlas', city.refresh_atlas, 'Atlas/City3D.js')):
            path = self.project / relative
            path.write_bytes(path.read_bytes() + b'\n// update\n')
            before = hashes(self.output / relative.split('/')[0])
            def change_pin(*args):
                city.mirror_files(*args)
                marker.write_bytes(b'other version')
            with self.subTest(module=module), patch(module + '.mirror_files', side_effect=change_pin):
                with self.assertRaises(ValueError):
                    action(self.output)
                self.assertEqual(hashes(self.output / relative.split('/')[0]), before)
            marker.write_text(city.lock['commit'], encoding='ascii')

    def test_source_refresh_offline(self):
        self.stage_project()
        self.prepare()
        self.http.reset_mock()
        self.install.reset_mock()
        before = hashes(self.output / 'Content')
        old = hashes(self.output / 'Source')
        src = 'Source/QalaQapisi/QalaPlay.cpp'
        path = self.project / src
        path.write_bytes(path.read_bytes() + b'\n// local project update\n')
        with self.assertRaisesRegex(ValueError, 'QalaPlay.cpp'):
            city.check(self.output)
        backup = city.refresh(self.output)
        self.assertEqual(hashes(backup), old)
        self.assertEqual((self.output / src).read_bytes(), path.read_bytes())
        self.assertEqual(hashes(self.output / 'Content'), before)
        self.assertIsNone(city.refresh(self.output))
        self.http.assert_not_called()
        self.install.assert_not_called()
        with redirect_stdout(io.StringIO()):
            city.check(self.output)

    def test_old_policy_with_matching_manifest_is_not_a_current_build(self):
        self.stage_project()
        self.prepare()
        self.http.reset_mock()
        self.install.reset_mock()
        policy = 'Source/BakuDrive/QalaPolicy.h'
        path = self.output / policy
        old = path.read_bytes().replace(b'BusesEnabled() { return false;',
                                        b'BusesEnabled() { return true;')
        path.write_bytes(old)
        stamp = self.output / 'Source/Qala-code.json'
        record = json.loads(stamp.read_bytes())
        record['files'][policy[7:]] = city.digest(old)
        stamp.write_text(json.dumps(record))
        with self.subTest('stamped'), self.assertRaisesRegex(ValueError, 'QalaPolicy.h'):
            city.check_source(self.output)
        # Migration must still accept the unedited previous build as input.
        backup = city.refresh(self.output)
        self.assertEqual((backup / 'BakuDrive/QalaPolicy.h').read_bytes(), old)
        city.check_source(self.output)
        # A self-consistent archive may still contain an obsolete policy.
        native = city.native_project
        files = city.compose_files(city.validate(REFERENCE)[1], self.project)
        del files['Source/Qala-code.json']
        files[policy] = old
        city.mirror_files(self.project, files)
        manifest = dict(upstream=city.lock['commit'], files=native.hashes(native.inventory(self.project)))
        (self.project / native.INDEX).write_text(json.dumps(manifest))
        before = hashes(self.output)
        with self.subTest('preflight'), self.assertRaisesRegex(ValueError, 'QalaPolicy.h'):
            city.preflight_source(self.project, REFERENCE)
        with self.subTest('refresh'), self.assertRaisesRegex(ValueError, 'QalaPolicy.h'):
            city.refresh(self.output)
        self.assertEqual(hashes(self.output), before)
        self.http.assert_not_called()
        self.install.assert_not_called()

    def test_broken_vehicle_policy_never_replaces_runtime(self):
        self.stage_project()
        self.prepare()
        self.http.reset_mock()
        self.install.reset_mock()
        before = hashes(self.output)
        for name in ('QalaFoot.inl', 'QalaPolicy.h'):
            shutil.copyfile(PROJECT / 'UE_Baki' / name, self.root / name)
        policy = self.root / 'QalaPolicy.h'
        valid = policy.read_bytes()
        with patch('adapter.base', self.root):
            for label, broken in [('empty', b''), ('truncated', valid.rstrip()[:-1]),
                                  ('buses', valid.replace(b'BusesEnabled() { return false;',
                                                          b'BusesEnabled() { return true;')),
                                  ('civilians', valid.replace(b'CiviliansEnabled() { return false;',
                                                              b'CiviliansEnabled() { return true;')),
                                  ('namespace', valid.replace(b'QalaCity', b'Wrong')),
                                  ('missing', valid.replace(b'EnoughSpace', b'Wrong')),
                                  ('comment', valid.replace(b'constexpr bool RemoveParking',
                                                            b'// constexpr bool RemoveParking'))]:
                policy.write_bytes(broken)
                with self.subTest(label=label):
                    with self.assertRaisesRegex(ValueError, 'QalaPolicy.h'):
                        city.preflight_source(self.project, REFERENCE)
                    with self.assertRaisesRegex(ValueError, 'QalaPolicy.h'):
                        city.refresh(self.output)
                    self.assertEqual(hashes(self.output), before)
            policy.write_bytes(valid.replace(b'\r\n', b'\n').replace(b'\n', b'\r\n'))
            self.assertIsNone(city.refresh(self.output))
        self.assertFalse(list(self.root.glob('Qala-build-*')))
        self.http.assert_not_called()
        self.install.assert_not_called()

    def test_incomplete_project_cannot_replace_working_runtime(self):
        self.stage_project()
        self.prepare()
        self.http.reset_mock()
        self.install.reset_mock()
        before = hashes(self.output)
        for name, broken in [
                ('QalaQapisi/QalaPlay.cpp', None),
                ('QalaQapisiEditor.Target.cs', None),
                ('QalaQapisi/QalaStage.h', b''),
                ('QalaQapisi/QalaMesh.h', b'version https://git-lfs.github.com/spec/v1\n')]:
            path = self.project / 'Source' / name
            old = path.read_bytes()
            with self.subTest(name=name):
                try:
                    if broken is None:
                        path.unlink()
                    else:
                        path.write_bytes(broken)
                    with self.assertRaisesRegex((FileNotFoundError, ValueError), path.name):
                        city.refresh(self.output)
                finally:
                    path.write_bytes(old)
                self.assertEqual(hashes(self.output), before)
        self.assertFalse(list(self.root.glob('Qala-build-*')))
        self.assertIsNone(city.refresh(self.output))
        self.http.assert_not_called()
        self.install.assert_not_called()

    def test_reject_changed_or_missing_city_code(self):
        self.stage_project()
        self.prepare()
        for name in ('BakuHelp.cpp', 'BakuDrivePawn.cpp', 'BakuDrivePawn.h', 'BakuWalker.cpp', 'BakuTraffic.cpp'):
            path = self.output / 'Source/BakuDrive' / name
            old = path.read_bytes()
            for bad in (b'// local changes', None):
                with self.subTest(name=name, broken=bad):
                    if bad:
                        path.write_bytes(bad)
                    else:
                        path.unlink()
                    with self.assertRaisesRegex(ValueError, name):
                        city.check(self.output)
                    with self.assertRaisesRegex(ValueError, name):
                        city.refresh(self.output)
                    self.assertEqual(path.read_bytes() if path.exists() else None, bad)
                    path.write_bytes(old)
        self.assertFalse(list(self.root.glob('Qala-build-*')))

    def test_legacy_source_guard(self):
        self.stage_project()
        self.prepare()
        (self.output / 'Source/Qala-code.json').unlink()
        self.http.reset_mock()
        with redirect_stdout(io.StringIO()):
            city.check(self.output)
        path = self.output / 'Source/BakuDrive/BakuHelp.cpp'
        old = path.read_bytes()
        path.write_bytes(old + b'\n// user changes')
        with self.assertRaisesRegex(ValueError, 'BakuHelp.cpp'):
            city.check(self.output)
        with self.assertRaisesRegex(ValueError, 'BakuHelp.cpp'):
            city.refresh(self.output)
        path.write_bytes(old)
        shutil.rmtree(self.pinned)
        with self.assertRaises(FileNotFoundError):
            city.refresh(self.output)
        backup = city.refresh(self.output, REFERENCE)
        self.assertEqual((backup / 'BakuDrive/BakuHelp.cpp').read_bytes(), old)
        with redirect_stdout(io.StringIO()):
            city.check(self.output)
        self.http.assert_not_called()

    def test_legacy_map_upgrade_keeps_local_changes_safe(self):
        self.stage_project()
        self.prepare()
        self.http.reset_mock()
        (self.output / 'Source/Qala-code.json').unlink()
        relative = 'BakuDrive/BakuMap.cpp'
        path = self.output / 'Source' / relative
        fresh = path.read_bytes()
        original = self.source['Source/' + relative]
        self.assertNotIn(b'Traffic->OwnCar()', fresh)
        self.assertIn(b'Traffic->OwnCar()', original)
        edited = original + b'\n// local map edit\n'
        path.write_bytes(edited)
        with self.assertRaisesRegex(ValueError, 'BakuMap.cpp'):
            city.refresh(self.output)
        self.assertEqual(path.read_bytes(), edited)
        path.write_bytes(original)
        people = 'BakuDrive/BakuPeople.cpp'
        crowd = self.output / 'Source' / people
        original_crowd = self.source['Source/' + people]
        crowd.write_bytes(original_crowd + b'\n// local crowd edit\n')
        with self.assertRaisesRegex(ValueError, 'BakuPeople.cpp'):
            city.refresh(self.output)
        crowd.write_bytes(original_crowd)
        backup = city.refresh(self.output)
        self.assertIn(b'Noise = Here;', crowd.read_bytes())
        self.assertEqual((backup / people).read_bytes(), original_crowd)
        self.assertEqual((backup / relative).read_bytes(), original)
        self.assertEqual(path.read_bytes(), fresh)
        self.assertIsNone(city.refresh(self.output))
        self.http.assert_not_called()

    def test_source_publish_failure(self):
        self.stage_project()
        self.prepare()
        prior = hashes(self.output)
        src = self.project / 'Source/QalaQapisi/QalaStage.h'
        src.write_bytes(src.read_bytes() + b'\n// new\n')
        rename = Path.rename

        def busy(path, target):
            if path.parent.name.startswith('Combined-'):
                raise OSError('simulated lock')
            return rename(path, target)

        with patch.object(Path, 'rename', busy), self.assertRaisesRegex(OSError, 'simulated lock'):
            city.refresh(self.output)
        self.assertEqual(hashes(self.output), prior)

    def test_assembly(self):
        self.stage_project()
        # Fail after one link. A partial project must not survive, and the verified
        # source cache must remain reusable without any more HTTP requests.
        real_link = os.link
        linked = []

        def broken_link(src, dst, **kwargs):
            if Path(src).name=='probe':
                return real_link(src,dst,**kwargs)
            if linked:
                raise OSError('simulated link error')
            real_link(src, dst, **kwargs)
            linked.append(Path(dst))

        with patch.object(os, 'link', side_effect=broken_link):
            with self.assertRaisesRegex(OSError, 'simulated link error'):
                self.prepare()
        self.assertTrue(linked and not linked[0].exists())
        self.assertFalse(self.output.exists())
        self.assertFalse(self.stage.exists())
        self.assertGreater(self.http.call_count, 0)
        self.http.reset_mock()
        pinned_before = hashes(self.pinned)
        with patch.object(os, 'link', wraps=real_link) as links:
            self.assertEqual(self.prepare(), 2)
        self.http.assert_not_called()
        self.assertGreaterEqual(links.call_count, len(self.original))
        self.assertFalse(self.stage.exists())
        self.assertEqual(hashes(self.engine), self.engine_before)
        self.assertEqual(hashes(self.pinned), pinned_before)
        result = self.output / 'Content'
        for path, digest in self.original.items():
            stored = result / path
            self.assertEqual(hashlib.sha256(stored.read_bytes()).digest(), digest)
            self.assertEqual(stored.stat().st_nlink, 1)
        game = json.loads((self.output / 'QalaQapisi.uproject').read_bytes())
        self.assertEqual([item['Name'] for item in game['Modules']], ['QalaQapisi', 'BakuDrive'])
        self.assertTrue((self.output / 'Baslat.cmd').is_file())
        self.assertTrue((result / 'Scene/rider.qgm').is_file())
        self.assertTrue((result / 'Characters/Mannequins/Sample.uasset').is_file())
        self.assertFalse(os.path.samefile(self.mode, result / 'VehicleTemplate/Blueprints' / self.mode.name))
        with redirect_stdout(io.StringIO()):
            city.check(self.output)
        (self.output / 'LocalEdit').write_bytes(b'keep me')
        prior = hashes(self.output)
        with self.assertRaises(FileExistsError):
            self.prepare()
        self.assertEqual(hashes(self.output), prior)
        (self.output / 'Qala.source').write_bytes(b'wrong source')
        with self.assertRaises(ValueError):
            city.check(self.output)


if __name__ == '__main__':
    REFERENCE = Path(sys.argv.pop(1)).resolve()
    if (REFERENCE / 'unreal/BakuDrive.uproject').is_file():
        REFERENCE /= 'unreal'
    unittest.main()
