"""Exercise the merged UE project through the same keyboard route as the player.

Run without arguments to test all five entrances. --site N isolates a failure.
--test uses only synthetic data and does not start the engine.
"""
import argparse
import hashlib
from datetime import datetime
import json
import math
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

project = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(project/'UE_Baki'))
import install_city
from install_city import storage_root
from connected import ground
from readiness import TRAFFIC, _header, _json, _package

TIMEOUT = 600

# Independent reference in metres, east and south of the origin in Atlas/Baki.html.
SITES = {1: (-447.67, 428.18), 2: (-767.86, 424.73), 3: (-494.81, -88.61),
         4: (-949.11, 633.94), 5: (6540.47, -6665.73)}
STEPS = ('QALA_CITY_SELECTED', 'QALA_CITY_REQUEST', 'QALA_SITE_READY',
         'QALA_CITY_FOOT_READY', 'QALA_CITY_ON_GROUND', 'QALA_CITY_WALKED', 'QALA_CITY_F10',
         'QALA_DUEL_MOUNTED', 'QALA_CITY_RETURN_OK')
TRAVEL = ('QALA_SITE_', 'QALA_CITY_', 'QALA_DUEL_MOUNTED')
ERRORS = ('Fatal error:', 'Assertion failed:', 'TravelFailure', 'QALA_SITE_FALLBACK',
          'QALA_CITY_MISSING', 'QALA_LOAD_FAILED', 'QALA_CITY_FAILED',
          'QALA_CITY_FOOT_FAILED', 'The city has no ground', 'Traffic: no lanes or no cars')
PREFIX = re.compile(r'^(?:\[[^\]]*\]\s*)*(LogTemp|LogBakuDrive):\s*(?:(?:Display|Log):\s*)?(.*)$')
UE_TIME = re.compile(r'^\[(\d{4}\.\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}:\d{3})\]')
# QalaPlay emits %.2f coordinates and a %.3f heading. The movement
# tolerance below assumes these exact units and rounding.
POSITION = re.compile(r'X=(-?[0-9]+\.[0-9]{2}) Y=(-?[0-9]+\.[0-9]{2}) Z=(-?[0-9]+\.[0-9]{2})')
# Parse a complete summary even when its counts indicate failure. Filtering
# out zero counts in the regex hid contradictory records after a valid one.
SERVICES = {
    'ground': re.compile(r'Ground: (\d+) pieces'),
    'metro': re.compile(r'Metro: (\d+) stations, (\d+) trains'),
    'traffic': re.compile(r'Traffic: (\d+) lanes, (\d+) turns, (\d+) kinds of cars, (\d+) on the road'),
}
METRO_FAILURE = re.compile(
    r"^(?:(?:Error|Warning):\s*)?Metro: (?:its list can't be read|not in this game|no piece )")
# A second, broken summary must not be ignored after a valid record.
# Other UE diagnostics such as "Metro: 23 kinds of pieces come" are normal.
# "Metro: station 3 is there" describes a loaded station, not a count.
SUMMARY = re.compile(
    r'^(?:Ground:|Traffic:.*\b(?:lanes?|turns?|kinds? of cars?|on the road)\b'
    r'|Metro:.*\b(?:stations|trains)\b|Metro:.*\d+\s+(?:station|train)\b)')
ENGINE = re.compile(r'^(?:\[[^\]]*\]\s*)*LogInit:\s*(?:(?:Display|Log):\s*)?Engine Version:\s*(.*)$')
LOAD_MAP = re.compile(r'^(?:\[[^\]]*\]\s*)*LogLoad:\s*(?:(?:Display|Log):\s*)?LoadMap:\s*(\S+)')
SESSION = re.compile(r'^(?:\[[^\]]*\]\s*)*(Log file (?:open|closed)\b|LogInit:\s*(?:(?:Display|Log):\s*)?Command Line:)')
# A handled ensure can leave a zero exit code and a complete travel sequence.
FAILURE = re.compile(
    r'^(?:\[[^\]]*\]\s*)*\w+:\s*(?:Fatal:|Error:|'
    r'(?:(?:Warning|Display|Log):\s*)?(?:=+\s*)?(?:Critical error:|Handled ensure:|Ensure condition failed:))',
    re.IGNORECASE)


# BakuGround counts packages when requesting streaming, before they load.
# A later load failure can therefore coexist with the expected piece count.
PACKAGE_WARNING = re.compile(
    r"^(?:\[[^\]]*\]\s*)*Log(?:Streaming|Linker|UObjectGlobals):\s*Warning:\s*"
    r"(?:LoadPackage:\s*SkipPackage:|Can't find file\b|Failed to load\b|Failed to find package for loading\b)"
    r".*?(/Game/[A-Za-z0-9_/]+)", re.IGNORECASE)
REQUIRED_PACKAGE = re.compile(
    r'/Game/(?:City/(?:Baku|Ground_[0-9]+)|Metro/(?:HeadCar|MiddleCar)'
    r'|VehicleTemplate/Blueprints/BP_VehicleAdvGameMode)', re.IGNORECASE)


def timestamp(line):
    stamp = UE_TIME.match(line.lstrip())
    if stamp and not re.match(r'\s*(?:\[ *[0-9]{1,3}\]\s*)?(?:LogTemp|LogBakuDrive|LogInit):', stamp.string[stamp.end():]):
        raise ValueError('Invalid frame or multiple timestamps')
    return datetime.strptime(stamp[1], '%Y.%m.%d-%H.%M.%S:%f') if stamp else None


