"""Offline Windows launcher upgrade. Real module sources, synthetic UE/map assets."""
from contextlib import redirect_stdout
import io
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import Mock

import NativeProject
from Installed import city, hashes
import city_upgrade
import runtime_source as code


class CityUpgrade(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.addClassCleanup(NativeProject.Native.doClassCleanups)
        NativeProject.Native.setUpClass()

    def setUp(self):
        case = self.case = NativeProject.Native()
        self.addCleanup(case.doCleanups)
        case.setUp()
        case.launch('S', 'N')
        case.run.reset_mock()
        case.calls.clear()
        self.folder = case.runtime / 'Source'
        self.key = 'BakuDrive/BakuMap.cpp'
        self.file = self.folder / self.key
        self.fresh = hashes(self.folder)
        self.content = hashes(case.runtime / 'Content')

    def tearDown(self):
        self.case.env.http.assert_not_called()
        self.assertEqual(self.case.calls, [])
        self.assertEqual(hashes(self.case.runtime / 'Content'), self.content)

    def old(self, stamped=True):
        # Real pre-filter minimap code from the locked upstream source.
        raw = self.case.original['Source/' + self.key]
        self.file.write_bytes(raw)
        marker = self.folder / code.STAMP
        if stamped:
            record = code.recorded(self.folder)
            record['files'][self.key] = code.digest(raw)
            record['inputs']['connected.py'] = '0' * 64
            marker.write_text(json.dumps(record), encoding='utf8')
        else:
            marker.unlink()
        return hashes(self.folder)

    def check(self, ask):
        with redirect_stdout(io.StringIO()):
            return city_upgrade.check_or_update(self.case.runtime, self.case.project, None, ask)

    def test_reopen_without_prompt(self):
        self.assertTrue(self.check(Mock(side_effect=AssertionError('unnecessary update'))))
        self.assertEqual(self.fresh, hashes(self.folder))
        self.assertFalse(list(self.case.disk.glob('Qala-build-*')))

    def test_update_keeps_previous_source_and_checks_again(self):
        old = self.old()
        self.case.launch(' y ', '4')
        self.case.run.assert_called_with(self.case.runtime, self.case.env.engine, '4')
        self.assertEqual(hashes(self.folder), self.fresh)
        backup, = self.case.disk.glob('Qala-build-*/Source')
        self.assertEqual(hashes(backup), old)
        self.case.run.reset_mock()
        self.case.launch('O')
        self.case.run.assert_called_with(self.case.runtime, self.case.env.engine, 'game')

    def test_cancel_does_not_launch(self):
        old = self.old()
        for answer in ('', 'N', 'O'):
            self.case.launch(answer)
            self.case.run.assert_not_called()
            self.assertEqual(hashes(self.folder), old)
        self.assertFalse(list(self.case.disk.glob('Qala-build-*')))

    def test_legacy_recognised_and_unknown(self):
        old = self.old(stamped=False)
        before = self.file.read_bytes()
        self.file.write_bytes(before + b'// private change')
        with self.assertRaisesRegex(ValueError, 'BakuMap.cpp'):
            self.check(lambda _: 'Y')
        self.assertEqual(self.file.read_bytes(), before + b'// private change')
        self.file.write_bytes(before)
        self.assertTrue(self.check(lambda _: 'Y'))
        backup, = self.case.disk.glob('Qala-build-*/Source')
        self.assertEqual(hashes(backup), old)
        self.assertEqual(hashes(self.folder), self.fresh)

    def test_local_changes_are_not_upgrades(self):
        self.old()
        self.file.write_bytes(self.file.read_bytes() + b'// local edit')
        before = hashes(self.folder)
        with self.assertRaisesRegex(ValueError, 'BakuMap.cpp'):
            self.check(Mock(side_effect=AssertionError('local changes must be protected')))
        self.assertEqual(hashes(self.folder), before)

    def test_checkout_uses_supplied_source_without_cache(self):
        self.old()
        # A developer checkout can have a separately installed Runtime and
        # no cached source at all. Never fall back to fetching it online.
        self.case.env.stage_project()
        self.assertFalse((self.case.disk / '.cache-city' / city.lock['commit']).exists())
        project = self.case.env.project
        with redirect_stdout(io.StringIO()):
            self.assertTrue(city_upgrade.check_or_update(
                self.case.runtime, project, NativeProject.REFERENCE, lambda _: 'Y'))
            city.check(self.case.runtime, NativeProject.REFERENCE, project=project)
        self.assertEqual(self.file.read_bytes(), self.case.merged['Source/' + self.key])

    def test_concurrent_edit_cancels_publish(self):
        self.old()
        def edit(_):
            self.file.write_bytes(b'// edited while prompt was open')
            return 'Y'
        with self.assertRaisesRegex(ValueError, 'Təsdiq zamanı'):
            self.check(edit)
        self.assertEqual(self.file.read_bytes(), b'// edited while prompt was open')
        self.assertFalse(list(self.case.disk.glob('Qala-build-*')))


if __name__ == '__main__':
    NativeProject.REFERENCE = Path(sys.argv.pop(1)).resolve()
    if (NativeProject.REFERENCE / 'unreal/BakuDrive.uproject').is_file():
        NativeProject.REFERENCE /= 'unreal'
    unittest.main()
