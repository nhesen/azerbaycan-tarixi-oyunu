"""Offline alternate volume tests. As in Installed.py, pass the pinned Baku Drive source.
Set QALA_TEST_VOLUME to a second local disk to exercise real volume boundaries.
Only temporary synthetic templates and city assets are used.
"""
from contextlib import redirect_stdout
import io
import os
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
from unittest.mock import patch

import Installed
from Installed import city, hashes
import CityRun


class SeparateDisk(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.original, _ = city.validate(REFERENCE)

    def setUp(self):
        # Reuse the same small Qala inputs, engine template markers and city
        # fixture as the default-location tests. Nothing is written to the repo.
        env = self.env = Installed.Install()
        self.addCleanup(env.doCleanups)
        env.setUp()
        self.addCleanup(env.tearDown)
        env.stage_project()
        folder = tempfile.TemporaryDirectory(dir=os.getenv('QALA_TEST_VOLUME'))
        self.addCleanup(folder.cleanup)
        self.disk = Path(folder.name).resolve()
        self.root = self.disk / 'Qala test' / 'Bakı'
        self.cache = self.root / '.cache-city'
        self.runtime = self.root / 'Runtime'
        self.project_before = hashes(env.project)
        for context in (patch.object(city, 'base', env.root),
                        patch.object(CityRun, 'project', env.project)):
            context.start()
            self.addCleanup(context.stop)
        env.http.side_effect = AssertionError('unexpected source download')

    def command(self, *args):
        text = io.StringIO()
        with redirect_stdout(text):
            city.main(['--storage', str(self.root), *args])
        return text.getvalue()

    def test_plan_reads_destination_without_writing(self):
        for required, options in ((52_055_420_928, []), (34_462_455_808, ['--low-disk'])):
            with self.subTest(options=options), patch.object(
                    shutil, 'disk_usage', return_value=self.env.free._replace(free=required - 1)) as usage:
                report = self.command('--plan', *options)
                usage.assert_called_once_with(self.disk)
                self.assertIn(str(required), report)
                self.assertIn('1 bayt', report)
                self.assertFalse(self.root.parent.exists())
        self.env.http.assert_not_called()
        self.assertEqual(hashes(self.env.project), self.project_before)

    def test_space_failure_before_download(self):
        with patch.object(shutil, 'disk_usage', return_value=self.env.free._replace(free=0)), \
                patch.object(city.packs, 'install') as packs, self.assertRaises(SystemExit):
            self.command('--download', '--low-disk', '--engine', str(self.env.engine))
        self.env.http.assert_not_called()
        packs.assert_not_called()
        self.assertFalse(self.root.parent.exists())

    def test_invalid_paths(self):
        for path in (Path('relative'), self.disk / '..' / 'unsafe', self.env.project,
                     self.env.project / 'Tools' / 'nested', self.env.engine / 'Templates',
                     self.env.project.parent, Path(self.disk.anchor)):
            with self.subTest(path=path), self.assertRaises(ValueError):
                city.storage_root(path, self.env.engine)
        self.root.parent.mkdir()
        self.root.write_text('keep')
        with self.assertRaises(ValueError):
            city.storage_root(self.root)
        self.assertEqual(self.root.read_text(), 'keep')

    def test_no_indirect_destination(self):
        real = self.disk / 'real'
        real.mkdir()
        self.root.parent.mkdir()
        for link in (self.root, self.cache, self.runtime):
            link.parent.mkdir(exist_ok=True)
            try:
                link.symlink_to(real, target_is_directory=True)
            except (OSError, NotImplementedError) as exc:
                self.skipTest(str(exc))
            with self.assertRaises(ValueError):
                city.storage_root(self.root)
            with self.assertRaises(ValueError):
                city.storage_root(link / 'nested')
            link.unlink()
        self.assertFalse(list(real.iterdir()))

    def test_install_check_refresh_and_smoke_path(self):
        env = self.env
        self.cache.mkdir(parents=True)
        city.mirror_files(self.cache / city.lock['commit'], self.original)
        seen = {}

        def fixture(cache, dev, *, low_disk):
            self.assertTrue(low_disk)
            self.assertEqual(cache, self.cache)
            self.assertEqual(dev.parent.parent, self.root)
            self.assertTrue(dev.parent.name.startswith('CityTemp-'))
            env.fixture(env.cache, dev)
            seen.update(env.original)

        with patch.object(shutil, 'disk_usage', return_value=env.free), \
                patch.object(city.packs, 'install', side_effect=fixture) as packs:
            download = ('--download', '--engine', str(env.engine), '--low-disk')
            self.assertIn(str(self.runtime / 'Baslat.cmd'), self.command(*download))
            with self.assertRaises(SystemExit):
                self.command(*download)
            packs.assert_called_once()

        self.assertTrue(seen)
        content = hashes(self.runtime / 'Content')
        for name, digest in seen.items():
            self.assertEqual(content[name], digest)
        self.assertFalse(list(self.root.glob('CityTemp-*')))
        self.assertFalse(list(self.root.glob('Combined-*')))
        self.assertIn('--check', self.command('--plan'))
        self.assertNotIn('--refresh-atlas', self.command('--check'))
        self.command('--refresh-packaging')
        self.assertEqual(hashes(env.project), self.project_before)

        atlas = env.project / 'Atlas/City3D.js'
        atlas.write_bytes(atlas.read_bytes() + b'\n// new atlas')
        self.assertIn('--refresh-atlas', self.command('--check'))
        self.command('--refresh-atlas')
        self.assertEqual(atlas.read_bytes(), (self.runtime / 'Atlas/City3D.js').read_bytes())
        self.assertEqual(len(list(self.root.glob('Qala-map-*'))), 1)
        source = env.project / 'Source/QalaQapisi/QalaPlay.cpp'
        source.write_bytes(source.read_bytes() + b'\n// new code')
        with self.assertRaises(SystemExit):
            self.command('--check')
        self.command('--refresh-source')
        self.assertEqual(source.read_bytes(), (self.runtime / source.relative_to(env.project)).read_bytes())
        self.assertEqual(len(list(self.root.glob('Qala-build-*'))), 1)
        self.command('--check')
        self.assertEqual(hashes(self.runtime / 'Content'), content)
        self.assertFalse(env.output.exists())
        env.http.assert_not_called()
        # Synthetic inputs have no built materials. Stop before starting UE.
        with redirect_stdout(io.StringIO()), self.assertRaises(FileNotFoundError) as error:
            CityRun.run(env.engine, storage=self.root)
        self.assertIn(str(self.runtime / 'Baslat.cmd'), str(error.exception))


if __name__ == '__main__':
    REFERENCE = Path(sys.argv.pop(1)).resolve()
    if (REFERENCE / 'unreal/BakuDrive.uproject').is_file():
        REFERENCE /= 'unreal'
    unittest.main()
