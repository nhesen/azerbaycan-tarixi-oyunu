"""Test private project composition, no editor and no game data. Use an authorized source checkout."""
from pathlib import Path
import hashlib, tempfile, sys, json, shutil
from unittest.mock import patch
from Readiness import make_fixture

project=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(project/'UE_Baki'))
import connected as c

data=Path(sys.argv[1]).resolve()
if (data/'unreal/BakuDrive.uproject').is_file():data=data/'unreal'
before,overlay=c.validate(data)
checks=0
def ok(condition,label):
    global checks
    if not condition:raise AssertionError(label)
    checks+=1
def rejects(action):
    try:action()
    except (OSError,ValueError):return True
    return False
def walk_hash(root):
    return {p.relative_to(root):hashlib.sha256(p.read_bytes()).hexdigest() for p in root.rglob('*') if p.is_file()}

with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp);src=root/'Developer Source';target=root/'Combined build'
    c.mirror_files(src,before)
    content=src/'Content';city=content/'City'
    for folder in ['City/Data','Metro/Data','Night','Bike','VehicleTemplate','Input','Vehicles','Characters']:
        path=content/folder;path.mkdir(parents=True)
        (path/'test-only').write_bytes(b'directory lookup test only')
    make_fixture(content)
    def marker(path):
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(bytes.fromhex('c1832a9e')+b'FILE LAYOUT TEST ONLY'*10)
    join=lambda:c.connect(src,target,project)
    ok(rejects(join) and not target.exists(),'missing Baku')
    marker(city/'Baku.umap')
    ok(rejects(join) and not target.exists(),'missing ground')
    marker(city/'Ground_0.umap');marker(city/'Ground_2.umap')
    ok(rejects(join),'non-contiguous ground')
    marker(city/'Ground_1.umap')
    ok(rejects(join),'missing mode')
    marker(content/'VehicleTemplate/Blueprints/BP_VehicleAdvGameMode.uasset')
    (city/'Ground_0.umap').write_bytes(b'version https://git-lfs.github.com/spec/v1')
    ok(rejects(join),'LFS pointer')
    marker(city/'Ground_0.umap')
    ok(c.ground(content)==3,'contiguous')
    # Versioned, uncompressed UE 5.8 city summaries. Use small declared
    # offsets instead of checking in a map from the developer pack.
    import struct
    def city_summary(name):
        header = bytearray(1024)
        struct.pack_into('<I5i', header, 0, 0x9e2a83c1, -9, 864, 522, 1018, 0)
        struct.pack_into('<ii', header, 44, 720, 2)
        package = ('/Game/City/' + name).encode() + b'\x00'
        struct.pack_into('<i', header, 92, len(package))
        header[96:96+len(package)] = package
        version = struct.pack('<HHHII', 5, 8, 0, 1, 18) + b'++UE5+Release-5.8\0'
        header[320:320+2*len(version)] = version * 2
        struct.pack_into('<q', header, 320+2*len(version)+20, 972)
        struct.pack_into('<q', header, 320+2*len(version)+48, 976)
        return header
    for level in ('Baku','Ground_1'):
        path=city/(level+'.umap')
        data=city_summary(level)
        path.write_bytes(data)
        ok(c.ground(content)==3, 'complete versioned map')
        for damaged in (data[:256], data[:900], data[:-1], city_summary('Ground_2')):
            path.write_bytes(damaged)
            ok(rejects(lambda:c.ground(content)), 'truncated or misplaced level '+level)
        marker(path)
    # The numbered generator note is written only after its level has been
    # saved. A truncated tail otherwise still looks contiguous to BakuGround.
    note=city/'Ground_2.json'
    note.write_text(json.dumps([378, [], 1]), encoding='utf8')
    ok(c.ground(content)==3,'optional note matches a present level')
    (city/'Ground_2.umap').unlink()
    ok(rejects(lambda:c.ground(content)),'missing final level with generator note')
    with patch.object(shutil,'disk_usage',return_value=shutil.disk_usage(tmp)._replace(free=50*1024**3)):
        ok(rejects(join) and not target.exists(),'broken tail cannot publish a Runtime')
    for raw in ('{}','[1, 2, 3]', '[true, [], 0]', '[4, [], 1'):
        note.write_text(raw, encoding='utf8')
        ok(c.ground(content)==2,'unrelated metadata does not define a level')
    note.unlink()
    marker(city/'Ground_2.umap')
    (content/'Other.mp3').touch()
    ok(rejects(join),'non-developer media rejected')
    (content/'Other.mp3').unlink()
    for name in ('Film', 'MOVIES', 'SoundTrack', 'Music', 'Films', 'Soundtracks'):
        media=city/name/'Clip.uasset'
        marker(media)
        ok(rejects(lambda:c.check_content(content)), 'excluded local media: '+name)
        media.unlink()
        media.parent.rmdir()
    effect=content/'Sounds'/'Bus.wav'
    effect.parent.mkdir(exist_ok=True)
    effect.write_bytes(b'layout test')
    c.check_content(content)
    effect.unlink()
    (content/'Scene').mkdir()
    ok(rejects(join),'content collision')
    (content/'Scene').rmdir()
    src_hash=walk_hash(src)
    ok(rejects(lambda:c.connect(src,src/'nested',project)),'separate roots')
    free=shutil.disk_usage(tmp)
    with patch.object(shutil,'disk_usage',return_value=free._replace(free=0)):
        ok(rejects(join) and not target.exists(),'short disk')
    with patch.object(shutil,'disk_usage',return_value=free._replace(free=50*1024**3)):
        ok(join()==3,'three parts')
    ok(rejects(join),'existing copy protected')
    ok(walk_hash(src)==src_hash,'input untouched')
    out=walk_hash(target)
    ok(all(out[k]==v for k,v in src_hash.items() if k.parts[0]=='Content'),'original content untouched')
    proj=json.loads((target/'QalaQapisi.uproject').read_text())
    ok([m['Name'] for m in proj['Modules']]==['QalaQapisi','BakuDrive'],'two modules')
    ok(not (target/'BakuDrive.uproject').exists(),'one uproject')
    ok(sum(b'IMPLEMENT_PRIMARY_GAME_MODULE(' in f.read_bytes() for f in (target/'Source').rglob('*.cpp'))==1,'single main')
    ok( all('BakuDrive' in p.read_text() for p in (target/'Source').glob('*.Target.cs')),'targets')
    for name in ['ChaosVehiclesPlugin','ProceduralMeshComponent','PythonScriptPlugin']:
        ok(sum(p['Name']==name and p['Enabled'] for p in proj['Plugins'])==1,name)
    config=(target/'Config/DefaultEngine.ini').read_text()
    ok('GlobalDefaultGameMode=/Script/QalaQapisi.QalaGameMode' in config and 'GameDefaultMap=/Engine/Maps/Entry' in config,'start')
    ok('r.Shadow.Virtual.Enable=1' in config and '[CoreRedirects]' in config,'renderer')
    guards={'BakuNight.cpp','BakuLight.cpp','BakuMetro.cpp'}
    ok(all((target/'Source/BakuDrive'/p.name).read_bytes()==p.read_bytes() for p in (project/'UE_Baki/visual').glob('*') if p.name not in guards | {'BakuMap.cpp', 'BakuPeople.cpp', 'BakuMetroCrowd.h'}),'unchanged visual sources')
    people = (target/'Source/BakuDrive/BakuPeople.cpp').read_text(encoding='utf8')
    crowd = overlay[c.MOD+'BakuPeople.cpp'].decode('utf8')
    ok('Noise = Here;' in people and 'One.Scolds_ > 0.0f ? Here - One.At' in people,
       'pedestrian reaction tracks the current rider or walker')
    ok('QalaCity::CiviliansEnabled() && bRead' in people and 'QalaCitySmoke' not in people
       and 'QALA_PEOPLE_INITIAL' not in people, 'no smoke-only street population')
    passenger = (target/'Source/BakuDrive/BakuMetroCrowd.h').read_text(encoding='utf8')
    ok('return QalaCity::CiviliansEnabled() && (WorldType ==' in passenger
       and passenger.index('"QalaPolicy.h"') < passenger.index('"BakuMetroCrowd.generated.h"'),
       'metro passengers are disabled independently of station and train subsystems')
    ok('const AActor* Me = Car->Here();' in people and 'const FVector Here = Me->GetActorLocation(), Moves' in people
       and people == crowd.replace('Car->GetActorLocation()', 'Here'), 'preserve all other crowd behaviour')
    # The hidden vehicle is still the component owner. Its XY must not
    # appear as a parked car while walking or riding a motorcycle.
    mini = (target/'Source/BakuDrive/BakuMap.cpp').read_text(encoding='utf8')
    original = before[c.MOD+'BakuMap.cpp'].decode('utf8')
    begin = original.index('\tconst UBakuTraffic* Traffic =')
    end = original.index('\t// The ways into the metro', begin)
    ok(mini == original[:begin] + original[end:], 'only the parked car indicator is removed')
    ok('OwnCar()' not in mini and 'His->GetActorLocation()' not in mini
       and 'TOptional<FVector2D> Own;' in mini, 'no marker for the invisible vehicle')
    ok('Metro->Data()->WaysIn' in mini and 'Own, Goal, MoveTemp(Signs), &Route' in mini
       and 'Ride->Place()' in mini and 'StreetAt(At, Way)' in mini, 'keep metro, route, goal and street')
    ok(all(b'UWorld::RemovePIEPrefix(' in (target/'Source/BakuDrive'/name).read_bytes() for name in guards),'environment isolation')
    ok((target/'Source/BakuDrive/BakuNight.cpp').read_bytes().count(b'UWorld::RemovePIEPrefix(')==2,'night update isolation')
    ok('-BakuNoRest' in (target/'Baslat-Brauzer.cmd').read_text(),'browser keeps city running')
    ok((target/'Atlas/Baki.html').read_bytes()==(project/'Atlas/Baki.html').read_bytes(),'same offline map')
    ok('QalaSite=' in (target/'Source/BakuDrive/BakuDrivePawn.cpp').read_text() and 'Help->QalaFootNear(QalaTarget' in (target/'Source/BakuDrive/BakuDrivePawn.cpp').read_text(),'walkable entry')

    controller=(target/'Source/QalaQapisi/QalaPlay.cpp').read_text()
    walker = (target/'Source/BakuDrive/BakuWalker.cpp').read_text(encoding='utf8')
    bike = (target/'Source/BakuDrive/BakuDrivePawn.cpp').read_text(encoding='utf8')
    ok(bike.index('QALA_SITE_READY') < bike.index('Traffic->Again();')
       < bike.index('People->RegisterComponent();') < bike.index('!GetWorld()->GetSubsystem<UBakuMetroCrowd>()')
       < bike.index('QALA_METRO_CROWD_OFF') < bike.index('QALA_CITY_FOOT_READY'),
       'empty street and passenger evidence before possession')
    ok('GetPeople()->Player()' in walker and 'UBakuMetroRide::Use' in walker
       and 'QalaCity::CiviliansEnabled() && UBakuStory::Wanted()' in bike,
       'keep walker and metro ride without ambient quest actors')
    ok(walker.count('F10  menyu') == 2 and walker.count('F  motosiklet / metro') == 2,
       'return hint for both walking modes')
    ok('F  en' in bike and 'F10  menyu' in bike, 'return hint on motorcycle')
    ok('CreateProc(' not in controller and 'FName(TEXT("/Game/City/Baku"))' in controller and 'FName(TEXT("/Engine/Maps/Entry"))' in controller and 'EKeys::F10' in controller,'same-process return')
    ok('QALA_CITY_RETURN_OK' not in controller.split('void AQalaController::BeginPlay()')[1].split('void AQalaController::PlayerTick')[0],
       'menu alone cannot pass the return smoke test')
    ok('Session->ReturnSite=Previous;' in controller and 'QalaSendKey(PC,EKeys::Enter,IE_Pressed)' in controller
       and 'QalaSendKey(PC,EKeys::Enter,IE_Released)' in controller
       and controller.index('Fight.tick(Intent)') < controller.index('Fight.elapsed>0') < controller.index('QALA_CITY_RETURN_OK'),
       'returned controller must start a live duel before reporting success')
    ok(controller.index('Active->GetAuthGameMode()') < controller.index('unexpected city game mode')
       < controller.index('QALA_CITY_ON_GROUND'), 'require city game mode before walk')
    ok(controller.index('QalaSendKey(PC,EKeys::F,IE_Pressed)') < controller.index('if(!Fight.mounted)return;')
       < controller.index('QalaSendKey(PC,EKeys::F,IE_Released)') < controller.index('QALA_DUEL_MOUNTED')
       < controller.index('QALA_CITY_RETURN_OK'), 'mount after first duel tick and release F')
    ok('PixelStreamingURL=' in controller and '&& !Streaming && World->GetGameViewport()' in controller,'browser focus guard')
    ok(all((target/p).is_file()for p in ['Tools/SourceArt/materials.json','Tools/Worlds/index.json','Tools/Scenes.py','Baslat.cmd','Baslat.command','Baslat-Brauzer.cmd','Tools/QalaLoopback.cjs']),'material and launch inputs')
    for name in ('VehicleTemplate','Characters','Vehicles','Input'):
        shutil.rmtree(content/name)
    engine=root/'UE 5.8'
    version=engine/'Engine/Build/Build.version'
    version.parent.mkdir(parents=True)
    version.write_text('{"MajorVersion":5,"MinorVersion":7}')
    join_ue=lambda:c.connect(src,root/'Windows project',project,engine)
    ok(rejects(join_ue),'old editor rejected')
    version.write_text('{"MajorVersion":5,"MinorVersion":8}')
    ok(rejects(join_ue),'missing templates')
    layout=c.templates(engine,content)
    for folder in layout.values():marker(folder/'LocalStub.uasset')
    marker(layout['VehicleTemplate']/'Blueprints/BP_VehicleAdvGameMode.uasset')
    marker(layout['VehicleTemplate']/'Blueprints/OffroadCar/car.uasset')
    # A user character pack is not the Mannequins template used by
    # ABakuWalker when the optional People/Player asset is absent.
    local=content/'Characters/Local/Hero.uasset'
    marker(local)
    local_bytes=local.read_bytes()
    ok(c.templates(engine,content).get('Characters')==layout['Characters'],
       'a sibling character folder must not hide the walker template')
    marker(layout['Characters']/'Meshes/SKM_Manny_Simple.uasset')
    marker(layout['Characters']/'Anims/Unarmed/ABP_Unarmed.uasset')
    orig=walk_hash(engine)
    with patch.object(shutil,'disk_usage',return_value=free._replace(free=50*1024**3)):
        ok(join_ue()==3,'local UE templates')
    packaged=root/'Windows project/Content'
    ok((packaged/'Characters/Mannequins/LocalStub.uasset').is_file() and (packaged/'Vehicles/LocalStub.uasset').is_file() and (packaged/'Input/LocalStub.uasset').is_file() and not (packaged/'VehicleTemplate/Blueprints/OffroadCar').exists(),'UE layout')
    for key in ('Meshes/SKM_Manny_Simple.uasset','Anims/Unarmed/ABP_Unarmed.uasset'):
        ok((packaged/'Characters/Mannequins'/key).read_bytes()==(layout['Characters']/key).read_bytes(),
           'template walker '+key)
    ok((packaged/'Characters/Local/Hero.uasset').read_bytes()==local_bytes
       and local.read_bytes()==local_bytes and not (content/'Characters/Mannequins').exists(),
       'keep custom characters in place and unmodified')
    ok('Characters' not in c.templates(engine,packaged), 'do not merge over existing Mannequins')
    ok(walk_hash(engine)==orig and not (content/'Vehicles').exists(),'local engine and user source unchanged')
    # A partial template used to suppress installation of missing assets.
    mesh = 'Characters/Mannequins/Meshes/SKM_Manny_Simple.uasset'
    moves = 'Characters/Mannequins/Anims/Unarmed/ABP_Unarmed.uasset'
    marker(content / mesh)
    custom = (content / mesh).read_bytes() + b'local customization'
    (content / mesh).write_bytes(custom)
    snapshot = walk_hash(content)
    ok('Characters' in c.templates(engine, content), 'detect partial Mannequins')
    repaired = root / 'Repaired'
    with patch.object(shutil, 'disk_usage', return_value=free._replace(free=50*1024**3)):
        ok(c.connect(src, repaired, project, engine) == 3, 'fill missing dependencies')
    ok((repaired / 'Content' / mesh).read_bytes() == custom, 'keep local mesh')
    ok((repaired / 'Content' / moves).is_file(), 'restore native animation')
    ok(walk_hash(content) == snapshot and walk_hash(engine) == orig, 'do not edit either input')
    empty = root / 'Incomplete engine'
    empty.mkdir()
    with tempfile.TemporaryDirectory(dir=root) as folder:
        stage = Path(folder)
        (stage / 'Characters/Mannequins').mkdir(parents=True)
        ok(rejects(lambda: c._fill_mannequins(empty, stage)), 'reject unresolved walker')
        marker(stage / 'Walking/BP_Walker.uasset')
        ok(not c._walker_gaps(stage), 'preserve Blueprint walker alternative')
print(checks,'project layout checks passed using file markers ONLY. No map or UE run.')
