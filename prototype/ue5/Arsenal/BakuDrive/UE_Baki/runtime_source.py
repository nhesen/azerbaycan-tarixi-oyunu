"""Check and renew generated UE source locally. Never copy, link or fetch Content."""
import hashlib
import json
from pathlib import Path
import tempfile

from adapter import base, check_vehicle_policy, lock, mirror_files, validate
from preflight import source_inputs

STAMP = 'Qala-code.json'
# Known pre-stamp generators. Preserve offline migration across footing changes.
PRE_WALKER_METRO = '8462925cfd0fc6e557a3225de698fb86cf232fa8310fdac897865652d26c617d'
PRE_REPORT_PAWN = 'f6c6bfa0c973a4bd3a44f92a63df5f743b58c93f8418fa1576d8aa900f4dc409'
PRE_REPORT_HEADER = '05db4a6ce5e66c03ab21f3f07b9103419842d7e5c3c9161de1504d7ea20fae6a'
PRE_SLOPE_PAWN = '428b947472852a6e04c721808a8700663570a0ad8bec8846990805816e985bf0'
PRE_SLOPE_HEADER = '541c9b67df1a6b3df81fc11be0970b8ba73b84154b50057593704cd239a2c0da'
PRE_SLOPE_HELP = '56cf03ba57774f47a318c2fe95bc08ca9289456e964a79cb81b17c8f9c144823'
OLD_BUILD = 'fab534083933db73b300a08c5cb9cb2195609ab1ffbc112173254795b0b46730'
OLD_STORY_PAWN = '52741aa84921fb4d50825fd273cecdf5645314d26d5497a1c4161e818916af00'
OLD_CAR_SOUND = 'b2409b144caec915a194a4ab59e2b28364fd8db6efd39a70c2efc4b1ba5b6ac8'
PRE_HINT_WALKER = '3b56464202d1f0f66a0043f7751765ba552c75cc0c1bcaa9b7fc3f33bf35e4b2'
PRE_TRANSFER_PAWN = 'dc23fb1c9abb52a0920862080cf07d6a0e0fe75b41ca5580dd9892a3ae86545c'
OLD_PAWN = '1538251bf64cb56b49829d8a61a321c02cfc2de1c10eb31a5a53638dabfcf31c'
PRE_MOUNT_PLAY = 'a69ef33cd4e5ea72ce932bc8e86fdf4dc68d02912a5738289752533af0e716ef'
OLD_PLAY = '41c0fa7e8f854c9636344ee78b60eea2d892073cf3b3a1488387d37b02015658'
PRE_RESCUE_HELP = '6918743bf7757b21e34b8bf4b1a825387160eaab8a3938b9561ea28b3b459078'
OLD_HELP = '0046714e87eba1017d36e623ee416b7829243e6d9d005857d9e3451e651c48df'
OLD_QUARTER_HELP = '23d9ed135d945cb9182a80836c3982b07468609c1d059d8fee1964e6639d0af8'
OLD_METRE_SWEEP_HELP = '1b32eb147aca88b7fdde1ae33aff74c09f04b148d0a5430564bc874161387732'
OLD_MAP = '8109741377e3ce02f2696ef730773466b77d4f74b248dd8533fcbd19b164a56d'
PRE_SMOKE_PEOPLE = '3359fa2dbbb8cb5e919470a4b355c905802ae53c6e6db4424d06c057e4a9ea16'
OLD_PEOPLE = '44feeddb8b0725aca844cf8a36b9a3cc0b1f06759783546219d5cf6ece1838f8'
OLD_TRAFFIC = 'd79e309b70292028dcbe0ba8ca7394472b1a705ddec9206d8989fbbdba40a5b5'
# Exact previous local game headers by path. Keep edited copies protected.
PRE_GAME = {
    "QalaQapisi/QalaInspection.h": {"ce37d1cd32556933d82ca3250cd90b5311d56aeb7ada608211a685aa5263c02d"},
    # 6109d749, before terminal city notices outlived the ordinary offer timer.
    'BakuDrive/BakuDrivePawn.cpp': {
        '87ecf0df48fb9684e792f5b01d69a854dc022eaa6f83e842444d2cd3db3d84fc',
        '8dbb2f9eef9eb0c9e02ac0164c31ca763c50a3c2eee98c81c28f31115f0379df',
    },
    'BakuDrive/BakuDrivePawn.h': {'b80ab63de7781189add91ddbde3b673843165560b62a33b2da15363adfb4a0c7'},
    'BakuDrive/BakuHelp.h': {'3f71dd5b9fdcbedc1bc2a3860bc5282b007eaa66e4eeaef9eb63d58c1b886658'},
    # Previous street candidates used a spherical radius around each pin.
    'BakuDrive/BakuHelp.cpp': {
        '90c2f14d5c64359ceadbbbaa6295391ddee24ed55fd72c97d701b7550ca65173',
        'e7d78df882f8019e909ef03c4e4598c5c5e93938e860dea6814b2a6b01ddec9d',
        'a9e103439f6b4863146ae294646c2a73040948f1e9e3ae58fc03d995c1a47c62',
    },
    'QalaQapisi/QalaMesh.h': {
        '125a344616a2680a68faf25a5e7ce2a6840ad6ae4ea4823eac6ed2af0405de40',
        '9b6e1a2d7bb53cb9a1ef2820f5af9640bea30d386132df052b453bc84a4350da',
        'cb7ffc75212acac1ad0780d5df22c8dd48882d919f42851326b12690b601c34b',
    },
    'QalaQapisi/QalaPlay.cpp': {
        '58e98ffd0c36694ca31a87c9edb86990c1855ddc85747c551e02bdf944e3018f',
        'cf29db7530f428ee5645f55297f1ccdd3dafee92dfb48078a39887678f181d50',
        '2d032de12e47109773a5eb9ea7afe1234fb27be968eaf1d1772179bef2b6f5c3',
        'd3b15071e62bcedcc32bb065d877a08605cbeef0baad76a4913a476328d99f0a',
        'bbaf89f4e5d07b48be3c40c0f3fdedfdae4a34dacf37af2b4497f1bad3bfc1e2',
        'aecefad0e27cb30b484a2c6e3fcb360268004c7ce901790b5ea741a57993c787',
    },
    'QalaQapisi/QalaVisual.h': {
        'ef4d6cd705eb5672881193cf20339a665361fa13a3c5a7ee2156c33a6238ec85',
        '764c3ee303f572f7d22e3bf0de54cf31733a1fcbcc82fc6226460681af106293',
    },
    'QalaQapisi/QalaStage.h': {
        'd5ad6c0f4f28bdbeb9df67f8ac548d11b461f47898210758f181e20a2052ca4c',
        '07630d77f565a73138bab049f6bb6d894b77560c02f936154265e0893ccd09fe',
        '4beeb5993217732adf6d89a69957ba93102f72c1c2eee0402044c705af077278',
        'db847ad408ecc397a60f99b9c29ceff73bff53cebe5bd325f4c44d5443473558',
        '7d7b24050c1ccc8da5180f00df29ac8b448e3c3b824d9b230f1380eadff07ccf',
        '3dcc88f3562b6850221febbd3ece3529d414e0e65a3a82225ad68b44a8a5c5e1',
    },
    'QalaQapisi/QalaDuel.h': {
        '5d9b9e138a6cd612c2e9c8890c306cd01f9a3f51d1cfec8c71efaca91154e3f6',
        '0a07d963be0ea9167202b3a5cce15c717dd9d581fae18c0211f5d8dfbe9beb27',
        '766727c632d59be8def163e460a9406521381a318dacb07b4f0a12f55d1ad420',
        '00083cecee430585be59c92a6854e97308fe7d1ce02c2e111461f1a413880ee1',
        '49101f7d72f822685b8976612ff636e44ccdcffe254b0a0b8cdb43daf55d6370',
        '9f2736337a03a065d1afc0caaad0472ed023ae685f423af35a5d65aadb1ce7a1',
    },
}
# The initial walker transfer used to retry indefinitely after finding a street.
PRE_FOOT_HANDOFF = {
    'BakuDrive/BakuDrivePawn.cpp': 'f8c0b43eaa123b513c9a51598afeedb4847b059c2003ac0cbb916b5d9d889020',
    'BakuDrive/BakuDrivePawn.h': 'c400aef1cf1481216c6f282abf94d7742a54d5700f2f015b157f68b85f1219be',
}
# Legacy city pawn placed the character even after the selected site failed.
PRE_STREET_RETRY = {
    'BakuDrive/BakuDrivePawn.cpp': '8c8d45bd5c285971b09e929a4550eb1d998076c47987ec72015144ea98010ff9',
    'BakuDrive/BakuDrivePawn.h': 'f2be6bdcbc692ef7f67f296d6207c9f7c740a6514f15fb7024268f728c04433a',
}
# Segment projection added the signed road vector to the private lane record.
PRE_PROJECTION = {
    'BakuDrive/BakuHelp.cpp': '15c6d4655dd80bb1be2b20b497182c4b4c4f34666b0677cd57316aab0ae4e49d',
    'BakuDrive/BakuHelp.h': '9eb5d1ea47c522742454c02111f6dd6057aeff67a1fde7a6a94e692636d6d2e5',
}
# Before the final handoff reused the road approach check.
PRE_APPROACH = {
    'BakuDrive/BakuDrivePawn.cpp': '897fabb1a92539d0bc2dc27551c23b52c7c1e3f6969639ec9c9648343a86ea71',
    'BakuDrive/BakuHelp.cpp': 'bf02690b58241975a35827a5e42f06df30594a872b89e782344ed7b7037b8235',
    'BakuDrive/BakuHelp.h': '2846d6f24c6c7efd58080890db62eb908338da43ff5f6ddaf8efb586e59ca656',
}
# Exact generated files from the previous city with buses and civilian crowds.
# Accept them only at their original paths during an explicit source refresh.
PRE_EMPTY_STREETS = {
    'BakuDrive/BakuBikeTester.h': '70e51f6b0962fb8d3b364dd6f5054291aa7cce08b04172d01ebb403528763bc0',
    'BakuDrive/BakuWalkTester.h': '089ed3e90bf96eaccbe42827a25da5368c06c290299478e48f9b71d77487ff6f',
    'BakuDrive/BakuWalkTester.cpp': 'd1b923dce1b9ac8b5576d1d620e7536961ddf16b3c8fe9deb36f788ecc8cc4b1',
    'BakuDrive/BakuBikeTester.cpp': 'bf85404b80facf9bbc345b2b1095e9dc94ec4427076d7852cf2ba3d8af38bcd8',
    'BakuDrive/BakuMetroTester.cpp': '83fd9febaa720a77a198683742896b0195882a9b82fd996891e41ba1a42b24e3',
    'BakuDrive/BakuMetroCrowd.h': '13bfa373fd961101d87925745ed0e79932d66e13fc3c8269b919e38c15a468e0',
    'BakuDrive/QalaPolicy.h': '81d3a87d8e8a86db30f74adcf8c305fd1e88b697ce166d6d750deb2be76339ef',
    'BakuDrive/BakuDrivePawn.cpp': '56c0a883b093f64eff91cec63399a5cac1a407fbcd6cecd7f593a547fbdbdf8e',
    'BakuDrive/BakuPeople.cpp': 'e4b466ded36268f1fc45b442c170f4d5b7b6452a92330a89a15062dbc3d27b12',
    'BakuDrive/BakuTraffic.cpp': 'e5759ed29fee5cfe48867927388ca97d5b2ea4dd97b242d1f8ee44e3568bf384',
}


