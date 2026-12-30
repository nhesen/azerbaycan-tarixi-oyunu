"""Run without a browser. No actual game, downloaded files or engine required."""
import base64
import gzip
import hashlib
import json
import struct
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'Tools'))
from JoinWeb import build, check_pack, check_wasm


def block(name, encoded):
    return (f'<script id="{name}" type="application/octet-stream">'.encode()
            + encoded + b'</script>')


class JoinTest(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.src, self.atlas, self.out = (Path(tmp.name) / f'{i}.html' for i in range(3))
        data = b'test'
        header = struct.pack('<4s5IQQ',b'GDPC',4,4,8,0,2,112,116)
        directory = struct.pack('<II16sQQ16sI',1,16,b'project.binary',0,len(data),
                                hashlib.md5(data,usedforsecurity=False).digest(),0)
        self.pck = header.ljust(112, bytes(1)) + data + directory
        self.module = bytes.fromhex('0061736d01000000 010401600000 03020100 0a040102000b')
        self.sizes = json.dumps({'index.pck':len(self.pck),'index.wasm':len(self.module)}).encode()
        self.pack = block('index.pck', base64.b64encode(gzip.compress(self.pck)))
        self.wasm = block('index.wasm', base64.b64encode(gzip.compress(self.module)))
        self.city = b'<script id="city" type="application/octet-stream">'
        self.src.write_bytes(b'<style></style><div hidden id="map"></div><button id="info"></button>' +
            self.pack + b'\n' + self.wasm + b'\n' + self.city +
            b'old</script><script>window.qalaAtlas=async()=>{};'
            b'const config={fileSizes:' + self.sizes + b'};new Engine(config).startGame({})</script></body></html>')
        self.atlas.write_bytes(b'<div id="show3d"></div><canvas id="cityView"></canvas>'
                               b'<script>const data="test"</script><script>const bakuPassages=[]</script>'
                               b'<script>const relief={}</script><script>const bakuTrees=[]</script>'
                               b'<script>function bakuLandmarks(){}</script><script>const baku3D={}</script>')

    def join(self):
        build(self.src, self.atlas, self.out)

    def test_payload(self):
        self.join()
        payload = self.out.read_bytes()
        self.assertEqual(payload.count(self.pack + b'\n' + self.wasm + b'\n' + self.city), 1)
        body = payload.split(self.city)[1].split(b'</script>')[0]
        self.assertEqual(gzip.decompress(base64.b64decode(body, validate=True)), self.atlas.read_bytes())

    def test_refresh_joined_game(self):
        self.join()
        first = self.out.read_bytes()
        self.src.write_bytes(first)
        self.out.unlink()
        self.atlas.write_bytes(self.atlas.read_bytes().replace(b'test', b'new city'))
        self.join()
        second = self.out.read_bytes()
        def split(data):
            head, payload = data.split(self.city)
            city, tail = payload.split(b'</script>', 1)
            return (head, tail), gzip.decompress(base64.b64decode(city, validate=True))
        self.assertEqual(split(first)[0], split(second)[0])
        self.assertEqual(split(second)[1], self.atlas.read_bytes())

    def test_reject_partial_joined_shell(self):
        self.join()
        first = self.out.read_bytes()
        self.out.unlink()
        for token in (b'id="visit"', b'#visit:hover', b'// Start only one renderer',
                      b'new Engine(config)', b'\n}\n</script></body></html>'):
            with self.subTest(token=token):
                self.assertEqual(first.count(token), 1)
                self.src.write_bytes(first.replace(token, b''))
                with self.assertRaises(ValueError):
                    self.join()
                self.assertFalse(self.out.exists())

    def test_reject_bad_game_blocks(self):
        original = self.src.read_bytes()
        for name, data in (('index.pck', self.pack), ('index.wasm', self.wasm)):
            for case, replacement in (
                ('missing', b''), ('duplicate', data + data),
                ('unclosed', data.removesuffix(b'</script>')),
                ('empty', block(name, b'')),
                ('base64', block(name, b'!@#!')),
                ('gzip', block(name, base64.b64encode(b'not gzip'))),
                ('empty archive', block(name, base64.b64encode(gzip.compress(b'')))),
                ('signature', block(name, base64.b64encode(gzip.compress(b'wrong')))),
            ):
                with self.subTest(name=name, case=case):
                    self.src.write_bytes(original.replace(data, replacement))
                    with self.assertRaises(ValueError):
                        self.join()
                    self.assertFalse(self.out.exists())
        self.src.write_bytes(original.replace(self.pack + b'\n' + self.wasm, self.wasm + self.pack))
        with self.assertRaises(ValueError):
            self.join()
        self.assertFalse(self.out.exists())

    def test_reject_damaged_game_trailer(self):
        original = self.src.read_bytes()
        for name, data in (('index.pck', self.pack), ('index.wasm', self.wasm)):
            archive = base64.b64decode(data.split(b'>')[1].split(b'<')[0])
            bad_crc = archive[:-8] + bytes([archive[-8] ^ 1]) + archive[-7:]
            for case, damaged in (('truncated', archive[:-1]), ('crc', bad_crc)):
                with self.subTest(name=name, case=case):
                    replacement = block(name, base64.b64encode(damaged))
                    self.src.write_bytes(original.replace(data, replacement))
                    with self.assertRaisesRegex(ValueError, name):
                        self.join()
                    self.assertFalse(self.out.exists())

    def test_recompressed_partial_exports(self):
        original = self.src.read_bytes()
        for name, current, raw in [('index.pck',self.pack,self.pck),('index.wasm',self.wasm,self.module)]:
            for content in (raw[:-1],raw+b'!',raw[:8]):
                with self.subTest(name=name, size=len(content)):
                    encoded = block(name,base64.b64encode(gzip.compress(content)))
                    self.src.write_bytes(original.replace(current,encoded))
                    with self.assertRaisesRegex(ValueError,name):
                        self.join()
                    self.assertFalse(self.out.exists())

    def test_changed_file_sizes(self):
        original = self.src.read_bytes()
        for sizes in (b'{}',b'{"index.pck":1}',self.sizes[:-1]+b', "index.wasm":24}'):
            with self.subTest(sizes=sizes):
                self.src.write_bytes(original.replace(self.sizes,sizes))
                with self.assertRaises(ValueError):
                    self.join()
                self.assertFalse(self.out.exists())

    def test_same_size_corruption(self):
        original = self.src.read_bytes()
        for name,current,raw,offset in [
                ('index.pck',self.pack,self.pck,32),   # directory position
                ('index.pck',self.pack,self.pck,112),  # packed bytes
                ('index.pck',self.pack,self.pck,140),  # file offset
                ('index.wasm',self.wasm,self.module,9)]:  # section extends beyond end
            with self.subTest(name=name,offset=offset):
                content = bytearray(raw)
                content[offset] ^= 127
                encoded = block(name,base64.b64encode(gzip.compress(content)))
                self.src.write_bytes(original.replace(current,encoded))
                with self.assertRaisesRegex(ValueError,name):
                    self.join()
                self.assertFalse(self.out.exists())

    def test_pack_index(self):
        entry = self.pck[120:]
        duplicate = self.pck[:116]+struct.pack('<I',2)+entry+entry
        for bad in (self.pck.replace(b'project.binary',bytes(14)),
                    self.pck.replace(b'project.binary',b'project.missed'),duplicate):
            with self.subTest(size=len(bad)), self.assertRaisesRegex(ValueError,'index.pck'):
                check_pack(bad)

    def test_wasm_counts(self):
        for offset in (-4,-8):
            damaged = bytearray(self.module)
            damaged[offset] = 0
            with self.subTest(offset=offset), self.assertRaisesRegex(ValueError,'index.wasm'):
                check_wasm(damaged)

    def test_never_replace(self):
        self.out.write_bytes(b'keep')
        with self.assertRaises(FileExistsError):
            self.join()
        self.assertEqual(self.out.read_bytes(), b'keep')

    def test_reject_partial_atlas(self):
        original = self.atlas.read_bytes()
        for tag in (b'<script src="Data.js">', b'<SCRIPT async SRC = "Data.js">'):
            self.atlas.write_bytes(original + tag + b'</script>')
            with self.assertRaises(ValueError):
                self.join()
            self.assertFalse(self.out.exists())

    def test_required_city_layers(self):
        original = self.atlas.read_bytes()
        for script in original.split(b'<script>')[1:]:
            block = b'<script>' + script
            for copies in (0, 2):
                with self.subTest(block=block, copies=copies):
                    self.atlas.write_bytes(original.replace(block, block * copies))
                    with self.assertRaisesRegex(ValueError, 'atlas'):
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