def check_services(content, counts, seen_trains):
    # check(runtime) already validated the complete BTRF layout and metro schema.
    # Match the counters printed by the adapted UBakuTraffic and UBakuMetro.
    raw = _header(content/'City/Data/traffic.bin', TRAFFIC.size)
    if len(raw) != TRAFFIC.size:
        raise ValueError('Incomplete traffic header')
    magic, version, paths, _, _, _, lanes, _, _ = TRAFFIC.unpack(raw)
    if (magic, version) != (b'BTRF', 2) or counts['traffic'][:2] != (lanes, paths-lanes):
        raise ValueError('Lane or turn count differs from traffic.bin')
    rail = _json(content/'Metro/Data/metro.json')
    trains = sum(int(service['trains']) for service in rail['services'])
    if counts['metro'] != (len(rail['stations']), trains):
        raise ValueError('Station or scheduled train count differs from metro.json')
    # BakuMetroTrain logs the name, not the service ID. A sighting must
    # match at least one schedule with that name.
    limits = {}
    for service in rail['services']:
        name = service['name']
        limits[name] = max(limits.get(name, 0), int(service['trains']))
    for name, index in seen_trains.items():
        if index >= limits.get(name, 0):
            raise ValueError('Unknown metro service or invalid train number: ' + name)


PEOPLE = re.compile(r'People: (\d+) figures, (\d+) walks, (\d+) crossings to go over, nobody there')
METRO_CROWD_OFF = 'QALA_METRO_CROWD_OFF'


def check_crowd(records, content, start, end):
    # The player may use a figure, but ambient walk paths should not be loaded.
    # Require both spawn policies, even without optional local assets.
    if (len(records) != 2 or not (summary := PEOPLE.fullmatch(records[0][0]))
            or records[1][0] != METRO_CROWD_OFF):
        raise ValueError('Missing or invalid street/metro crowd policy')
    for row, when in records:
        if (when is None) != (start is None) or (when and not start <= when <= end):
            raise ValueError('Invalid pedestrian timestamp: ' + row)
        start = when
    figures, walks, crossings = map(int, summary.groups()[:3])
    if walks or crossings:
        raise ValueError('Unexpected civilian path network')
    if content is not None and figures:
        people = _json(content/'City/Data/people.json').get('people')
        models = {p.stem.casefold() for p in (content/'People').glob('*.uasset') if p.is_file()}
        if not isinstance(people, list) or figures > sum(
                isinstance(person, dict) and person.get('player') is True and isinstance(person.get('name'), str)
                and person['name'].casefold() in models for person in people):
            raise ValueError('More figures than installed player models')


def check_destination(url, site, returning):
    # QalaPlay passes the map and optional URL arguments separately to OpenLevel.
    # LogLoad may omit the options or the entire line on some editor builds.
    path, *options = url.split('?')
    if returning:
        expected = '/Engine/Maps/Entry'
        mode = '/Script/QalaQapisi.QalaGameMode'
        key = 'qalareturned'
    else:
        expected = '/Game/City/Baku'
        mode = '/Game/VehicleTemplate/Blueprints/BP_VehicleAdvGameMode.BP_VehicleAdvGameMode_C'
        key = 'qalasite'
    if path.casefold() != expected.casefold():
        raise ValueError(f'Unexpected travel map {path}, expected {expected}')
    valid = {key: str(site), 'game': mode.casefold()}
    for option in options:
        name, _, value = option.partition('=')
        name = name.casefold()
        if name in ('game', 'qalasite', 'qalareturned') and valid.pop(name, None) != value.casefold():
            raise ValueError('Unexpected or repeated travel option: ' + option)


