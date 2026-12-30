"""Synthetic UBakuMetro diagnostics during a successful-looking UE city walk."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from CityEvidence import travel
from CityRun import validate_log
from Readiness import make_fixture


class MetroEvidence(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.content = Path(tmp.name) / 'Content'
        make_fixture(self.content)

    def check(self, *messages, total=1):
        lines = travel().replace('1 stations, 1 trains', f'1 stations, {total} trains').splitlines()
        lines[-5:-5] = ['[2026.12.30-11.00.06:000][  6]' + msg for msg in messages]
        validate_log('\n'.join(lines), 0, 1, 17, require_time=True, content=self.content)

    def test_streamed_train_can_reappear(self):
        seen = 'LogBakuDrive: Log: Metro: train 0 of X is seen'
        self.check(seen, seen, 'LogBakuDrive: Display: METRO WAYS ok     station',
                   'LogTemp: Display: METRO TEST METRO RIDE OK')

    def test_impossible_sightings(self):
        for train in ('-1 of X', '1 of X', '999 of X', '0 of Unknown'):
            with self.subTest(train=train), self.assertRaises(ValueError):
                self.check(f'LogBakuDrive: Log: Metro: train {train} is seen')

    def test_per_service_train_index(self):
        # The train number is local to the service, not the entire metro.
        path = self.content / 'Metro/Data/metro.json'
        data = json.loads(path.read_bytes())
        data['lines'].append(dict(data['lines'][0], name='Yaşıl xətt'))
        data['services'].append(dict(data['services'][0], name='Yaşıl xətt', trains=2, every=40))
        path.write_text(json.dumps(data), encoding='utf8')
        self.check('LogBakuDrive: Log: Metro: train 1 of Yaşıl xətt is seen', total=3)
        with self.assertRaises(ValueError):
            self.check('LogBakuDrive: Log: Metro: train 1 of X is seen', total=3)

    def test_failed_metro_checks(self):
        for message in ('LogBakuDrive: Display: METRO WAYS WRONG  station',
                        'LogTemp: Display: METRO TEST WRONG  stairs',
                        'LogTemp: Display: METRO TEST METRO RIDE STOPPED',
                        'LogTemp: Display: METRO TEST METRO RIDE WRONG: 1'):
            with self.subTest(message=message), self.assertRaises(ValueError):
                self.check(message)


if __name__ == '__main__':
    unittest.main()
