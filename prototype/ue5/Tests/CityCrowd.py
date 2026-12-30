"""Check unattended UE crowd summaries against synthetic local path data."""
import json
import unittest
from CityEvidence import travel
import CityRun as city
from Readiness import make_fixture
from pathlib import Path
import tempfile


class Crowd(unittest.TestCase):
    def test_ignore_civilian_routes_and_keep_player(self):
        with tempfile.TemporaryDirectory() as tmp:
            content = Path(tmp) / 'Content'
            make_fixture(content)
            paths = content / 'City/Data/walks.bin'
            for site in city.SITES:
                log = travel(site)

                def verify(record):
                    city.validate_log(record, 0, site, 17, require_time=True, content=content)

                verify(log)
                with self.subTest(site=site), self.assertRaisesRegex(ValueError, 'civilian path network'):
                    verify(log.replace('0 walks', '1 walks'))
            paths.unlink()
            verify(log)
            # A street model cannot stand in for the player, even if installed.
            catalog = content / 'City/Data/people.json'
            data = json.loads(catalog.read_bytes())
            data['people'][0]['player'] = False
            catalog.write_text(json.dumps(data))
            with self.assertRaisesRegex(ValueError, 'player models'):
                verify(log)
            verify(log.replace('1 figures', '0 figures'))


if __name__ == '__main__':
    unittest.main()