def validate_log(log, code, site, pieces, *, require_time=False, content=None):
    if code != 0:
        raise ValueError('Unreal exit ' + str(code))
    if site not in SITES or pieces < 1:
        raise ValueError('Invalid site or ground count')
    for tag in ERRORS:
        if tag in log:
            raise ValueError('Engine failure or fallback: ' + tag)

    events, services = {}, {}
    location = heading = previous_frame = None
    launch_time = previous_time = first_time = requested = returning = None
    service_times, counts = {}, {}
    crowd = []
    highest_station = -1
    seen_trains = {}
    boundaries = set()
    event_times = {}
    for index, line in enumerate(log.splitlines()):
        if FAILURE.match(line.strip()):
            raise ValueError('Engine error: ' + line)
        # Only the first asset is missing. Subsequent paths may be referrers.
        warning = PACKAGE_WARNING.match(line.strip())
        if warning and REQUIRED_PACKAGE.fullmatch(warning[1]):
            raise ValueError('Failed to load required city package: ' + warning[1])
        # Ignore the initial editor map. Only inspect the two commanded trips.
        if 'QALA_CITY_REQUEST' in events and 'QALA_CITY_RETURN_OK' not in events:
            load = LOAD_MAP.match(line.strip())
            if load:
                check_destination(load[1], site, 'QALA_CITY_F10' in events)
        # Installed builds may omit the banner. Only the actual engine
        # version identifies the editor, not its compatibility baseline.
        version = ENGINE.match(line.strip())
        if version and not re.fullmatch(r'5\.8\.[0-9]+(?:[-+].*)?', version[1]):
            raise ValueError('Expected UE 5.8, got ' + version[1])
        boundary = SESSION.match(line.strip())
        if boundary:
            marker = 'Command Line' if boundary[1].startswith('LogInit:') else boundary[1]
            if (marker in boundaries or
                    (marker == 'Log file closed' and len(events) != len(STEPS)) or
                    (marker != 'Log file closed' and events)):
                raise ValueError('Travel crossed engine sessions')
            if marker == 'Command Line':
                launch_time = timestamp(line)
                # Some builds omit the command line. Reject contradictory
                # launch arguments when they are actually reported.
                # Windows may quote the entire switch or just its value.
                # Keep malformed tokens in the list so they cannot hide a
                # conflicting site behind a second well-formed argument.
                command = boundary.string[boundary.end():]
                # QalaPlay uses FParse::Value with "QalaSmokeSite=" and
                # therefore also sees a bare name without the switch dash.
                args = re.findall(r'(?i)(?<!\S)"?-?QalaSmokeSite\b\S*', command)
                switch = 'qalasmokesite'
                valid = {form for key in (switch, '-' + switch)
                         for form in (f'{key}={site}', f'"{key}={site}"', f'{key}="{site}"')}
                if args and (len(args) != 1 or args[0].lower() not in valid):
                    raise ValueError('Wrong or duplicate -QalaSmokeSite')
            boundaries.add(marker)
        match = PREFIX.fullmatch(line.strip())
        if not match:
            continue
        category, row = match.groups()
        warning = re.match(r'(?:Warning|Verbose|VeryVerbose):\s*(.*)', row)
        message = warning[1] if warning else row
        if message.startswith(('METRO WAYS WRONG', 'METRO TEST WRONG',
                               'METRO TEST METRO RIDE WRONG', 'METRO TEST METRO RIDE STOPPED')):
            raise ValueError('Metro self-test failed: ' + row)
        if message.startswith(('QALA_PEOPLE_', 'QALA_METRO_CROWD', 'People:')):
            if (category != 'LogBakuDrive' or warning or 'traffic' not in services
                    or 'QALA_CITY_FOOT_READY' in events):
                raise ValueError('Unexpected crowd evidence: ' + row)
            crowd.append((row, timestamp(line)))
            continue
        if warning and warning[1].startswith(TRAVEL):
            raise ValueError('Unexpected travel warning: ' + row)
        if row.startswith(TRAVEL):
            token, _, rest = row.partition(' ')
            if len(events) >= len(STEPS) or token != STEPS[len(events)]:
                raise ValueError('Unexpected travel event: ' + row)
            city_event = token in ('QALA_SITE_READY', 'QALA_CITY_FOOT_READY')
            if category != ('LogBakuDrive' if city_event else 'LogTemp'):
                raise ValueError('Wrong event source: ' + row)
            # These nine events run on the game thread. Check clock order if
            # UE date prefixes are present, without timing asynchronous services
            # or equating wall time with the simulated walk duration.
            current_time = timestamp(line)
            if not events:
                if launch_time is not None and current_time is not None and current_time < launch_time:
                    raise ValueError('Travel predates engine startup')
                # A dated launch belongs to the same subprocess timeout.
                # Undated engine banners remain valid.
                first_time = (launch_time or current_time) if current_time else None
                if require_time and first_time is None:
                    raise ValueError('Enable UE date and time in the log')
            if current_time and first_time and (current_time - first_time).total_seconds() > TIMEOUT:
                raise ValueError('Travel exceeds process timeout')
            if events and (previous_time is None) != (current_time is None):
                raise ValueError('Inconsistent travel timestamps: ' + row)
            if previous_time is not None and current_time < previous_time:
                raise ValueError('Travel clock moved backwards: ' + row)
            # QalaPlay returns after injecting U, W and F10. Opening the duel
            # and mounting also needs another tick. RETURN_OK, in contrast,
            # is emitted directly after MOUNTED. Frame counters can wrap.
            field = re.match(r'^\[[^\]]+\]\s*\[ *([0-9]{1,3})\]', line.lstrip()) if current_time else None
            frame = int(field[1]) if field else None
            if (token in ('QALA_CITY_REQUEST', 'QALA_CITY_WALKED', 'QALA_CITY_F10', 'QALA_DUEL_MOUNTED')
                    and current_time is not None and current_time == previous_time
                    and (frame is None or previous_frame is None or frame == previous_frame)):
                raise ValueError('Missing evidence of a later tick: ' + token)
            # MOUNTED and RETURN_OK are consecutive log calls. Allow the
            # adjacent counter used by existing captures, including wrap,
            # but no intervening frames between the two confirmations.
            if (token == 'QALA_CITY_RETURN_OK' and frame is not None and previous_frame is not None
                    and (frame - previous_frame) % 1000 > 1):
                raise ValueError('Frame gap after mounting the horse')
            previous_frame = frame
            previous_time = current_time
            if token == 'QALA_CITY_REQUEST':
                requested = current_time
            elif token == 'QALA_CITY_F10':
                returning = current_time
            if token in ('QALA_CITY_ON_GROUND', 'QALA_CITY_WALKED'):
                rest, _, coords = rest.partition(' ')
                if token == 'QALA_CITY_ON_GROUND':
                    coords, _, angle = coords.partition(' YAW=')
                    if not re.fullmatch(r'-?[0-9]+\.[0-9]{3}', angle) or not math.isfinite(float(angle)):
                        raise ValueError('Missing initial camera heading')
                    heading = math.radians(float(angle))
                pos = POSITION.fullmatch(coords)
                if not pos:
                    raise ValueError('Missing player location')
                xyz = tuple(float(v) for v in pos.groups())
                if not all(map(math.isfinite, xyz)):
                    raise ValueError('Invalid coordinate')
                if token == 'QALA_CITY_ON_GROUND':
                    location = xyz
                    if math.dist(location[:2], SITES[site]) >= 400.0:
                        raise ValueError('Player outside the selected entrance radius')
                else:
                    dx, dy, dz = (a-b for a, b in zip(xyz, location))
                    ahead = dx*math.cos(heading) + dy*math.sin(heading)
                    across = dy*math.cos(heading) - dx*math.sin(heading)
                    # QalaPlay.cpp logs two positions rounded to 1 cm and yaw
                    # to .001 degrees. Project the worst-case rounding onto W.
                    tolerance = .01*(abs(math.cos(heading))+abs(math.sin(heading))) + 3.1*math.radians(.0005)
                    if not (1.03-tolerance <= ahead <= 2.98+tolerance
                            and abs(across) <= .63+tolerance and abs(dz) <= .99+1e-9):
                        raise ValueError('No plausible forward step after W')
            if rest != str(site):
                raise ValueError('Wrong entrance: ' + row)
            events[token] = index
            event_times[token] = current_time
        elif category == 'LogBakuDrive':
            # ABakuMetroPlace reports the zero-based index in All->Stations.
            # The summary may arrive separately from streaming diagnostics.
            if message.startswith('Metro: station ') and message.endswith(' is there'):
                station = re.fullmatch(r'Metro: station ([0-9]+) is there', message)
                if not station:
                    raise ValueError('Invalid metro station index: ' + row)
                highest_station = max(highest_station, int(station[1]))
                continue
            # UBakuTraffic logs these only for a real vehicle in Cars. A zero
            # startup count cannot excuse a later spawn or a street blockage.
            if message.startswith(('Traffic: hit a ', 'Traffic: a wreck at ')):
                raise ValueError('Road vehicle in an empty city: ' + row)
            # Drive() numbers each service from zero. Streaming may reload
            # a train, or show none at all from the player's street.
            if message.startswith('Metro: train '):
                train = re.fullmatch(r'Metro: train ([0-9]+) of (.+) is seen', message)
                if not train:
                    raise ValueError('Invalid metro train sighting: ' + row)
                seen_trains[train[2]] = max(seen_trains.get(train[2], -1), int(train[1]))
                continue
            if METRO_FAILURE.match(message) or message.startswith('Traffic: traffic.bin is damaged'):
                raise ValueError('City service failed: ' + row)
            for name, pattern in SERVICES.items():
                found = pattern.fullmatch(row)
                if not found:
                    continue
                values = tuple(map(int, found.groups()))
                if (name in services or values[0] == 0
                        or (name == 'ground' and values[0] != pieces)
                        or (name == 'metro' and values[1] == 0)
                        or (name == 'traffic' and values[2:] != (0, 0))):
                    raise ValueError('Duplicate or invalid city service: ' + row)
                counts[name] = values
                service_times[name] = timestamp(line)
                services[name] = index
                break
            else:
                if SUMMARY.match(message):
                    raise ValueError('Unexpected city summary: ' + row)
    if len(events) != len(STEPS):
        raise ValueError('Missing event: ' + STEPS[len(events)])
    missing = SERVICES.keys() - services.keys()
    if missing:
        raise ValueError('Missing evidence: ' + ', '.join(sorted(missing)))
    if any(index >= counts['metro'][1] for index in seen_trains.values()):
        raise ValueError('Metro train index exceeds the scheduled total')
    if highest_station >= counts['metro'][0]:
        raise ValueError('Metro station index exceeds the loaded station list')
    # Metro initialization is asynchronous. The other two precede possession.
    if not (events['QALA_CITY_REQUEST'] < services['ground'] < events['QALA_SITE_READY'] <
            services['traffic'] < events['QALA_CITY_FOOT_READY'] and
            events['QALA_CITY_REQUEST'] < services['metro'] < events['QALA_CITY_F10']):
        raise ValueError('Service evidence belongs to the wrong stage')
    windows = {
        'ground': (requested, event_times['QALA_SITE_READY']),
        'traffic': (event_times['QALA_SITE_READY'], event_times['QALA_CITY_FOOT_READY']),
        'metro': (requested, returning),
    }
    for name, when in service_times.items():
        start, end = windows[name]
        if (when is None) != (start is None) or (when and not start <= when <= end):
            raise ValueError('Inconsistent service timestamp: ' + name)
    check_crowd(crowd, content, service_times['traffic'], event_times['QALA_CITY_FOOT_READY'])
    if content is not None:
        check_services(content, counts, seen_trains)
    return location


