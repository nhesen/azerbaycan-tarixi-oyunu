"""Rebuild Qala's two viewmodels in a disposable art workspace, never in a running city."""
import argparse,hashlib,json,os,shutil,subprocess as sp,sys,urllib.request
from pathlib import Path
root=Path(__file__).resolve().parent
os.chdir(root)
parser=argparse.ArgumentParser()
parser.add_argument('--fetch',action='store_true',help='download missing, pinned CC0 inputs')
parser.add_argument('--build',action='store_true')
parser.add_argument('--base',type=Path,default=root.parent,help='QalaQapisi project folder')
args=parser.parse_args()
for key,v in json.loads(Path('inputs.json').read_text()).items():
    path=Path(key)
    if args.fetch and not path.exists():
        if not v['url'].startswith(('https://dl.polyhaven.org/','https://raw.githubusercontent.com/Tiddybub/')):raise ValueError(v['url'])
        with urllib.request.urlopen(v['url'],timeout=120) as response:blob=response.read()
        if hashlib.sha256(blob).hexdigest()!=v['sha256']:raise ValueError(key)
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(blob)
    if not path.exists() or hashlib.sha256(path.read_bytes()).hexdigest()!=v['sha256']:raise SystemExit('Missing or modified art input: '+key)
print('All 24 source files confirmed',flush=True)
if not args.build:sys.exit()
dst=Path('game')
if dst.exists():raise SystemExit('Use a clean Arsenal folder. Existing game/ is protected.')
if not (args.base/'QalaQapisi.uproject').exists():raise SystemExit('Missing --base project')
local=dst/'Tools/SourceArt';local.mkdir(parents=True)
for f in ('materials.json','d003.jpg','n004.jpg','d000.jpg','n001.jpg','d006.jpg','n007.jpg'):
    shutil.copy2(args.base/'Tools/SourceArt'/f,local/f)
scene=dst/'Content/Scene';scene.mkdir(parents=True)
extras=dst/'Extras/Arsenal';extras.mkdir(parents=True)
(extras/'Modeller.csv').write_text('ID,Name,Era,Triangles,Clip\nSM_AKM_Walnut,AKM,1990-1995,,AKM\nSM_RPK_Drum,RPK,1990-1995,,RPK\n')
env=dict(os.environ,PYTHON_BIN=sys.executable,OPENBLAS_NUM_THREADS='1')
for name in ['M','ONLY','HIGH','QUICK','F','NO_KEYS','TAKE','STEPS','INTEGER']:env.pop(name,None)
def run(*args):sp.run(args,env=env,check=True)
def bl(file):run(os.getenv('BLENDER','blender'),'-b','--factory-startup','--disable-autoexec','--python-exit-code','1','-P',file)
def py(file):run(sys.executable,file)
bl('late/late.py')
py('foundation.py')
py('foley/foley.py')
for k in ('akm','rpk'):shutil.copy2('foley/'+k+'.wav',scene)
py('raw.py')
bl('prep.py')
run(os.getenv('CXX','g++'),'-O3','-std=c++17','-fopenmp','bake.cpp','-o','bake')
for k in ('akm','rpk'):run(str(root/'bake'),k)
py('maps.py')
for take in ['reload','grip']:
    env['TAKE']=take
    bl('contact_qa.py')
env.pop('TAKE')
bl('pressure_qa.py')
bl('meshcheck.py')
bl('output.py')
bl('release.py')
py('repack.py')
bl('roundtrip.py')


py('track_qa.py')
