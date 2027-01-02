"""Offline, no UE. Optional: python Tests/ShowcaseUpgrade.py V2_PROJECT V3_PROJECT V4_PROJECT V5_PROJECT"""
from hashlib import sha256
import json
import os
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
    v5 = v3 + [mat('a5_' + key) for key in ('akm', 'rpk', 'hide', 'cloth', 'suede')]
    prior = {2: v2, 3: v3, 4: v4}[version]
    old_bytes = json.dumps(prior).encode()
    old = [b'QGM1old', b'QAN1old', b'RIFFsame']
    new = [b'QGM1new', b'QAN1new', b'RIFFsame']
    pin = tuple(map(digest, old if version == 2 else old[:2]))
    keys = ('akm', 'rpk', 'pm') if version == 2 else ('akm', 'rpk')

    with TemporaryDirectory() as tmp:
        root = Path(tmp)
        original, installed = root / original, root / installed
        put(original / TABLE, json.dumps(v5).encode())
        put(installed / TABLE, old_bytes)
        put(installed / MARKER, READY)
        old_maps = {}
        for name in maps(v5) | maps(v4) | {'white.png', 'flat.png', 'orm.png'}:
            data = (b'\xff\xd8\xff' if name.endswith('.jpg') else b'\x89PNG\r\n\x1a\n') + name.encode()
            if name.startswith('a4_'):
                old_maps[name] = digest(data)
            else:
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
             patch.object(showcase, 'V4_MAPS', old_maps), \
             patch.object(showcase, f'V{version}', {k: pin for k in keys}):
            put(installed / TABLE, b'[]')
            run()
            assert (installed / TABLE).read_bytes() == b'[]'
            put(installed / TABLE, old_bytes)
            if version == 4:
                run()
                assert (installed / TABLE).read_bytes() == old_bytes
                assert (installed / SCENE / 'akm.qgm').read_bytes() == old[0]
                assert (installed / SCENE / 'rpk.anim').read_bytes() == b'QAN1private'
                (installed / SCENE / 'rpk.anim').unlink()
                run()
                assert not (installed / SCENE / 'rpk.anim').exists()
                assert (installed / TABLE).read_bytes() == old_bytes
                put(installed / SCENE / 'rpk.anim', old[1])
                hide = installed / ART / 'a4_hide_base.jpg'
                initial = hide.read_bytes()
                put(hide, b'private')
                run()
                assert (installed / TABLE).read_bytes() == old_bytes
                assert hide.read_bytes() == b'private'
                put(hide, initial)
            conflict = installed / ART / 'a5_hide_base.jpg'
            put(conflict, b'local')
            run()
            assert conflict.read_bytes() == b'local'
            conflict.unlink()

            # A reorder in either the medieval or v3 block would break old meshes.
            changed = json.loads(json.dumps(v5))
            changed[min(66, len(prior))-1]['m'] = .3
            put(original / TABLE, json.dumps(changed).encode())
            try:
                run()
            except ValueError as exc:
                assert 'indeksləri' in str(exc)
            else:
                raise AssertionError('accepted changed material indices')
            swapped = list(v5)
            swapped[69], swapped[70] = swapped[70], swapped[69]
            put(original / TABLE, json.dumps(swapped).encode())
            try:
                run()
            except ValueError as exc:
                assert 'indeksləri' in str(exc)
            else:
                raise AssertionError('accepted reordered glove materials')
            put(original / TABLE, json.dumps(v5).encode())
            assert (installed / TABLE).read_bytes() == old_bytes
            assert (installed / MARKER).read_bytes() == READY
            assert not list(root.glob('Qala-art-*'))

            if version == 4:
                # Fail after the table and first model have been published.
                link = os.link

                def fail(src, dst):
                    if dst.name == 'akm.anim':
                        raise OSError('write failure')
                    link(src, dst)

                with patch('os.link', fail):
                    try:
                        run()
                    except OSError as exc:
                        assert 'write failure' in str(exc)
                    else:
                        raise AssertionError('fault injection did not run')
                assert (installed / MARKER).read_bytes() == READY
                assert (installed / TABLE).read_bytes() == old_bytes
                assert (installed / SCENE / 'akm.qgm').read_bytes() == old[0]
                assert not list((installed / ART).glob('a5_*'))
                assert all(not p.is_file() for d in root.glob('Qala-art-*') for p in d.rglob('*'))

            run()
            run()
            backup, = [d for d in root.glob('Qala-art-*') if (d / TABLE).is_file()]
            assert (backup / TABLE).read_bytes() == old_bytes
            assert (backup / MARKER).read_bytes() == READY
            assert (installed / TABLE).read_bytes() == (original / TABLE).read_bytes()
            assert not (installed / MARKER).exists()
            for ext, before, after in zip(EXT[:2], old, new):
                assert (backup / SCENE / ('akm' + ext)).read_bytes() == before
                assert (installed / SCENE / ('akm' + ext)).read_bytes() == after
            assert (installed / SCENE / 'akm.wav').read_bytes() == b'RIFFprivate'
            if version == 4:
                assert (installed / SCENE / 'rpk.anim').read_bytes() == new[1]
                assert (installed / SCENE / 'rpk.qgm').read_bytes() == new[0]
            else:
                assert (installed / SCENE / 'rpk.anim').read_bytes() == b'QAN1private'
                assert (installed / SCENE / 'rpk.qgm').read_bytes() == old[0]
            assert {p.name for p in (installed / ART).glob('a*')} == maps(v5) | maps(prior)

            # A stale ready marker must not mask a zero-byte glove instance.
            for n in range(56, len(v5)):
                put(installed / f'Content/Qala/I{n:03d}.uasset', b'asset')
            put(installed / MARKER, READY)
            run()
            assert (installed / MARKER).read_bytes() == READY
            put(installed / 'Content/Qala/I070.uasset', b'')
            run()
            assert not (installed / MARKER).exists()
    print(f'PASS synthetic v{version} to v6, local changes, backups, indices, marker and rerun')


