"""Exercise the merged UE project through the same keyboard route as the player.

Run without arguments to test all five entrances. --site N isolates a failure.
--test uses only synthetic data and does not start the engine.
"""
import argparse
from datetime import datetime
import math
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

project = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(project/'UE_Baki'))
from install_city import check, storage_root
from connected import ground

# Independent reference in metres, east and south of the origin in Atlas/Baki.html.
SITES = {1: (-447.67, 428.18), 2: (-767.86, 424.73), 3: (-494.81, -88.61),
         4: (-949.11, 633.94), 5: (6540.47, -6665.73)}
STEPS = ('QALA_CITY_SELECTED', 'QALA_CITY_REQUEST', 'QALA_SITE_READY',
         'QALA_CITY_FOOT_READY', 'QALA_CITY_ON_GROUND', 'QALA_CITY_WALKED', 'QALA_CITY_F10',
         'QALA_CITY_RETURN_OK')
ERRORS = ('Fatal error:', 'Assertion failed:', 'TravelFailure', 'QALA_SITE_FALLBACK',
          'QALA_CITY_MISSING', 'QALA_LOAD_FAILED', 'QALA_CITY_FAILED',
          'QALA_CITY_FOOT_FAILED', 'The city has no ground', 'Traffic: no lanes or no cars')
PREFIX = re.compile(r'^(?:\[[^\]]*\]\s*)*(LogTemp|LogBakuDrive):\s*(?:(?:Display|Log):\s*)?(.*)$')
UE_TIME = re.compile(r'^\[(\d{4}\.\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}:\d{3})\]')
POSITION = re.compile(r'X=(-?\d+\.\d+) Y=(-?\d+\.\d+) Z=(-?\d+\.\d+)')
# Parse a complete summary even when its counts indicate failure. Filtering
# out zero counts in the regex hid contradictory records after a valid one.
SERVICES = {
    'ground': re.compile(r'Ground: (\d+) pieces'),
    'metro': re.compile(r'Metro: (\d+) stations, (\d+) trains'),
    'traffic': re.compile(r'Traffic: (\d+) lanes, \d+ turns, (\d+) kinds of cars, (\d+) on the road'),
}
METRO_FAILURE = re.compile(
    r"^(?:(?:Error|Warning):\s*)?Metro: (?:its list can't be read|not in this game|no piece )")


def validate_log(log, code, site, pieces):
    if code != 0:
        raise ValueError('Unreal exit ' + str(code))
    if site not in SITES or pieces < 1:
        raise ValueError('Invalid site or ground count')
    for tag in ERRORS:
        if tag in log:
            raise ValueError('Engine failure or fallback: ' + tag)

    events, services = {}, {}
    location = heading = None
    previous_time = None
    for index, line in enumerate(log.splitlines()):
        match = PREFIX.fullmatch(line.strip())
        if not match:
            continue
        category, row = match.groups()
        if category == 'LogBakuDrive' and row.startswith(('Error:', 'Fatal:')):
            raise ValueError('City runtime error: ' + row)
        if row.startswith(('QALA_SITE_', 'QALA_CITY_')):
            token, _, rest = row.partition(' ')
            if len(events) >= len(STEPS) or token != STEPS[len(events)]:
                raise ValueError('Unexpected travel event: ' + row)
            city_event = token in ('QALA_SITE_READY', 'QALA_CITY_FOOT_READY')
            if category != ('LogBakuDrive' if city_event else 'LogTemp'):
                raise ValueError('Wrong event source: ' + row)
            # These eight events run on the game thread. Check clock order if
            # UE date prefixes are present, without timing asynchronous services
            # or equating wall time with the simulated walk duration.
            stamp = UE_TIME.match(line.lstrip())
            current_time = datetime.strptime(stamp[1], '%Y.%m.%d-%H.%M.%S:%f') if stamp else None
            if events and (previous_time is None) != (current_time is None):
                raise ValueError('Inconsistent travel timestamps: ' + row)
            if previous_time is not None and current_time < previous_time:
                raise ValueError('Travel clock moved backwards: ' + row)
            previous_time = current_time
            if token in ('QALA_CITY_ON_GROUND', 'QALA_CITY_WALKED'):
                rest, _, coords = rest.partition(' ')
                if token == 'QALA_CITY_ON_GROUND':
                    coords, _, angle = coords.partition(' YAW=')
                    if not re.fullmatch(r'-?\d+\.\d+', angle) or not math.isfinite(float(angle)):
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
                    if not (1 <= ahead <= 3 and abs(across) <= .65 and abs(dz) <= 1):
                        raise ValueError('No plausible forward step after W')
            if rest != str(site):
                raise ValueError('Wrong entrance: ' + row)
            events[token] = index
        elif category == 'LogBakuDrive':
            if METRO_FAILURE.match(row):
                raise ValueError('Metro failed: ' + row)
            for name, pattern in SERVICES.items():
                found = pattern.fullmatch(row)
                if not found:
                    continue
                values = tuple(map(int, found.groups()))
                if (name in services or min(values) == 0
                        or (name == 'ground' and values[0] != pieces)
                        or (name == 'traffic' and values[1] != 1)):
                    raise ValueError('Duplicate or invalid city service: ' + row)
                services[name] = index
    if len(events) != len(STEPS):
        raise ValueError('Missing event: ' + STEPS[len(events)])
    missing = SERVICES.keys() - services.keys()
    if missing:
        raise ValueError('Missing evidence: ' + ', '.join(sorted(missing)))
    # Metro initialization is asynchronous. The other two precede possession.
    if not (events['QALA_CITY_REQUEST'] < services['ground'] < events['QALA_SITE_READY'] <
            services['traffic'] < events['QALA_CITY_FOOT_READY'] and
            events['QALA_CITY_REQUEST'] < services['metro'] < events['QALA_CITY_F10']):
        raise ValueError('Service evidence belongs to the wrong stage')
    return location


