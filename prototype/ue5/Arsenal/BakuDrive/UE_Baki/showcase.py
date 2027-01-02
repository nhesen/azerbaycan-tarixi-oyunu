"""Stage only complete, optional prop pairs. Existing local art takes priority."""
import shutil
from runtime_source import linked
from preflight import _file

KEYS = ('akm', 'ak74', 'svd', 'rpk', 'ppsh', 'pm')


def copy_props(project, destination):
    source = project / 'Content' / 'Scene'
    if any(linked(p) for p in (source, source.parent, destination, destination.parent)):
        raise ValueError('Content/Scene üçün keçid qovluğu istifadə etmə.')
    for key in KEYS:
        paths = [source / (key + ext) for ext in ('.qgm', '.anim')]
        if not all(p.is_file() and not linked(p) for p in paths):
            continue
        for path, magic in zip(paths, (b'QGM1', b'QAN1')):
            _file(path, magic)
        outputs = [destination / p.name for p in paths]
        # Never splice new files into a pre-existing user's animation pair.
        if any(p.exists() or linked(p) for p in outputs):
            if not all(p.is_file() and not linked(p) and p.read_bytes() == src.read_bytes()
                       for p, src in zip(outputs, paths)):
                print('Yerli model qorundu', key)
                continue
        else:
            for p, target in zip(paths, outputs):
                with p.open('rb') as src, target.open('xb') as out:
                    shutil.copyfileobj(src, out)
        sound = source / (key + '.wav')
        dst = destination / sound.name
        if sound.is_file() and not linked(sound) and not dst.exists() and not linked(dst):
            with sound.open('rb') as src, dst.open('xb') as out:
                shutil.copyfileobj(src, out)


# Released v2 inputs eligible for backup and migration.
V2 = {
    'akm': ('06bd7d197c077566e27c39e0d2370de6be1832dc3ad8830ac6ce8034c6007558', 'b1e7be07f7364a682645f55d8ea8bc346dde82b87117c08b884dbc92696fefa7', '777ad5521abf5b700b1c2f8032592d930617ad2323a586e0f05f2439f27747bc'),
    'ak74': ('29734cdd1618333fb655de6bf1c6e42aa7d79ecf1e2f959120f625e1c567d1eb', '4e397b166aa89e83d63fbf47b9cb56f8745e09dad121eb67c278386ab0d02423', '8a719556f01a8a7ec91224310813fb978c6b2a8eb60356322a6a14ac51384d22'),
    'svd': ('d4f2065fe510056f2da1a60d534b0ad90ace6f72e74346b52dbe3cda6aa7d597', 'a671e97c37e77af59f0a68209320f9f547523a627f0efd16e92d0c6e9b447eef', 'f5c0b7ad391857145eac2c716e3f849e5eaddb92f15119762f17aa6d043bfaa6'),
    'rpk': ('2f60587d5a2ce4deab95d36a2e0a7cd21d75715b178175802c8d45c35d976552', 'd01b13afac13794f67c9c107fe2274c8409d226452f0c86a97473043a9def58d', 'a34290bb85bf5eb5ae9b2f3af8fa991ffed6122470f68f45be7b79502632989e'),
    'ppsh': ('5f53fb4313c9900b95816af2768776c9529e7623072c63c4833f781b4e76c65c', '9c1be1e4ef9d99593802a93b78e2de3d05e320d6d6e2da07a1086f078050de4d', '1d5731739f890c4eca8df920552cee4c89b3ba3df9c0d66e8d9d5b4b9453968a'),
    'pm': ('e4ee20e6627368ecf5402eb8302e66a91f71f5a3d5d1d52b57bfacdca553c409', 'fdbf015d52bf81bb927e30ff26a56bd1ff3fc865127b653a4e34b1af97e39ff3', 'c58b8f6196de1ef57246e84364e317d1693f589a13cd7191d8d3daefd52c73ec'),
}
V2_TABLE = 'e177d52f7d86eb92751e604cd25a563e79e0213181ca1b6f812e4ef573e12dd2'

# Only these two released v3 pairs change in v4. Accept each pair as a
# unit, independently of the table, so an interrupted upgrade can resume.
V3 = {
    'akm': ('1422d3afbc8033ecfb01aa29e0a09af05ff4ddf4c8c5e7b820078808dd24fe8c',
            'b1d720598e69b6d6a0a558cccc1ccee027152b2c27f2d822fd3bd0932198f403'),
    'rpk': ('3f8b127458875fa4edb3da837f1fe882dbceea9d522385698c8c5c12d6255307',
            '3852bfabe5d344932b8a3de381b662cc8ea36ad3e393d73e336146403016ddd7'),
}
V3_TABLE = '938fd8f38c2a6f975a556917a28e5f4c6ff13ac16d2944d8e93407612f91a7b0'


