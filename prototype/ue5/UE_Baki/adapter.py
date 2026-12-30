"""Build an isolated Qala Qapısı native city target against a local UE developer checkout.
No network, no change to the supplied tree, no bundled game content.
"""
import argparse, hashlib, json, re
from pathlib import Path
base=Path(__file__).resolve().parent
lock=json.loads((base/'upstream.json').read_text(encoding='utf8'))
MOD='Source/BakuDrive/'
changes={'BakuCarSound.cpp','BakuDrivePawn.cpp','BakuDrivePawn.h','BakuTraffic.cpp','BakuWalker.cpp','BakuHelp.cpp','BakuHelp.h','BakuRuns.cpp',
         'BakuPeople.cpp','BakuMetroCrowd.h','BakuMetroTester.cpp','BakuBikeTester.cpp','BakuBikeTester.h','BakuWalkTester.cpp','BakuWalkTester.h'}

def blob(b):
    return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()

def check_data(data, path):
    if blob(data)==lock['files'][path]: return data
    lf=data.replace(b'\r\n',b'\n')
    if blob(lf)==lock['files'][path]: return lf
    raise ValueError('Versiya fərqlidir: '+path)

def sources(ue):
    files={}
    for key in lock['files']:
        entry=ue/key
        files[key]=check_data(entry.read_bytes(),key)
        # Link the exact visual sources shipped with the Qala adapter.
        copy=base/'visual'/entry.name
        if key.startswith(MOD) and copy.is_file():
            files[key]=check_data(copy.read_bytes(),key)
    return files

def once(s,needle,replacement):
    if s.count(needle)!=1: raise ValueError('Unexpected match count: '+repr(needle[:60]))
    return s.replace(needle,replacement,1)

def span(s,first,end,w):
    if s.count(first)!=1: raise ValueError('Unclear anchor: '+first)
    start=s.index(first)
    stop=s.index(end,start+len(first))
    return s[:start]+w+s[stop:]

def pedestrian_source():
    """Check both local definitions before embedding them in BakuHelp.cpp."""
    foot = (base / 'QalaFoot.inl').read_text(encoding='utf8')
    code = re.sub(r'//[^\n]*|/\*.*?\*/', '', foot, flags=re.S)
    methods = re.findall(r'\bbool\s+UBakuHelp::(QalaFootNear|QalaFootAhead)\s*\([^()]*\)\s*const\s*\{', code)
    if (sorted(methods) != ['QalaFootAhead', 'QalaFootNear']
            or code.count('{') != code.count('}') or not code.rstrip().endswith('}')):
        raise ValueError('Incomplete pedestrian search: QalaFoot.inl')
    return foot


