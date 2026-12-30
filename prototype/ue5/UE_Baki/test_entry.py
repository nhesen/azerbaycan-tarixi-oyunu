"""Exercise generated spawn guards and entry notices with synthetic UE queries and Slate output."""
import os
from pathlib import Path
import subprocess
import sys
import tempfile

from adapter import MOD, validate
from readiness import SITES


def check(source):
    if (source / 'unreal').is_dir():
        source /= 'unreal'
    _, overlay = validate(source)
    # Preserve the original segment order even when traffic runs in reverse.
    assert b'float Extra; FVector QalaDelta;' in overlay[MOD + 'BakuHelp.h']
    assert b'Extra, Whole[i + 1] - Whole[i] });' in overlay[MOD + 'BakuHelp.cpp']
    pawn = overlay[MOD + 'BakuDrivePawn.cpp'].decode()
    header = overlay[MOD + 'BakuDrivePawn.h'].decode()
    declaration = next(line for line in header.splitlines() if 'bool RoomBeside(' in line)
    definition = next(line for line in pawn.splitlines() if 'bool ABakuDrivePawn::RoomBeside(' in line)
    # Compile the floor rejection expression from the real trace. A cross
    # slope may have identical heights along all nine longitudinal probes.
    floor = pawn.split('Ground.bStartPenetrating || ', 1)[1].split(') { return false; }', 1)[0]
    assert 'SetWalkableFloorAngle(50.0f)' in overlay[MOD + 'BakuWalker.cpp'].decode()
    # Only the last checks after the original RoomBeside probe and before AlwaysSpawn.
    guard = pawn.split('if (!RoomBeside(StartFrame, Step, Safe, nullptr, true)) { continue; }', 1)[1].split(
        'ABakuWalker* Foot = PutOut(Hand, Safe, Facing, Facing);', 1)[0]
    start = pawn.find('static bool QalaAnchor(')
    helper = pawn[start:pawn.index('ABakuDrivePawn::ABakuDrivePawn')] if start >= 0 else ''
    state = header[header.index('bool bQalaStreetReady'):header.index('bool QalaPlaceStreet(')]
    retry = pawn[pawn.index('bool ABakuDrivePawn::QalaPlaceStreet('):
                 pawn.index('void ABakuDrivePawn::QalaStartStreet()')].replace('ABakuDrivePawn::', '')
    # Run the real five-position loop up to PutOut. Leave possession to UE.
    chosen = pawn.split('if (!Hand || Hand->GetPawn() != this) { return; }', 1)[1]
    chosen = chosen.split('ABakuWalker* Foot = PutOut(Hand, Safe, Facing, Facing);', 1)[0]
    # Only the fast exit is substituted. Keep all state after a blocked loop.
    missed = pawn.split('TEXT("QALA_CITY_FOOT_READY %d"), QalaSite);', 1)[1].split('\n\t}', 1)[1].split('\n}', 1)[0]
    # Compile the actual announcement methods and timer, omitting the curtain
    # and the car probes. Supply the offer and stuck state directly below.
    help_h = overlay[MOD + 'BakuHelp.h'].decode()
    help_cpp = overlay[MOD + 'BakuHelp.cpp'].decode()
    notices = help_h[help_h.index('void Tell('):help_h.index('/** The middle lines')]
    timers = help_h[help_h.index('float Clock ='):help_h.rindex('\n};')]
    release = help_cpp[help_cpp.index('if (Box && GEngine'):help_cpp.index('Super::EndPlay(Reason);')]
    say = help_cpp[help_cpp.index('void UBakuHelp::Say('):help_cpp.index('void UBakuHelp::TickComponent(')]
    tick_help = help_cpp.split('Curtain.Reset(); }\n\t}', 1)[1].split('\n}', 1)[0]
    timer = (tick_help[:tick_help.index('const ABakuDrivePawn* Car')] +
             tick_help[tick_help.index('Clock += Delta;'):tick_help.index('// Behind the wheel')] +
             tick_help[tick_help.index('if (Trying > 2.5f)'):])
    assert pawn.index('Body->RegisterComponent();') < pawn.index('QalaAdvanceStreet(0.0f);')
    assert pawn.index('if (!QalaAdvanceStreet(Delta)') < pawn.index('const FTransform StartFrame(')
    assert pawn.index('void ABakuDrivePawn::QalaStartStreet()') < pawn.index('Traffic->Again();')
    # A road being available does not yet mean the pedestrian is in control.
    for method, ret in (('GetOut','return false;'), ('DoResetVehicle','return;'), ('Renew','return;')):
        assert f'ABakuDrivePawn::{method}()\n{{\n\tif (!bQalaFootReady) {{ {ret} }}' in pawn, method
    assert (pawn.index('if (!QalaAdvanceStreet(Delta)') < pawn.index('!QalaTryFoot(Delta)')
            < pawn.index('const FTransform StartFrame(')
            < pawn.index('if (!Foot || Hand->GetPawn() != Foot)')
            < pawn.index('bQalaFootReady = true;') < pawn.index('Hand->SetViewTarget(Foot);'))
    assert pawn.count('QALA_CITY_FOOT_FAILED') == 1
    metro = overlay[MOD + 'BakuMetroTester.cpp'].decode()
    assert 'SpawnActor<ABakuWalker>' not in metro and 'Mine->PutOut' not in metro
    assert metro.index('UWorld::RemovePIEPrefix') < metro.index('Whole += Delta;')
    assert 'G.Station == From && Ride->Opens(' in metro
    assert 'bCity ? UBakuMetroRide::Use(' in metro and 'R in the hall takes him up' in metro
    begin = metro.index('ABakuWalker* QalaWalker =')
    end = metro.index('if (FParse::Param(FCommandLine::Get(), TEXT("BakuMetroWalls"))', begin)
    place = metro[begin:end]
    walk = overlay[MOD + 'BakuWalkTester.cpp'].decode()
    assert b'EStep { Settle, Out, Walk, End }' in overlay[MOD + 'BakuWalkTester.h']
    assert 'Tried' not in walk and 'UBakuWalkTester::Roads' not in walk
    tick = walk[walk.index('void UBakuWalkTester::TickComponent'):]
    assert 'GetOut()' not in tick and 'GetIn()' not in tick and 'EStep::Taken' not in walk
    assert 'Gone > 9.0 && Gone < 21.0' in tick and 'Who->Pace()' in tick
    assert 'Who->Back();' in tick and 'IsMovingOnGround()' in tick.split('case EStep::End:')[1]
    reset = tick[tick.index('const FVector Before ='):tick.index('Go(EStep::End);')]
    cases = ','.join('{%r,%r,0}' % (x*100, y*100) for x, y in SITES)
    code = r'''
#include <cassert>
#include <cmath>
#include <initializer_list>
#include <string>
using int32 = int;
namespace FMath {
    float DegreesToRadians(float degrees){return degrees*3.14159265f/180.f;}
    float Cos(float radians){return std::cos(radians);}
}
struct FVector {
    double X,Y,Z;
    static const FVector ZeroVector;
    static double Dist(FVector a,FVector b){return std::hypot(a.X-b.X,a.Y-b.Y,a.Z-b.Z);}
    static double Dist2D(FVector a,FVector b){return std::hypot(a.X-b.X,a.Y-b.Y);}
};
const FVector FVector::ZeroVector{};
struct FRotator {double Pitch=0, Yaw=0, Roll=0;};
struct FTransform {
    FVector point{};
    FRotator angle{};
    FTransform() = default;
    FTransform(FRotator r,FVector p):point(p),angle(r){}
    FRotator Rotator() const {return angle;}
    void AddToTranslation(FVector offset){point.Z+=offset.Z;}
    FVector GetLocation() const {return point;}
};
struct AActor {};
struct ABakuDrivePawn {
    ''' + declaration + r'''
};
''' + definition + r''' {
    (void)Stands; (void)Also; (void)Place;
    struct {struct {double Z;} ImpactNormal;} Ground{{Try.Z}};
    return !(''' + floor + r''');
}
struct FVector2D { double X,Y; };
struct FQuat { static constexpr int Identity=0; };
constexpr int NAME_None=0, ECC_Pawn=1;
struct FCollisionQueryParams { FCollisionQueryParams(int,bool,const void*){} };
struct FCollisionShape {
    static FCollisionShape MakeCapsule(float r,float h){return {r,h};}
    float radius, height;
};
''' + helper + r'''
struct Pawn {
    FVector origin;
    double gap=31, clearance=91;
    bool forwardClear=true;
    Pawn* Help=this;
    FTransform StartFrame{};
    FVector Step{};
    bool QalaFootAhead(const FTransform&, FVector offset, FVector start, const AActor* ignored, double direction){
        assert(offset.Y==Step.Y && start.Y==origin.Y+Step.Y && !ignored && direction==1.);
        return forwardClear;
    }
    Pawn* GetWorld(){return this;}
    FVector GetActorLocation() const {return origin;}
    bool OverlapBlockingTestByChannel(FVector,int,int,FCollisionShape body,FCollisionQueryParams){
        return body.radius>gap || body.height>clearance;
    }
    bool accepts([[maybe_unused]] int32 QalaSite,[[maybe_unused]] FVector Safe){
        do {
''' + guard + r'''
            return true;
        } while(false);
        return false;
    }
};
enum class ETeleportType { TeleportPhysics };
#define TEXT(x) x
#define UE_LOG(category,level,message,site) logStreet(#level,site)
struct FCString { static int Atoi(int n){return n;} };
struct FString : std::string {
    using std::string::string;
    bool IsEmpty() const {return empty();}
};
struct FText { static FString FromString(const FString& text){return text;} };
enum class EVisibility { Collapsed, HitTestInvisible };
struct Notice {
    Notice *Box=this, *Line=this, *GameViewport=this;
    FString shown;
    int writes=0;
    bool visible=false;
    void SetText(const FString& text){shown=text; ++writes;}
    void SetVisibility(EVisibility mode){visible=mode==EVisibility::HitTestInvisible;}
    void RemoveViewportWidgetContent(Notice* box){assert(box==Box); visible=false;}
''' + notices + timers + '\n' + say.replace('UBakuHelp::', '') + r'''
    void tick(float Delta){
''' + timer + r'''
    }
    void leave(){
        auto *GEngine=this;
''' + release.replace('Box.ToSharedRef()', 'Box') + r'''
    }
    void checkFailure(const char* expected){
        assert(visible && shown==expected);
        const int before=writes;
        const float atFailure=Clock;
        for(int frame=0;frame<48;++frame) tick(.125f);
        assert(visible && shown==expected && writes==before);
        assert(Clock==atFailure);
        Offer("metro");
        Tell("late notice");
        Trying=3.f;
        tick(120.f);
        assert(visible && shown==expected && writes==before);
        leave();
        assert(!visible);
        Tell("new entry");
        assert(visible && shown=="new entry");
    }
};
struct Street : Notice {
    struct {int number=0; int GetOption(const char*,const char*)const{return number;}} URL;
    Street *Help=this;
    Street *GetWorld(){return this;}
    int searches=0, starts=0, errors=0, ready=0;
    bool loaded=false, teleport=true;
    double shift=0;
    FVector position{0,0,0};
    void logStreet(const char *level,int site){
        assert(URL.number==site);
        if(*level=='E') ++errors;
        else ++ready;
    }
    bool QalaFootNear(FVector target,FTransform& out,const void*){
        ++searches;
        out.point={target.X+shift,target.Y,96.0};
        out.angle.Yaw=shift ? 90.0 : 0.0;
        return loaded;
    }
    bool SetActorTransform(FTransform where,bool,void*,ETeleportType){
        if(teleport) position=where.point;
        return teleport;
    }
    FVector GetActorLocation() const{return position;}
    void QalaStartStreet(){assert(bQalaStreetReady);++starts;}
    bool reached=false, pathOpen=true, solid=false;
    int tested=0;
    FRotator GetActorRotation() const{return {};}
    bool RoomBeside(const FTransform& frame, FVector step, FVector& safe, const AActor*, bool foot){
        ++tested;
        if(!foot || std::abs(frame.point.X-position.X)<799.) return false;
        assert(frame.point.Z==45. && frame.angle.Yaw==90.);
        safe={frame.point.X+step.X,frame.point.Y+step.Y,96.};
        return true;
    }
    bool OverlapBlockingTestByChannel(FVector,int,int,FCollisionShape,FCollisionQueryParams){
        return solid;
    }
    bool QalaFootAhead(const FTransform&,FVector,FVector,const AActor*,double){return pathOpen;}
    void land(){
''' + chosen + r'''
            assert(Facing==90.f);
            reached=true;
            return;
        }
''' + missed + r'''
    }
''' + state + retry + r'''
};
struct ABakuWalker {
    bool movable = true, stopped = false;
    ABakuWalker* GetCharacterMovement(){return this;}
    void StopMovementImmediately(){stopped=true;}
    bool SetActorLocation(FVector where,bool,void*,ETeleportType){
        assert(where.Z==120.0);
        return movable;
    }
};
FVector operator+(FVector a, FVector b){return {a.X+b.X,a.Y+b.Y,a.Z+b.Z};}
template<class T> T* Cast(ABakuWalker* who){return who;}
struct MetroTest {
    ABakuWalker *controlled=nullptr, *He=nullptr;
    bool bCity=false, failed=false, done=false;
    float Clock=8;
    ABakuWalker* GetPawn(){return controlled;}
    void Check(bool ok,const char*){failed |= !ok;}
    void Finish(){done=true;}
    void placeWalker(){
        auto* Hand=this;
        const FVector At{1,2,10};
''' + place + r'''
    }
};
struct WalkTest {
    FVector current{}, target{400,0,0}, actual{400,0,0};
    bool found=true, controlled=true, passed=true;
    WalkTest* GetHelp(){return this;}
    WalkTest* OnFoot(){return controlled ? this : nullptr;}
    bool GetController(){return controlled;}
    FVector GetActorLocation(){return current;}
    void Back(){current=actual;}
    bool QalaFootNear(FVector,FTransform& out,WalkTest*){out.point=target;return found;}
    void Check(bool ok,const char*){passed &= ok;}
    void run(){
        auto *Who=this, *Car=this;
''' + reset + r'''
    }
};
int main(){
    for(int fault=0;fault<=7;++fault){
        WalkTest w;
        w.found=fault!=1;
        w.controlled=fault!=2;
        if(fault==3) w.actual.Z+=10;
        if(fault==4) w.actual.X=0;
        if(fault==5) w.actual.X=w.target.X=399.9;
        if(fault==6) w.actual.X=w.target.X=4500;
        if(fault==7) w.actual.X=w.target.X=4499.9;
        w.run();
        assert(w.passed==(fault==0 || fault==7));
    }
    MetroTest m;
    m.placeWalker();
    assert(!m.done && !m.He);
    m.Clock=60;
    m.placeWalker();
    assert(m.done && m.failed);
    ABakuWalker walker;
    for(bool movable : {false,true}){
        MetroTest city;
        city.controlled=&walker;
        walker.movable=movable;
        city.placeWalker();
        assert(city.failed==!movable && city.done==!movable);
        if(movable) assert(city.bCity && city.He==&walker && walker.stopped);
    }
    ABakuDrivePawn probe;
    FVector place{};
    auto rejected = [&](double z, bool foot){
        return !probe.RoomBeside({}, {0,0,z}, place, nullptr, foot);
    };
    assert(probe.RoomBeside({}, {0,0,0.62}, place));
    assert(probe.RoomBeside({}, {0,0,0.62}, place, nullptr));
    assert(!rejected(0.62, false)); // original bike placement stays unchanged
    assert(rejected(0.59, false));
    assert(rejected(std::cos(52.0*3.14159265/180.0), true));
    assert(rejected(NAN, true));
    assert(!rejected(FMath::Cos(FMath::DegreesToRadians(50.0f)), true));
    assert(!rejected(0.65, true));
    const FVector sites[]={''' + cases + r'''};
    Street direct;
    assert(direct.QalaAdvanceStreet(0) && direct.starts==1 && !direct.searches);
    direct.Offer("metro");
    direct.Tell("keys");
    direct.tick(5.f);
    assert(direct.visible && direct.shown=="keys");
    direct.tick(.125f);
    assert(direct.visible && direct.shown=="metro");
    int site=0;
    for(auto point:sites){
        ++site;
        // Simulate a missing floor at BeginPlay, then late availability.
        Street late;
        late.URL.number=site;
        assert(!late.QalaAdvanceStreet(0) && !late.starts && late.searches==1);
        late.loaded=true;
        assert(!late.QalaAdvanceStreet(.25f) && !late.starts && late.searches==1);
        assert(late.QalaAdvanceStreet(.25f) && late.starts==1 && late.searches==2);
        assert(late.position.Z==45. && FVector::Dist2D(late.position,point)<.001);
        assert(late.QalaAdvanceStreet(14) && late.starts==1 && late.searches==2 && late.ready==1 && !late.errors);
        // The original five placements became blocked after the first trace.
        // A new street at the same site is walkable 8 m away, facing 90 degrees from
        // the previous view. Revalidate the actual capsule and forward path.
        for(int fault=0;fault<5;++fault){
            Street alternate;
            alternate.loaded=true;
            alternate.URL.number=site;
            assert(alternate.QalaAdvanceStreet(0));
            alternate.shift=fault==1 ? 40500. : 800.;
            alternate.solid=fault==2;
            alternate.pathOpen=fault!=3;
            alternate.loaded=fault!=4;
            for(int i=0;i<48 && !alternate.reached;++i){
                assert(alternate.QalaTryFoot(.25f));
                alternate.land();
                if(i<4) assert(!alternate.reached && alternate.searches==1);
            }
            assert(alternate.reached==(fault==0));
            assert(alternate.starts==1 && alternate.ready==1 && !alternate.errors);
            assert(FVector::Dist2D(alternate.position,point)<.001);
            if(!fault) assert(alternate.searches==2 && alternate.tested==21);
            else {
                assert(alternate.searches==12 && !alternate.QalaTryFoot(.25f));
                assert(alternate.errors==1 && !alternate.bQalaFootReady);
            }
        }
        // The selected street exists but the last 5 offsets, controller or
        // capsule can still be unavailable. First try immediately, then 4 Hz.
        Street waiting;
        waiting.URL.number=site;
        assert(!waiting.QalaTryFoot(.5f));
        waiting.loaded=true;
        assert(waiting.QalaAdvanceStreet(0) && waiting.QalaTryFoot(.01f));
        int attempts=1;
        for(int frame=1;frame<=112;frame++){
            if(waiting.QalaTryFoot(.125f)) ++attempts;
        }
        assert(attempts==48 && waiting.errors==1 && !waiting.bQalaFootReady);
        assert(!waiting.QalaTryFoot(20.f) && waiting.errors==1 && waiting.starts==1);
        assert(waiting.writes==1);
        waiting.checkFailure("Piyada girişi açılmadı. F10  menyu");
        assert(late.QalaTryFoot(.01f) && !late.QalaTryFoot(.125f));
        assert(late.QalaTryFoot(.125f));
        late.bQalaFootReady=true;
        // Once a real foot controller succeeded, later bike or metro travel
        // must not expire the initial handoff or start the street a second time.
        assert(late.QalaTryFoot(120.f) && !late.errors && late.starts==1);
        for(int fault=0;fault<3;++fault){
            Street bad;
            bad.URL.number=site;
            bad.loaded=fault!=0;
            bad.teleport=fault!=1;
            bad.shift=fault==2 ? 40500. : 0.;
            assert(!bad.QalaAdvanceStreet(0));
            for(int n=0;n<48;n++)assert(!bad.QalaAdvanceStreet(.25f));
            assert(bad.searches==24 && bad.errors==1 && !bad.ready && !bad.starts);
            bad.loaded=bad.teleport=true;
            bad.shift=0;
            assert(!bad.QalaAdvanceStreet(1) && bad.searches==24 && bad.errors==1 && !bad.starts);
            assert(bad.writes==bad.searches+1);
            bad.checkFailure("Seçilmiş məkanda təhlükəsiz giriş tapılmadı. F10  menyu");
        }
        Pawn outside{{point.X+50000,point.Y,0}};
        assert(!outside.accepts(site,outside.origin));
        Pawn pawn{{point.X+39900,point.Y,0}};
        assert(pawn.accepts(site,pawn.origin));
        assert(!pawn.accepts(site,{point.X+40190,point.Y,0}));
        assert(!pawn.accepts(site,{point.X+40000,point.Y,0}));
        assert(pawn.accepts(site,{point.X+39610,point.Y,20}));
        // A clear capsule at the alternative does not guarantee a clear first step.
        pawn.Step.Y=155;
        const FVector side{pawn.origin.X, pawn.origin.Y+155, 0};
        pawn.forwardClear=false;
        assert(!pawn.accepts(site,side));
        pawn.forwardClear=true;
        assert(pawn.accepts(site,side));
        pawn.Step.Y=0;
        pawn.gap=29;
        assert(!pawn.accepts(site,pawn.origin));
        pawn.gap=31; pawn.clearance=88;
        assert(!pawn.accepts(site,pawn.origin));
        pawn.clearance=91;
        assert(pawn.accepts(0,pawn.origin));
        assert(pawn.accepts(6,pawn.origin));
    }
}
'''
    with tempfile.TemporaryDirectory() as tmp:
        binary = Path(tmp) / 'entry'
        subprocess.run([os.getenv('CXX', 'c++'), '-std=c++20', '-Wall', '-Wextra', '-Werror',
                        '-x', 'c++', '-', '-o', str(binary)], input=code, text=True, check=True)
        subprocess.run([str(binary)], cwd=tmp, check=True)
    print('Delayed streets, failed host placement, metro walker reuse and 5 sites passed floor angle, spawn radius and capsule checks with simulated obstacles.')
    print('5 simulated late obstructions recovered at 8 m. Radius, capsule, forward and no-lane failures stayed blocked.')
    print('Both entry timeouts kept the F10 hint until simulated level exit. Ordinary announcements expired normally.')


if __name__ == '__main__':
    check(Path(sys.argv[1]))
