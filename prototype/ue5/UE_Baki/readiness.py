"""Offline checks for the city data used by the pinned Baku modules.

These are checks of file layout and selected reader invariants, not an Unreal
deserializer or a guarantee that the city loads. No downloads or writes.
"""
import json
import math
from pathlib import Path
from struct import Struct

TRAFFIC = Struct('<4s6I2f')
PATH = Struct('<7i4f')
WALK = Struct('<iifii')
FLOAT_MAX = float.fromhex('0x1.fffffep+127')
UE_TAG = bytes.fromhex('c1832a9e')


def _header(path, size=128):
    if path.is_symlink() or not path.is_file():
        raise ValueError('fayl yoxdur və ya keçiddir')
    with path.open('rb') as f:
        start = f.read(size)
    if not start or start.startswith(b'version https://git-lfs.github.com/spec/'):
        raise ValueError('boş fayl və ya Git LFS göstəricisi')
    return start


def _package(path):
    data = _header(path)
    if len(data) < 128 or not data.startswith(UE_TAG):
        raise ValueError('Unreal tərtibatçı paketi gözlənilir')


def _json(path):
    _header(path)
    with path.open(encoding='utf-8-sig') as f:
        obj = json.load(f)
    if not isinstance(obj, dict):
        raise ValueError('JSON obyekti gözlənilir')
    return obj


def _number(value):
    return type(value) in (float, int) and math.isfinite(value)


# Metres in the same east/south frame as QalaSites in the UE adapter.
SITES = ((-447.67, 428.18), (-767.86, 424.73), (-494.81, -88.61),
         (-949.11, 633.94), (6540.47, -6665.73))


def _entry_candidate(site, start, end):
    # Match BakuHelp::Point and QalaAnchor: scaling after subtraction
    # can reverse the strict 400 m decision at an entrance boundary.
    ox, oy = site[0] * 100.0, site[1] * 100.0
    x, y, z = start
    dx, dy, dz = end[0] - x, end[1] - y, end[2] - z
    length2 = dx*dx + dy*dy
    if length2 < 1e-8:  # GetSafeNormal2D cannot supply a direction
        return False
    ex, ey = x - ox, y - oy
    radius = 40000.0
    for distance, delta in ((ex, dx), (ey, dy)):
        if distance >= radius and distance + delta >= radius:
            return False
        if distance <= -radius and distance + delta <= -radius:
            return False
    if math.sqrt(ex*ex + ey*ey) < radius and abs(z) < radius:
        return True
    t = min(1.0, max(0.0, -(ex*dx + ey*dy) / length2))
    if t*t*length2 < 1.0 or abs(z + t*dz) >= radius:
        return False
    px, py = (x + dx*t) - ox, (y + dy*t) - oy
    return math.sqrt(px*px + py*py) < radius


def _streets(path):
    # This checks candidate geometry only. UE still has to trace the surface.
    streets = _json(path)['streets']
    if not isinstance(streets, list) or not streets:
        raise ValueError('küçə siyahısı boşdur')
    pending = set(range(len(SITES)))
    for i, street in enumerate(streets):
        if (not isinstance(street, dict) or not isinstance(street['kind'], str)
                or not _number(street['width']) or street['width'] <= 0):
            raise ValueError(f'küçə məlumatı yanlışdır — {i}')
        line = street['line']
        if not isinstance(line, list) or len(line) < 2:
            raise ValueError(f'küçə xətti natamamdır — {i}')
        prev = None
        for point in line:
            if (not isinstance(point, list) or len(point) < 3
                    or not all(map(_number, point[:3]))):
                raise ValueError(f'küçə koordinatı yanlışdır — {i}')
            current = (point[0]*100.0, -point[1]*100.0, point[2]*100.0)
            if not all(map(math.isfinite, current)):
                raise ValueError(f'küçə koordinatı yanlışdır — {i}')
            if pending and prev is not None:
                for j in tuple(pending):
                    if _entry_candidate(SITES[j], prev, current):
                        pending.remove(j)
            prev = current
    if pending:
        raise ValueError('400 m daxilində giriş yolu yoxdur — ' +
                         ', '.join(str(j+1) for j in sorted(pending)))


def _records(f, fmt, count):
    while count:
        batch = min(count, 4096)
        data = f.read(fmt.size * batch)
        if len(data) != fmt.size * batch:
            raise ValueError('natamam məlumat')
        yield from fmt.iter_unpack(data)
        count -= batch