def edit(key,s):
    if key=='BakuTraffic.cpp':
        s=once(s,'#include "BakuTraffic.h"','#include "BakuTraffic.h"\n#include "QalaPolicy.h"')
        s=once(s,'int32 Most = 60;', 'int32 Most = 3;')
        s=once(s,'bOn = !FParse::Param', 'bOn = QalaCity::BusesEnabled() && !FParse::Param')
        a='\t\tconst UBodySetup* Setup = Mass > 0.0f'
        s=once(s,a,'''		// Qala. Only traffic meshes within the vehicle kit. Never match a street prop by prefix alone.
		if (!Mesh) { continue; }
		const FString QalaPath = Mesh->GetPathName();
		const bool bQalaBus = QalaPath == TEXT("/Game/City/Kits/Cars/CityBus.CityBus");
		if (QalaCity::RemoveParking(QalaPath.StartsWith(TEXT("/Game/City/Kits/Cars/")), Mass > 0.0f,
			Mesh->GetName().StartsWith(TEXT("CityBus")), bQalaBus))
		{
			It->Copies->SetCollisionEnabled(ECollisionEnabled::NoCollision);
			It->Copies->SetVisibility(false, true);
			It->Copies->ClearInstances();
			continue;
		}
		// Use the same asset as the depot fallback. Repeated crowds share one bus kind.
		if (!QalaCity::BusesEnabled() || !bQalaBus || Kinds.IsValidIndex(Bus)) { continue; }
'''+a)
        # Do not load the fallback depot or create moving vehicles. The street
        # graph is separate from the vehicle catalogue and still checked by CityRun.
        depot='Shape = FPackageName::DoesPackageExist(TEXT("/Game/City/Kits/Cars/CityBus"))'
        s=once(s,depot,depot.replace('= ', '= QalaCity::BusesEnabled() && '))
        s=once(s,'if (Kinds.IsEmpty()) { bOn = false; SetComponentTickEnabled(false); return; }',
               '''if (Kinds.IsEmpty())
	{
		bOn = false;
		SetComponentTickEnabled(false);
		if (!Read()) { UE_LOG(LogBakuDrive, Warning, TEXT("Traffic: traffic.bin is damaged")); }
		return;
	}''')
        s=once(s,'\t\tKinds.Add({ *It, FVector(Box.X, Box.Y, Box.Z), Box.Center, Mass, Share });',
                 '\t\tBus = Kinds.Add({ *It, FVector(Box.X, Box.Y, Box.Z), Box.Center, Mass, Share });')
        s=once(s,'if (bOn && (!Read() || Shares == 0))','if (bOn && (!Read() || !Kinds.IsValidIndex(Bus)))')
        s=span(s,'\tint32 Pick = Dice.RandRange(0, Shares - 1)', '\tconst FKind& Kind = Kinds[k];','''	// With no cars to fill the remaining 95%, take the first suitable
	// bus route on arrival. Further vehicles keep the normal arrival rate.
	const float QalaShare = bFirst && Cars.IsEmpty() ? 1.0f : BusShare;
	if (!QalaCity::CanScheduleBus(Bus, Rank, BusRank, Dice.FRand(), QalaShare)) { return false; }
	for (const FCar& Other : Cars)
	{
		if (!QalaCity::EnoughSpace(FVector::DistSquared2D(Other.Body->GetComponentLocation(), At))) { return false; }
	}
	const int32 k = Bus;
''')
        # Report real counts after the player has selected a location.
        s=span(s,'\tAgain();\n\tUE_LOG(LogBakuDrive, Log, TEXT("Traffic:', '\n}',
               '\tUE_LOG(LogBakuDrive, Log, TEXT("Traffic data ready in %.0f ms"), (FPlatformTime::Seconds() - Began) * 1000.0);')
        fill='\tfor (int32 i = 0; bOn && i < 400 && Cars.Num() < Most; i++) { Add(true); }'
        s=once(s,fill,fill+'\n\tUE_LOG(LogBakuDrive, Log, TEXT("Traffic: %d lanes, %d turns, %d kinds of cars, %d on the road"), Lanes, Paths.Num() - Lanes, Kinds.Num(), Cars.Num());')
        # The carrier no longer presents an obstacle to buses.
        s=span(s,'\tconst USkeletalMeshComponent* His_ = ', '\t// The motorcycle, ridden or not.', '')
        s=span(s,'void UBakuTraffic::Leave(const FLook& Look, const FTransform& Stands)\n{','\n}', 'void UBakuTraffic::Leave(const FLook& Look, const FTransform& Stands)\n{\n\t// No player vehicle is ever deposited on a street.')
    elif key=='BakuPeople.cpp':
        # The player can use a figure from this component even with an empty street.
        s=once(s,'#include "BakuPeople.h"', '#include "BakuPeople.h"\n#include "QalaPolicy.h"')
        shape='\t\tconst FString Path = FString::Printf(TEXT("/Game/People/%s"), *One->GetStringField(TEXT("name")));'
        s=once(s,shape,'''		bool bQalaPlayer = false;
		if (!QalaCity::CiviliansEnabled() && (!One->TryGetBoolField(TEXT("player"), bQalaPlayer) || !bQalaPlayer)) { continue; }
'''+shape)
        loaded='\tif (Figures.IsEmpty()) { return false; }'
        s=once(s,loaded,loaded+'\n\tif (!QalaCity::CiviliansEnabled()) { return true; } // Skip the NPC path network.')
        s=once(s,'bOn = bRead &&', 'bOn = QalaCity::CiviliansEnabled() && bRead &&')
        s=once(s,'void UBakuPeople::Fill()\n{','void UBakuPeople::Fill()\n{\n\tif (!bOn) { return; }')
    elif key=='BakuWalkTester.h':
        s=span(s,'/** For tests:', '\nUCLASS()', '/** -BakuWalkTest: walk, run and recover to a safe street on foot. */')
        s=span(s,'enum class EStep', '\n', 'enum class EStep { Settle, Out, Walk, End };')
        s=span(s,'\t/** A parked car', '\tvoid Finish();', '')
        s=span(s,'\tfloat Clock =', '\tTArray<FString> Notes;', '''	float Clock = 0.0f;
	int32 Bad = 0;
	FVector From = FVector::ZeroVector, Way = FVector::ForwardVector;
''')
    elif key=='BakuWalkTester.cpp':
        s=span(s,'bool UBakuWalkTester::Next()', 'void UBakuWalkTester::Finish()', '')
        s=once(s,'TEXT("%02d_%s_%s.png"), Tried, *Name, What', 'TEXT("walk_%s.png"), What')
        s=once(s,'Rule.AddIgnoredActor(Car);\t// he stands at its door','Rule.AddIgnoredActor(Car);')
        # Qala starts on foot. Keep the original walking/running measurements,
        # then verify R against the same street search and the next settled frame.
        s=once(s,'namespace { constexpr int32 Kinds = 12; }','')
        s=span(s,'const FString Answer = FString::Join(Notes,', '\n', r'''const FString Answer = FString::Join(Notes, TEXT("\n")) + FString::Printf(TEXT("\n%d things bad\nWALK %s\n"), Bad, Bad == 0 && Step == EStep::End ? TEXT("OK") : TEXT("FAILED"));''')
        s=span(s,'\tconst float Speed = Car->GetVelocity().Size()', '\t\t\tif (Who->IsEpics())', '''	if (!Who)
	{
		if (Step == EStep::Settle && Clock < 40.0f) { return; }
		Check(false, TEXT("city walker missing")); Finish(); return;
	}
	switch (Step)
	{
	case EStep::Settle:
		Go(EStep::Out);
		break;
	case EStep::Out:
		if (Clock > 1.5f)
		{
			Check(Who->GetCharacterMovement()->IsMovingOnGround(), TEXT("starts on the ground"));
''')
        s=span(s,'Way = -Car->GetActorForwardVector()', '\t\t\tFCollisionQueryParams Rule', '''Way = Who->GetActorForwardVector().GetSafeNormal2D();
''')
        s=span(s,'const FVector Back = Way, Off =', '\t\t\t\tFHitResult Hit;', '''const FVector Back = Way;
			for (int32 Direction = 0; Direction < 18; ++Direction)
			{
				const FVector Try = Back.RotateAngleAxis(Direction * 20.0, FVector::UpVector);
''')
        s=span(s,'\t\t\tCheck(FMath::Abs((Car->GetBody()->Stands()', '\n}', '''			const FVector Before = Who->GetActorLocation();
			FTransform Target;
			const bool bFound = Car->GetHelp() && Car->GetHelp()->QalaFootNear(Before, Target, Who);
			if (bFound) { Who->Back(); }
			const double Range = FVector::Dist2D(Before, Who->GetActorLocation());
			Check(bFound && Car->OnFoot() == Who && Who->GetController() &&
				Range >= 400.0 && Range < 4500.0 && FVector::Dist(Target.GetLocation(), Who->GetActorLocation()) < 1.0,
				TEXT("R moved the controlled walker to the safe street target"));
			Go(EStep::End);
		}
		break;
	case EStep::End:
		if (Clock < 1.0f) { return; }
		Check(Who->GetCharacterMovement()->IsMovingOnGround() && Who->GetController(), TEXT("grounded after R"));
		Check(Street && !Street->IsOn() && Street->All().IsEmpty() && Car->GetPeople() && Car->GetPeople()->Count() == 0,
			TEXT("road and pavement remain empty"));
		Finish();
		break;
	default:
		Check(false, TEXT("unexpected vehicle test step")); Finish(); break;
	}''')
    elif key=='BakuBikeTester.h':
        # The removed pavement chase was the sole reader of this private field.
        s=once(s,'int32 Bumps = 0, Round = 0, Walks = 0;', 'int32 Bumps = 0, Round = 0;')
    elif key=='BakuBikeTester.cpp':
        # Preserve upstream part numbers for direct -BakuBikePart launches.
        s=span(s,'case 0:\t\t// out of the car', '\t\tif (Clock < 1.0f)', '''case 0:
		if (Mark == 0)
		{
			if (!Car->OnFoot())
			{
				if (Clock < 40.0f) { return; }
				Check(false, TEXT("no city walker to mount the motorcycle")); Finish(); return;
			}
			Mark = 1; Clock = 0.0f; return;
		}
''')
        s=span(s,'case 12:\t// into the traffic', '\tcase 15:', '''case 12:
	case 13:
	case 14:
		Check(Car->GetTraffic() && !Car->GetTraffic()->IsOn() && Car->GetTraffic()->All().IsEmpty(),
			TEXT("no road vehicles during the motorcycle test"));
		Check(Car->GetPeople() && Car->GetPeople()->Count() == 0, TEXT("no civilian pedestrians"));
		Part = 14; Next(); return;
''')
        s=span(s,'case 26:\t// he drives his car into it', '\tcase 27:', '''case 26:
		Check(!Car->IsDriven(), TEXT("the hidden vehicle remains dormant"));
		Next(); return;
''')
        # Finish is also called on a missing bike, before the first ride.
        s=once(s,'Check(It->Slowest < 6.0f,', 'if (It) { Check(It->Slowest < 6.0f,')
        s=once(s,'It->Slowest));', 'It->Slowest)); } else { Check(false, TEXT("motorcycle unavailable")); }')
    elif key=='BakuMetroTester.cpp':
        # Entry has no metro. Start timing only after U has opened the city.
        s=once(s,'#include "Engine/World.h"', '#include "Engine/World.h"\n#include "UObject/Package.h"')
        s=once(s,'Super::Tick(Delta);','''Super::Tick(Delta);
	if (UWorld::RemovePIEPrefix(GetWorld()->GetOutermost()->GetName()) != TEXT("/Game/City/Baku")) { return; }''')
        s=once(s,'// In the city he gets out of his car beside the gate, on an empty map he is made behind it.',
               '// Use the walker already possessed by the player in Baku.')
        s=span(s,'const int32 Gate = All.Gates.IndexOfByPredicate', '\t\tif (FParse::Param(FCommandLine::Get(), TEXT("BakuMetroWalls"))', '''const int32 Gate = All.Gates.IndexOfByPredicate([&](const auto& G) { return G.Station == From && Ride->Opens(static_cast<int32>(&G - All.Gates.GetData())); });
		if (Gate < 0) { Check(false, TEXT("no gate of this station leads into the street")); Finish(); return; }
		const auto& G = All.Gates[Gate];
		const FVector At = G.At - (G.bSide ? FRotator(0.0, G.Yaw, 0.0).Vector() * 170.0 : FVector::ZeroVector);
		ABakuWalker* QalaWalker = Cast<ABakuWalker>(Hand->GetPawn());
		if (!QalaWalker)
		{
			if (Clock < 60.0f) { return; }
			Check(false, TEXT("city walker not ready")); Finish(); return;
		}
		if (!QalaWalker->SetActorLocation(At + FVector(0.0, 0.0, 110.0), false, nullptr, ETeleportType::TeleportPhysics))
		{
			Check(false, TEXT("cannot place the walker at the street gate")); Finish(); return;
		}
		QalaWalker->GetCharacterMovement()->StopMovementImmediately();
		He = QalaWalker;
		bCity = true;
''')
        # The ride and door checks still apply without a passenger subsystem.
        s=span(s,'Check(Crowd && Crowd->MostSeen', '\n',
               'Check(!Crowd, TEXT("passenger subsystem is disabled"));')
    elif key=='BakuMetroCrowd.h':
        # Passengers have a separate world subsystem, independent of the trains.
        s=once(s,'#include "BakuMetroCrowd.generated.h"',
               '#include "QalaPolicy.h"\n#include "BakuMetroCrowd.generated.h"')
        worlds='WorldType == EWorldType::Game || WorldType == EWorldType::PIE'
        s=once(s,worlds,'QalaCity::CiviliansEnabled() && ('+worlds+')')
    elif key=='BakuCarSound.cpp':
        # Until possession the invisible host still reports IsDriven(). The
        # motorcycle borrows its voice, so keep the stream alive with silence.
        s=once(s,'if (const bool bRuns = Car->IsDriven() || (Bike && Bike->IsRidden()); Player &&',
                 'const bool bRuns = Bike && Bike->IsRidden();\n\tif (Player &&')
        s=once(s,'\tVoice.Fill(Bit,','\tif (bRuns)\n\t{\n\t\tVoice.Fill(Bit,')
        s=once(s,'\tWave->QueueAudio(', '\t}\n\telse { Bit.AddZeroed(Ahead - Have); }\n\tWave->QueueAudio(')
    elif key=='BakuWalker.cpp':
        end='F  get in, any parked car will do'
        keys=r'Space  tullan\nF  motosiklet / metro   R  təhlükəsiz yer   F10  menyu'
        s=once(s,'W A S D  run      Ctrl  walk      Shift  faster      Space  jump      C  crouch      '+end,
               'WASD  qaç   Ctrl  yeri   Shift  sürətlən   C  əyil   '+keys)
        s=once(s,'W A S D  walk      Shift  run      Space  jump      '+end,
               'WASD  yeri   Shift  qaç   '+keys)
        s=span(s,'\t// To the door of his car.', '\n}', '''	FTransform QalaExit;
	if (Car->GetHelp()->QalaFootNear(GetActorLocation(), QalaExit, this) &&
		SetActorLocation(QalaExit.GetLocation(), false, nullptr, ETeleportType::TeleportPhysics))
	{
		GetCharacterMovement()->StopMovementImmediately();
		Dry = GetActorLocation();
		if (GetController()) { GetController()->SetControlRotation(FRotator(-8.0, QalaExit.Rotator().Yaw, 0.0)); }
	}
	else { Car->GetHelp()->Tell(TEXT("Yaxında təhlükəsiz çıxış tapılmadı.")); }''')
        s=span(s,'\t// His last car stands where he left it,','\n}', '''	if (!WantsBike(1.0e9, 1.0e9)) { return false; }
	Car->OntoTheBike();
	return true;''')
        s=span(s,'\t\tUBakuTraffic::FFound Found;', '\t\tUBakuMetroRide::Offer(this);','''		const FString Tells = Car->GetStory() ? Car->GetStory()->Offers(Here) : FString();
		Car->GetHelp()->Offer(!Tells.IsEmpty() ? Tells : WantsBike(1.0e9, 1.0e9) ? TEXT("F  motosikletə min") : FString());
''')
    elif key=='BakuDrivePawn.h':
        field='\tclass UBakuTraffic* Traffic = nullptr;'
        s=once(s,field,'''	bool bQalaPeopleTest = false;
	bool bQalaTrafficTest = false;
	float QalaTestSeconds = 0.0f;
	bool bQalaStreetReady = false;
	bool bQalaStreetFailed = false;
	float QalaEntryTime = 0.0f;
	float QalaNextSearch = 0.0f;
	bool bQalaFootReady = false;
	float QalaFootWait = 0.0f;
	float QalaNextFoot = 0.0f;
	bool bQalaLandingBlocked = false;
	float QalaNextLane = 1.0f;
	bool QalaPlaceStreet(int32 QalaSite);
	bool QalaAdvanceStreet(float Delta);
	bool QalaTryFoot(float Delta);
	void QalaStartStreet();
'''+field)
        s=once(s,'FVector& Place, const AActor* Also = nullptr) const;',
               'FVector& Place, const AActor* Also = nullptr, bool bQalaFoot = false) const;')
    elif key=='BakuDrivePawn.cpp':
        # Reuse the trace. Only entry and R use the walker's floor angle.
        # Bike placement and all other upstream callers retain the 0.6 limit.
        s=once(s,'FVector& Place, const AActor* Also) const',
               'FVector& Place, const AActor* Also, bool bQalaFoot) const')
        s=once(s,'Ground.ImpactNormal.Z < 0.6',
               '!(Ground.ImpactNormal.Z >= (bQalaFoot ? FMath::Cos(FMath::DegreesToRadians(50.0f)) : 0.6))')
        s=once(s,'#include "BakuDrivePawn.h"','#include "BakuDrivePawn.h"\n#include "Engine/World.h"')
        s=once(s,'#include "BakuPeople.h"', '#include "BakuPeople.h"\n#include "BakuMetroCrowd.h"\n#include "QalaPolicy.h"')
        # Check the world's actual passenger subsystem, not just a command-line flag.
        people='\tPeople->RegisterComponent();'
        s=once(s,people,people+'''
	if (!GetWorld()->GetSubsystem<UBakuMetroCrowd>() && People->Count() == 0)
	{
		UE_LOG(LogBakuDrive, Log, TEXT("QALA_METRO_CROWD_OFF"));
	}''')
        # Baku Drive's side story casts its own civilians independently of street density.
        s=once(s,'if (UBakuStory::Wanted())', 'if (QalaCity::CiviliansEnabled() && UBakuStory::Wanted() && (People->Player() || FParse::Param(FCommandLine::Get(), TEXT("BakuStoryTest"))))')
        story='if (FParse::Param(FCommandLine::Get(), TEXT("BakuStoryTest")))'
        s=once(s,story,story.replace('if (', 'if (QalaCity::CiviliansEnabled() && '))
        # Keep both legacy command-line reports, without starting the upstream
        # testers that need moving buses, pedestrians and traffic collisions.
        s=once(s,'#include "Misc/Parse.h"', '#include "Misc/Parse.h"\n#include "Misc/FileHelper.h"\n#include "HAL/PlatformMisc.h"')
        reports=''
        for kind in ('People', 'Traffic'):
            flag='Baku'+kind+'Test'
            param='FParse::Param(FCommandLine::Get(), TEXT("'+flag+'"))'
            s=span(s,'if ('+param+')', '\n', '')
            reports+='\tbQala'+kind+'Test = '+param+';\n'
        constructor='ABakuDrivePawn::ABakuDrivePawn('
        s=once(s,constructor,"""static bool QalaAnchor(int32 Number, FVector& Target)
{
    const FVector2D QalaSites[] = { {-447.67,428.18}, {-767.86,424.73}, {-494.81,-88.61}, {-949.11,633.94}, {6540.47,-6665.73} };
    if (Number < 1 || Number > 5) { return false; }
    const FVector2D Site = QalaSites[Number - 1];
    Target = FVector(Site.X * 100.0, Site.Y * 100.0, 0.0);
    return true;
}

"""+constructor)
        # Keep the component owner. Deleting this pawn triggers an automatic vehicle respawn.
        s=span(s,'\tGetWorld()->GetTimerManager().SetTimer(FlipCheckTimer,','\n','')
        s=span(s,'\tGetWorld()->GetTimerManager().SetTimer(SeaCheckTimer,','\n}', '')
        # Body is read by independent lighting and shading ticks, even while
        # pavement is still loading. Only start location-dependent components
        # once, after a successful placement. The invisible host never drives.
        body='\tBody = NewObject<UBakuBody>(this, TEXT("Body"));\n\tBody->RegisterComponent();\n'
        s=once(s,body,'')
        anchor='\tNewObject<UBakuTrafficSound>'
        s=once(s,anchor,body+reports+'''	QalaAdvanceStreet(0.0f);
	// Metro, time, map and air keep ticking while the host vehicle is dormant.
	// World lights, way marks and dynamic debris share the pawn as their owner.
	// Hide the car's own mesh attachment tree only, excluding runtime world components.
	TArray<USceneComponent*> QalaParts;
	GetMesh()->GetChildrenComponents(true, QalaParts);
	for (USceneComponent* Detail : QalaParts)
	{
		if (!Detail || Detail->IsUsingAbsoluteLocation()) { continue; }
		if (UPrimitiveComponent* Part = Cast<UPrimitiveComponent>(Detail))
		{
			Part->SetHiddenInGame(true, false);
			Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
		}
	}
	ChaosVehicleMovement->SetComponentTickEnabled(false);
	Driving->SetComponentTickEnabled(false);
	Tyres->SetComponentTickEnabled(false);
	GetMesh()->SetSimulatePhysics(false);
	GetMesh()->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	GetMesh()->SetHiddenInGame(true, false);
}

bool ABakuDrivePawn::QalaPlaceStreet(int32 QalaSite)
{
	// Direct upstream map launches without a selected site use the original start.
	if (QalaSite == 0) { return true; }
	FVector QalaTarget;
	FTransform Nearby;
	if (!QalaAnchor(QalaSite, QalaTarget) || !Help || !Help->QalaFootNear(QalaTarget, Nearby, nullptr))
	{
		return false;
	}
	// The walker is 96 cm above pavement, the dormant host is 45 cm above it.
	Nearby.AddToTranslation(FVector(0,0,-51));
	if (!SetActorTransform(Nearby, false, nullptr, ETeleportType::TeleportPhysics) ||
		!(FVector::Dist2D(QalaTarget, GetActorLocation()) < 40000.0)) { return false; }
	UE_LOG(LogBakuDrive, Log, TEXT("QALA_SITE_READY %d"), QalaSite);
	return true;
}

bool ABakuDrivePawn::QalaAdvanceStreet(float Delta)
{
	if (bQalaStreetReady) { return true; }
	if (bQalaStreetFailed) { return false; }
	QalaEntryTime += Delta;
	const int32 QalaSite = FCString::Atoi(GetWorld()->URL.GetOption(TEXT("QalaSite="), TEXT("0")));
	if (QalaEntryTime >= 12.0f)
	{
		bQalaStreetFailed = true;
		UE_LOG(LogBakuDrive, Error, TEXT("QALA_SITE_FALLBACK %d blocked: no safe street"), QalaSite);
		if (Help) { Help->QalaEntryError(TEXT("Seçilmiş məkanda təhlükəsiz giriş tapılmadı. F10  menyu")); }
		return false;
	}
	if (QalaEntryTime < QalaNextSearch) { return false; }
	if (!QalaPlaceStreet(QalaSite))
	{
		if (Help) { Help->Tell(TEXT("Küçə yüklənir...   F10  menyu")); }
		QalaNextSearch = QalaEntryTime + 0.5f;
		return false;
	}
	bQalaStreetReady = true;
	QalaStartStreet();
	return true;
}

bool ABakuDrivePawn::QalaTryFoot(float Delta)
{
	// The final capsule check and possession happen after the street scan.
	// Limit only the initial handoff, never a later metro or bike transition.
	if (bQalaFootReady) { return true; }
	if (!bQalaStreetReady || bQalaStreetFailed) { return false; }
	if (QalaNextFoot > 0.0f) { QalaFootWait += Delta; }
	if (QalaFootWait >= 12.0f)
	{
		bQalaStreetFailed = true;
		const int32 Site = FCString::Atoi(GetWorld()->URL.GetOption(TEXT("QalaSite="), TEXT("0")));
		UE_LOG(LogBakuDrive, Error, TEXT("QALA_CITY_FOOT_FAILED %d"), Site);
		if (Help) { Help->QalaEntryError(TEXT("Piyada girişi açılmadı. F10  menyu")); }
		return false;
	}
	if (QalaFootWait < QalaNextFoot) { return false; }
	QalaNextFoot = QalaFootWait + 0.25f;
	return true;
}

void ABakuDrivePawn::QalaStartStreet()
{
	Traffic->Again();
'''+anchor)
        # The temporary vehicle controller still receives F/R until possession.
        # Do not let its original input handlers bypass a pending or failed site.
        s=once(s,'bool ABakuDrivePawn::GetOut()\n{','bool ABakuDrivePawn::GetOut()\n{\n\tif (!bQalaFootReady) { return false; }')
        for action in ('Renew','DoResetVehicle'):
            head='void ABakuDrivePawn::'+action+'()\n{'
            s=once(s,head,head+'\n\tif (!bQalaFootReady) { return; }')
        s=span(s,'\t// add some angular damping if the vehicle is in midair','\n}', r'''	if (bQalaPeopleTest || bQalaTrafficTest)
	{
		QalaTestSeconds += Delta;
		if (QalaTestSeconds >= 3.0f && (Walker.IsValid() || QalaTestSeconds >= 40.0f))
		{
			const bool bQalaEmpty = Walker.IsValid() && People && People->Count() == 0 &&
				!GetWorld()->GetSubsystem<UBakuMetroCrowd>() && Traffic && !Traffic->IsOn() && Traffic->All().IsEmpty();
			FString QalaResult;
			if (bQalaPeopleTest) { QalaResult += bQalaEmpty ? TEXT("PEOPLE OK\n") : TEXT("PEOPLE BAD 1\n"); }
			if (bQalaTrafficTest) { QalaResult += bQalaEmpty ? TEXT("TRAFFIC OK\n") : TEXT("TRAFFIC FAILED\n"); }
			UE_LOG(LogBakuDrive, Display, TEXT("%s"), *QalaResult);
			FString QalaReport;
			if (FParse::Value(FCommandLine::Get(), TEXT("BakuReport="), QalaReport))
			{
				FFileHelper::SaveStringToFile(QalaResult, *QalaReport);
			}
			bQalaPeopleTest = bQalaTrafficTest = false;
			FPlatformMisc::RequestExit(false);
			return;
		}
	}
	if (Walker.IsValid() || Rides()) { return; }
	if (!QalaAdvanceStreet(Delta) || !QalaTryFoot(Delta)) { return; }
	APlayerController* Hand = Cast<APlayerController>(GetController());
	if (!Hand || Hand->GetPawn() != this) { return; }
	const int32 QalaSite = FCString::Atoi(GetWorld()->URL.GetOption(TEXT("QalaSite="), TEXT("0")));
	FVector Landing = GetActorLocation();
	float Facing = float(GetActorRotation().Yaw);
	// Late geometry may block every offset around the initial trace. Rescan
	// only the requested site, at most once a second within the same deadline.
	// Keep the hidden host, bike, services and original ready event in place.
	if (bQalaLandingBlocked && !bQalaFootReady && QalaFootWait >= QalaNextLane && Help)
	{
		QalaNextLane = QalaFootWait + 1.0f;
		FVector Target;
		FTransform Nearby;
		if (QalaAnchor(QalaSite, Target) && Help->QalaFootNear(Target, Nearby, nullptr))
		{
			Nearby.AddToTranslation(FVector(0,0,-51));
			Landing = Nearby.GetLocation();
			Facing = float(Nearby.Rotator().Yaw);
		}
	}
	bQalaLandingBlocked = false;
	const FTransform StartFrame(FRotator(0.0, Facing, 0.0), Landing);
	FVector Safe;
	for (const FVector& Step : { FVector::ZeroVector, FVector(0,-155,0), FVector(0,155,0), FVector(-290,0,0), FVector(290,0,0) })
	{
		if (!RoomBeside(StartFrame, Step, Safe, nullptr, true)) { continue; }
		// A delayed surface update must never allow a spawn in a different district.
		FVector Anchor;
		if (QalaAnchor(QalaSite, Anchor) && !(FVector::Dist2D(Anchor, Safe) < 40000.0)) { continue; }
		// RoomBeside only tests 28 x 86. PutOut uses AlwaysSpawn.
		FCollisionQueryParams FootQuery(NAME_None, false, this);
		if (GetWorld()->OverlapBlockingTestByChannel(Safe, FQuat::Identity, ECC_Pawn,
			FCollisionShape::MakeCapsule(30.0f, 90.0f), FootQuery)) { continue; }
		// Streaming or an offset spawn can invalidate the original two-metre approach.
		if (!Help || !Help->QalaFootAhead(StartFrame, Step, Safe, nullptr, 1.0)) { continue; }
		ABakuWalker* Foot = PutOut(Hand, Safe, Facing, Facing);
		if (!Foot || Hand->GetPawn() != Foot)
		{
			if (Foot) { Foot->Destroy(); Walker.Reset(); }
			return;
		}
		bQalaFootReady = true;
		Hand->SetViewTarget(Foot);
		Help->Tell(Foot->Keys());
		// Keep the parked-car queries made by the pedestrian system far below street level.
		SetActorLocation(GetActorLocation() - FVector(0.0,0.0,10000.0), false, nullptr, ETeleportType::TeleportPhysics);
		UE_LOG(LogBakuDrive, Log, TEXT("QALA_CITY_FOOT_READY %d"), QalaSite);
		return;
	}
	bQalaLandingBlocked = !bQalaFootReady;''')
        s=once(s,'W  gas      S  brake, push back      A  D  lean      Space  nose up      Tab  view      Mouse  look      R  back to the road      F  get off',
               r'W  qaz   S  əyləc / geri   A D  əyil   Space  önü qaldır\nTab  görünüş   Siçan  baxış   R  yola qayıt   F  en   F10  menyu')
        # Keep the old pawn until the controller has actually switched.
        # Door parks the bike before asking for a walker. Restore a ride
        # if spawning or possessing the new character failed.
        s=once(s,'AActor* From = Hand->GetPawn();','APawn* From = Hand->GetPawn();')
        s=once(s,'\tHand->Possess(Who);','''	Hand->Possess(Who);
	if (Hand->GetPawn() != Who)
	{
		Walker.Reset();
		Who->Destroy();
		if (!Hand->GetPawn() && IsValid(From)) { Hand->Possess(From); }
		return nullptr;
	}''')
        s=once(s,'\tif (Who) { Help->Tell(Who->Keys()); }','''	if (!Who)
	{
		if (Bike.IsValid() && Hand->GetPawn() == Bike.Get()) { Bike->Mount(); }
		Help->Tell(TEXT("Motosikletdən enmək alınmadı. Yenidən F bas."));
		return;
	}
	Help->Tell(Who->Keys());''')
        s=span(s,'\tif (!Who) { Driving->LetGo(); }','\tHand->SetViewTargetWithBlend(Bike.Get()', '''	if (!Who) { Driving->LetGo(); }
	APawn* PreviousPawn = Hand->GetPawn();
	Hand->bAutoManageActiveCameraTarget = false;
	Hand->Possess(Bike.Get());
	if (!Bike.IsValid() || Hand->GetPawn() != Bike.Get())
	{
		if (!Hand->GetPawn() && IsValid(PreviousPawn)) { Hand->Possess(PreviousPawn); }
		Help->Tell(TEXT("Motosikletə minmək alınmadı. Yenidən F bas."));
		return;
	}
	Walker.Reset();
	Bike->Mount();
''')
        s=span(s,'void ABakuDrivePawn::Enter(const void* Which)\n{','\n}', 'void ABakuDrivePawn::Enter(const void* Which)\n{\n\t// This host never takes a car.')
    elif key=='BakuHelp.h':
        s=once(s,'\tfloat Clock = 0.0f;', '\tfloat Clock = 0.0f;\n\tbool bQalaEntryError = false;')
        tell='\tvoid Tell(const FString& Words) { Say(Words); Clock = 7.0f; }'
        s=once(s,tell,tell+'\n\t/** Keep the failed entry and menu key visible until level exit. */'
               '\n\tvoid QalaEntryError(const FString& Words) { Say(Words); bQalaEntryError = true; }')
        # The one-way heading may be reversed. Keep the signed geometry
        # independently of it so the walker cannot land beyond a street end.
        s=once(s,'bool bOneWay; float Extra; };','bool bOneWay; float Extra; FVector QalaDelta; };')
        s=once(s,'\tUBakuHelp();','\tUBakuHelp();\n\tbool QalaFootNear(const FVector& Origin, FTransform& Result, const AActor* Pedestrian) const;'
               '\n\tbool QalaFootAhead(const FTransform& Frame, const FVector& Offset, const FVector& Start, const AActor* Pedestrian, double Direction) const;')
    elif key=='BakuHelp.cpp':
        # Block later announcements in Say and skip the offer timer in Tick.
        # The loading curtain must still fade and EndPlay removes the box.
        for following in ('Line->SetText(', 'const ABakuDrivePawn* Car ='):
            guard='\tif (!Box) { return; }\n\t'+following
            s=once(s,guard,guard.replace('!Box', '!Box || bQalaEntryError'))
        s=once(s,'\tSuper::EndPlay(Reason);', '\tbQalaEntryError = false;\n\tSuper::EndPlay(Reason);')
        s=once(s,'Aside, OneWay != 0.0, Extra });',
               'Aside, OneWay != 0.0, Extra, Whole[i + 1] - Whole[i] });')
        s+='\n'+pedestrian_source()
        s=span(s,'\tSay(TEXT("W  gas      S  brake', '\n}', '\tSay(TEXT("WASD  hərəkət   Shift  qaç   R  təhlükəsiz yer\\nF  motosiklet / metro   T  vaxt   F10  menyu"));')
    elif key=='BakuRuns.cpp':
        s=span(s,'\tGhost->SetStaticMesh(LoadObject<UStaticMesh>', '\n','\tGhost->SetStaticMesh(nullptr);')
    else: raise KeyError(key)
    return s