def upgrade_props(project, runtime):
    """Append material slots and refresh known v2/v3 pairs, never the user's edits."""
    import hashlib
    import json
    import os
    import tempfile
    from pathlib import Path
    from preflight import _textures

    def hash_bytes(data):
        return hashlib.sha256(data).hexdigest()

    art = Path('Tools/SourceArt')
    scene = Path('Content/Scene')
    table = art / 'materials.json'
    marker = Path('Saved/QalaMaterials.ok')
    for base in (project, runtime):
        for rel in (art, scene, marker.parent):
            if linked(base) or linked(base / rel.parent) or linked(base / rel):
                raise ValueError('Keçid qovluğu istifadə etmə. ' + str(base / rel))
    if not (project / table).is_file():
        return copy_props(project, runtime / scene)
    new = (project / table).read_bytes()
    rows = json.loads(new)
    if len(rows) <= 56:
        return copy_props(project, runtime / scene)
    _textures(project / art)
    updates = {}

    def preserve(rel):
        print('Yerli material qorundu. Model paketi dəyişmədi.', runtime / rel)

    # Keep every released index stable, including the shared medieval rows.
    if linked(runtime / table) or not (runtime / table).is_file():
        return preserve(table)
    old = (runtime / table).read_bytes()
    if old != new:
        prefix = {V2_TABLE: 56, V3_TABLE: 66}.get(hash_bytes(old))
        if prefix is None:
            return preserve(table)
        if json.loads(old) != rows[:prefix]:
            raise ValueError('Əvvəlki materialların indeksləri dəyişib.')
        updates[table] = (old, new)

    # Only the names referenced by the additional rows are staged.
    for name in sorted({row[slot] for row in rows[56:] for slot in ('base','normal','orm') if row[slot]}):
        rel = art / name
        path = runtime / rel
        payload = (project / rel).read_bytes()
        if linked(path) or (path.exists() and (not path.is_file() or path.read_bytes() != payload)):
            return preserve(rel)
        if not path.exists():
            updates[rel] = (None, payload)

    instances = (runtime / 'Content/Qala' / f'I{i:03d}.uasset' for i in range(56, len(rows)))
    if updates or any(not p.is_file() or not p.stat().st_size for p in instances):
        # The existing Windows and Mac launchers both regenerate if their
        # completion marker is absent, including after a partial first run.
        done = runtime / marker
        if linked(done):
            return preserve(marker)
        if done.is_file():
            previous = done.read_bytes()
            if previous.strip() == b'QALA_MATERIALS_READY':
                updates[marker] = (previous, None)

    # Publish the table only after its referenced images and the rebuild marker.
    if table in updates:
        updates[table] = updates.pop(table)

    for key, expected in V2.items():
        rels = [scene / (key + suffix) for suffix in ('.qgm','.anim','.wav')]
        if any(linked(base / rel) or not (base / rel).is_file()
               for rel in rels[:2] for base in (runtime,project)):
            continue
        prior = [(runtime / rel).read_bytes() for rel in rels[:2]]
        if tuple(map(hash_bytes, prior)) not in (expected[:2], V3.get(key)):
            continue
        for rel, previous, magic in zip(rels, prior, (b'QGM1',b'QAN1')):
            payload = _file(project / rel, magic).read_bytes()
            if previous != payload:
                updates[rel] = (previous, payload)
        cue = rels[2]
        if all((b / cue).is_file() and not linked(b / cue) for b in (runtime,project)):
            previous = (runtime / cue).read_bytes()
            payload = (project / cue).read_bytes()
            if hash_bytes(previous) == expected[2] and previous != payload:
                updates[cue] = (previous, payload)

    def publish(stage):
        # Complete all writes before touching the old installation. A disk
        # space failure must leave the current art and the marker intact.
        for rel, (_, payload) in updates.items():
            if payload is not None:
                (stage / rel).parent.mkdir(parents=True, exist_ok=True)
                (stage / rel).write_bytes(payload)
        # Keep recoverable originals outside UE content and compilation paths.
        backup = Path(tempfile.mkdtemp(prefix='Qala-art-', dir=runtime.parent))
        print('Əvvəlki material və model faylları saxlanır', backup)
        applied = []
        try:
            for rel, (previous, payload) in updates.items():
                target = runtime / rel
                if linked(target) or (previous is not None and target.read_bytes()!=previous):
                    raise ValueError('Yeniləmə zamanı fayl dəyişdi. ' + str(target))
                if previous is not None:
                    saved = backup / rel
                    saved.parent.mkdir(parents=True, exist_ok=True)
                    target.rename(saved)
                applied.append((rel, previous, payload))
                if payload is not None:
                    # Same-volume NTFS, no replacement if another file appeared.
                    os.link(stage / rel, target)
        except BaseException:
            for rel, previous, payload in reversed(applied):
                target = runtime / rel
                if linked(target):
                    continue
                if payload is not None and target.is_file() and target.samefile(stage / rel):
                    target.unlink()
                if previous is not None and not target.exists():
                    (backup / rel).rename(target)
            raise

    if updates:
        with tempfile.TemporaryDirectory(prefix='Qala-prep-', dir=runtime.parent) as work:
            publish(Path(work))
    copy_props(project, runtime / scene)