def _traffic(path):
    # Check the road graph without requiring any route to support bus spawning.
    raw = _header(path, TRAFFIC.size)
    if len(raw) != TRAFFIC.size:
        raise ValueError('trafik başlığı natamamdır')
    magic, version, paths, points, nexts, clash, lanes, cycle, amber = TRAFFIC.unpack(raw)
    if magic != b'BTRF' or version != 2:
        raise ValueError('bu kod yalnız BTRF 2 oxuyur')
    if path.stat().st_size != TRAFFIC.size + paths * PATH.size + points * 12 + nexts * 8 + clash * 4:
        raise ValueError('trafik faylının ölçüsü yanlışdır')
    if not (0 < lanes <= paths and math.isfinite(cycle) and cycle > 1 and math.isfinite(amber) and amber >= 0):
        raise ValueError('yol və işıqfor göstəriciləri yanlışdır')
    with path.open('rb') as f:
        f.seek(TRAFFIC.size)
        for i, row in enumerate(_records(f, PATH, paths)):
            start, n, link, k, crossing, m, _rank, speed, wait, shift, green = row
            if (min(start, link, k, crossing, m) < 0 or n < 2 or start + n > points
                    or link + k > nexts or crossing + m > clash or speed <= 0
                    or not all(map(math.isfinite, (speed, wait, shift, green)))):
                raise ValueError('yanlış yol qeydi ' + str(i))
        for xyz in _records(f, Struct('<3f'), points):
            if not all(abs(v) < 100000 for v in xyz):
                raise ValueError('yol koordinatı yanlışdır')
        for index, weight in _records(f, Struct('<if'), nexts):
            if not 0 <= index < paths or not math.isfinite(weight):
                raise ValueError('yol bağlantısı yanlışdır')
        for (index,) in _records(f, Struct('<i'), clash):
            if not 0 <= index < paths:
                raise ValueError('kəsişmə indeksi yanlışdır')


def _vector(row, size=3, start=0):
    return (isinstance(row, list) and len(row) >= start + size
            and all(map(_number, row[start:start + size])))


def _metro_gates(data):
    # The street entrance indexes the full Doors array of its own station.
    # WaysIn describes approaches, not the gates used by MetroRide::Enter.
    stations = data['stations']
    # FBakuMetroData::Read visits every door before resolving street gates.
    for station, row in enumerate(stations):
        doors = row['inside'].get('doors', [])
        if not isinstance(doors, list):
            raise ValueError(f'stansiya {station} — qapı siyahısı yanlışdır')
        for index, door in enumerate(doors):
            if (not isinstance(door, dict) or not isinstance(door.get('name'), str)
                    or not all(_number(door.get(k)) for k in ('x', 'y', 'z', 'turn', 'width'))
                    or door['width'] <= 0):
                raise ValueError(f'stansiya {station}, qapı {index} yanlışdır')
    gates = data.get('gates')
    if not isinstance(gates, list) or not gates:
        raise ValueError('metroya küçədən giriş yoxdur')
    accessible = set()
    for i, gate in enumerate(gates):
        if not isinstance(gate, dict):
            raise ValueError(f'metro girişi yanlışdır — {i}')
        station = gate.get('station')
        if (type(station) is not int or not 0 <= station < len(stations)
                or not _vector(gate.get('at')) or type(gate.get('shut')) is not bool
                or type(gate.get('spare', False)) is not bool
                or (gate.get('turn') is not None and not _number(gate['turn']))
                or not _number(gate.get('wide', 0)) or gate.get('wide', 0) < 0):
            raise ValueError(f'metro girişi yanlışdır — {i}')
        doors = stations[station]['inside'].get('doors', [])
        index = gate.get('door')
        if type(index) is not int or not 0 <= index < len(doors):
            raise ValueError(f'metro girişi {i} — stansiya {station}, qapı indeksi yanlışdır')
        if not doors[index]['name'].casefold().startswith('street'):
            raise ValueError(f'metro girişi {i} — stansiya {station}, qapı {index} yanlışdır')
        if not gate['shut'] and not stations[station].get('open', False):
            accessible.add(station)
    if not accessible:
        raise ValueError('metroda açıq yeraltı giriş yoxdur')
    return accessible