def test():
    count = 0

    def expect(log, site, ok=False, code=0, pieces=17):
        nonlocal count
        try:
            value = validate_log(log, code, site, pieces)
        except ValueError:
            if ok:
                raise
        else:
            if not ok or value != (*SITES[site], 11.2):
                raise AssertionError('Unexpected acceptance: ' + log)
        count += 1

    for site, (x, y) in SITES.items():
        rows = [f'LogTemp: Display: QALA_CITY_SELECTED {site}',
                f'LogTemp: Display: QALA_CITY_REQUEST {site}',
                'LogBakuDrive: Display: Ground: 17 pieces',
                f'LogBakuDrive: QALA_SITE_READY {site}',
                'LogBakuDrive: Traffic: 61 lanes, 2 turns, 1 kinds of cars, 2 on the road',
                f'LogBakuDrive: QALA_CITY_FOOT_READY {site}',
                'LogBakuDrive: Display: Metro: 4 stations, 5 trains',
                f'LogTemp: Display: QALA_CITY_ON_GROUND {site} X={x:.2f} Y={y:.2f} Z=11.20 YAW=0.000',
                f'LogTemp: Display: QALA_CITY_WALKED {site} X={x+1.15:.2f} Y={y:.2f} Z=11.20',
                f'LogTemp: Display: QALA_CITY_F10 {site}',
                f'LogTemp: Display: QALA_CITY_RETURN_OK {site}']
        log = '\r\n'.join('[2026.12.30-01.00.00:000][  8]' + row for row in rows)
        expect(log, site, True)
        # A midnight crossing is valid. A stale or unstamped F10 after a
        # timestamped walk is not, even with the expected textual event order.
        before = '[2026.12.30-23.59.59:999][999]'
        after = '[2026.12.31-00.00.00:000][  0]'
        midnight = '\n'.join((before if i < 8 else after) + row for i, row in enumerate(rows))
        expect(midnight, site, True)
        expect(midnight.replace(after + rows[9], before + rows[9]), site)
        expect(midnight.replace(after + rows[9], rows[9]), site)
        expect(midnight.replace(before, '[2026.02.30-23.59.59:999][999]'), site)
        expect(log + '\nLogBakuDrive: Error: The city has no sun, no sky or no eye: 2 of 3', site)
        expect(log + '\nLogBakuDrive: Log: Metro: 23 kinds of pieces come', site, True)
        for bad in ('Display: Ground: 0 pieces', 'Display: Metro: 0 stations, 0 trains',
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
            expect(log.replace(rows[8], bad), site)
        north = f'LogTemp: Display: QALA_CITY_WALKED {site} X={x:.2f} Y={y-1.25:.2f} Z=11.20'
        expect(log.replace(rows[8], north).replace('YAW=0.000', 'YAW=-90.000'), site, True)
        expect(log.replace('YAW=0.000', 'YAW=nan'), site)
        expect(log.replace('YAW=0.000', 'YAW=180.000'), site)
        earlier = rows.copy()
        earlier.insert(3, earlier.pop(6))
        expect('\n'.join(earlier), site, True)
        for i in range(len(rows)):
            expect('\n'.join(rows[:i] + rows[i+1:]), site)
        expect(log, site, code=1)
        expect(log, site, pieces=18)
        expect(log, site % 5 + 1)
        for event in STEPS:
            expect(log.replace(f'{event} {site}', f'{event} {site}0'), site)
        expect(log + '\n' + rows[3], site)
        expect(log + '\n' + rows[4], site)
        expect(log + '\n' + log, site)
        for tag in ERRORS:
            expect(log + '\nLogBakuDrive: Warning: ' + tag, site)
        expect(log.replace('2 on the road', '0 on the road'), site)
        expect(log.replace('1 kinds', '2 kinds'), site)
        expect(log.replace('4 stations', '0 stations'), site)
        expect(log.replace('5 trains', '0 trains'), site)
        expect(log.replace(f'X={x:.2f}', f'X={x+401:.2f}'), site)
        expect(log.replace(f'Y={y:.2f}', f'Y={y-425:.2f}'), site)
        expect(log.replace('Z=11.20', 'Z=nan'), site)
        expect(log.replace('LogTemp:', 'WrongGame:'), site)
        expect(log.replace('QALA_CITY_F10', 'QALA_CITY_F10_EXTRA'), site)
        for a, b in ((2, 1), (3, 4), (3, 5), (6, 10), (7, 8), (8, 9), (9, 10)):
            swapped = rows.copy()
            swapped[a], swapped[b] = rows[b], rows[a]
            expect('\n'.join(swapped), site)
    print(f'{count} synthetic travel log cases passed. No engine run.')


def run(engine, selected=None, *, storage=None):
    runtime = storage_root(storage, engine) / 'Runtime'
    if not (runtime/'Qala.source').is_file():
        raise FileNotFoundError('Missing local city: ' + str(runtime))
    check(runtime, project=project)
    pieces = ground(runtime/'Content')
    if not (runtime/'Content/Qala/M_Qala.uasset').is_file():
        raise FileNotFoundError('Build first via ' + str(runtime / 'Baslat.cmd'))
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
                '-QalaCitySmoke', f'-QalaSmokeSite={site}', '-unattended', '-BakuTraffic',
                '-BakuBike', '-BakuNoRest', '-nosound', '-windowed', '-ResX=1280', '-ResY=720',
                '-nosplash', '-nop4', '-NoCrashDialog', '-abslog=' + str(name)], timeout=600)
            pos = validate_log(name.read_text('utf-8-sig', errors='replace'), proc.returncode, site, pieces)
        except (ValueError, subprocess.TimeoutExpired, OSError) as error:
            failures.append(f'Site {site}: {error}')
            print(failures[-1], flush=True)
            continue
        print(f'QALA_SITE_PASS {site}, player {pos}, distance {math.dist(pos[:2], SITES[site]):.1f} m', flush=True)
    if failures:
        raise SystemExit('\n'.join(failures))
    if selected is None:
        print('QALA_CITY_SMOKE_PASS 5/5')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    choose = p.add_mutually_exclusive_group()
    choose.add_argument('--test', action='store_true', help='only synthetic log tests, no UE')
    choose.add_argument('--site', type=int, choices=tuple(SITES), help='check only one entry in Unreal')
    p.add_argument('--storage', type=Path, help='same external folder as install_city.py --storage')
    p.add_argument('--engine', type=Path, default=Path(os.getenv('QALA_UE_ROOT', r'C:\Program Files\Epic Games\UE_5.8')))
    args = p.parse_args()
    if args.test:
        test()
    else:
        try:
            run(args.engine.resolve(), args.site, storage=args.storage)
        except (OSError, ValueError, RuntimeError) as failure:
            p.exit(1, f'City check failed: {failure}\n')
