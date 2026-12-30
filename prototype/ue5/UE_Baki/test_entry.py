"""Exercise the generated spawn guards with synthetic UE collision queries."""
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
    cases = ','.join('{%r,%r,0}' % (x*100, y*100) for x, y in SITES)
    code = r'''
#include <cassert>
#include <cmath>
using int32 = int;
namespace FMath {
    float DegreesToRadians(float degrees){return degrees*3.14159265f/180.f;}
    float Cos(float radians){return std::cos(radians);}
}
struct FVector {
    double X,Y,Z;
    static double Dist2D(FVector a,FVector b){return std::hypot(a.X-b.X,a.Y-b.Y);}
};
struct FTransform {};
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
int main(){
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
    int site=0;
    for(auto point:sites){
        ++site;
        Pawn pawn{{point.X+39900,point.Y,0}};
        assert(pawn.accepts(site,pawn.origin));
        assert(!pawn.accepts(site,{point.X+40190,point.Y,0}));
        assert(!pawn.accepts(site,{point.X+40000,point.Y,0}));
        assert(pawn.accepts(site,{point.X+39610,point.Y,20}));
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
    print('5 sites passed floor angle, spawn radius and capsule checks with simulated obstacles.')


if __name__ == '__main__':
    check(Path(sys.argv[1]))