def test():
    count = 0

    def expect(log, site, ok=False, code=0, pieces=17, *, live=False):
        nonlocal count
        try:
            value = validate_log(log, code, site, pieces, require_time=live)
        except ValueError:
            if ok:
                raise
        else:
            if not ok or value != (*SITES[site], 11.2):
                raise AssertionError('Unexpected acceptance: ' + log)
        count += 1

    # Exercise the CLI before any engine or package is available.
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp).resolve() / 'Bakı şəhəri'
        child = root / 'Runtime'
        child.mkdir(parents=True)
        (child / 'Qala.source').touch()
        for folder, hint in ((root / 'Yeni', 'Baki-Tam.cmd'), (child, f'--storage "{root}"')):
            try:
                run(Path(tmp).resolve() / 'Engine', storage=folder)
            except FileNotFoundError as error:
                if hint not in str(error) or (folder / 'Runtime').exists():
                    raise AssertionError(str(error)) from error
            else:
                raise AssertionError('Started without an installed city')
            count += 1

    for invalid in ('0', '6', 'Bakı'):
        result = subprocess.run([sys.executable, '-B', __file__, '--site', invalid],
                                env=dict(os.environ, PYTHONIOENCODING='utf-8'),
                                capture_output=True, encoding='utf-8', timeout=15)
        if result.returncode != 2 or 'Giriş nömrəsi' not in result.stderr or 'PASS' in result.stdout:
            raise AssertionError('Expected an entrance selection error before engine startup')
        count += 1

    for args in (['--site', '1', '--site=3'], ['--site=5', '--site', '5'], ['--site']):
        result = subprocess.run([sys.executable, '-B', __file__, *args],
                                env=dict(os.environ, PYTHONIOENCODING='utf-8'),
                                capture_output=True, encoding='utf-8', timeout=15)
        if result.returncode != 2 or 'bir giriş nömrəsi' not in result.stderr:
            raise AssertionError('Expected exactly one entrance before engine startup')
        count += 1

    for site, (x, y) in SITES.items():
        rows = [f'LogTemp: Display: QALA_CITY_SELECTED {site}',
                f'LogTemp: Display: QALA_CITY_REQUEST {site}',
                'LogBakuDrive: Display: Ground: 17 pieces',
                f'LogBakuDrive: QALA_SITE_READY {site}',
                'LogBakuDrive: Traffic: 61 lanes, 2 turns, 0 kinds of cars, 0 on the road',
                'LogBakuDrive: People: 1 figures, 0 walks, 0 crossings to go over, nobody there',
                'LogBakuDrive: QALA_METRO_CROWD_OFF',
                f'LogBakuDrive: QALA_CITY_FOOT_READY {site}',
                'LogBakuDrive: Display: Metro: 4 stations, 5 trains',
                f'LogTemp: Display: QALA_CITY_ON_GROUND {site} X={x:.2f} Y={y:.2f} Z=11.20 YAW=0.000',
                f'LogTemp: Display: QALA_CITY_WALKED {site} X={x+1.15:.2f} Y={y:.2f} Z=11.20',
                f'LogTemp: Display: QALA_CITY_F10 {site}',
                f'LogTemp: Display: QALA_DUEL_MOUNTED {site}',
                f'LogTemp: Display: QALA_CITY_RETURN_OK {site}']
        (ground_row, ready, traffic, people, passengers, foot, metro,
         standing, walked, back, mounted, done) = range(2, len(rows))
        start = '[2026.12.30-01.00.00:000]'
        log = '\r\n'.join(start + f'[{i:3d}]' + row for i, row in enumerate(rows))
        for i in (1, walked, back, mounted):
            key = f'[{i:3d}]' + rows[i]
            for duplicate in (f'[{i-1:3d}]', f'[{i-1:03d}]', ''):
                expect(log.replace(key, duplicate + rows[i]), site, live=True)
            expect(log.replace(f'[{i-1:3d}]' + rows[i-1], rows[i-1]), site, live=True)
        expect(log.replace(f'[{done:3d}]', f'[{mounted:3d}]'), site, True, live=True)
        for delayed in ('[ 14]', '[999]', '[  3]'):
            expect(log.replace(f'[{done:3d}]', delayed), site, live=True)
        expect(log.replace(f'[{mounted:3d}]', '[999]').replace(f'[{done:3d}]', '[  0]'),
               site, True, live=True)
        expect(log.replace(f'[{standing:3d}]', '[999]').replace(f'[{walked:3d}]', '[  0]'), site, True, live=True)
        expect(log, site, True, live=True)
        launch = 'LogInit: Command Line: -game -QalaCitySmoke '
        option = f'-QalaSmokeSite={site}'
        wrong = f'-QalaSmokeSite={site % 5 + 1}'
        for version, valid in [('5.8.0-123+++UE5+Release-5.8', True), ('5.8.3', True),
                               ('5.7.4-123+++UE5+Release-5.7', False), ('5.80.1', False),
                               ('5.9.0', False), ('unknown', False)]:
            for prefix in ('LogInit: ', 'LogInit: Display: ', 'LogInit: Log: '):
                expect(prefix + 'Engine Version: ' + version + '\n' + log, site, valid, live=True)
        expect('LogInit: Compatible Engine Version: 5.7.0\n' + log, site, True, live=True)
        expect(launch + option[1:] + '\n' + log, site, True, live=True)
        for args in (wrong[1:], wrong[1:] + ' ' + option, option + ' ' + option[1:]):
            expect(launch + args + '\n' + log, site, live=True)
        for stamp, ok in (('[2026.12.30-00.59.59:999]', True), (start, True),
                          ('[2026.12.30-01.00.00:001]', False),
                          ('[2026.12.30-00.49.59:999]', False)):
            expect(stamp + '[  0]' + launch + option + '\n' + log, site, ok, live=True)
        for prefix in ('LogInit: Display: Command Line: ', 'LogInit: Log: Command Line:', 'LogInit: Command Line:'):
            expect(prefix + option + '\n' + log, site, True, live=True)
            expect(prefix + wrong + '\n' + log, site, live=True)
            expect(launch + option + '\n' + prefix + option + '\n' + log, site, live=True)
        for args in (f'"{option}"', f'-QalaSmokeSite="{site}"'):
            expect(launch + args + '\n' + log, site, True, live=True)
        for args in (f'"{wrong}"', f'{option} "{wrong}"', f'"{option}" {option}',
                     f'"{option}', f'"-QalaSmokeSite"'):
            expect(launch + args + '\n' + log, site, live=True)
        expect('\n'.join(rows), site, live=True)
        # A midnight crossing is valid. A stale or unstamped F10 after a
        # timestamped walk is not, even with the expected textual event order.
        before = '[2026.12.30-23.59.59:999][999]'
        after = '[2026.12.31-00.00.00:000][  0]'
        midnight = '\n'.join((before if i < walked else after) + row for i, row in enumerate(rows))
        midnight = midnight.replace(before + rows[0], before.replace('[999]', '[998]') + rows[0])
        midnight = midnight.replace(after + rows[walked], after.replace('[  0]', '[999]') + rows[walked])
        for row in rows[mounted:]:
            midnight = midnight.replace(after + row, after.replace('[  0]', '[  1]') + row)
        expect(midnight, site, True)
        for i in (ground_row, traffic, people, passengers, metro):
            for stamp in ('', '[2023.12.30-01.00.00:000]', '[2027.01.01-01.00.00:000]'):
                expect(midnight.replace(before + rows[i], stamp + rows[i]), site)
        expect(midnight.replace(after, '[2026.12.31-00.10.00:000]'), site)
        for boundary in ('Log file closed, 12/30/26', 'Log file open, 12/30/26', 'LogInit: Command Line: -game'):
            expect(midnight.replace(after + rows[back], boundary + '\n' + after + rows[back]), site)
        expect('Log file open, 12/30/26\n' + midnight + '\nLog file closed, 12/31/26', site, True)
        expect(log + '\n' + after + 'LogTemp: Display: No critical error detected', site, True)
        for failure in ('LogWindows: Critical error:', 'LogOutputDevice: Warning: Ensure condition failed: Pawn',
                        'LogOutputDevice: Handled ensure:', 'LogWindows: === Critical error: ===',
                        f'LogTemp: Warning: QALA_CITY_F10 {site}',
                        f'LogBakuDrive: Warning: QALA_SITE_READY {site}',
                        'LogTemp: Fatal: Internal Error', 'LogLoad: Error: Missing asset',
                        f'LogTemp: Error: QALA_CITY_RETURN_OK {site}'):
            expect(log + '\n' + after + failure, site)
        expect(midnight.replace(after + rows[back], before + rows[back]), site)
        expect(midnight.replace(after + rows[back], rows[back]), site)
        expect(midnight.replace(before, '[2026.02.30-23.59.59:999][999]'), site)
        expect(log + '\nLogBakuDrive: Error: The city has no sun, no sky or no eye: 2 of 3', site)
        expect(log + '\nLogBakuDrive: Log: Metro: 23 kinds of pieces come', site, True)
        expect(log + '\nLogBakuDrive: Log: Metro: station 3 is there', site, True)
        station = 'LogBakuDrive: Log: Metro: station 0 is there'
        expect(log.replace(rows[metro], station + '\n' + start + f'[{metro:3d}]' + rows[metro]), site, True)
        expect(log + '\nLogBakuDrive: Log: Metro: a square is there', site, True)
        for index in ('-1', '4', '999', 'x'):
            invalid = station.replace('station 0', 'station ' + index)
            expect(log + '\n' + invalid, site)
            expect(log.replace(rows[metro], invalid + '\n' + start + f'[{metro:3d}]' + rows[metro]), site)
        for bad in ('Display: Metro: 0 station, 0 train', 'Warning: Metro: 0 train',
                    'Log: Traffic: hit a CityBus with 34 km/h, x 22 y 99',
                    'Log: Traffic: hit a Sedan with 20 km/h, x 1 y -2',
                    'Log: Traffic: a wreck at x 5 y 6 shuts the street',
                    'Log: Traffic: 0 lane, 0 turns, 2 kinds of cars, 0 on the road',
                    'Warning: Traffic: 2 kinds of cars, 0 on the road',
                    'Display: Ground: 0 pieces', 'Display: Metro: 0 stations, 0 trains',
                    'Traffic: 4 lanes, 2 turns, 2 kinds of cars, 10 on the road',
                    'Traffic: 4 lanes, 0 turns, 1 kinds of cars, 0 on the road',
                    "Error: Metro: its list can't be read", 'Warning: Metro: no piece DoorRight',
                    'Display: Metro: not in this game, make it with tools/unreal-metro.zsh'):
            record = 'LogBakuDrive: ' + bad
            expect(log + '\n' + record, site)
            expect(record + '\n' + log, site)
        for dx, dy, height in [(0, 0, 11.2), (-1.5, 0, 11.2), (.95, 0, 11.2),
                               (1.25, .85, 11.2), (4, 0, 11.2), (1.5, 0, 15)]:
            bad = f'LogTemp: Display: QALA_CITY_WALKED {site} X={x+dx:.2f} Y={y+dy:.2f} Z={height:.2f}'
            expect(log.replace(rows[walked], bad), site)
        north = f'LogTemp: Display: QALA_CITY_WALKED {site} X={x:.2f} Y={y-1.25:.2f} Z=11.20'
        expect(log.replace(rows[walked], north).replace('YAW=0.000', 'YAW=-90.000'), site, True)
        for i in (standing, walked):
            for height in ('11.2', '11.2005'):
                expect(log.replace(rows[i], rows[i].replace('Z=11.20', 'Z=' + height)), site, live=True)
        for yaw in ('0.00', '0.000012'):
            expect(log.replace('YAW=0.000', 'YAW=' + yaw), site, live=True)
        for i in (ground_row, people, walked, back):
            for frame in ('[1000]', '[00003]'):
                expect(log.replace(f'[{i:3d}]', frame), site, live=True)
        expect(log.replace('YAW=0.000', 'YAW=nan'), site)
        expect(log.replace('YAW=0.000', 'YAW=180.000'), site)
        earlier = rows.copy()
        earlier.insert(ready, earlier.pop(metro))
        expect('\n'.join(earlier), site, True)
        for i in range(len(rows)):
            expect('\n'.join(rows[:i] + rows[i+1:]), site)
        expect(log, site, code=1)
        expect(log, site, pieces=18)
        expect(log, site % 5 + 1)
        for event in STEPS:
            expect(log.replace(f'{event} {site}', f'{event} {site}0'), site)
        expect(log + '\n' + rows[ready], site)
        expect(log + '\n' + rows[traffic], site)
        expect(log + '\n' + log, site)
        for tag in ERRORS:
            expect(log + '\nLogBakuDrive: Warning: ' + tag, site)
        expect(log.replace('0 on the road', '1 on the road'), site)
        expect(log.replace('0 kinds', '1 kinds'), site)
        expect(log.replace('0 kinds of cars, 0 on the road', '1 kinds of cars, 2 on the road'), site)
        expect(log.replace('nobody there', 'on the pavements'), site)
        expect(log.replace(METRO_CROWD_OFF, 'QALA_METRO_CROWD_ON'), site)
        expect(log.replace(METRO_CROWD_OFF, 'QALA_PEOPLE_INITIAL 0'), site)
        expect(log.replace('4 stations', '0 stations'), site)
        expect(log.replace('5 trains', '0 trains'), site)
        expect(log.replace(f'X={x:.2f}', f'X={x+401:.2f}'), site)
        expect(log.replace(f'Y={y:.2f}', f'Y={y-425:.2f}'), site)
        expect(log.replace('Z=11.20', 'Z=nan'), site)
        expect(log.replace('LogTemp:', 'WrongGame:'), site)
        expect(log.replace('QALA_CITY_F10', 'QALA_CITY_F10_EXTRA'), site)
        for a, b in ((ground_row, 1), (ready, traffic), (ready, foot), (traffic, people),
                     (people, passengers), (passengers, foot), (metro, mounted),
                     (standing, walked), (walked, back), (back, mounted), (mounted, done)):
            swapped = rows.copy()
            swapped[a], swapped[b] = rows[b], rows[a]
            expect('\n'.join(swapped), site)
    print(f'{count} synthetic travel and startup cases passed. No engine run.')