def digest(data):
    return hashlib.sha256(data.replace(b'\r\n', b'\n')).hexdigest()


def inputs(project):
    paths = [base / key for key in ('adapter.py', 'connected.py', 'QalaFoot.inl', 'QalaPolicy.h')]
    values = {p.name: digest(p.read_bytes()) for p in paths}
    for path in (project / 'Source').rglob('*'):
        if path.is_file():
            values[path.relative_to(project).as_posix()] = digest(path.read_bytes())
    return values


def stamp(files, project):
    hashes = {k[7:]: digest(v) for k, v in files.items() if k.startswith('Source/')}
    files['Source/' + STAMP] = json.dumps(
        dict(files=hashes, inputs=inputs(project)), sort_keys=True, indent=2).encode()


def linked(path):
    return path.is_symlink() or getattr(path, 'is_junction', lambda: False)()


def check_marker(runtime):
    marker = runtime / 'Qala.source'
    if (linked(runtime) or linked(marker) or not marker.is_file()
            or marker.read_text('ascii') != lock['commit']):
        raise ValueError('Runtime mənbəyi fərqlidir')


def snapshot(folder):
    if linked(folder) or not folder.is_dir():
        raise ValueError(str(folder))
    result = {}
    for path in folder.rglob('*'):
        if linked(path):
            raise ValueError(str(path))
        if path.is_file() and path != folder / STAMP:
            result[path.relative_to(folder).as_posix()] = digest(path.read_bytes())
    return result


