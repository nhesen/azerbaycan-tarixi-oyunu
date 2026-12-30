"""Synthetic UE log and installed-data checks. No editor, download or real map."""
import hashlib
import io
import json
from contextlib import redirect_stdout
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import CityRun as city
from Readiness import make_fixture


def travel(site=1, *, step=1.15, side=0, rise=0):
    x, y = city.SITES[site]
    rows = [
        f'LogTemp: Display: QALA_CITY_SELECTED {site}',
        f'LogTemp: Display: QALA_CITY_REQUEST {site}',
        'LogBakuDrive: Display: Ground: 17 pieces',
        f'LogBakuDrive: QALA_SITE_READY {site}',
        'LogBakuDrive: Traffic: 1 lanes, 0 turns, 0 kinds of cars, 0 on the road',
        f'LogBakuDrive: QALA_CITY_FOOT_READY {site}',
        'LogBakuDrive: Display: Metro: 1 stations, 1 trains',
        f'LogTemp: Display: QALA_CITY_ON_GROUND {site} X={x:.2f} Y={y:.2f} Z=11.20 YAW=0.000',
        f'LogTemp: Display: QALA_CITY_WALKED {site} X={x+step:.2f} Y={y+side:.2f} Z={11.2+rise:.2f}',
        f'LogTemp: Display: QALA_CITY_F10 {site}',
        f'LogTemp: Display: QALA_DUEL_MOUNTED {site}',
        f'LogTemp: Display: QALA_CITY_RETURN_OK {site}',
    ]
    rows[4] += ('\n[2026.12.30-11.00.04:000][  4]LogBakuDrive: People: 1 figures, 0 walks, 0 crossings to go over, nobody there'
                '\n[2026.12.30-11.00.04:000][  4]LogBakuDrive: QALA_METRO_CROWD_OFF')
    return '\n'.join(f'[2026.12.30-11.00.{i:02d}:000][{i:3d}]{row}' for i,row in enumerate(rows))