def check_generated(runtime):
    # Prepare.texture isolates each source by channel and content, including
    # fallbacks. The material stamp alone survives deletion of these packages.
    art = runtime/'Tools/SourceArt'
    rows = json.loads((art/'materials.json').read_text(encoding='utf-8-sig'))
    defaults = {'base': 'white.png', 'normal': 'flat.png', 'orm': 'orm.png'}
    needed = set(defaults.items())
    for row in rows:
        needed.update((slot, row[slot] or default) for slot, default in defaults.items())
    for slot, name in sorted(needed):
        source = art/name
        key = hashlib.sha256(source.read_bytes()).hexdigest()[:16]
        path = runtime/'Content/Qala/Textures'/f'{slot}_{key}'/(source.stem+'.uasset')
        if not path.is_file():
            raise FileNotFoundError(path)
        try:
            _package(path)
        except ValueError as exc:
            raise ValueError(f'{path}: {exc}') from exc

    # UE loads the restored scenes. A valid archive is insufficient here.
    records = _json(runtime/'Tools/Worlds/index.json')
    for name in ('lane', 'quarter', 'yard'):
        scene = runtime/'Content/Scene'/(name+'.qgm')
        if scene.is_symlink() or not scene.is_file():
            raise FileNotFoundError(scene)
        digest = hashlib.sha256()
        with scene.open('rb') as stream:
            for block in iter(lambda: stream.read(1024*1024), b''):
                digest.update(block)
        if scene.stat().st_size != records[name]['bytes'] or digest.hexdigest() != records[name]['sha256']:
            raise ValueError(f'{scene} — səhnə fərqlidir. Əvvəlcə öz dəyişikliklərini ayrıca saxla')