def compare(actual, expected):
    if not isinstance(expected, dict):
        raise ValueError(STAMP)
    for name in sorted(actual.keys() | expected.keys()):
        if actual.get(name) != expected.get(name):
            raise ValueError('Runtime kodu fərqlidir: ' + name + '. UE_Baki/OXU.md faylına bax.')


def recorded(folder):
    path = folder / STAMP
    if linked(path):
        raise ValueError(str(path))
    if not path.exists():
        return None
    data = json.loads(path.read_bytes())
    if not isinstance(data, dict) or not all(isinstance(data.get(k), dict) for k in ('files', 'inputs')):
        raise ValueError(str(path))
    return data


def expected(runtime, source=None, *, project=None):
    from connected import CITY_MODE_COOK, compose_files
    import native_project
    project = project or runtime.parent.parent
    if native_project.is_native(project):
        files = native_project.read_current(project)
    else:
        if source is None:
            source = runtime.parent / '.cache-city' / lock['commit']
        if (source / 'unreal/BakuDrive.uproject').is_file():
            source = source / 'unreal'
        _, overlay = validate(source)
        files = compose_files(overlay, project)
    for key, value in files.items():
        if key.startswith('Config/') or key == 'QalaQapisi.uproject':
            installed = digest((runtime / key).read_bytes())
            # Older editor installs predate the explicit packaging rule.
            # Only the exact previous file is compatible. Never rewrite it here.
            if (key == 'Config/DefaultGame.ini' and value.endswith(CITY_MODE_COOK)
                    and installed == digest(value[:-len(CITY_MODE_COOK)])):
                continue
            if installed != digest(value):
                raise ValueError('Konfiqurasiya fərqlidir: ' + key)
    return {k[7:]: v for k, v in files.items() if k.startswith('Source/')}


