"""Offline checks for pinned, split developer tar archives. No game files or network."""
import hashlib
import io
from pathlib import Path
import sys
import tarfile
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'UE_Baki'))
import packs as p


def archive(entries):
    stream = io.BytesIO()
    with tarfile.open(fileobj=stream, mode='w') as t:
        for name, data in entries:
            entry = tarfile.TarInfo(name)
            if data is None:
                entry.type = tarfile.SYMTYPE
                entry.linkname = '../escape'
                t.addfile(entry)
            else:
                entry.size = len(data)
                t.addfile(entry, io.BytesIO(data))
    return stream.getvalue()


def row(data, name='city.tar.a'):
    return dict(name=name, size=len(data), sha256=hashlib.sha256(data).hexdigest(),
                url=p.ROOT + name, id=12345)


class Response(io.BytesIO):
    def __init__(self, data, status=200, **headers):
        super().__init__(data)
        self.status = status
        self.headers = headers


class PackTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.cache = self.root / 'cache'
        self.dev = self.root / 'UE developer source'
        self.content = self.dev / 'unreal' / 'Content'
        self.cache.mkdir()
        self.content.parent.mkdir(parents=True)
        self.packs = {}
        self.city = [('./City/Baku.umap', b'layout only' * 555), ('City/Ground_0.umap', b'piece')]
        self.write('models', [('unreal/Content/Bike/Frame.uasset', b'frame'),
                              ('./unreal/Content/Metro/Data/metro.json', b'{}'),
                              ('unreal/Source/ignore.bin', b'unrelated')])
        network = patch.object(p, 'build_opener')
        self.opener = network.start().return_value
        self.addCleanup(network.stop)
        self.opener.open.side_effect = AssertionError('network blocked')
        for mock in (patch.object(p.time, 'sleep'), patch('builtins.print')):
            mock.start()
            self.addCleanup(mock.stop)

    def write(self, group, entries):
        data = archive(entries)
        # Split through a tar header and through a file.
        parts = (data[:317], data[317:515], data[515:])
        self.packs[group] = []
        for i, chunk in enumerate(parts):
            name = group + '.tar.' + chr(97 + i)
            (self.cache / name).write_bytes(chunk)
            self.packs[group].append(row(chunk, name))

    def setup_content(self):
        with patch.object(p, 'manifest', return_value=self.packs):
            return p.install(self.cache, self.dev)

    def test_manifest(self):
        data = p.manifest()
        self.assertEqual(sum(map(len, data.values())), 11)
        self.assertEqual(sum(r['size'] for g in data.values() for r in g), 19585259520)
        data['city'][0]['name'] = '../game.tar.a'
        with patch.object(p.json, 'loads', return_value=data), self.assertRaises(ValueError):
            p.manifest()

    def test_split_and_filtered(self):
        ignored = ['__MACOSX/A.json', 'City/.DS_Store', 'City/._A.uasset', 'Music/song.wav',
                   'Films/movie.mp4', 'City/x.cmd', 'a.exe', 'unrelated.ps1', 'a.py', 'a.dll']
        self.write('city', self.city + [(name, b'ignored') for name in ignored])
        self.assertEqual(self.setup_content(), 4)
        self.assertEqual((self.content/'City/Baku.umap').read_bytes(), self.city[0][1])
        self.assertEqual((self.content/'Bike/Frame.uasset').read_bytes(), b'frame')
        self.assertEqual(sum(f.is_file() for f in self.content.rglob('*')), 4)
        self.assertFalse((self.dev/'unreal/Source').exists())
        self.assertEqual(len(list(self.cache.iterdir())), 6)
        with self.assertRaises(FileExistsError):
            self.setup_content()

    def test_no_escape_or_duplicate(self):
        for name in ['../escape.json', '/root.json', 'C:/x.json', 'City/../A.bin',
                     'City\\X.bin', 'City/aux.txt', 'City/file:abc.json', 'City/Baku.umap',
                     'CITY/BAKU.UMAP', 'Bike/frame.uasset', 'X./a.json', 'A/.. /x.json']:
            with self.subTest(name=name):
                self.write('city', self.city + [(name, b'f')])
                with self.assertRaises(ValueError):
                    self.setup_content()
                self.assertFalse(self.content.exists())
                self.assertEqual(list(self.content.parent.iterdir()), [])

    def test_no_links(self):
        self.write('city', self.city + [('link.uasset', None)])
        with self.assertRaises(ValueError):
            self.setup_content()
        self.assertFalse(self.content.exists())

    def test_missing_ground(self):
        self.write('city', self.city[:1])
        with self.assertRaises(ValueError):
            self.setup_content()
        self.assertFalse(self.content.exists())

    def test_damaged_part(self):
        self.write('city', self.city)
        (self.cache / 'city.tar.b').write_bytes(b'xxx')
        with self.assertRaisesRegex(ValueError, 'Bad cached part'):
            self.setup_content()
        self.assertFalse(self.content.exists())

    def test_partial_resume(self):
        self.opener.open.side_effect = [Response(b'abc'), Response(b'def', 206, **{'Content-Range':'bytes 3-5/6'})]
        self.assertEqual(p._part(self.cache, row(b'abcdef')).read_bytes(), b'abcdef')
        second = self.opener.open.call_args[0][0]
        self.assertEqual(second.get_header('Range'), 'bytes=3-')
        self.assertEqual(second.full_url, p.API + '12345')

    def test_ignored_range(self):
        self.opener.open.side_effect = [Response(b'xxx'), Response(b'abcdef')]
        self.assertEqual(p._part(self.cache, row(b'abcdef')).read_bytes(), b'abcdef')

    def test_wrong_range(self):
        self.opener.open.side_effect = [Response(b'abc'), Response(b'def', 206, **{'Content-Range':'bytes 0-2/6'})]
        with self.assertRaises(ValueError):
            p._part(self.cache, row(b'abcdef'))
        self.assertFalse((self.cache/'city.tar.a').exists())

    def test_api_limited(self):
        self.opener.open.side_effect = [HTTPError(p.API,403,'limit',{},None), Response(b'ABC')]
        self.assertEqual(p._part(self.cache, row(b'ABC')).read_bytes(), b'ABC')
        self.assertEqual(self.opener.open.call_args[0][0].full_url, p.ROOT+'city.tar.a')

    def test_changed_release(self):
        self.opener.open.side_effect = [Response(b'bad'), Response(b'bad')]
        with self.assertRaisesRegex(ValueError, 'SHA-256 mismatch'):
            p._part(self.cache, row(b'ABC'))
        self.assertFalse((self.cache/'city.tar.a').exists())

    def test_restrict_redirect(self):
        for url in ('http://github.com/a', 'https://other.example/x', 'https://github.com@other.example'):
            with self.assertRaises(ValueError):
                p._GitHubOnly().redirect_request(None, None, 302, '', {}, url)


if __name__ == '__main__':
    unittest.main()