def check_walker(content):
    # ABakuWalker::Best and BeginPlay can silently leave an invisible native
    # pawn. Check the selected package headers before accepting travel logs.
    # Only UE can confirm the Blueprint class, skeleton and rendered pose.
    def present(name):
        path = content
        for part in name.split('/'):
            path = path / part
            if install_city._redirected(path):
                raise ValueError(f'Piyada paketinin yolunda keçid var: {path}')
        if not path.exists():
            return False
        try:
            _package(path)
        except ValueError as exc:
            raise ValueError(f'{path}: {exc}') from exc
        return True

    if install_city._redirected(content):
        raise ValueError(f'Content keçid ola bilməz: {content}')
    if present('Walking/BP_Walker.uasset'):
        return
    if not present('People/Player.uasset') and not present('Characters/Mannequins/Meshes/SKM_Manny_Simple.uasset'):
        raise ValueError('Piyada modeli tapılmadı (People/Player və ya SKM_Manny_Simple). UE 5.8 şablonlarını yoxla.')
    if not present('Characters/Mannequins/Anims/Unarmed/ABP_Unarmed.uasset'):
        raise ValueError('Piyada animasiyası tapılmadı (ABP_Unarmed). UE 5.8 şablonlarını yoxla.')


def check(runtime, *, project):
    # The upstream check also validates the schema and filenames of both indexes.
    install_city.check(runtime, project=project)
    try:
        check_generated(runtime)
    except (ValueError, FileNotFoundError) as exc:
        error = FileNotFoundError if isinstance(exc, FileNotFoundError) else ValueError
        raise error(f"{exc}. Səhnə və teksturaları hazırla — {runtime / 'Baslat.cmd'} --prepare") from exc
    check_walker(runtime / 'Content')