def vehicle_policy():
    """Catch incomplete local headers before stamping or replacing a working build."""
    return check_vehicle_policy((base / 'QalaPolicy.h').read_bytes())


def check_vehicle_policy(raw):
    # Older self-consistent archives can still enable buses and crowds.
    code = re.sub(rb'//[^\n]*|/\*.*?\*/', b'', raw, flags=re.S)
    required = (b'RemoveParking', b'CanScheduleBus', b'EnoughSpace')
    if (not re.search(rb'\bnamespace\s+QalaCity\s*\{', code)
            or code.count(b'{') != code.count(b'}') or not code.rstrip().endswith(b'}')
            or any(not re.search(rb'\bconstexpr\s+bool\s+' + switch +
                                 rb'\s*\(\s*\)\s*\{\s*return\s+false\s*;\s*\}', code)
                   for switch in (b'BusesEnabled', b'CiviliansEnabled'))
            or any(not re.search(rb'\bconstexpr\s+bool\s+' + name + rb'\s*\([^()]*\)\s*\{', code)
                   for name in required)):
        raise ValueError('Incomplete vehicle policy: QalaPolicy.h')
    return raw


def transform(before):
    after=before.copy()
    for name in sorted(changes):
        k=MOD+name
        after[k]=edit(name,before[k].decode('utf8')).encode('utf8')
    if {k for k in before if before[k]!=after[k]} != {MOD+n for n in changes}:
        raise ValueError('unexpected source delta')
    after[MOD+'QalaPolicy.h']=vehicle_policy()
    return after

