"""Check unattended UE crowd summaries against synthetic local path data."""
import unittest
from CityEvidence import travel
import CityRun as city
from Readiness import make_fixture
from pathlib import Path
import tempfile


class Crowd(unittest.TestCase):
    def test_disabled_crowd_still_reports_loaded_walks(self):
        with tempfile.TemporaryDirectory() as tmp:
            content = Path(tmp) / 'Content'
            make_fixture(content)
            paths = content / 'City/Data/walks.bin'
            for site in city.SITES:
                rows = travel(site).splitlines()
                log = '\n'.join(row for row in rows if 'QALA_PEOPLE_INITIAL' not in row)
                log = log.replace('on the pavements', 'nobody there')

                def verify(record):
                    city.validate_log(record, 0, site, 17, require_time=True, content=content)

                verify(log)
                with self.subTest(site=site), self.assertRaisesRegex(ValueError, 'walks.bin'):
                    verify(log.replace('1 walks', '99 walks'))
            # Missing optional data is consistent only with zero loaded paths.
            paths.unlink()
            verify(log.replace('1 walks', '0 walks'))
            with self.assertRaises(ValueError):
                verify(log)


if __name__ == '__main__':
    unittest.main()