def _metro_points(parent, layer, *fields):
    # Missing optional layers are fine. Every record the engine visits needs
    # full XYZ arrays for Point(), including train-door displacement vectors.
    rows = parent.get(layer, [])
    if not isinstance(rows, list):
        raise ValueError(f'metro siyahısı yanlışdır — {layer}')
    for i, row in enumerate(rows):
        for field in fields:
            if not isinstance(row, dict) or not _vector(row.get(field)):
                raise ValueError(f'metro koordinatı yanlışdır — {layer}[{i}].{field}')
    return rows


def _metro_escalator(stairs, parts):
    # FBakuMetroData::Read joins local 2D paths at their endpoints. Rigid
    # placement preserves lengths. Work in metres and skip gaps <= 0.5 cm.
    x = z = length = 0.0
    previous = None
    for name in stairs.get('pieces', []):
        end = (x, z)
        for point in parts.get(name, {}).get('path', []):
            if not _vector(point, 2):
                raise ValueError(f'eskalatorun yolu yanlışdır — {name}')
            end = (x + point[0], z + point[1])
            if previous is not None:
                gap = math.dist(previous, end)
                if gap <= 0.005:
                    continue
                length += gap
            previous = end
        x, z = end
    if not length:
        return  # The reader discards flights with fewer than two points.
    # ABakuMetroPlace::Stairs divides and takes fmod even on the first
    # update of a stationary flight. The step count must fit an int32.
    every = stairs.get('every')
    if (not _number(every) or every <= 0 or length / every >= 2**31
            or not _number(stairs.get('speed')) or stairs['speed'] < 0):
        raise ValueError('eskalatorun pillə aralığı və ya sürəti yanlışdır')