def validate(ue):
    before=sources(ue)
    after=transform(before)
    return before,after

def mirror_files(stage, files):
    for name, raw in sorted(files.items()):
        path=stage/name
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(raw)
        if path.read_bytes()!=raw: raise IOError('copy verification failed: '+name)

def check_content(content, supplied=None):
    for key in ['City/Baku.umap','City/Data','Metro/Data','Night','Bike','VehicleTemplate','Input','Vehicles','Characters']:
        p=(supplied or {}).get(key,content/key)
        if (key.endswith('.umap') and not (p.is_file() and p.stat().st_size)) or (not key.endswith('.umap') and (not p.is_dir() or not any(p.iterdir()))):
            raise FileNotFoundError(str(p))
    # The original developer project has no film score. Don't package music or films.
    excluded = {'music', 'film', 'films', 'soundtrack', 'soundtracks', 'movies'}
    for p in content.rglob('*'):
        if p.is_symlink(): raise ValueError('Content link not supported: '+str(p))
        if p.suffix.lower() in {'.mp3','.m4a','.mid','.mp4','.mov','.mkv'} or any(
                x.casefold() in excluded for x in p.relative_to(content).parts):
            raise ValueError('Use the developer Content directory without films/music: '+str(p))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description='Check source files without writing the local project.')
    parser.add_argument('source',type=Path)
    root=parser.parse_args().source
    if (root/'unreal/BakuDrive.uproject').is_file():root=root/'unreal'
    before,after=validate(root)
    print('Checked',len(before),'sources and',len(changes),'adapter edits. Use connected.py for the combined project.')
