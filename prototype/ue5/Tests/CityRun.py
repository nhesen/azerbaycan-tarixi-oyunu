"""Run after the combined project is built. Do not treat file checks as an engine pass."""
import argparse
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

project=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(project/'UE_Baki'))
from install_city import check

def validate_log(log,code):
    if code!=0:raise ValueError('Unreal exit '+str(code))
    if any(tag in log for tag in ('Fatal error:', 'QALA_SITE_FALLBACK','QALA_CITY_MISSING','QALA_LOAD_FAILED')):
        raise ValueError('Engine failure or fallback')
    for rule in (r'Ground: [1-9]\d* pieces',r'Metro: [1-9]\d* stations, [1-9]\d* trains',
                 r'Traffic: [1-9]\d* lanes, \d+ turns, 1 kinds of cars, [1-9]\d* on the road',
                 r'QALA_SITE_READY 1\b',r'QALA_CITY_FOOT_READY',r'QALA_CITY_ON_GROUND',r'QALA_CITY_RETURN_OK'):
        if not re.search(rule,log):raise ValueError('Missing evidence: '+rule)
    seq=[log.index(s) for s in ('QALA_SITE_READY','QALA_CITY_FOOT_READY','QALA_CITY_ON_GROUND','QALA_CITY_RETURN_OK')]
    if seq!=sorted(seq):raise ValueError('Incorrect travel order')

def test():
    proof=['Ground: 17 pieces','Traffic: 61 lanes, 2 turns, 1 kinds of cars, 2 on the road',
           'Metro: 4 stations, 5 trains','QALA_SITE_READY 1','QALA_CITY_FOOT_READY','QALA_CITY_ON_GROUND','QALA_CITY_RETURN_OK']
    log='\n'.join(proof)
    validate_log(log,0)
    for text,code in [(log.replace(row,''),0) for row in proof]+[(log,2),(log+' QALA_SITE_FALLBACK',0),
            (log.replace('2 on the road','0 on the road'),0),('\n'.join(proof[::-1]),0)]:
        try:validate_log(text,code)
        except ValueError:continue
        raise AssertionError('accepted incomplete run')
    print('12 log parser cases passed. Synthetic logs, no engine run.')

def run(engine):
    runtime=project/'UE_Baki/Runtime'
    check(runtime)
    if not (runtime/'Content/Qala/M_Qala.uasset').exists():
        raise FileNotFoundError('Build first via Baki-Qos.cmd')
    editor=engine/'Engine/Binaries/Win64/UnrealEditor.exe'
    if not editor.is_file():raise FileNotFoundError(editor)
    with tempfile.NamedTemporaryFile(suffix='.log',prefix='City-',dir=runtime/'Saved/Logs',delete=False) as f:
        name=Path(f.name)
    print(name,flush=True)
    proc=subprocess.run([str(editor),str(runtime/'QalaQapisi.uproject'),'-game','-QalaCitySmoke',
        '-unattended','-BakuTraffic','-BakuBike','-BakuNoRest','-nosound','-windowed','-ResX=1280','-ResY=720',
        '-nosplash','-nop4','-NoCrashDialog','-abslog='+str(name)],timeout=600)
    validate_log(name.read_text('utf-8-sig',errors='replace'),proc.returncode)
    print('QALA_CITY_SMOKE_PASS')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--test',action='store_true')
    p.add_argument('--engine',type=Path,default=Path(os.getenv('QALA_UE_ROOT',r'C:\Program Files\Epic Games\UE_5.8')))
    args=p.parse_args()
    if args.test:test()
    else:run(args.engine.resolve())