def same_atlas():
    """V5 and V6 share materials. Migrate pairs independently and atomically."""
    rows = [mat(f'a3_{n:02d}') for n in range(66)]
    rows.extend(mat('a5_' + name) for name in showcase.V5_SLOTS)
    table = json.dumps(rows).encode()
    old = (b'QGM1v5', b'QAN1v5')
    new = (b'QGM1v6', b'QAN1v6')
    with TemporaryDirectory() as tmp:
        root = Path(tmp)
        original, installed = root / 'Project', root / 'Runtime'
        for folder in (original, installed):
            put(folder / TABLE, table)
            for name in maps(rows) | {'white.png', 'flat.png', 'orm.png'}:
                signature = bytes.fromhex('ffd8ff' if name.endswith('jpg') else '89504e470d0a1a0a')
                put(folder / ART / name, signature + name.encode())
            for key in ('akm', 'rpk'):
                for suffix, data in zip(EXT, new if folder == original else old):
                    put(folder / SCENE / (key + suffix), data)
                put(folder / SCENE / (key + '.wav'), b'RIFFsame')
        put(installed / MARKER, READY)
        for n in range(56, len(rows)):
            put(installed / f'Content/Qala/I{n:03d}.uasset', b'asset')
        hashes = {key: tuple(map(digest, old)) for key in ('akm', 'rpk')}

        def run():
            showcase.upgrade_props(original, installed)

        with patch.object(showcase, 'V5', hashes):
            # Refuse a pre-existing atlas edit before committing either pair.
            atlas = ART / 'a5_hide_normal.png'
            put(installed / atlas, b'custom')
            run()
            assert (installed / atlas).read_bytes() == b'custom'
            assert not list(root.glob('Qala-art-*'))
            shutil.copyfile(original / atlas, installed / atlas)

            # A write failure in the second animation must undo both pairs.
            link = os.link

            def fail(src, dst):
                if dst.name == 'rpk.anim':
                    raise OSError('write failure')
                link(src, dst)

            with patch('os.link', fail):
                try:
                    run()
                except OSError as exc:
                    assert 'write failure' in str(exc)
                else:
                    raise AssertionError('fault injection did not run')
            for key in hashes:
                for ext, data in zip(EXT, old):
                    assert (installed / SCENE / (key + ext)).read_bytes() == data
            assert (installed / MARKER).read_bytes() == READY
            assert all(not p.is_file() for d in root.glob('Qala-art-*') for p in d.rglob('*'))

            # A mismatched pair must never be spliced. Its sibling can update.
            put(installed / SCENE / 'rpk.anim', b'QAN1private')
            put(installed / SCENE / 'akm.wav', b'RIFFprivate')
            run()
            run()
            saved, = [d for d in root.glob('Qala-art-*') if (d / SCENE / 'akm.qgm').exists()]
            assert {f.name for f in saved.rglob('*') if f.is_file()} == {'akm.qgm', 'akm.anim'}
            for ext, before, after in zip(EXT, old, new):
                assert (installed / SCENE / ('akm' + ext)).read_bytes() == after
                assert (saved / SCENE / ('akm' + ext)).read_bytes() == before
            assert (installed / SCENE / 'akm.wav').read_bytes() == b'RIFFprivate'
            assert (installed / SCENE / 'rpk.qgm').read_bytes() == old[0]
            assert (installed / SCENE / 'rpk.anim').read_bytes() == b'QAN1private'
            assert (installed / TABLE).read_bytes() == table
            assert (installed / MARKER).read_bytes() == READY

            # Missing files from a partial installation are never guessed.
            (installed / SCENE / 'rpk.anim').unlink()
            run()
            assert not (installed / SCENE / 'rpk.anim').exists()
            put(installed / SCENE / 'rpk.anim', old[1])
            run()
            run()
            for ext, after in zip(EXT, new):
                assert (installed / SCENE / ('rpk' + ext)).read_bytes() == after
            assert (installed / MARKER).read_bytes() == READY
            assert len([d for d in root.glob('Qala-art-*') if (d / SCENE / 'rpk.anim').exists()]) == 1

            # A totally missing pair is installed together or not at all.
            pair = [installed / SCENE / ('rpk' + suffix) for suffix in EXT[:2]]
            for file in pair:
                file.unlink()
            with patch('os.link', fail):
                try:
                    run()
                except OSError as exc:
                    assert 'write failure' in str(exc)
                else:
                    raise AssertionError('missing pair bypassed staging')
            assert not any(file.exists() for file in pair)
            run()
            assert tuple(file.read_bytes() for file in pair) == new
    print('PASS synthetic v5 to v6, rollback, partial pairs, local edits, backups, rerun and marker')


