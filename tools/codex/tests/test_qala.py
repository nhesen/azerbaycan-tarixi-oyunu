"""Exercise nested game roots and the offline test boundary."""
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import qala


class QalaTests(unittest.TestCase):
    def test_game_and_studio(self):
        qala.check()

    def test_launcher(self):
        self.assertEqual(qala.launcher('win32', True),
                         ['cmd.exe', '/d', '/c', 'Baslat.cmd', '--smoke'])
        self.assertEqual(qala.launcher('darwin', False), ['bash', 'Baslat.command'])
        with self.assertRaisesRegex(ValueError, 'NOT ASSESSED'):
            qala.launcher('linux', True)

    def test_game_data_in_scope(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            project = root / 'prototype/ue5'
            folder = project / 'UE_Baki'
            folder.mkdir(parents=True)
            (project / 'QalaQapisi.uproject').write_text('{}')
            manifest = folder / 'packs.json'
            manifest.write_text('bad')
            for local in ('Runtime', 'Combined-local', '.cache-city', 'CityTemp-test', 'Qala-build-temp'):
                (folder / local).mkdir()
                (folder / local / 'skip.json').write_text('{}')
            self.assertEqual(qala.asset_paths(root), [manifest])
            with self.assertRaises(json.JSONDecodeError):
                json.loads(qala.asset_paths(root)[0].read_bytes())

    def test_role_identity_and_permissions(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            p = root / 'engine.toml'
            base = 'description="Test"\ndeveloper_instructions="Read only"\n'
            for bad in ('name="another"', 'name="engine"\nmodel="other"', 'name="engine"\nsandbox_mode="danger-full-access"'):
                p.write_text(base + bad)
                with self.assertRaises(ValueError):
                    qala.load_roles(root)
