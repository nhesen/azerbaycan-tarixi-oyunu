"""Missing UE packages must override a valid-looking travel sequence."""
import unittest

from CityEvidence import travel
from CityRun import validate_log


class PackageWarnings(unittest.TestCase):
    def check_log(self, warning):
        rows = travel().splitlines()
        rows.insert(2, "[2026.12.30-11.00.01:900][  2]" + warning)
        log = "\n".join(rows)
        validate_log(log, 0, 1, 17)

    def test_missing_required_package(self):
        for warning in (
            'LogStreaming: Warning: LoadPackage: SkipPackage: /Game/City/Ground_14 (0x1) - The package to load does not exist on disk or in the loader',
            "LogLinker: Warning: Can't find file '/Game/City/Baku'",
            "LogStreaming: Warning: Failed to find package for loading '/Game/Metro/HeadCar'",
            "LogStreaming: Warning: Failed to find package for loading '/Game/City/Ground_14'",
            "LogUObjectGlobals: Warning: Failed to load '/Game/Metro/HeadCar.HeadCar': Can't find file.",
            "LogLinker: Warning: Can't find file for asset. Package /Game/Metro/MiddleCar",
            "LogLinker: Warning: Can't find file '/Game/VehicleTemplate/Blueprints/BP_VehicleAdvGameMode'",
        ):
            with self.subTest(warning=warning), self.assertRaisesRegex(ValueError, 'package'):
                self.check_log(warning)

    def test_unrelated_warnings_and_referrers(self):
        for warning in (
            "LogLinker: Warning: Can't find file '/Game/City/Ground_14_extra'",
            "LogLinker: Warning: Can't find file '/Game/Metro/Paint/M_MetroSign'",
            "LogLinker: Warning: Can't find file '/Game/City/Kits/Cars/Car' while loading /Game/City/Baku",
            "LogStreaming: Warning: Failed to find package for loading '/Game/Metro/Paint/M_MetroSign' while loading /Game/City/Baku",
            "LogStreaming: Display: LoadPackage: /Game/City/Ground_14",
        ):
            self.check_log(warning)


if __name__ == '__main__':
    unittest.main()
