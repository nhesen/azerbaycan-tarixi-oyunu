"""Run without a browser. No actual game, downloaded files or engine required."""
import base64
import gzip
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'Tools'))
from JoinWeb import build


class JoinTest(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.src, self.atlas, self.out = (Path(tmp.name) / f'{i}.html' for i in range(3))
        self.pack = b'<script id="index.pck" type="application/octet-stream">not-real</script>'
        self.city = b'<script id="city" type="application/octet-stream">'
        self.src.write_bytes(b'<style></style><div hidden id="map"></div><button id="info"></button>' +
            self.pack + self.city + b'old</script><script>window.qalaAtlas=async()=>{};'
            b'const config={};new Engine(config).startGame({})</script></body></html>')
        self.atlas.write_bytes(b'<div id="show3d"></div><canvas id="cityView"></canvas>'
                               b'<script>const baku3D={}</script>')

    def join(self):
        build(self.src, self.atlas, self.out)

    def test_payload(self):
        self.join()
        payload = self.out.read_bytes()
        self.assertEqual(payload.count(self.pack), 1)
        body = payload.split(self.city)[1].split(b'</script>')[0]
        self.assertEqual(gzip.decompress(base64.b64decode(body, validate=True)), self.atlas.read_bytes())

    def test_never_replace(self):
        self.out.write_bytes(b'keep')
        with self.assertRaises(FileExistsError):
            self.join()
        self.assertEqual(self.out.read_bytes(), b'keep')

    def test_reject_partial_atlas(self):
        self.atlas.write_bytes(self.atlas.read_bytes() + b'<script src="Data.js"></script>')
        with self.assertRaises(ValueError):
            self.join()
        self.assertFalse(self.out.exists())

    def test_reject_duplicate_layer(self):
        self.src.write_bytes(self.src.read_bytes() + self.city + b'</script>')
        with self.assertRaises(ValueError):
            self.join()
        self.assertFalse(self.out.exists())

    def test_reject_changed_boot(self):
        self.src.write_bytes(self.src.read_bytes().replace(b'Engine(config)', b'newRunner'))
        with self.assertRaises(ValueError):
            self.join()
        self.assertFalse(self.out.exists())


if __name__ == '__main__':
    unittest.main()
