"""Synthetic city sidecar checks. No art, real level, networking or editor."""
import json
from pathlib import Path
import struct
import sys
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'UE_Baki'))
from readiness import inspect_city


def make_fixture(content):
    """Create only minimal synthetic layout fixtures in the test's own temporary tree."""
    marker = bytes.fromhex('c1832a9e') + b'TEST ONLY, NOT A REAL PACKAGE' * 6

    def put(key, data):
        path = content / key
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open('xb') as f:
            f.write(data)

    for name in ['City/Kits/Cars/CityBus', 'Metro/HeadCar', 'Metro/MiddleCar',
                 'Night/M_Lamps', 'Bike/Rough', 'Metro/Paint/M_MetroSign', 'People/Test']:
        put(name + '.uasset', marker)
    points = struct.pack('<6f', 0, 0, 0, 50, 0, 0)
    put('City/Data/traffic.bin', struct.pack('<4s6I2f', b'BTRF', 2, 1, 2, 1, 1, 1, 30, 2)
        + struct.pack('<7i4f', 0, 2, 0, 1, 0, 1, 3, 10, 1, 0, 2)
        + points + struct.pack('<ifi', 0, 1, 0))
    put('City/Data/walks.bin', struct.pack('<4ifii', 1, 2, 0, 2, 1, -1, -1) + points)
    put('City/Data/people.json', b'{"people":[{"name":"Test","player":true,"clips":[[0,12,24,0]]}]}')
    starts = [(-448, -428), (-768, -425), (-495, 89), (-949, -634), (6540, 6666)]
    put('City/Data/city.json', json.dumps({'streets': [
        {'kind': 'residential', 'width': 5, 'line': [[x, y, 0], [x+15, y, 0]]}
        for x, y in starts]}).encode())
    put('City/Data/map.json', json.dumps({
        'metres': 1.5, 'west': -20, 'north': 40, 'width': 100, 'height': 80,
        'streets': [{'name': 'Sahil', 'line': [[-1.5, 2], [3, 4]]}],
    }).encode())
    for name in ['map.png', 'FiraSans-Bold.ttf']:
        put('City/Data/' + name, b'{}')
    rail = {'points': [[0, 0, 0, 0], [30, 0, 0, 30]]}
    train = {'HeadCar': {}, 'MiddleCar': {}}
    stop = {'station': 0, 'way': 0, 'arrive': 0, 'open': 0.8, 'shut': 26.4,
            'leave': 30, 'move': 2.4, 'doors': 'left'}
    put('Metro/Data/metro.json', json.dumps({
        'stations': [{'at': [0, 0, 0], 'inside': {'doors': [
            {'name': 'street', 'x': 1, 'y': 2, 'z': 3, 'turn': 180, 'width': 2}]}}],
        'gates': [{'station': 0, 'door': 0, 'at': [1, 2, 3], 'shut': False}],
        'ways_in': [{'station': 0, 'at': [5, 6, 3], 'kind': 'stairs'}],
        'lines': [{'name': 'X', 'there': rail, 'back': rail}],
        'parts': train, 'train': {'cars': train},
        'services': [{'name': 'X', 'loop': 80, 'every': 80, 'first': 0, 'turn': 40, 'trains': 1,
                      'tick': 0.5, 'places': [0]*160, 'speeds': [0]*160, 'stops': [stop]}],
    }).encode('ascii'))


