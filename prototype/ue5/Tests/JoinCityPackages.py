"""Missing UE packages must override a valid-looking travel sequence."""
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from CityEvidence import travel
from CityRun import check, check_walker, validate_log
from readiness import UE_TAG


class WalkerPackages(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.content = Path(tmp.name) / 'Content'
        self.manny = self.content / 'Characters/Mannequins/Meshes/SKM_Manny_Simple.uasset'
        self.moves = self.content / 'Characters/Mannequins/Anims/Unarmed/ABP_Unarmed.uasset'

    def package(self, path):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(UE_TAG + bytes(124))

    def test_native_requires_mesh_and_animation(self):
        self.package(self.content / 'Characters/Local/Hero.uasset')
        self.package(self.moves)
        with self.assertRaisesRegex(ValueError, 'SKM_Manny_Simple'):
            check_walker(self.content)
        self.package(self.manny)
        check_walker(self.content)
        self.moves.unlink()
        with self.assertRaisesRegex(ValueError, 'ABP_Unarmed'):
            check_walker(self.content)

    def test_native_player_replaces_only_mesh(self):
        self.package(self.content / 'People/Player.uasset')
        with self.assertRaisesRegex(ValueError, 'ABP_Unarmed'):
            check_walker(self.content)
        self.package(self.moves)
        check_walker(self.content)
        self.moves.write_bytes(b'version https://git-lfs.github.com/spec/v1')
        with self.assertRaisesRegex(ValueError, 'ABP_Unarmed'):
            check_walker(self.content)

    def test_blueprint_can_supply_its_own_figure(self):
        bp = self.content / 'Walking/BP_Walker.uasset'
        self.package(bp)
        check_walker(self.content)
        bp.write_bytes(UE_TAG)
        with self.assertRaisesRegex(ValueError, 'BP_Walker'):
            check_walker(self.content)

    def test_runtime_check_rejects_missing_mesh(self):
        self.package(self.moves)
        with patch('CityRun.install_city.check'), patch('CityRun.check_generated'):
            with self.assertRaisesRegex(ValueError, 'SKM_Manny_Simple'):
                check(self.content.parent, project=self.content.parent)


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
