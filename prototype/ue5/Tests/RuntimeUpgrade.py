"""Check a previous merged two-module export against the current adapter offline.
Usage: python -B Tests/RuntimeUpgrade.py /path/to/baku-drive /path/to/old-export
The supplied export is read only. The city and engine are synthetic.
"""
from contextlib import redirect_stdout
import io
from pathlib import Path
import shutil
import sys
import unittest

import Installed
from Installed import city, hashes


class Upgrade(unittest.TestCase):
    def setUp(self):
        env = self.env = Installed.Install()
        self.addCleanup(env.doCleanups)
        env.setUp()
        self.addCleanup(env.tearDown)
        env.stage_project()
        env.source, _ = city.validate(REFERENCE)
        env.prepare()
        env.http.reset_mock()
        env.install.reset_mock()
        self.folder = env.output / 'Source'
        self.fresh = hashes(self.folder)
        self.content = hashes(env.output / 'Content')
        # The old release has a source manifest but no per-install stamp.
        previous = city.native_project.read(PREVIOUS)
        shutil.rmtree(self.folder)
        city.mirror_files(self.folder, {k[7:]: v for k, v in previous.items() if k.startswith('Source/')})

    def upgrade(self):
        before = hashes(self.folder)
        with redirect_stdout(io.StringIO()), self.assertRaises(ValueError):
            city.check(self.env.output)
        for name in ('BakuDrive/BakuHelp.cpp', 'BakuDrive/BakuPeople.cpp',
                     'BakuDrive/BakuDrivePawn.cpp', 'BakuDrive/BakuWalker.cpp', 'QalaQapisi/QalaPlay.cpp'):
            path = self.folder / name
            old = path.read_bytes()
            edited = old + b'\n// local edit\n'
            path.write_bytes(edited)
            with self.assertRaisesRegex(ValueError, path.name):
                city.refresh(self.env.output)
            self.assertEqual(path.read_bytes(), edited)
            path.write_bytes(old)
        backup = city.refresh(self.env.output)
        self.assertEqual(hashes(backup), before)
        self.assertEqual(hashes(self.folder), self.fresh)
        self.assertEqual(hashes(self.env.output / 'Content'), self.content)
        self.assertIsNone(city.refresh(self.env.output))
        with redirect_stdout(io.StringIO()):
            city.check(self.env.output)
        self.env.http.assert_not_called()
        self.env.install.assert_not_called()

    def test_stamped(self):
        self.upgrade()

    def test_recognised_unstamped(self):
        (self.folder / 'Qala-code.json').unlink()
        self.upgrade()


if __name__ == '__main__':
    REFERENCE = Path(sys.argv.pop(1)).resolve()
    if (REFERENCE / 'unreal/BakuDrive.uproject').is_file():
        REFERENCE /= 'unreal'
    PREVIOUS = Path(sys.argv.pop(1)).resolve()
    unittest.main()
