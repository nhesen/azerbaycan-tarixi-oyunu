"""Offline CityRun preconditions. No engine, network or user files."""
from contextlib import redirect_stdout
import io
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

import CityRun as city


class Startup(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name) / 'Bakı şəhəri' / 'Runtime'
        self.stamp = self.root / 'Saved/QalaMaterials.ok'
        self.stamp.parent.mkdir(parents=True)
        self.stamp.write_bytes(b'QALA_MATERIALS_READY\r\n')
        index = self.root / 'Tools/SourceArt/materials.json'
        index.parent.mkdir(parents=True)
        index.write_text('[{},{}]', encoding='utf-8')
        self.assets = self.root / 'Content/Qala'
        self.assets.mkdir(parents=True)
        for name in ('M_Qala', 'I000', 'I001'):
            (self.assets / (name + '.uasset')).write_bytes(bytes.fromhex('c1832a9e') + bytes(124))

    def test_complete(self):
        city.check_materials(self.root)

    def test_unfinished(self):
        for data in (b'BUILDING', b'QALA_MATERIALS_READY\nBUILDING', b''):
            self.stamp.write_bytes(data)
            with self.assertRaises(ValueError):
                city.check_materials(self.root)
        self.stamp.unlink()
        with self.assertRaises(FileNotFoundError):
            city.check_materials(self.root)

    def test_missing_final_instance_prevents_launch(self):
        (self.assets / 'I001.uasset').unlink()
        (self.root / 'Qala.source').touch()
        with patch.object(city, 'storage_root', return_value=self.root.parent), \
             patch.object(city, 'check'), patch.object(city, 'ground', return_value=1), \
             patch.object(city.subprocess, 'run') as launch:
            with self.assertRaisesRegex(ValueError, 'I001.uasset'):
                city.run(self.root.parent / 'engine')
            launch.assert_not_called()

    def test_zero_exit_without_fresh_logs(self):
        (self.root / 'Qala.source').touch()
        engine = self.root.parent / 'engine'
        editor = engine / 'Engine/Binaries/Win64/UnrealEditor.exe'
        editor.parent.mkdir(parents=True)
        editor.touch()
        output = io.StringIO()
        with patch.object(city, 'storage_root', return_value=self.root.parent), \
             patch.object(city, 'check'), patch.object(city, 'ground', return_value=1), \
             patch.object(city.subprocess, 'run', return_value=subprocess.CompletedProcess([], 0)) as launch, \
             redirect_stdout(output), self.assertRaises(SystemExit) as failure:
            city.run(engine)
        self.assertEqual(launch.call_count, 5)
        self.assertNotIn('PASS', output.getvalue())
        self.assertEqual(str(failure.exception).count('Missing event'), 5)
        logs = set()
        for site, call in enumerate(launch.call_args_list, 1):
            args = call.args[0]
            self.assertIn(f'-QalaSmokeSite={site}', args)
            self.assertIn('-QalaCitySmoke', args)
            self.assertNotIn('-BakuTraffic', args)
            self.assertNotIn('-BakuPeople', args)
            log, = [Path(a.split('=', 1)[1]) for a in args if a.startswith('-abslog=')]
            self.assertEqual(log.parent, self.root / 'Saved/Logs')
            self.assertEqual(log.read_bytes(), b'')
            logs.add(log)
        self.assertEqual(len(logs), 5)

    def test_corrupt_master(self):
        for data in (b'', bytes(128), bytes.fromhex('c1832a9e') + bytes(123),
                     b'version https://git-lfs.github.com/spec/v1\n'):
            (self.assets / 'M_Qala.uasset').write_bytes(data)
            with self.assertRaisesRegex(ValueError, 'M_Qala.uasset'):
                city.check_materials(self.root)

    def test_missing_runtime_cli(self):
        result = subprocess.run([sys.executable, '-B', city.__file__, '--site', '1'],
                                env=dict(os.environ, QALA_STORAGE=str(self.root), PYTHONIOENCODING='utf-8'),
                                capture_output=True, encoding='utf-8', timeout=15)
        self.assertEqual(result.returncode, 1)
        self.assertIn(str(self.root / 'Runtime'), result.stderr)
        self.assertNotIn('Traceback', result.stderr)
        self.assertNotIn('PASS', result.stdout)

    def test_external_storage(self):
        with patch.dict(os.environ, QALA_STORAGE=str(self.root)):
            self.assertEqual(city.arguments([]).storage, self.root)
            other = self.root.parent / 'Başqa disk'
            self.assertEqual(city.arguments(['--storage', str(other)]).storage, other)
        with patch.dict(os.environ, QALA_STORAGE=''):
            self.assertIsNone(city.arguments([]).storage)


if __name__ == '__main__':
    unittest.main()
