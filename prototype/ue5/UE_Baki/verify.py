"""Regression checks for the native overlay. Requires only the pinned local sources."""
from unittest.mock import patch
import argparse, json, re, sys, tempfile
from pathlib import Path
from adapter import base, MOD, blob, sources, transform, check_data, mirror_files, check_content
p=argparse.ArgumentParser()
p.add_argument('root',type=Path)
args=p.parse_args()
ue=args.root/'unreal' if (args.root/'unreal').is_dir() else args.root
before=sources(ue)
after=transform(before)
def src(n):return after[MOD+'Baku'+n+'.cpp'].decode()
assert len(before)==171
assert sum(before[n]==after[n] for n in before)==157
crowd_files={MOD+'BakuPeople.cpp', MOD+'BakuMetroCrowd.h'}
assert all(after[n]==b for n,b in before.items() if n not in crowd_files and
           (n.startswith('Config/') or (base/'visual'/Path(n).name).exists()))
assert before==sources(ue)
for n in before:
    assert after[n].count(b'{')-after[n].count(b'}')==before[n].count(b'{')-before[n].count(b'}')
sound=src('CarSound').split('void UBakuCarSound::TickComponent',1)[1]
assert 'Car->IsDriven()' not in sound and 'const bool bRuns = Bike && Bike->IsRidden();' in sound
assert sound.index('if (Have >= Ahead)') < sound.index('if (bRuns)') < sound.index('Voice.Fill(Bit,') < sound.index('else { Bit.AddZeroed(Ahead - Have); }') < sound.index('Wave->QueueAudio(')
assert 'Bike->Physics().rpm' in sound and 'Bike->GasNow()' in sound
for name in ('BakuTrafficSound.cpp','BakuSounds.cpp','BakuBike.cpp','BakuMetro.cpp'):
    assert after[MOD+name]==before[MOD+name]
t=src('Traffic')
weights=t[t.index('const FWeight Weights[]'):t.index('float StandingMassOf')]
prefixes=re.findall(r'TEXT\("([A-Za-z0-9_]+)"\)',weights)
names=list(json.loads((base/'cars.json').read_text())['pieces'])
assert len(names)==41 and len(prefixes)==40
assert all(any(n.startswith(v) for v in prefixes) for n in names)
assert [n for n in names if n.startswith('CityBus')]==['CityBus']
assert 'Shares - 1' not in t and 'QalaCity::CanScheduleBus' in t and 'const int32 k = Bus;' in t
assert t.index('It->Copies->SetCollisionEnabled(ECollisionEnabled::NoCollision)')<t.index('It->Copies->ClearInstances();')<t.index('const UBodySetup* Setup = Mass >')
assert 'Bus = Kinds.Add({ Depot' in t and 'Bus = Kinds.Add({ *It' in t
assert 'bOn = QalaCity::BusesEnabled() &&' in t and 'Shape = QalaCity::BusesEnabled() &&' in t
assert 'QalaCity::CiviliansEnabled() && UBakuStory::Wanted()' in src('DrivePawn')
assert 'QalaCity::CiviliansEnabled() && bRead' in src('People')
assert src('People').index('!bQalaPlayer') < src('People').index('LoadObject<UStaticMesh>') < src('People').index('Skip the NPC path network') < src('People').index('TEXT("walks.bin")')
assert 'void UBakuPeople::Fill()\n{\n\tif (!bOn) { return; }' in src('People')
assert 'GetPeople()->Player()' in src('Walker')
assert b'return QalaCity::CiviliansEnabled() && (' in after[MOD+'BakuMetroCrowd.h']
assert 'GetSubsystem<UBakuMetroCrowd>() && People->Count() == 0' in src('DrivePawn')
assert 'bOwnLeft = true' not in t and 'Ghost->SetStaticMesh(nullptr)' in src('Runs')
assert 'SetActorHiddenInGame(true)' not in src('DrivePawn')
assert 'GetMesh()->SetHiddenInGame(true, false)' in src('DrivePawn')
assert 'PutOut(Hand, Safe, Facing, Facing)' in src('DrivePawn') and 'Traffic->Leave(' not in src('DrivePawn')
assert 'SetTimer(FlipCheckTimer' not in src('DrivePawn') and 'SetTimer(SeaCheckTimer' not in src('DrivePawn')
assert src('DrivePawn').index('Help->QalaFootNear(QalaTarget') < src('DrivePawn').index('Bike = GetWorld()->SpawnActor<ABakuBike>')
assert 'bool QalaFootNear(' in after[MOD+'BakuHelp.h'].decode()
assert (base/'QalaFoot.inl').read_text(encoding='utf8') in src('Help')
assert 'QalaFootNear(GetActorLocation(), QalaExit, this)' in src('Walker')
assert 'SetActorLocation(Dry' not in src('Walker').split('void ABakuWalker::Back()',1)[1].split('bool ABakuWalker::WantsBike',1)[0]
assert 'QALA_SITE_FALLBACK' in src('DrivePawn')
assert '->Enter(' not in src('Walker')
for part in ['UBakuMetroRide::Offer','UBakuMetroRide::Use','UBakuMetroRide::Rescue','Car->OntoTheBike()', 'Car->GetStory()->Use']:
    assert part in src('Walker'),part
assert 'Baku Drive by orzazade' in src('Help') and 'OpenStreetMap' in src('Help')
with tempfile.TemporaryDirectory() as tmp:
    (Path(tmp)/'QalaFoot.inl').write_text('version https://git-lfs.github.com/spec/v1')
    with patch('adapter.base',Path(tmp)):
        try:transform(before)
        except ValueError as e:assert 'QalaFoot.inl' in str(e)
        else:raise AssertionError('missing pedestrian implementation accepted')
    stage=Path(tmp)/'Runtime'
    mirror_files(stage,after)
    assert all((stage/n).read_bytes()==data for n,data in after.items())
    try: check_content(stage/'Content')
    except FileNotFoundError:pass
    else:raise AssertionError('missing map accepted')
    assert not (stage/'Qala.ready').exists()
for n in ('Config/DefaultEngine.ini',MOD+'BakuTraffic.cpp',MOD+'BakuLight.cpp'):
    try:check_data(before[n]+b'!',n)
    except ValueError:pass
    else:raise AssertionError('invalid input accepted')
print('Pinned input and temporary native staging OK. 171 files verified, 157 byte-identical, 14 edited, 1 policy header added.')
print('Vehicle catalogue matched 41/41 names, 40 car names and one CityBus. Static check only.')
print('No UE compilation, map, gameplay, screenshot or platform performance claims.')
