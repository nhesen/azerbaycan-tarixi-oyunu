"""Compile possession transitions extracted from the pinned, adapted city pawn.
The controller can reject possession before or after unpossessing its old pawn.
No vehicle physics, real map or Unreal engine is used.
"""
import os
from pathlib import Path
import subprocess
import sys
import tempfile

from adapter import MOD, validate

root = Path(sys.argv[1]).resolve()
_, overlay = validate(root / 'unreal' if (root / 'unreal').is_dir() else root)
pawn = overlay[MOD + 'BakuDrivePawn.cpp'].decode()


tester = overlay[MOD + 'BakuBikeTester.cpp'].decode()
header = overlay[MOD + 'BakuBikeTester.h'].decode()
assert 'Walks' not in header and 'Walks' not in tester
advance = next(line for line in header.splitlines() if 'void Next()' in line)
counters = next(line for line in header.splitlines() if 'int32 Bumps' in line)
assert 'Car->GetOut()' not in tester and 'Car->GetMesh()->SetPhysicsLinearVelocity' not in tester
assert 'People->Fill()' not in tester and 'if (It) { Check(It->Slowest' in tester
assert 'Who->GetIn();' in tester and 'F gets off' in tester and 'It->Eyes(true)' in tester
street = tester[tester.index('case 12:'):tester.index('case 15:')]
parked = tester[tester.index('case 26:'):tester.index('case 27:')]


def body(method, start, stop):
    pos = pawn.index('ABakuDrivePawn::' + method + '(')
    first = pawn.index(start, pos)
    return pawn[first:pawn.index(stop, first)]


code = r'''
#include <cassert>
#include <cstdio>
#define UE_LOG(...) do {} while(false)
#define TEXT(x) x
struct APawn {
    bool destroyed=false, riding=false;
    void Mount(){ riding=true; }
    void Destroy(){ destroyed=true; }
    void LetGo(){}
    int Keys() const { return 1; }
};
using ABakuWalker=APawn;
using AActor=APawn;
template<typename T> bool IsValid(T* p){return p && !p->destroyed;}
struct Ref {
    APawn* ptr=nullptr;
    APawn* Get(){return ptr;}
    APawn* operator->(){return ptr;}
    bool IsValid() const {return ptr!=nullptr;}
    void Reset(){ptr=nullptr;}
    void operator=(APawn* p){ptr=p;}
};
struct Controller {
    APawn* current=nullptr;
    bool bAutoManageActiveCameraTarget=false;
    int fail=0;
    APawn* GetPawn(){return current;}
    void Possess(APawn* p){
        if(!fail){current=p;return;}
        if(fail==2)current=nullptr;
        fail=0;
    }
};
struct Fixture : APawn {
    APawn foot, cycle;
    Ref Walker{&foot}, Bike{&cycle};
    Controller control{&foot};
    Controller* Hand=&control;
    APawn* Driving=this;
    Fixture* Help=this;
    template<typename T> void Tell(T){}
    void ride(){
        ABakuWalker* Who=Walker.Get();
''' + body('OntoTheBike','\tif (!Who) { Driving->LetGo(); }','\tHand->SetViewTargetWithBlend') + r'''
        if(Who) Who->Destroy();
    }
    APawn* create(){
        [[maybe_unused]] APawn* From=Hand->GetPawn();
        ABakuWalker* Who=&foot;
        foot.destroyed=false;
''' + body('PutOut','\tWalker = Who;', '\tHand->SetControlRotation') + r'''
        return Who;
    }
    void leave(bool spawned){
        cycle.riding=false; // Door parks before asking the host for a walker.
        const ABakuWalker* Who=spawned ? create() : nullptr;
''' + body('OffTheBike','\tif (','\tUE_LOG(LogBakuDrive, Log, TEXT("On foot: off the motorcycle').split('Yaw);\n')[-1] + r'''
    }
};
struct BikeTest {
    int Part=0, fault=0, checks=0, failures=0;
    BikeTest* GetTraffic(){return this;}
    BikeTest* GetPeople(){return this;}
    bool IsOn(){return fault==1;}
    BikeTest& All(){return *this;}
    bool IsEmpty(){return fault!=2;}
    int Count(){return fault==3;}
    bool IsDriven(){return fault==4;}
    void Check(bool ok, const char*){++checks; failures+=!ok;}
    using int32 = int;
    int Mark=3;
    float Clock=6.f;
''' + counters + advance + r'''
    void run(){
        auto* Car=this;
        switch(Part){
''' + street + parked + r'''
        default: assert(false);
        }
    }
};
int main(){
    for(int start=12;start<=26;start++){
        if(start>14 && start!=26)continue;
        for(int fault=0;fault<=4;fault++){
            BikeTest t{start,fault};
            t.run();
            assert(t.Clock==0 && t.Mark==0 && t.Bumps==0 && t.Round==0);
            assert(t.checks && t.Part==(start==26 ? 27 : 15));
            assert(bool(t.failures)==(start==26 ? fault==4 : fault>=1 && fault<=3));
        }
    }
    for(int fail=1;fail<=2;fail++){
        Fixture f;
        f.control.fail=fail;
        f.ride();
        assert(!f.foot.destroyed && !f.cycle.riding && f.Walker.Get()==&f.foot);
        assert(f.control.current==&f.foot);
        f.ride();
        assert(f.control.current==&f.cycle && f.foot.destroyed && f.cycle.riding);
        f.leave(false);
        assert(f.cycle.riding && f.control.current==&f.cycle && !f.Walker.Get());
        f.control.fail=fail;
        f.leave(true);
        assert(f.cycle.riding && f.control.current==&f.cycle && !f.Walker.Get() && f.foot.destroyed);
        f.leave(true);
        assert(!f.cycle.riding && f.control.current==&f.foot && !f.foot.destroyed);
    }
    puts("Bike possession, rejected transfers, missing walker and retry passed. No UE.");
}
'''
with tempfile.TemporaryDirectory() as temp:
    exe = Path(temp) / 'bike'
    subprocess.run([os.getenv('CXX', 'c++'), '-std=c++20', '-Wall', '-Wextra', '-Werror',
                    '-x', 'c++', '-', '-o', str(exe)], input=code, text=True, check=True)
    subprocess.run([str(exe)], cwd=temp, check=True)