def check_materials(runtime):
    stamp = runtime/'Saved/QalaMaterials.ok'
    if stamp.is_symlink() or stamp.read_text(encoding='ascii').splitlines() != ['QALA_MATERIALS_READY']:
        raise ValueError('Material preparation incomplete')
    rows = json.loads((runtime/'Tools/SourceArt/materials.json').read_text(encoding='utf-8-sig'))
    if not isinstance(rows, list) or not rows:
        raise ValueError('Invalid material list')
    for name in ['M_Qala'] + [f'I{i:03d}' for i in range(len(rows))]:
        asset = runtime/'Content/Qala'/(name + '.uasset')
        try:
            _package(asset)
        except ValueError as exc:
            raise ValueError(f'{asset}: {exc}') from exc


def run(engine, selected=None, *, storage=None):
    runtime = storage_root(storage, engine) / 'Runtime'
    if not (runtime/'Qala.source').is_file():
        root = runtime.parent
        if root.name.casefold() == 'runtime' and (root/'Qala.source').is_file():
            hint = ('Runtime avtomatik əlavə olunur. Standart yol üçün --storage və QALA_STORAGE dəyərlərini sil.'
                    if root.parent == project/'UE_Baki' else
                    f'Runtime avtomatik əlavə olunur. --storage "{root.parent}" ilə təkrar yoxla.')
        else:
            hint = ('Quraşdırma yolunu yoxla. İlk quraşdırma üçün UE_Baki/Baki-Tam.cmd aç. '
                    '--prepare şəhəri quraşdırmır.')
        raise FileNotFoundError(f'Yerli şəhər tapılmadı — {runtime}. {hint}')
    # A copied editor may have no build descriptor. If the selected
    # installation advertises a version, verify it before touching the city.
    version = engine/'Engine/Build/Build.version'
    if version.exists():
        try:
            build = _json(version)
        except ValueError as error:
            raise ValueError(f'{version} oxunmadı. UE 5.8 qovluğunu yoxla.') from error
        if (build.get('MajorVersion'), build.get('MinorVersion')) != (5, 8):
            raise ValueError(f'{version} uyğun deyil. --engine ilə UE 5.8 qovluğunu göstər.')
    check(runtime, project=project)
    pieces = ground(runtime/'Content')
    try:
        check_materials(runtime)
    except (ValueError, FileNotFoundError) as exc:
        error = FileNotFoundError if isinstance(exc, FileNotFoundError) else ValueError
        raise error(f"{exc}. Materialları yenidən hazırla — {runtime / 'Baslat.cmd'} --prepare") from exc
    editor = engine/'Engine/Binaries/Win64/UnrealEditor.exe'
    if not editor.is_file():
        raise FileNotFoundError(editor)
    logs = runtime/'Saved/Logs'
    logs.mkdir(parents=True, exist_ok=True)
    sites = [selected] if selected is not None else list(SITES)
    failures = []
    for site in sites:
        with tempfile.NamedTemporaryFile(suffix='.log', prefix=f'City-{site}-', dir=logs, delete=False) as f:
            name = Path(f.name)
        print(f'Site {site}: {name}', flush=True)
        try:
            proc = subprocess.run([str(editor), str(runtime/'QalaQapisi.uproject'), '-game',
                '-QalaCitySmoke', f'-QalaSmokeSite={site}', '-unattended',
                '-BakuBike', '-BakuNoRest', '-nosound', '-windowed', '-ResX=1280', '-ResY=720',
                '-nosplash', '-nop4', '-NoCrashDialog', '-abslog=' + str(name)], timeout=TIMEOUT)
            pos = validate_log(name.read_text('utf-8-sig', errors='replace'),
                               proc.returncode, site, pieces, require_time=True, content=runtime/'Content')
        except (ValueError, subprocess.TimeoutExpired, OSError) as error:
            failures.append(f'Site {site}: {error}')
            print(failures[-1], flush=True)
            continue
        print(f'QALA_SITE_PASS {site}, player {pos}, distance {math.dist(pos[:2], SITES[site]):.1f} m', flush=True)
    if failures:
        raise SystemExit('\n'.join(failures))
    if selected is None:
        print('QALA_CITY_SMOKE_PASS 5/5')