def _metro(path):
    # FBakuMetroData::Read, FService::When and the stop indices used in MetroRide.
    data = _json(path)
    for key in ('stations', 'lines', 'services'):
        if not isinstance(data.get(key), list) or not data[key]:
            raise ValueError('metro siyahısı çatışmır — ' + key)
    parts = data['parts']
    if not isinstance(parts, dict) or not all(isinstance(p, dict) for p in parts.values()):
        raise ValueError('metro hissələrinin siyahısı yanlışdır')
    for name, part in parts.items():
        for i, lamp in enumerate(_metro_points(part, 'lights', 'at')):
            # LampsOf narrows intensity and temperature to float. An infinite
            # intensity yields inf / inf when BakuMetro groups nearby lights.
            lumen, warm = lamp.get('lumen'), lamp.get('warm', 4000)
            look = lamp.get('look')
            if (not _number(lumen) or not 0 <= lumen <= FLOAT_MAX
                    or not _number(warm) or abs(warm) > FLOAT_MAX
                    or (isinstance(look, list) and len(look) == 3 and not _vector(look))):
                raise ValueError(f'metro işığının göstəricisi yanlışdır — {name}[{i}]')
    for name in ('HeadCar', 'MiddleCar'):
        car = data['train']['cars'][name]
        if name not in parts or not isinstance(car, dict):
            raise ValueError('vaqon məlumatı yanlışdır — ' + name)
        _metro_points(car, 'doors', 'at', 'out', 'slide')
        for layer in ('bogies', 'wheels', 'sit', 'stand'):
            _metro_points(car, layer, 'at')
    # Point() and the station/tunnel readers index JSON arrays without bounds checks.
    for station in data['stations']:
        inside = station['inside']
        if not isinstance(inside, dict) or not _vector(station['at']):
            raise ValueError('stansiya məlumatı yanlışdır')
        for layer in ('waiting', 'benches'):
            _metro_points(inside, layer, 'at')
        for stairs in _metro_points(inside, 'escalators', 'start'):
            _metro_escalator(stairs, parts)
        for piece in inside.get('pieces', []):
            if not _vector(piece, 4, 1) or not isinstance(piece[0], str):
                raise ValueError('stansiya hissəsi natamamdır')
    for piece in data.get('pieces', []):
        if not _vector(piece, 6, 2) or not all(isinstance(v, str) for v in piece[:2]):
            raise ValueError('tunel hissəsi natamamdır')
    _metro_points(data, 'signs', 'from', 'to')
    for layer in ('plates', 'fronts'):
        _metro_points(data, layer, 'at')
    for piece in data.get('own', []):
        if (not isinstance(piece, list) or len(piece) < 3 or not isinstance(piece[0], str)
                or not _vector(piece[1]) or not _number(piece[2])):
            raise ValueError('metro hissəsinin mövqeyi yanlışdır — own')
    entrances = _metro_gates(data)
    # BakuMap and MetroRide index Stations directly for each street hint.
    # A station can have several approaches and they need not be at a gate.
    ways = _metro_points(data, 'ways_in', 'at')
    for i, entrance in enumerate(ways):
        index = entrance.get('station')
        if (type(index) is not int or not 0 <= index < len(data['stations'])
                or not isinstance(entrance.get('kind'), str)):
            raise ValueError(f'metro girişi yanlışdır — ways_in[{i}]')
    served = set()
    lines = {line['name']: line for line in data['lines']}
    if len(lines) != len(data['lines']):
        raise ValueError('metro xəttinin adı təkrarlanır')
    for service in data['services']:
        route = lines[service['name']]
        for side in ('there', 'back'):
            points = route[side]['points']
            # FWay::Spot calls UpperBound on the cumulative distances.
            if (not isinstance(points, list) or len(points) < 2
                    or not all(_vector(p, 4) for p in points)
                    or points[-1][3] <= points[0][3]
                    or any(b[3] < a[3] for a, b in zip(points, points[1:]))):
                raise ValueError('metro xətti yanlışdır — ' + side)
        trains = service['trains']
        if (not _number(trains) or not 1 <= trains <= 2147483647 or int(trains) != trains
                or any(not _number(service[k]) or service[k] <= 0 for k in ('loop', 'tick'))
                or any(not isinstance(service[k], list) or not service[k]
                       or not all(map(_number, service[k])) for k in ('places', 'speeds'))
                or len(service['places']) != len(service['speeds'])
                or not isinstance(service['stops'], list) or not service['stops']):
            raise ValueError('metro cədvəli yanlışdır')
        # citygen/metro/clock.rs emits exactly one sample per tick and one
        # train per headway. FService::When clamps the index but not the
        # interpolation fraction if both sample arrays are truncated.
        loop = service['loop']
        if (not all(_number(service.get(k)) for k in ('turn', 'first', 'every'))
                or not 0 < service['turn'] < loop or service['every'] <= 0
                or not math.isclose(loop, len(service['places']) * service['tick'])
                or not math.isclose(loop, trains * service['every'])):
            raise ValueError('metro cədvəli dövrə uyğun deyil')
        previous_leave = 0
        for stop in service['stops']:
            i, way = stop['station'], stop['way']
            if (type(i) is not int or not 0 <= i < len(data['stations'])
                    or type(way) is not int or way not in (0, 1)):
                raise ValueError('metro dayanacağı yanlışdır')
            # Both BakuMetroTrain and BakuMetroCrowd divide by Move.
            if (not all(_number(stop.get(k)) for k in ('arrive', 'open', 'shut', 'move', 'leave'))
                    or stop['move'] <= 0 or stop.get('doors') not in ('left', 'right')
                    or not previous_leave <= stop['arrive'] <= stop['open']
                    or not stop['open'] + stop['move'] <= stop['shut']
                    or not stop['shut'] + stop['move'] <= stop['leave'] <= loop):
                raise ValueError(f'metro qapılarının vaxtı və ya tərəfi yanlışdır — stansiya {i}')
            # citygen/metro/clock.rs records the incoming way. FService::When
            # switches at Turn. A wrong way flips bLeft in BakuMetroTrain.
            if way != int(stop['arrive'] >= service['turn']):
                raise ValueError(f'metro dayanacağının gəliş istiqaməti yanlışdır — stansiya {i}')
            previous_leave = stop['leave']
            served.add(i)
    if not entrances.intersection(served):
        raise ValueError('açıq metro girişlərinin heç birində qatar dayanmır')
    return bool(ways)


class _InvalidLayerData(ValueError):
    """The optional layer is present and will be consumed by the engine."""


def _map_streets(path):
    # UBakuMap::ReadStreets can skip a missing or unreadable map. Once parsed,
    # it indexes both coordinates of every point even with no map.png.
    data = _json(path)
    streets = data.get('streets')
    if not isinstance(streets, list) or not streets:
        raise ValueError('kiçik xəritədə küçə siyahısı yoxdur')
    for i, street in enumerate(streets):
        line = street.get('line') if isinstance(street, dict) else None
        if not isinstance(line, list) or any(not _vector(p, 2) for p in line):
            raise _InvalidLayerData(f'kiçik xəritədə küçə xətti yanlışdır — {i}')