class Evidence(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.runtime = Path(tmp.name)/'Bakı'/'Runtime'
        self.content = self.runtime/'Content'
        make_fixture(self.content)

    def test_duel_requires_f_after_return(self):
        for site in city.SITES:
            log = travel(site)
            city.validate_log(log, 0, site, 17, require_time=True)
            rows = log.splitlines()
            mounted = rows[-2]
            for broken in (rows[:-2]+rows[-1:], rows[:-2]+rows[-2:][::-1],
                           rows[:-3]+[mounted,rows[-3],rows[-1]], rows+[mounted]):
                with self.subTest(site=site, tail=broken[-2:]), self.assertRaises(ValueError):
                    city.validate_log('\n'.join(broken), 0, site, 17, require_time=True)
            for bad in (mounted[:-1]+str(site%5+1), mounted.replace('Display:', 'Warning:'),
                        mounted.replace('LogTemp:', 'LogBakuDrive:'),
                        mounted.replace('11.00.10','11.00.08'), mounted.split(']')[-1]):
                with self.subTest(bad=bad), self.assertRaises(ValueError):
                    city.validate_log(log.replace(mounted,bad), 0, site, 17, require_time=True)

    def test_instance_identity(self):
        for site in city.SITES:
            prefix = 'LogInit: Command Line: -game -QalaCitySmoke -QalaSmokeSite='
            log = travel(site)
            city.validate_log(prefix+str(site)+'\n'+log, 0, site, 17, require_time=True)
            for bad in (str(site%5+1), str(site)+' -QalaSmokeSite=3', '5x'):
                with self.subTest(site=site,bad=bad), self.assertRaises(ValueError):
                    city.validate_log(prefix+bad+'\n'+log, 0, site, 17, require_time=True)
            for frame in ('[wrong]', '[2025.01.01-00.00.00:000][  6]'):
                with self.subTest(frame=frame), self.assertRaises(ValueError):
                    city.validate_log(log.replace('[  6]', frame), 0, site, 17, require_time=True)

    def test_failed_services_cannot_hide_behind_success(self):
        for bad in ('Verbose: Metro: 0 stations, 0 trains',
                    'Warning: Metro: 0 stations, 0 trains',
                    'Warning:  Traffic: 61 lanes, 2 turns, 2 kinds of cars, 2 on the road',
                    'Warning: Traffic: traffic.bin is damaged',
                    'Warning: Ground: 0 pieces',
                    'Log: Traffic: 1 lanes, 0 turns, 2 kinds of cars, 1 on the road, ready in 14 ms',
                    'Display: Metro: -1 stations, 0 trains'):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                city.validate_log(travel()+'\nLogBakuDrive: '+bad, 0, 1, 17, require_time=True)

    def test_single_session(self):
        opened = 'Log file open, 12/30/26\nLogInit: Command Line: -game\n'
        closed = '\nLog file closed, 12/30/26\n'
        complete = opened + travel() + closed
        city.validate_log(complete, 0, 1, 17, require_time=True)
        for mixed in (complete + opened, opened + closed + complete,
                      travel()+'\nLogInit: Command Line: -game', closed + travel(),
                      opened + 'LogInit:  Command Line: -game\n' + travel()):
            with self.assertRaises(ValueError):
                city.validate_log(mixed, 0, 1, 17, require_time=True)

    def test_service_clock(self):
        for old, new in [('02','04'), ('04','02'), ('04','07')]:
            with self.subTest(old=old,new=new), self.assertRaises(ValueError):
                city.validate_log(travel().replace('11.00.'+old, '11.00.'+new), 0, 1, 17)
        # Metro is asynchronous and can be timestamped before possession.
        city.validate_log(travel().replace('11.00.06','11.00.02'), 0, 1, 17)

    def test_displacement_matches_game(self):
        for site in city.SITES:
            for step,side,rise in [(1,0,0),(3,0,0),(1.5,-.65,0),(1.5,0,1)]:
                with self.subTest(site=site, step=step, side=side, rise=rise), self.assertRaises(ValueError):
                    city.validate_log(travel(site,step=step,side=side,rise=rise), 0, site, 17)
            for step in (1.03,2.98):
                city.validate_log(travel(site,step=step,side=.63,rise=-.98), 0, site, 17)

    def test_prepared_assets(self):
        art = self.runtime/'Tools/SourceArt'
        art.mkdir(parents=True)
        rows = [dict(base='front.jpg', normal='', orm='', r=1, m=0)]
        (art/'materials.json').write_text(json.dumps(rows), encoding='ascii')
        tag = bytes.fromhex('c1832a9e') + bytes(124)
        for name, role in [('white.png','base'),('flat.png','normal'),('orm.png','orm'),('front.jpg','base')]:
            source = art/name
            source.write_bytes(name.encode())
            key = hashlib.sha256(name.encode()).hexdigest()[:16]
            package = self.content/'Qala/Textures'/f'{role}_{key}'/(source.stem+'.uasset')
            package.parent.mkdir(parents=True)
            package.write_bytes(tag)
        index = self.runtime/'Tools/Worlds/index.json'
        index.parent.mkdir()
        (self.content/'Scene').mkdir()
        manifest = {}
        for name in ('lane','quarter','yard'):
            scene = self.content/'Scene'/(name+'.qgm')
            scene.write_bytes(name.encode())
            manifest[name] = dict(bytes=len(name), sha256=hashlib.sha256(name.encode()).hexdigest())
        index.write_text(json.dumps(manifest),encoding='ascii')
        city.check_generated(self.runtime)
        package.write_bytes(bytes(128))
        with self.assertRaisesRegex(ValueError,'front.uasset'):
            city.check_generated(self.runtime)
        package.write_bytes(tag)
        source.write_bytes(b'changed input')
        with self.assertRaises(FileNotFoundError):
            city.check_generated(self.runtime)
        source.write_bytes(b'front.jpg')
        scene.write_bytes(b'edit')
        with self.assertRaisesRegex(ValueError,'yard.qgm'):
            city.check_generated(self.runtime)
        self.assertEqual(scene.read_bytes(),b'edit')
        scene.unlink()
        with self.assertRaises(FileNotFoundError):
            city.check_generated(self.runtime)

    def test_five_processes_one_stale_report(self):
        (self.runtime/'Qala.source').touch()
        editor = self.runtime/'Engine/Binaries/Win64/UnrealEditor.exe'
        editor.parent.mkdir(parents=True)
        editor.touch()
        visited = []

        def simulate(args, timeout):
            site = int(next(a.split('=')[1] for a in args if a.startswith('-QalaSmokeSite=')))
            path = Path(next(a.split('=', 1)[1] for a in args if a.startswith('-abslog=')))
            visited.append(site)
            log = travel(site)
            if site == 3:
                log = log.replace('1 stations', '7 stations')
            path.write_text(log, encoding='utf-8-sig')
            if site == 4:
                # Even a seemingly complete report cannot override a timeout.
                raise subprocess.TimeoutExpired(args, timeout)
            return subprocess.CompletedProcess(args, 0)

        output = io.StringIO()
        with patch.object(city, 'check'), patch.object(city, 'check_materials'), \
             patch.object(city, 'ground', return_value=17), \
             patch.object(city, 'storage_root', return_value=self.runtime.parent), \
             patch.object(city.subprocess, 'run', side_effect=simulate), redirect_stdout(output):
            with self.assertRaisesRegex(SystemExit, 'Site 3: .*metro.json'):
                city.run(self.runtime)
        self.assertEqual(visited, list(range(1,6)))
        self.assertEqual(output.getvalue().count('QALA_SITE_PASS'), 3)
        self.assertNotIn('QALA_SITE_PASS 4', output.getvalue())
        self.assertIn('QALA_SITE_PASS 5', output.getvalue())
        self.assertNotIn('QALA_CITY_SMOKE_PASS', output.getvalue())

    def test_crowd_is_separate_from_player(self):
        def verify(log):
            city.validate_log(log, 0, 1, 17, require_time=True, content=self.content)
        log = travel()
        rows = log.splitlines()
        summary = next(line for line in rows if 'People:' in line)
        metro = next(line for line in rows if 'QALA_METRO_CROWD_OFF' in line)
        verify(log)
        verify(log.replace('1 figures', '0 figures'))
        for bad in (log.replace(summary, ''), log.replace(metro, ''),
                    log.replace(metro, summary), log.replace(summary, metro),
                    log.replace('nobody there','on the pavements'),
                    log.replace('0 walks', '1 walks'), log.replace('1 figures', '-1 figures'),
                    log.replace('QALA_METRO_CROWD_OFF', 'Warning: QALA_METRO_CROWD_OFF'),
                    log.replace('QALA_METRO_CROWD_OFF', 'QALA_METRO_CROWD_OFF extra'),
                    log.replace(metro, metro.replace('11.00.04','11.00.06')),
                    log.replace(metro, metro.replace('LogBakuDrive:', 'LogTemp:')),
                    log.replace(metro, metro.replace('QALA_METRO_CROWD_OFF','QALA_PEOPLE_INITIAL 0')),
                    log.replace(metro, metro.replace('QALA_METRO_CROWD_OFF','QALA_PEOPLE_INITIAL 1')+'\n'+metro),
                    log + '\nLogTemp: QALA_METRO_CROWD_ON', log + '\n' + metro):
            with self.subTest(log=bad), self.assertRaises(ValueError):
                verify(bad)

    def test_crowd_cannot_exceed_local_models_or_paths(self):
        def verify(log):
            city.validate_log(log, 0, 1, 17, require_time=True, content=self.content)
        log = travel()
        for invalid in (log.replace('1 figures', '2 figures'),
                        log.replace('0 crossings', '2 crossings')):
            with self.subTest(log=invalid), self.assertRaises(ValueError):
                verify(invalid)
        (self.content/'People/Test.uasset').unlink()
        with self.assertRaises(ValueError):
            verify(log)
        verify(log.replace('1 figures', '0 figures'))

    def test_runtime_counts(self):
        def verify(log):
            city.validate_log(log, 0, 1, 17, require_time=True, content=self.content)
        verify(travel())
        for kinds, vehicles in ((1, 0), (0, 1), (1, 2), (1, 3), (2, 4)):
            with self.subTest(kinds=kinds, vehicles=vehicles), self.assertRaises(ValueError):
                verify(travel().replace('0 kinds of cars, 0 on the road',
                                        f'{kinds} kinds of cars, {vehicles} on the road'))
        for item in ('1 lanes','0 turns','1 stations','1 trains'):
            with self.subTest(item=item), self.assertRaises(ValueError):
                verify(travel().replace(item,'2'+item[1:]))
        metro = self.content/'Metro/Data/metro.json'
        data = json.loads(metro.read_bytes())
        data['services'].append(dict(data['services'][0], trains=3))
        metro.write_text(json.dumps(data),encoding='utf-8')
        verify(travel().replace('1 trains','4 trains'))
        with self.assertRaises(ValueError):
            verify(travel())


if __name__ == '__main__':
    unittest.main()
