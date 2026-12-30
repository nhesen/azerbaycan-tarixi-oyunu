"""Cross-check optional UE LoadMap diagnostics against both travel requests."""
import unittest

from CityEvidence import travel
from CityRun import validate_log


def route(site, city='/Game/City/Baku', home='/Engine/Maps/Entry'):
    rows = []
    for line in travel(site).splitlines():
        rows.append(line)
        if 'QALA_CITY_REQUEST ' in line:
            rows.append(f'[2026.12.30-11.00.01:100][  1]LogLoad: LoadMap: {city}?QalaSite={site}')
        elif 'QALA_CITY_F10 ' in line:
            rows.append(f'LogLoad: Display: LoadMap: {home}?game=/Script/QalaQapisi.QalaGameMode?QalaReturned={site}')
    return '\n'.join(rows)


class CityTravel(unittest.TestCase):
    def test_valid_or_omitted_map_messages(self):
        for site in range(1, 6):
            with self.subTest(site=site):
                validate_log(travel(site), 0, site, 17, require_time=True)
                validate_log(route(site), 0, site, 17, require_time=True)

    def test_url_options(self):
        mode = '/Game/VehicleTemplate/Blueprints/BP_VehicleAdvGameMode.BP_VehicleAdvGameMode_C'
        log = 'LogLoad: LoadMap: /Engine/Maps/Entry\n' + route(2, city='/Game/City/Baku?game=' + mode)
        validate_log(log, 0, 2, 17, require_time=True)
        for old, wrong in (('QalaSite=2', 'QalaSite=3'), ('QalaReturned=2', 'QalaReturned=1'),
                           (mode, '/Script/Engine.GameMode'), ('QalaSite=2', 'QalaSite=2?QalaSite=2')):
            with self.subTest(wrong=wrong), self.assertRaises(ValueError):
                validate_log(log.replace(old, wrong), 0, 2, 17, require_time=True)

    def test_contradictory_map_messages(self):
        for site in range(1, 6):
            for change in ({'city': '/Game/City/Other'}, {'home': '/Game/City/Baku'}):
                with self.subTest(site=site, change=change), self.assertRaises(ValueError):
                    validate_log(route(site, **change), 0, site, 17, require_time=True)


if __name__ == '__main__':
    unittest.main()
