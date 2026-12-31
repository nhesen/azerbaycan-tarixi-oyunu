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

    def setup_content(self, *, low_disk=False, offline=False):
        with patch.object(p, 'manifest', return_value=self.packs):
            return p.install(self.cache, self.dev, low_disk=low_disk, offline=offline)

    def test_offline_never_repairs_or_fetches_a_part(self):
        self.write('city', self.city)
        (self.cache / 'models.tar.b.part').write_bytes(b'unfinished')
        tail = self.cache / 'city.tar.c'
        original = tail.read_bytes()
        tail.unlink()
        with patch.object(p, '_part', side_effect=AssertionError('download path')):
            with self.assertRaisesRegex(FileNotFoundError, 'city.tar.c'):
                self.setup_content(offline=True)
            tail.write_bytes(b'X' * len(original))
            with self.assertRaisesRegex(ValueError, 'Bad cached part'):
                self.setup_content(offline=True)
            self.assertEqual(tail.read_bytes(), b'X' * len(original))
            self.assertFalse(self.content.exists())
            tail.write_bytes(original)
            before = {f.name: f.read_bytes() for f in self.cache.iterdir()}
            self.assertEqual(self.setup_content(offline=True), 4)
            self.assertEqual(before, {f.name: f.read_bytes() for f in self.cache.iterdir()})
        self.opener.open.assert_not_called()

    def test_offline_loss_after_initial_layout_check(self):
        self.write('city', self.city)
        tail = self.cache / 'city.tar.c'
        check = p.offline_layout
        def detach(folder):
            check(folder)
            tail.unlink()
        with patch.object(p, 'offline_layout', side_effect=detach), \
                self.assertRaisesRegex(FileNotFoundError, 'city.tar.c'):
            self.setup_content(offline=True)
        self.assertFalse(self.content.exists())
        self.opener.open.assert_not_called()

    def simulated_downloads(self, keep=()):
        blobs={}
        for path in self.cache.iterdir():
            if path.name not in keep:
                blobs[path.name]=path.read_bytes()
                path.unlink()
        def download(partial, record, url):
            self.assertIn(self.dev,partial.parents)
            # Previous part must be closed AND released, not just dereferenced.
            self.assertEqual(list(partial.parent.iterdir()),[])
            partial.write_bytes(blobs[record['name']])
        mock=patch.object(p,'_download',side_effect=download)
        self.addCleanup(mock.stop)
        return blobs,mock.start()

    def test_corrupt_cached_tail_prevents_earlier_downloads(self):
        self.write('city', self.city)
        _, fetch = self.simulated_downloads(['city.tar.c'])
        last = self.cache / 'city.tar.c'
        damaged = b'X' * last.stat().st_size
        last.write_bytes(damaged)
        for compact in (False, True):
            with self.subTest(compact=compact), self.assertRaisesRegex(ValueError, 'Bad cached part'):
                self.setup_content(low_disk=compact)
            fetch.assert_not_called()
            self.assertEqual(last.read_bytes(), damaged)
            self.assertFalse(self.content.exists())

    def test_low_disk_split_reuses_cache_preserves_partials(self):
        self.write('city',self.city+[('City/Ground_1.umap',b'layout'*400000)])
        keep=['models.tar.b','city.tar.a']
        _,fetch=self.simulated_downloads(keep)
        (self.cache/'city.tar.c.part').write_bytes(b'existing interrupted download')
        original={file.name:file.read_bytes() for file in self.cache.iterdir()}
        self.assertEqual(self.setup_content(low_disk=True),5)
        self.assertEqual(fetch.call_count,4)
        self.assertEqual((self.content/'City/Ground_1.umap').read_bytes(),b'layout'*400000)
        self.assertEqual((self.content/'City/Baku.umap').read_bytes(),self.city[0][1])
        self.assertEqual(original,{file.name:file.read_bytes() for file in self.cache.iterdir()})
        self.assertEqual(list(self.content.parent.iterdir()),[self.content])

    def test_low_disk_rejects_corruption_then_can_retry(self):
        self.write('city',self.city)
        blobs,_=self.simulated_downloads()
        original=blobs['city.tar.b']
        blobs['city.tar.b']=b'X'*len(original)
        with self.assertRaisesRegex(ValueError,'SHA-256 mismatch'):
            self.setup_content(low_disk=True)
        self.assertEqual(list(self.content.parent.iterdir()),[])
        self.assertEqual(list(self.cache.iterdir()),[])
        blobs['city.tar.b']=original
        self.assertEqual(self.setup_content(low_disk=True),4)

    def test_low_disk_verifies_final_padding_part(self):
        self.write('city',self.city)
        # The reader already saw an end-of-archive marker before the last part.
        path=self.cache/'city.tar.c'
        path.write_bytes(path.read_bytes()+bytes(256*1024))
        self.packs['city'][-1]=row(path.read_bytes(),path.name)
        self.packs['city'].append(row(b'\0'*1024,'city.tar.d'))
        bad=self.cache/'city.tar.d'
        bad.write_bytes(b'X'*1024)
        with self.assertRaisesRegex(ValueError,'Bad cached part'):
            self.setup_content(low_disk=True)
        self.assertEqual(bad.read_bytes(),b'X'*1024)
        self.assertFalse(self.content.exists())

    def test_low_disk_rejects_link_and_cleans_open_scratch(self):
        self.write('city',[('link.uasset',None)]+self.city+[('City/Large.bin',bytes(256*1024))])
        self.simulated_downloads()
        with self.assertRaisesRegex(ValueError,'Links or special'):
            self.setup_content(low_disk=True)
        self.assertEqual(list(self.content.parent.iterdir()),[])
        self.assertEqual(list(self.cache.iterdir()),[])

    def test_low_disk_interrupted_download(self):
        self.write('city',self.city)
        blobs,fetch=self.simulated_downloads()
        def interrupted(partial,record,url):
            partial.write_bytes(blobs[record['name']][:10])
            raise ConnectionError('offline')
        fetch.side_effect=interrupted
        with self.assertRaises(OSError):
            self.setup_content(low_disk=True)
        self.assertEqual(fetch.call_count,4)
        self.assertEqual(list(self.content.parent.iterdir()),[])
        self.assertEqual(list(self.cache.iterdir()),[])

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

    def test_v1_source_models_stay_out_of_runtime(self):
        # The published v1 models archive has art/ and target/moto/, no
        # unreal/Content. The city archive supplies the Unreal packages.
        glb = b'glTF' + (2).to_bytes(4, 'little') + (24).to_bytes(4, 'little')
        glb += (4).to_bytes(4, 'little') + b'JSON{}  '
        self.write('models', [('art/astra/MaidenTower.glb', glb),
                              ('./target/moto/voge/Voge525DSX.glb', glb),
                              ('art/heroes/wave/places.json', b'{}')])
        self.write('city', self.city + [('Bike/Frame.uasset', b'frame')])
        before = {f.name: f.read_bytes() for f in self.cache.iterdir()}
        for mode in ({'offline': True}, {'low_disk': True}, {}):
            with self.subTest(mode=mode):
                self.dev = self.root / ('stage-' + next(iter(mode), 'cached'))
                (self.dev/'unreal').mkdir(parents=True)
                self.assertEqual(self.setup_content(**mode), 3)
                files = {f.relative_to(self.dev).as_posix() for f in self.dev.rglob('*') if f.is_file()}
                self.assertEqual(files, {'unreal/Content/City/Baku.umap',
                                         'unreal/Content/City/Ground_0.umap',
                                         'unreal/Content/Bike/Frame.uasset'})
        self.assertEqual(before, {f.name: f.read_bytes() for f in self.cache.iterdir()})
        self.opener.open.assert_not_called()

    def test_reject_empty_or_malformed_source_models(self):
        self.write('city', self.city)
        for item in [[], [('art/credits.txt', b'only text')],
                     [('art/oldcity/Wall.glb', b'not a glb')],
                     [('art/oldcity/Wall.glb', b'glTF'+bytes(24))],
                     [('art/oldcity/Wall.glb', b'glTF'+(2).to_bytes(4, 'little')+bytes(20))],
                     [('art/../bad.glb', b'bad')], [('art/unsafe.glb', None)]]:
            with self.subTest(item=item):
                self.write('models', item)
                with self.assertRaises(ValueError):
                    self.setup_content(offline=True)
                self.assertFalse(self.content.exists())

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

    def test_gateway_failure_resumes_from_release(self):
        partial = self.cache / 'city.tar.a.part'
        partial.write_bytes(b'abc')
        self.opener.open.side_effect = [
            HTTPError(p.API, 502, 'gateway', {}, None),
            HTTPError(p.API, 502, 'gateway', {}, None),
            Response(b'def', 206, **{'Content-Range': 'bytes 3-5/6'})]
        self.assertEqual(p._part(self.cache, row(b'abcdef')).read_bytes(), b'abcdef')
        requests = [call.args[0] for call in self.opener.open.call_args_list]
        self.assertEqual([r.full_url for r in requests],
                         [p.API + '12345', p.API + '12345', p.ROOT + 'city.tar.a'])
        self.assertEqual([r.get_header('Range') for r in requests], ['bytes=3-'] * 3)
        self.assertFalse(partial.exists())

    def test_gateway_exhaustion_keeps_partial(self):
        partial = self.cache / 'city.tar.a.part'
        partial.write_bytes(b'abc')
        self.opener.open.side_effect = [HTTPError(p.API, 502, 'gateway', {}, None) for _ in range(4)]
        with self.assertRaises(HTTPError):
            p._part(self.cache, row(b'abcdef'))
        self.assertEqual(self.opener.open.call_count, 4)
        self.assertEqual(partial.read_bytes(), b'abc')
        self.assertFalse((self.cache / 'city.tar.a').exists())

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
