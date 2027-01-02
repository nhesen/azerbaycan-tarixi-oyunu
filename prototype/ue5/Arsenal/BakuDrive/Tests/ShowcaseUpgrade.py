"""Offline, no UE. Optional: python Tests/ShowcaseUpgrade.py V2_PROJECT V3_PROJECT"""
from hashlib import sha256
import json
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory
from unittest.mock import patch

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT / 'UE_Baki'))
import showcase

ART = Path('Tools/SourceArt')
TABLE = ART / 'materials.json'
SCENE = Path('Content/Scene')
MARKER = Path('Saved/QalaMaterials.ok')
READY = b'QALA_MATERIALS_READY\n'
EXT = ('.qgm', '.anim', '.wav')


def digest(data):
    return sha256(data).hexdigest()


def put(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def maps(rows):
    return {row[k] for row in rows for k in ('base', 'normal', 'orm') if row[k]}


def mat(stem):
    return dict(base=stem + '_base.jpg', normal=stem + '_normal.png', orm=stem + '_orm.png', r=1., m=1.)


def synthetic(version):
    original, installed = Path('Project'), Path('Runtime')
    v2 = [dict(base='', normal='', orm='', r=.5, m=.6)] * 56
    v3 = v2 + [mat(f'a3_{n:02d}') for n in range(10)]
    v4 = v3 + [mat('a4_' + key) for key in ('akm', 'rpk', 'hide')]
    prior = v2 if version == 2 else v3
    old_bytes = json.dumps(prior).encode()
    old = [b'QGM1old', b'QAN1old', b'RIFFsame']
    new = [b'QGM1new', b'QAN1new', b'RIFFsame']
    pin = tuple(map(digest, old if version == 2 else old[:2]))
    keys = ('akm', 'rpk', 'pm') if version == 2 else ('akm', 'rpk')

    with TemporaryDirectory() as tmp:
        root = Path(tmp)
        original, installed = root / original, root / installed
        put(original / TABLE, json.dumps(v4).encode())
        put(installed / TABLE, old_bytes)
        put(installed / MARKER, READY)
        for name in maps(v4) | {'white.png', 'flat.png', 'orm.png'}:
            data = (b'\xff\xd8\xff' if name.endswith('.jpg') else b'\x89PNG\r\n\x1a\n') + name.encode()
            put(original / ART / name, data)
            if name in maps(prior):
                put(installed / ART / name, data)
        for key in keys:
            for ext, before, after in zip(EXT, old, new):
                put(installed / SCENE / (key + ext), before)
                put(original / SCENE / (key + ext), after)
        put(installed / SCENE / 'rpk.anim', b'QAN1private')
        put(installed / SCENE / 'akm.wav', b'RIFFprivate')

        def run():
            showcase.upgrade_props(original, installed)

        with patch.object(showcase, f'V{version}_TABLE', digest(old_bytes)), \
             patch.object(showcase, f'V{version}', {k: pin for k in keys}):
            put(installed / TABLE, b'[]')
            run()
            assert (installed / TABLE).read_bytes() == b'[]'
            put(installed / TABLE, old_bytes)
            conflict = installed / ART / 'a4_hide_base.jpg'
            put(conflict, b'local')
            run()
            assert conflict.read_bytes() == b'local'
            conflict.unlink()

            # A reorder in either the medieval or v3 block would break old meshes.
            changed = json.loads(json.dumps(v4))
            changed[len(prior)-1]['m'] = .3
            put(original / TABLE, json.dumps(changed).encode())
            try:
                run()
            except ValueError as exc:
                assert 'indeksləri' in str(exc)
            else:
                raise AssertionError('accepted changed material indices')
            put(original / TABLE, json.dumps(v4).encode())
            assert (installed / TABLE).read_bytes() == old_bytes
            assert (installed / MARKER).read_bytes() == READY
            assert not list(root.glob('Qala-art-*'))

            run()
            run()
            backup, = root.glob('Qala-art-*')
            assert (backup / TABLE).read_bytes() == old_bytes
            assert (backup / MARKER).read_bytes() == READY
            assert (installed / TABLE).read_bytes() == (original / TABLE).read_bytes()
            assert not (installed / MARKER).exists()
            for ext, before, after in zip(EXT[:2], old, new):
                assert (backup / SCENE / ('akm' + ext)).read_bytes() == before
                assert (installed / SCENE / ('akm' + ext)).read_bytes() == after
            assert (installed / SCENE / 'akm.wav').read_bytes() == b'RIFFprivate'
            assert (installed / SCENE / 'rpk.anim').read_bytes() == b'QAN1private'
            assert (installed / SCENE / 'rpk.qgm').read_bytes() == old[0]
            assert {p.name for p in (installed / ART).glob('a*')} == maps(v4)

            # A stale ready marker must not mask a zero-byte intermediate instance.
            for n in range(56, 69):
                put(installed / f'Content/Qala/I{n:03d}.uasset', b'asset')
            put(installed / MARKER, READY)
            run()
            assert (installed / MARKER).read_bytes() == READY
            put(installed / 'Content/Qala/I067.uasset', b'')
            run()
            assert not (installed / MARKER).exists()
    print(f'PASS synthetic v{version} to v4, local changes, backups, indices, marker and rerun')


def released(source, previous, version):
    """Exercise the real release hashes in scratch. Never modify either project."""
    prior = json.loads((previous / TABLE).read_bytes())
    rows = json.loads((source / TABLE).read_bytes())
    assert len(prior) == {2: 56, 3: 66}[version]
    assert len(rows) == 69 and rows[:len(prior)] == prior
    assert maps(rows[66:]) == maps([mat('a4_' + key) for key in ('akm', 'rpk', 'hide')])
    with TemporaryDirectory() as tmp:
        root = Path(tmp)
        installed = root / 'Runtime'
        (installed / SCENE).mkdir(parents=True)
        (installed / ART).mkdir(parents=True)
        for rel in [TABLE] + [ART / name for name in maps(prior[56:])]:
            shutil.copyfile(previous / rel, installed / rel)
        for key in showcase.KEYS:
            for suffix in EXT:
                rel = SCENE / (key + suffix)
                shutil.copyfile(previous / rel, installed / rel)
        put(installed / MARKER, READY)
        showcase.upgrade_props(source, installed)
        showcase.upgrade_props(source, installed)
        backup, = root.glob('Qala-art-*')
        assert not (installed / MARKER).exists()
        assert (backup / TABLE).read_bytes() == (previous / TABLE).read_bytes()
        for rel in [TABLE] + [ART / name for name in maps(rows[56:])]:
            assert (installed / rel).read_bytes() == (source / rel).read_bytes(), rel
        for key in showcase.KEYS:
            for suffix in EXT:
                rel = SCENE / (key + suffix)
                assert (installed / rel).read_bytes() == (source / rel).read_bytes(), rel
                replaced = suffix != '.wav' and (version == 2 or key in ('akm', 'rpk'))
                assert (backup / rel).is_file() == replaced, rel
                if replaced:
                    assert (backup / rel).read_bytes() == (previous / rel).read_bytes(), rel
    print(f'PASS released v{version} inputs, six pairs, sounds, textures, backups and rerun')


if __name__ == '__main__':
    if len(sys.argv) not in (1, 3):
        raise SystemExit(__doc__)
    for v in (2, 3):
        synthetic(v)
        if len(sys.argv) == 3:
            released(PROJECT, Path(sys.argv[v-1]), v)