def released(source, previous, version):
    """Exercise the real release hashes in scratch. Never modify either project."""
    prior = json.loads((previous / TABLE).read_bytes())
    rows = json.loads((source / TABLE).read_bytes())
    assert len(prior) == {2: 56, 3: 66, 4: 69, 5: 71}[version]
    if version == 5:
        assert (source / TABLE).read_bytes() == (previous / TABLE).read_bytes()
    prefix = min(66, len(prior))
    assert len(rows) == 71 and rows[:prefix] == prior[:prefix]
    showcase.check_slots(rows)
    assert maps(rows[66:]) == maps([mat('a5_' + key) for key in showcase.V5_SLOTS])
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
        if version == 5:
            for i in range(56, len(rows)):
                put(installed / f'Content/Qala/I{i:03d}.uasset', b'asset')
        if version == 4:
            # Test a real local edit using a disposable copy of the release.
            private = SCENE / 'akm.anim'
            changed = (previous / private).read_bytes() + b'local'
            put(installed / private, changed)
            showcase.upgrade_props(source, installed)
            assert (installed / private).read_bytes() == changed
            assert (installed / TABLE).read_bytes() == (previous / TABLE).read_bytes()
            assert (installed / MARKER).read_bytes() == READY
            assert not list((installed / ART).glob('a5_*'))
            assert not list(root.glob('Qala-art-*'))
            shutil.copyfile(previous / private, installed / private)
        showcase.upgrade_props(source, installed)
        showcase.upgrade_props(source, installed)
        backup, = root.glob('Qala-art-*')
        if version == 5:
            assert (installed / MARKER).read_bytes() == READY
            assert {f.relative_to(backup) for f in backup.rglob('*') if f.is_file()} == {
                SCENE / (k + suffix) for k in ('akm', 'rpk') for suffix in ('.qgm', '.anim')}
        else:
            assert not (installed / MARKER).exists()
            assert (backup / TABLE).read_bytes() == (previous / TABLE).read_bytes()
        for rel in [TABLE] + [ART / name for name in maps(rows[56:])]:
            assert (installed / rel).read_bytes() == (source / rel).read_bytes(), rel
        for key in showcase.KEYS:
            for suffix in EXT:
                rel = SCENE / (key + suffix)
                assert (installed / rel).read_bytes() == (source / rel).read_bytes(), rel
                replaced = (previous / rel).read_bytes() != (source / rel).read_bytes()
                if suffix == '.qgm':
                    assert replaced == (version == 2 or key in ('akm', 'rpk')), rel
                assert (backup / rel).is_file() == replaced, rel
                if replaced:
                    assert (backup / rel).read_bytes() == (previous / rel).read_bytes(), rel
        if version == 4:
            for name in maps(prior[66:]):
                rel = ART / name
                assert (installed / rel).read_bytes() == (previous / rel).read_bytes()
    print(f'PASS released v{version} inputs, six pairs, sounds, textures, backups and rerun')


if __name__ == '__main__':
    if len(sys.argv) not in (1, 3, 4, 5):
        raise SystemExit(__doc__)
    for v in (2, 3, 4):
        synthetic(v)
        if len(sys.argv) >= v:
            released(PROJECT, Path(sys.argv[v-1]), v)
    same_atlas()
    if len(sys.argv) == 5:
        released(PROJECT, Path(sys.argv[4]), 5)