def _walks(path):
    head = Struct('<2i')
    raw = _header(path, head.size)
    if len(raw) != head.size:
        raise ValueError('piyada məlumatı natamamdır')
    num, total = head.unpack(raw)
    if min(num, total) <= 0 or path.stat().st_size != head.size + num * WALK.size + total * 12:
        raise ValueError('piyada məlumatının ölçüsü yanlışdır')
    with path.open('rb') as f:
        f.seek(head.size)
        for first, n, busy, left, right in _records(f, WALK, num):
            if first < 0 or n < 2 or first + n > total or not math.isfinite(busy):
                raise _InvalidLayerData('piyada yolu yanlışdır')
            # A negative On reverses direction. Otherwise On / 2 indexes Walks
            # and On % 2 selects the entry end of that walk.
            if left >= 2 * num or right >= 2 * num:
                raise _InvalidLayerData('piyada yollarının bağlantısı yanlışdır')
        # The reader indexes all declared segments and converts metres to
        # single-precision centimetres before adding them to the spatial grid.
        for xyz in _records(f, Struct('<3f'), total):
            if not all(abs(v) < 100000 for v in xyz):
                raise _InvalidLayerData('piyada koordinatı yanlışdır')


def _people(path):
    people = _json(path)['people']
    if not isinstance(people, list) or not people:
        raise ValueError('piyada siyahısı boşdur')
    models = {p.stem.casefold() for p in (path.parents[2] / 'People').glob('*.uasset')}
    matched = False
    for person in people:
        if not isinstance(person, dict) or not isinstance(person.get('name'), str):
            raise _InvalidLayerData('piyada modelinin adı yanlışdır')
        if person['name'].casefold() not in models:
            continue
        matched = True
        # UBakuPeople::Read skips unloaded shapes, then reads up to ClipCount
        # records and reuses the first one if an older set has fewer clips.
        clips = person.get('clips')
        if not isinstance(clips, list) or not clips:
            raise _InvalidLayerData('piyada animasiyası yoxdur — ' + person['name'])
        for i, clip in enumerate(clips[:10]):
            # BakuPeople floors fmod(time * fps, frames) for held props.
            # Negative rows bypass its upper bound and index Hand before 0.
            if not _vector(clip, 4) or clip[1] <= 0 or clip[2] < 0:
                raise _InvalidLayerData(f"piyada animasiyası yanlışdır — {person['name']} [{i}]")
    if not matched:
        raise ValueError('uyğun piyada modelləri yoxdur')


def inspect_city(content: Path) -> dict:
    """Check transit dependencies, reporting optional layers separately."""
    content = Path(content)
    result = {'errors': [], 'warnings': []}

    def check(key, test, optional=False):
        try:
            return test(content / key)
        except _InvalidLayerData as exc:
            result['errors'].append(f'{key} — {exc}')
        except (OSError, ValueError, TypeError, KeyError, IndexError, OverflowError, RecursionError) as exc:
            result['warnings' if optional else 'errors'].append(f'{key} — {exc}')

    check('City/Data/city.json', _streets)
    check('City/Data/traffic.bin', _traffic)
    # The original reader supports older maps without ways_in. Gates can
    # still operate, but both nearby entrance hints and map markers disappear.
    if check('Metro/Data/metro.json', _metro) is False:
        result['warnings'].append('Metro/Data/metro.json — ways_in boşdur və ya yoxdur. '
                                  'Kiçik xəritədə metro girişləri və küçədə istiqamət göstərişləri görünməyəcək.')
    for name in ('HeadCar', 'MiddleCar'):
        check('Metro/' + name + '.uasset', _package)
    check('City/Data/walks.bin', _walks, True)
    check('City/Data/people.json', _people, True)
    check('City/Data/map.json', _map_streets, True)
    for name in ('map.png', 'FiraSans-Bold.ttf'):
        check('City/Data/' + name, _header, True)
    for path in ('Night/M_Lamps', 'Bike/Rough', 'Metro/Paint/M_MetroSign'):
        check(path + '.uasset', _package, True)
    return result


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('content', type=Path)
    report = inspect_city(parser.parse_args().content)
    print(json.dumps(report, ensure_ascii=False, indent=2))
    raise SystemExit(1 if report['errors'] else 0)
