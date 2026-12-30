"""Full source + synthetic UE templates and city. No network, Editor or real map."""
from contextlib import redirect_stdout
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import Mock, patch

import Installed
from Installed import city, hashes, PROJECT
import native_project
import windows_city


class Native(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        data = tempfile.TemporaryDirectory()
        cls.addClassCleanup(data.cleanup)
        cls.project = Path(data.name) / 'Bakı PC'
        native_project.export(PROJECT, REFERENCE, cls.project)
        cls.original, overlay = city.validate(REFERENCE)
        cls.merged = city.compose_files(overlay, PROJECT)
        cls.src = cls.project / 'UE_Baki'

    def setUp(self):
        env = self.env = Installed.Install()
        self.addCleanup(env.doCleanups)
        env.setUp()
        self.addCleanup(env.tearDown)
        self.disk = env.root.parent.parent / 'Digər disk' / 'Şəhər'
        self.runtime = self.disk / 'Runtime'
        self.run = Mock()
        self.calls = []

        def install(cache, dev, *, low_disk=False):
            self.calls.append(low_disk)
            env.fixture(env.cache, dev)

        env.http.side_effect = AssertionError('unexpected source download')
        for mock in (patch.object(city, 'base', self.src),
                     patch.object(city.packs, 'install', side_effect=install),
                     patch.object(shutil, 'disk_usage', return_value=env.free)):
            mock.start()
            self.addCleanup(mock.stop)

    def launch(self, *answers, source=None, archives=None):
        options = iter(answers)
        with redirect_stdout(io.StringIO()):
            windows_city.start(self.env.engine, self.disk, source=source, archives=archives,
                               ask=lambda prompt: next(options), run=self.run)

    def command(self, *args):
        return subprocess.run([sys.executable, '-B', str(self.src / 'install_city.py'), *args],
                              cwd=self.project, capture_output=True, text=True, check=True)

    def test_export(self):
        self.command('--preflight')
        self.assertEqual(list(self.project.glob('*.uproject')), [self.project / 'QalaQapisi.uproject'])
        for name, data in self.merged.items():
            if name != 'Source/Qala-code.json':
                self.assertEqual((self.project / name).read_bytes(), data, name)
        self.assertEqual(hashes(self.project/'Tools/SourceArt'), hashes(PROJECT/'Tools/SourceArt'))
        self.assertEqual(hashes(self.project/'Tools/Worlds'), hashes(PROJECT/'Tools/Worlds'))
        self.assertEqual(hashes(self.project/'Atlas'), hashes(PROJECT/'Atlas'))
        for name in ('Baslat.cmd', 'Baki-Tam.cmd'):
            self.assertNotIn(b'-ResX=1280', (self.project/name).read_bytes())
        self.assertIn(b'People->Player()', self.merged['Source/BakuDrive/BakuDrivePawn.cpp'])
        rules = self.merged['Source/QalaQapisi/QalaQapisi.Build.cs'].decode()
        for file in (self.project/'Atlas').iterdir():
            self.assertIn(f'/Atlas/{file.name}", StagedFileType.NonUFS', rules)
        cfg = json.loads(self.merged['QalaQapisi.uproject'])
        self.assertEqual(cfg['EngineAssociation'], '5.8')
        self.assertEqual([m['Name'] for m in cfg['Modules']], ['QalaQapisi', 'BakuDrive'])
        self.assertFalse(list(self.project.rglob('*.uasset')))
        with self.assertRaises(FileExistsError):
            native_project.export(PROJECT, REFERENCE, self.project)

    def test_install_reopen_and_local_refresh(self):
        self.launch('Y', '')
        self.assertEqual(self.calls, [False])
        self.run.assert_called_with(self.runtime, self.env.engine, 'editor')
        self.command('--check', '--storage', str(self.disk))
        self.command('--refresh-source', '--storage', str(self.disk))
        self.assertFalse(list(self.disk.glob('Qala-build-*')))
        before = hashes(self.runtime)
        self.launch('O')
        self.run.assert_called_with(self.runtime, self.env.engine, 'game')
        self.assertEqual(self.calls, [False])
        self.assertEqual(hashes(self.runtime), before)
        self.env.http.assert_not_called()

    def test_identical_outputs_in_both_archive_modes(self):
        self.launch('S', 'N')
        a = hashes(self.runtime)
        self.disk = self.disk.with_name('Cache')
        self.launch('Y', 'N')
        self.assertEqual(self.calls, [True, False])
        self.assertEqual(a, hashes(self.disk / 'Runtime'))
        self.assertEqual(self.run.call_args.args[-1], 'check')
        self.env.http.assert_not_called()

    def test_existing_local_content(self):
        dev = self.env.project / 'Developer'
        city.mirror_files(dev/'unreal', self.original)
        self.env.fixture(self.env.cache, dev)
        Installed.marker(self.env.stage/'Walking/Player.uasset')
        before = hashes(dev)
        self.launch('Y', 'O', source=dev)
        self.assertFalse(self.calls)
        self.assertEqual(hashes(dev), before)
        for name, digest in hashes(self.env.stage).items():
            self.assertEqual(hashes(self.runtime/'Content'/name.parent)[Path(name.name)], digest)
        self.run.assert_called_with(self.runtime, self.env.engine, 'game')
        self.env.http.assert_not_called()

    def test_damaged_module_rejected_before_transfer(self):
        for name in ('Source/BakuDrive/BakuDrivePawn.cpp', 'Config/DefaultGame.ini', native_project.INDEX):
            path = self.project/name
            saved = path.read_bytes()
            try:
                if name == native_project.INDEX:
                    path.unlink()
                else:
                    path.write_bytes(saved + b' changed')
                with self.assertRaises((OSError, ValueError)):
                    self.launch('Y', '')
            finally:
                path.write_bytes(saved)
        self.assertFalse(self.calls)
        self.assertFalse(self.runtime.exists())
        self.env.http.assert_not_called()

    def test_cancel_and_no_space(self):
        self.launch('')
        self.assertFalse(self.disk.exists())
        with patch.object(shutil, 'disk_usage', return_value=self.env.free._replace(free=0)):
            with self.assertRaises(OSError):
                self.launch('S', 'O')
        self.assertFalse(self.calls)
        self.assertFalse(self.disk.exists())

    def test_windows_command_keeps_paths_out_of_cmd_line(self):
        for mode, last in [('check', '--check'), ('editor', '--editor'), ('game', r'.\Baslat.cmd')]:
            with patch.dict(os.environ, SystemRoot='C:/Windows'), patch.object(subprocess, 'run') as runner:
                windows_city.run_engine(self.runtime, self.env.engine, mode)
                args, kwargs = runner.call_args
                self.assertEqual(args[0][-1], last)
                self.assertNotIn(str(self.runtime), args[0])
                self.assertEqual(kwargs['cwd'], self.runtime)
                self.assertEqual(kwargs['env']['QALA_UE_ROOT'], str(self.env.engine))
                self.assertTrue(kwargs['check'])

    def test_offline_to_all_five_gates(self):
        # Run the actual archive path including native code validation.
        manifest, parts = self.env.split_release()
        archives = self.disk.parent / 'Arxivlər'
        archives.mkdir(parents=True)
        for name, data in parts.items():
            (archives / name).write_bytes(data)
        before = hashes(archives)
        self.launch('N', archives=archives)
        self.assertFalse(self.disk.exists())
        with patch.object(city.packs, 'manifest', return_value=manifest), \
                patch.object(city.packs, 'install', REAL_INSTALL), \
                patch.object(city.packs, '_part', side_effect=AssertionError('network')):
            self.launch('Y', '1', archives=archives)
            self.run.assert_called_with(self.runtime, self.env.engine, '1')
            for site in '2345':
                self.launch(site)
                self.run.assert_called_with(self.runtime, self.env.engine, site)
        self.assertEqual(hashes(archives), before)
        self.assertFalse(self.calls)
        self.assertTrue((self.runtime/'Content/City/Baku.umap').is_file())
        self.assertTrue((self.runtime/'Source/BakuDrive/BakuDrivePawn.cpp').is_file())
        self.assertIn('QALA_START_SITE', (self.runtime/'Source/QalaQapisi/QalaPlay.cpp').read_text('utf8'))
        self.env.http.assert_not_called()

    def test_site_environment_only_in_selected_game(self):
        with patch.dict(os.environ, SystemRoot='C:/Windows', QALA_START_SITE='5'), \
                patch.object(subprocess, 'run') as launcher:
            for mode in ('1', '2', '3', '4', '5', 'editor', 'game', 'check'):
                windows_city.run_engine(self.runtime, self.env.engine, mode)
                args, kwargs = launcher.call_args
                if mode.isdigit():
                    self.assertEqual(kwargs['env']['QALA_START_SITE'], mode)
                    self.assertEqual(args[0][-1], r'.\Baslat.cmd')
                else:
                    self.assertNotIn('QALA_START_SITE', kwargs['env'])
                self.assertEqual(os.environ['QALA_START_SITE'], '5')
            for bad in ('0', '6', '11', '1?game=unknown'):
                with self.assertRaises(KeyError):
                    windows_city.run_engine(self.runtime, self.env.engine, bad)


REAL_INSTALL = city.packs.install

if __name__ == '__main__':
    REFERENCE = Path(sys.argv.pop(1)).resolve()
    if (REFERENCE / 'unreal/BakuDrive.uproject').is_file():
        REFERENCE /= 'unreal'
    unittest.main()