class Check(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.content = Path(tmp.name) / 'Content'
        make_fixture(self.content)
        self.traffic = self.content / 'City/Data/traffic.bin'
        self.city = self.content / 'City/Data/city.json'
        self.metro = self.content / 'Metro/Data/metro.json'

    def issue(self, key, kind='errors'):
        report = inspect_city(self.content)
        self.assertTrue(any(key in message for message in report[kind]), report)
        if kind == 'warnings':
            self.assertFalse(report['errors'])

    def patch_traffic(self, field, value, kind='<i'):
        data = bytearray(self.traffic.read_bytes())
        struct.pack_into(kind, data, field, value)
        self.traffic.write_bytes(data)
        self.issue('traffic.bin')

    def patch_service(self, **fields):
        data = json.loads(self.metro.read_bytes())
        data['services'][0].update(fields)
        self.metro.write_text(json.dumps(data), encoding='utf-8')
        self.issue('metro.json')

    def test_complete(self):
        self.assertEqual(inspect_city(self.content), {'errors': [], 'warnings': []})

    def test_missing_streets(self):
        self.city.unlink()
        self.issue('city.json')

    def test_empty_streets(self):
        self.city.write_bytes(b'{"streets":[]}')
        self.issue('city.json')

    def test_unreachable_stadium(self):
        data = json.loads(self.city.read_bytes())
        data['streets'].pop()
        self.city.write_text(json.dumps(data))
        self.issue('city.json')

    def test_bad_street_data(self):
        original = self.city.read_bytes()
        for field, value in [('line', [[1, 1, 1], [2, 2]]),
                             ('line', [[1, float('nan'), 0], [2, 2, 0]]),
                             ('width', False), ('kind', None)]:
            with self.subTest(field=field, value=value):
                data = json.loads(original)
                data['streets'][0][field] = value
                self.city.write_text(json.dumps(data))
                self.issue('city.json')

    def test_unusable_stadium_direction(self):
        data = json.loads(self.city.read_bytes())
        line = data['streets'][-1]['line']
        line[1][0] = line[0][0] + 1e-9
        self.city.write_text(json.dumps(data))
        self.issue('city.json')

    def test_centimetre_entry_boundary(self):
        # Site 3 is isolated. In metres the first endpoint looks just
        # inside the disk. In UE both directions stop at exactly 40000 cm.
        data = json.loads(self.city.read_bytes())
        a, b = [-894.81, 88.61, 0], [-895.81, 88.61, 0]
        for line in ([a, b], [b, a]):
            with self.subTest(line=line):
                data['streets'][2]['line'] = line
                self.city.write_text(json.dumps(data))
                self.issue('city.json')

    def test_centimetre_entry_just_inside(self):
        # Remove the neighbouring road which could also cover site 4.
        data = json.loads(self.city.read_bytes())
        data['streets'][3]['line'] = [[-949.11, -1033.94, 0], [-949.11, -1034.94, 0]]
        del data['streets'][1]
        self.city.write_text(json.dumps(data))
        self.assertEqual(inspect_city(self.content)['errors'], [])

    def test_road_enters_stadium_radius(self):
        data = json.loads(self.city.read_bytes())
        x, y = 6540.47, 6665.73
        for a,b in [([x+401,y,0],[x+397,y,0]), ([x+399,y,30],[x+405,y,30]),
                    ([x-445,y,0],[x+440,y,12]), ([x,y+405,0],[x,y+390,16]),
                    ([6990,6666,0],[6555,6666,0])]:
            with self.subTest(a=a,b=b):
                data['streets'][-1]['line']=[a,b]
                self.city.write_text(json.dumps(data))
                self.assertEqual(inspect_city(self.content)['errors'], [])

    def test_road_does_not_reach_stadium(self):
        data = json.loads(self.city.read_bytes())
        x, y = 6540.47, 6665.73
        for a,b in [([x+401,y,0],[x+400,y,0]), ([x+451,y,0],[x+430,y,0]),
                    ([x-401,y,450],[x+401,y,430])]:
            with self.subTest(a=a,b=b):
                data['streets'][-1]['line']=[a,b]
                self.city.write_text(json.dumps(data))
                self.issue('city.json')

    def test_inverted_north(self):
        data = json.loads(self.city.read_bytes())
        for xyz in data['streets'][-1]['line']:
            xyz[1] *= -1
        self.city.write_text(json.dumps(data))
        self.issue('city.json')

    def test_road_too_high(self):
        data = json.loads(self.city.read_bytes())
        for xyz in data['streets'][-1]['line']:
            xyz[2] = 405
        self.city.write_text(json.dumps(data))
        self.issue('city.json')

    def test_no_bus_asset_needed(self):
        (self.content / 'City/Kits/Cars/CityBus.uasset').unlink()
        self.assertEqual(inspect_city(self.content), {'errors': [], 'warnings': []})

    def test_short_and_minor_roads_need_no_bus_spawn(self):
        original = self.traffic.read_bytes()
        for rank, length in [(1, 50), (3, 8), (2, 2)]:
            with self.subTest(rank=rank, length=length):
                raw = bytearray(original)
                struct.pack_into('<i', raw, 60, rank)
                struct.pack_into('<f', raw, 92, length)
                self.traffic.write_bytes(raw)
                self.assertEqual(inspect_city(self.content), {'errors': [], 'warnings': []})

    def test_bus_free_city_still_needs_metro(self):
        (self.content / 'City/Kits/Cars/CityBus.uasset').unlink()
        (self.content / 'Metro/MiddleCar.uasset').unlink()
        self.issue('MiddleCar')

    def test_traffic_truncated(self):
        self.traffic.write_bytes(self.traffic.read_bytes()[:-1])
        self.issue('traffic.bin')

    def test_traffic_version(self):
        self.patch_traffic(4, 1)

    def test_traffic_bad_segment(self):
        self.patch_traffic(40, 3)

    def test_traffic_lanes(self):
        self.patch_traffic(24, 2)  # more lanes than paths

    def test_traffic_nan(self):
        self.patch_traffic(80, float('nan'), '<f')

    def test_traffic_link(self):
        self.patch_traffic(104, -1)

    def test_traffic_crossing(self):
        self.patch_traffic(112, 1)

    def test_absent_list(self):
        self.metro.unlink()
        self.issue('metro.json')

    def test_truncated_json(self):
        self.metro.write_bytes(b'{')
        self.issue('metro.json')

    def test_metro_mesh_pointer(self):
        (self.content / 'Metro/HeadCar.uasset').write_bytes(b'version https://git-lfs.github.com/spec/v1')
        self.issue('HeadCar')

    def test_metro_stop(self):
        stop = json.loads(self.metro.read_bytes())['services'][0]['stops'][0]
        self.patch_service(stops=[dict(stop, station=1)])

    def test_metro_line(self):
        self.patch_service(name='Y')

    def test_metro_samples(self):
        self.patch_service(speeds=[1])

    def test_metro_station_point(self):
        data = json.loads(self.metro.read_bytes())
        for point in ('bad', [1, False, 3], [1, 2, None], [0, 1, float('inf')]):
            with self.subTest(at=point):
                data['stations'][0]['at'] = point
                self.metro.write_text(json.dumps(data))
                self.issue('metro.json')

    def test_metro_escalator_motion(self):
        data = json.loads(self.metro.read_bytes())
        inside = data['stations'][0]['inside']
        data['parts']['Stair'] = {'path': [[0, 0], [4.33, 2.5]]}
        flight = dict(start=[0, 0, 0], pieces=['Stair'], step='EscalatorStep',
                      y=0, turn=180, every=0.405, speed=0.75, runs='down')
        for runs, speed in (('up', 0.5), ('down', 0.75), ('off', 0)):
            inside['escalators'] = [dict(flight, runs=runs, speed=speed)]
            self.metro.write_text(json.dumps(data))
            self.assertEqual(inspect_city(self.content)['errors'], [])
        for key, values in [('every', (None, 0, -0.1, 1e-12, True, float('inf'))),
                            ('speed', (None, -0.5, False, float('nan')))]:
            for value in values:
                with self.subTest(key=key, value=value):
                    bad = flight.copy()
                    if value is None:
                        del bad[key]
                    else:
                        bad[key] = value
                    inside['escalators'] = [flight, bad]
                    self.metro.write_text(json.dumps(data))
                    self.issue('metro.json')

    def test_metro_escalator_path_join(self):
        data = json.loads(self.metro.read_bytes())
        inside = data['stations'][0]['inside']
        flight = dict(start=[0, 0, 0], pieces=['Short'], runs='off', speed=0, every=0)
        inside['escalators'] = [flight]
        data['parts']['Short'] = {'path': [[0, 0], [0.004, 0]]}
        self.metro.write_text(json.dumps(data))
        self.assertEqual(inspect_city(self.content)['errors'], [])
        # Each piece alone is below the reader's 5 mm threshold.
        flight['pieces'].append('Short')
        self.metro.write_text(json.dumps(data))
        self.issue('metro.json')

    def test_metro_light_values(self):
        data = json.loads(self.metro.read_bytes())
        lamp = {'at': [0, 0, 2], 'lumen': 1600}
        data['parts']['Platform'] = {'lights': [lamp]}
        lights = data['parts']['HeadCar']['lights'] = [lamp, lamp]
        # Missing warmth and non-triples use the reader's defaults.
        for fields in ({}, {'warm': 3000, 'look': [1, 0, -0.2]},
                       {'lumen': 0, 'look': [0, 1]}):
            lights[1] = dict(lamp, **fields)
            self.metro.write_text(json.dumps(data))
            self.assertEqual(inspect_city(self.content)['errors'], [])
        for fields in ({'lumen': 1e40}, {'warm': 1e40}, {'lumen': -1},
                       {'lumen': False}, {'look': [1, None, 0]}, {'look': [1, 0, 1e309]}):
            with self.subTest(fields=fields):
                lights[1] = dict(lamp, **fields)
                self.metro.write_text(json.dumps(data))
                self.issue('metro.json')
        lights[1] = lamp
        data['parts']['Platform']['lights'] = [{'at': [0, 0, 2]}]
        self.metro.write_text(json.dumps(data))
        self.issue('metro.json')

    def test_metro_auxiliary_points(self):
        data = json.loads(self.metro.read_bytes())
        inside = data['stations'][0]['inside']
        data['parts']['Stair'] = {'path': [[0, 0], [4.33, 2.5]]}
        # FBakuMetroData::Read uses 3D points, except for the 2D step path.
        fields = [(data, 'signs', ('from', 'to')), (data, 'plates', ('at',)),
                  (data, 'fronts', ('at',)), (inside, 'waiting', ('at',)),
                  (inside, 'benches', ('at',)), (inside, 'escalators', ('start',)),
                  (data['parts']['Stair'], 'lights', ('at',))]
        for car in data['train']['cars'].values():
            fields.append((car, 'doors', ('at', 'out', 'slide')))
            fields.extend((car, key, ('at',)) for key in ('bogies', 'wheels', 'sit', 'stand'))
        for parent, key, names in fields:
            parent[key] = [{name: [1, -2, 0.3] for name in names}]
        data['parts']['Stair']['lights'][0]['lumen'] = 2600
        inside['escalators'][0].update(pieces=['Stair'], every=0.405, speed=0.75)
        self.metro.write_text(json.dumps(data))
        self.assertEqual(inspect_city(self.content)['errors'], [])
        for parent, key, names in fields:
            for name in names:
                with self.subTest(layer=key, field=name):
                    point = parent[key][0][name]
                    parent[key][0][name] = [1, 2]
                    self.metro.write_text(json.dumps(data))
                    self.issue('metro.json')
                    parent[key][0][name] = point
        data['parts']['Stair']['path'][1] = [4.33]
        self.metro.write_text(json.dumps(data))
        self.issue('metro.json')

    def test_metro_own_and_bad_rows(self):
        data = json.loads(self.metro.read_bytes())
        data['own'] = [['Bank', [1, -2, 3], 90]]
        self.metro.write_text(json.dumps(data))
        self.assertEqual(inspect_city(self.content)['errors'], [])
        for row in (None, ['Hall', []], ['Hall', [0, 1, 2]], ['Bank', [0, False, 0], 90]):
            with self.subTest(row=row):
                data['own'] = [row]
                self.metro.write_text(json.dumps(data))
                self.issue('metro.json')
        data['own'] = []
        for value in ([None], [{'from': [], 'to': [0, 0, 0]}], [{'from': [0, 0, 0]}]):
            with self.subTest(signs=value):
                data['signs'] = value
                self.metro.write_text(json.dumps(data))
                self.issue('metro.json')

    def test_metro_geometry(self):
        data = json.loads(self.metro.read_bytes())
        station = data['stations'][0]['inside']
        station['pieces'] = [['hall', 1, 2, 3, -90]]
        data['pieces'] = [['', 'rail', 1, 2, 3, 0, 0, 1]]
        self.metro.write_text(json.dumps(data))
        self.assertEqual(inspect_city(self.content)['errors'], [])
        for layer in (station, data):
            piece = layer['pieces'][0]
            last = piece.pop()
            self.metro.write_text(json.dumps(data))
            self.issue('metro.json')
            piece.append(last)
        data['gates'][0]['station'] = -1
        self.metro.write_text(json.dumps(data))
        self.issue('metro.json')

    def test_metro_gate_door(self):
        data = json.loads(self.metro.read_bytes())
        gate = data['gates'][0]
        for index in (1, -1, True, 0.5, None):
            with self.subTest(door=index):
                gate['door'] = index
                self.metro.write_text(json.dumps(data))
                self.issue('metro.json')
        del gate['door']
        self.metro.write_text(json.dumps(data))
        self.issue('metro.json')

    def test_metro_invalid_destination(self):
        data = json.loads(self.metro.read_bytes())
        station = data['stations'][0]
        original = station['inside']['doors'][0]
        for door in (None, dict(original, x=float('inf')), dict(original, width=0),
                     dict(original, turn='north'), dict(original, name='platform')):
            with self.subTest(door=door):
                station['inside']['doors'] = [door]
                self.metro.write_text(json.dumps(data))
                self.issue('metro.json')

    def test_metro_internal_doors(self):
        data = json.loads(self.metro.read_bytes())
        inside = data['stations'][0]['inside']
        street = inside['doors'][0]
        platform = dict(street, name='platform', turn=90)
        # The gate still points to the valid street door at index zero.
        inside['doors'] = [street, platform]
        self.metro.write_text(json.dumps(data))
        self.assertEqual(inspect_city(self.content)['errors'], [])
        for door in (None, [], dict(platform, name=None), dict(platform, x=False),
                     dict(platform, turn=float('inf')), dict(platform, width=0)):
            with self.subTest(door=door):
                inside['doors'] = [street, door]
                self.metro.write_text(json.dumps(data))
                self.issue('metro.json')

    def test_metro_gate_availability(self):
        data = json.loads(self.metro.read_bytes())
        gate = data['gates'][0]
        for gates in ([], [dict(gate, shut=True)], [dict(gate, shut='false')],
                      [dict(gate, wide=-1)], [dict(gate, turn='north')]):
            with self.subTest(gates=gates):
                data['gates'] = gates
                self.metro.write_text(json.dumps(data))
                self.issue('metro.json')
        # Spare street access, no bearing, and a separate open-air station.
        data['gates'] = [dict(gate, shut=True), dict(gate, spare=True, turn=None)]
        data['stations'].append({'open': True, 'at': [4, 5, 0], 'inside': {'doors': []}})
        self.metro.write_text(json.dumps(data))
        self.assertEqual(inspect_city(self.content)['errors'], [])
        data.pop('gates')
        self.metro.write_text(json.dumps(data))
        self.issue('metro.json')

    def test_metro_gate_wrong_station(self):
        data = json.loads(self.metro.read_bytes())
        # Door zero exists only at the other station.
        data['stations'].append({'at': [4, 5, 0], 'inside': {'doors': []}})
        data['gates'][0]['station'] = 1
        self.metro.write_text(json.dumps(data))
        self.issue('metro.json')

    def test_legacy_metro_without_street_markers(self):
        data = json.loads(self.metro.read_bytes())
        data.pop('ways_in')
        for changes in ({}, {'ways_in': []}):
            with self.subTest(changes=changes):
                self.metro.write_text(json.dumps(dict(data, **changes)))
                self.issue('ways_in', 'warnings')
        # Missing marker data must never mask a broken gate.
        data['gates'][0]['door'] = -1
        self.metro.write_text(json.dumps(data))
        self.issue('qapı indeksi')

    def test_metro_approaches_are_independent_of_gates(self):
        data = json.loads(self.metro.read_bytes())
        data['stations'].append({'open': True, 'at': [4, 5, 0], 'inside': {'doors': []}})
        data['ways_in'].extend([
            {'station': 0, 'at': [10, 30, 2], 'kind': 'doors'},
            {'station': 1, 'at': [4, 7, 0], 'kind': 'steps'},
            # The engine treats any other string as a flight of stairs.
            {'station': 1, 'at': [6, 5, 0], 'kind': 'ramp'},
        ])
        self.metro.write_text(json.dumps(data))
        self.assertEqual(inspect_city(self.content), {'errors': [], 'warnings': []})

    def test_metro_malformed_approaches(self):
        data = json.loads(self.metro.read_bytes())
        row = data['ways_in'][0]
        for bad in ({}, '', None, [None], [dict(row, station=True)], [dict(row, station=1)],
                    [dict(row, kind=16)], [dict(row, at=[1, 2])], [dict(row, at=[1, 2, float('nan')])]):
            with self.subTest(bad=bad):
                data['ways_in'] = bad
                self.metro.write_text(json.dumps(data))
                self.issue('ways_in')

    def test_metro_unserved_gate(self):
        data = json.loads(self.metro.read_bytes())
        data['stations'].append(data['stations'][0])
        data['services'][0]['stops'][0]['station'] = 1
        self.metro.write_text(json.dumps(data))
        self.issue('metro.json')

    def test_metro_train_count(self):
        for value in (0.5, 1.5, 2**31, True):
            with self.subTest(trains=value):
                self.patch_service(trains=value)

    def test_metro_sample_values(self):
        original = self.metro.read_bytes()
        for name in ('speeds', 'places'):
            for values in ('01', [1, None]*80, [0, float('nan')]*80, [1, 'bad']*80):
                with self.subTest(key=name, values=values):
                    self.metro.write_bytes(original)
                    self.patch_service(**{name: values})

    def test_metro_direction(self):
        stop = json.loads(self.metro.read_bytes())['services'][0]['stops'][0]
        self.patch_service(stops=[dict(stop, way=True)])

    def test_metro_arrival_direction(self):
        data = json.loads(self.metro.read_bytes())
        service = data['services'][0]
        stop = service['stops'][0]
        # A shared terminal can keep the incoming stop until the turn.
        for arrival, way in ((0, 0), (10, 0), (40, 1), (41, 1)):
            for doors in ('left', 'right'):
                with self.subTest(arrival=arrival, doors=doors):
                    valid = dict(stop, arrive=arrival, way=way, doors=doors,
                                 open=arrival + 0.8, shut=arrival + 26.4, leave=arrival + 30)
                    service['stops'] = [valid]
                    self.metro.write_text(json.dumps(data))
                    self.assertEqual(inspect_city(self.content)['errors'], [])
                    self.patch_service(stops=[dict(valid, way=1 - way)])

    def test_metro_rail_order(self):
        data = json.loads(self.metro.read_bytes())
        data['lines'][0]['there']['points'].insert(1, [15, 0, 0, 31])
        self.metro.write_text(json.dumps(data))
        self.issue('metro.json')

    def test_metro_duplicate_line(self):
        data = json.loads(self.metro.read_bytes())
        data['lines'] *= 2
        self.metro.write_text(json.dumps(data))
        self.issue('metro.json')

    def test_metro_clock_alignment(self):
        original = self.metro.read_bytes()
        for fields in ({'tick': 0.4}, {'loop': 79}, {'every': 0}, {'first': None},
                       {'turn': 80}, {'turn': -1}, {'trains': 2}, {'places': [0], 'speeds': [0]}):
            with self.subTest(fields=fields):
                self.metro.write_bytes(original)
                self.patch_service(**fields)
        self.metro.write_bytes(original)
        self.patch_service(tick=1e-200)

    def test_metro_door_times(self):
        data = json.loads(self.metro.read_bytes())
        service = data['services'][0]
        stop = service['stops'][0]
        other = dict(stop, way=1, doors='right', arrive=40, open=40.8, shut=66.4, leave=70)
        service['stops'].append(other)
        self.metro.write_text(json.dumps(data))
        self.assertEqual(inspect_city(self.content)['errors'], [])
        for bad in ({'move': 0}, {'move': -1}, {'open': None}, {'shut': 41}, {'leave': 68},
                    {'arrive': 29}, {'leave': 81}, {'doors': 'front'}, {'move': float('nan')}):
            with self.subTest(bad=bad):
                self.patch_service(stops=[stop, dict(other, **bad)])
        self.patch_service(stops=[stop, {k: v for k, v in other.items() if k != 'move'}])

    def test_metro_clock(self):
        self.patch_service(tick=0)

    def test_optional_map(self):
        (self.content / 'City/Data/map.png').unlink()
        self.issue('map.png', 'warnings')

    def test_missing_map_streets(self):
        path = self.content / 'City/Data/map.json'
        path.unlink()
        self.issue('map.json', 'warnings')
        path.write_bytes(b'{')
        self.issue('map.json', 'warnings')

    def test_invalid_map_streets(self):
        path = self.content / 'City/Data/map.json'
        data = json.loads(path.read_bytes())
        street = data['streets'][0]
        for line in ([[1], [2, 3]], [None, [2, 3]], [[1, 2], [3, False]],
                     [[1, 2], [3, float('inf')]], None, 'bad'):
            with self.subTest(line=line):
                street['line'] = line
                path.write_text(json.dumps(data))
                self.issue('map.json')
        path.write_bytes(b'{"streets":[null]}')
        self.issue('map.json')

    def test_optional_crowd(self):
        (self.content / 'People/Test.uasset').unlink()
        self.issue('people.json', 'warnings')

    def test_pedestrian_links_use_both_ends_of_existing_walks(self):
        path = self.content / 'City/Data/walks.bin'
        raw = bytearray(path.read_bytes())
        for left, right in ((0, 1), (-1, -1), (1, -1), (-2, 0)):
            struct.pack_into('<ii', raw, 20, left, right)
            path.write_bytes(raw)
            self.assertEqual(inspect_city(self.content)['errors'], [])
        for left, right in ((2, -1), (-1, 2), (0, 2**31-1)):
            with self.subTest(left=left, right=right):
                struct.pack_into('<ii', raw, 20, left, right)
                path.write_bytes(raw)
                self.issue('walks.bin')

    def test_pedestrian_animation_records(self):
        path = self.content / 'City/Data/people.json'
        valid = [0, 12, 24, 0]
        def write(clips):
            path.write_text(json.dumps({'people': [
                {'name': 'Missing', 'clips': []}, {'name': 'Test', 'clips': clips}]}))
        # Older data reuses clip 0. Unloaded meshes and clips beyond ClipCount are skipped.
        for clips in ([valid], [[0, 12, 0, 0]], [valid] * 10 + [None]):
            write(clips)
            self.assertEqual(inspect_city(self.content), {'errors': [], 'warnings': []})
        for clips in (None, [], [None], [[0, 1, 30]], [valid, [0, 0, 24, 0]],
                      [[0, 12, -24, 0]], [valid] * 4 + [[0, 12, -0.5, 0]],
                      [[0, 3, False, 0]], [valid]*9 + [[0, 1, float('nan'), 2]]):
            with self.subTest(clips=clips):
                write(clips)
                self.issue('people.json')

    def test_walk_coordinates(self):
        path = self.content / 'City/Data/walks.bin'
        original = path.read_bytes()
        for i, value in enumerate([float('nan'), float('inf'), -1e36, 1e36, -float('inf'), float('nan')]):
            with self.subTest(i=i):
                data = bytearray(original)
                struct.pack_into('<f', data, 28 + i*4, value)
                path.write_bytes(data)
                self.issue('walks.bin')

    def test_walk_point_past_end(self):
        path = self.content / 'City/Data/walks.bin'
        data = bytearray(path.read_bytes())
        struct.pack_into('<i', data, 8, 1)
        path.write_bytes(data)
        self.issue('walks.bin')

    def test_missing_walks(self):
        (self.content / 'City/Data/walks.bin').unlink()
        self.issue('walks.bin', 'warnings')

    def test_optional_walks(self):
        (self.content / 'City/Data/walks.bin').write_bytes(b'')
        self.issue('walks.bin', 'warnings')


if __name__ == '__main__':
    unittest.main()
