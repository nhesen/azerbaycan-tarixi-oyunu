"""Check the selected editor before requesting any city smoke processes."""
from contextlib import redirect_stdout
import io
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import CityRun as city


class EngineVersion(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name) / 'Qala'
        self.engine = self.root.parent / 'UE 5.8'
        self.version = self.engine / 'Engine/Build/Build.version'
        self.version.parent.mkdir(parents=True)
        editor = self.engine / 'Engine/Binaries/Win64/UnrealEditor.exe'
        editor.parent.mkdir(parents=True)
        editor.touch()
        runtime = self.root / 'Runtime'
        runtime.mkdir(parents=True)
        (runtime / 'Qala.source').touch()

    def test_contradictory_installation_stops_before_launch(self):
        for data in ('{"MajorVersion":5,"MinorVersion":7}', '{"MajorVersion":6,"MinorVersion":8}',
                     '{"MajorVersion":5}', '[]', '{'):
            with self.subTest(data=data), patch.object(city, 'check'), patch.object(city, 'ground'), \
                    patch.object(city, 'check_materials'), patch.object(city.subprocess, 'run') as launch, \
                    redirect_stdout(io.StringIO()):
                self.version.write_text(data, encoding='utf-8-sig')
                with self.assertRaisesRegex(ValueError, 'Build.version'):
                    city.run(self.engine, 1, storage=self.root)
                launch.assert_not_called()

    def test_matching_editor_reaches_runtime_checks(self):
        self.version.write_text('{"MajorVersion":5,"MinorVersion":8}', encoding='utf-8-sig')
        with patch.object(city, 'check', side_effect=ValueError('test runtime')) as verify:
            with self.assertRaisesRegex(ValueError, 'test runtime'):
                city.run(self.engine, 1, storage=self.root)
            verify.assert_called_once()


if __name__ == '__main__':
    unittest.main()