def check_source(runtime, source=None, *, project=None):
    folder = runtime / 'Source'
    record = recorded(folder)
    if record is None:
        # Legacy installations can still be checked without changing them.
        files = expected(runtime, source, project=project)
        record = json.loads(files[STAMP])
    compare(snapshot(folder), record['files'])
    check_vehicle_policy((folder / 'BakuDrive/QalaPolicy.h').read_bytes())
    compare(inputs(project or runtime.parent.parent), record['inputs'])


def refresh(runtime, source=None, *, project=None):
    """Explicit action only. Keep the previous tree outside UE's compilation paths."""
    check_marker(runtime)
    source_inputs(project or runtime.parent.parent)
    files = expected(runtime, source, project=project)
    wanted = json.loads(files[STAMP])['files']
    folder = runtime / 'Source'
    previous = snapshot(folder)
    record = recorded(folder)
    if record is None:
        # No record of local edits. Migrate only the known pre-stamp build.
        baseline = wanted.copy()
        for name, versions in PRE_GAME.items():
            if name in wanted and previous.get(name) in versions:
                baseline[name] = previous[name]
        for generation in (PRE_EMPTY_STREETS, PRE_APPROACH, PRE_PROJECTION, PRE_STREET_RETRY, PRE_FOOT_HANDOFF):
            for name, known in generation.items():
                if name in wanted and previous.get(name) == known:
                    baseline[name] = known
        if previous.get('BakuDrive/BakuMetroTester.cpp') == PRE_WALKER_METRO:
            baseline['BakuDrive/BakuMetroTester.cpp'] = PRE_WALKER_METRO
        if previous.get('BakuDrive/BakuCarSound.cpp') == OLD_CAR_SOUND:
            baseline['BakuDrive/BakuCarSound.cpp'] = OLD_CAR_SOUND
        if previous.get('QalaQapisi/QalaQapisi.Build.cs') == OLD_BUILD:
            baseline['QalaQapisi/QalaQapisi.Build.cs'] = OLD_BUILD
        walker = 'BakuDrive/BakuWalker.cpp'
        if previous.get(walker) == PRE_HINT_WALKER:
            baseline[walker] = PRE_HINT_WALKER
        header = 'BakuDrive/BakuDrivePawn.h'
        if previous.get(header) in (PRE_SLOPE_HEADER, PRE_REPORT_HEADER):
            baseline[header] = previous[header]
        pawn = 'BakuDrive/BakuDrivePawn.cpp'
        if previous.get(pawn) in (PRE_REPORT_PAWN, PRE_SLOPE_PAWN, PRE_TRANSFER_PAWN, OLD_PAWN, OLD_STORY_PAWN):
            baseline[pawn] = previous[pawn]
        play = previous.get('QalaQapisi/QalaPlay.cpp')
        if play in (OLD_PLAY, PRE_MOUNT_PLAY):
            baseline['QalaQapisi/QalaPlay.cpp'] = play
        helper = previous.get('BakuDrive/BakuHelp.cpp')
        if helper in (PRE_SLOPE_HELP, PRE_RESCUE_HELP, OLD_HELP, OLD_QUARTER_HELP, OLD_METRE_SWEEP_HELP):
            baseline['BakuDrive/BakuHelp.cpp'] = helper
        if previous.get('BakuDrive/BakuTraffic.cpp') == OLD_TRAFFIC:
            baseline['BakuDrive/BakuTraffic.cpp'] = OLD_TRAFFIC
        if previous.get('BakuDrive/BakuMap.cpp') == OLD_MAP:
            baseline['BakuDrive/BakuMap.cpp'] = OLD_MAP
        people = previous.get('BakuDrive/BakuPeople.cpp')
        if people in (OLD_PEOPLE, PRE_SMOKE_PEOPLE):
            baseline['BakuDrive/BakuPeople.cpp'] = people
        compare(previous, baseline)
    else:
        compare(previous, record['files'])
        if previous == wanted and record['inputs'] == inputs(project or runtime.parent.parent):
            return None
    with tempfile.TemporaryDirectory(prefix='Combined-', dir=runtime.parent) as tmp:
        staged = Path(tmp) / 'Source'
        mirror_files(staged, files)
        source_inputs(staged.parent)
        compare(snapshot(staged), wanted)
        if snapshot(folder) != previous or recorded(folder) != record:
            raise ValueError('Yeniləmə zamanı Runtime dəyişdi')
        check_marker(runtime)
        backup = Path(tempfile.mkdtemp(prefix='Qala-build-', dir=runtime.parent)) / 'Source'
        folder.rename(backup)
        try:
            staged.rename(folder)
        except OSError:
            backup.rename(folder)
            raise
        return backup