def arguments(argv=None):
    def entrance(value):
        try:
            number = int(value)
        except ValueError:
            number = None
        if number not in SITES:
            raise argparse.ArgumentTypeError('Giriş nömrəsi 1–5 aralığında tam ədəd olmalıdır.')
        return number

    p = argparse.ArgumentParser(
        description='UE 5.8-də Bakı şəhərinə girişi və döyüşə qayıdışı yoxla. '
                    'Parametrsiz bütün beş giriş yoxlanır.',
        epilog='İlk quraşdırma üçün UE_Baki/Baki-Tam.cmd aç. '
               'Baslat.cmd --prepare şəhəri quraşdırmır.', add_help=False)
    p.add_argument('-h', '--help', action='help', help='Bu təlimatı göstər və çıx.')
    choose = p.add_mutually_exclusive_group()
    choose.add_argument('--test', action='store_true',
                        help='UE-ni açmadan süni jurnalları və quraşdırma yolu xətalarını yoxla.')
    choose.add_argument('--site', type=entrance, metavar='N', action='append', nargs='?',
                        help='UE-də bir giriş nömrəsi göstər (1–5).')
    p.add_argument('--storage', type=Path, default=os.getenv('QALA_STORAGE') or None, metavar='YOL',
                   help='QALA_STORAGE əvəzinə tam yerli yol göstər. Runtime avtomatik əlavə olunur.')
    p.add_argument('--engine', type=Path, default=Path(os.getenv('QALA_UE_ROOT', r'C:\Program Files\Epic Games\UE_5.8')),
                   metavar='YOL', help='QALA_UE_ROOT əvəzinə UE 5.8-in quraşdırıldığı qovluğu göstər.')
    args = p.parse_args(argv)
    if args.site is not None:
        if len(args.site) != 1 or args.site[0] is None:
            p.error('--site üçün yalnız bir giriş nömrəsi göstər (1–5).')
        args.site = args.site[0]
    return args


if __name__ == '__main__':
    args = arguments()
    if args.test:
        test()
    else:
        try:
            run(args.engine.resolve(), args.site, storage=args.storage)
        except (OSError, ValueError, RuntimeError) as failure:
            sys.exit(f'Şəhər yoxlaması alınmadı — {failure}')
