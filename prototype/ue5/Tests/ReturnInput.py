"""Exercise the actual return and fixed-step input fragments with a stub controller.
No UE objects or assets. Use the production duel model, never a simulated pass log.
"""
import os
from pathlib import Path
import subprocess
import tempfile

source = Path(__file__).resolve().parents[1] / 'Source/QalaQapisi'
play = (source / 'QalaPlay.cpp').read_text(encoding='utf8')


def fragment(start, stop):
    first = play.index(start)
    return play[first:play.index(stop, first)]


code = r'''
#include "QalaDuel.h"
#include <cassert>
#include <cstdio>
#include <initializer_list>
#include <string_view>
#define TEXT(x) x
struct AGameModeBase {
    std::string_view path;
    const AGameModeBase* GetClass() const {return this;}
    std::string_view GetPathName() const {return path;}
};
struct City {
    const AGameModeBase* current;
    bool failed=false;
    const AGameModeBase* GetAuthGameMode() const {return current;}
    void QalaSmokeFailed(const char*){ failed=true; }
    void beforeWalk(){
        City* Active=this;
''' + fragment('                const AGameModeBase* Mode=', '                SmokeWalker=') + r'''
    }
};
enum class EKeys {SpaceBar,F,LeftMouseButton,RightMouseButton};
struct Controller {
    bool tap=false, held=false, attack=false, pressF=false, keyDown=false;
};
enum class EQalaView {Duel,Pause};
struct Fixture {
    Controller PC;
    Qala::Duel Fight;
    Qala::Input Intent;
    double Debt=0;
    int ReturnSite=0;
    bool bMountSent=false, done=false, Streaming=false, focus=true;
    EQalaView Screen=EQalaView::Duel;
    Fixture *World=this, *Viewport=this;
    Fixture* GetGameViewport(){return this;}
    bool HasFocus(){return focus;}
''' + fragment('    void Pause()', '    void Step(') + r'''
    struct Anim {void advance(Qala::Duel&,const Qala::Body&,double){}} Motion;
    enum Event {IE_Pressed,IE_Released};
    void QalaSendKey(Controller& target,EKeys key,Event event){
        assert(key==EKeys::F);
        target.keyDown=event==IE_Pressed;
    }
    void frame(double DT) {
        auto Hit=[&](EKeys k){return (k==EKeys::RightMouseButton && PC.tap) ||
                                    (k==EKeys::F && PC.pressF);};
        auto Down=[&](EKeys k){return (k==EKeys::RightMouseButton && PC.held) ||
                                     (k==EKeys::LeftMouseButton && PC.attack);};
''' + fragment('        if(Screen==EQalaView::Duel &&', '        if(Hit(EKeys::H))') + fragment(
    '            Intent.jump|=', '            if(Fight.result)Screen=') + r'''
#define UE_LOG(...) do {} while(false)
#define REQUEST_EXIT done=true
''' + fragment('        if(ReturnSite && Screen==EQalaView::Duel', '    bool Smoke()').replace(
    'FPlatformMisc::RequestExit(false)', 'REQUEST_EXIT') + r'''
};
int main(){
    AGameModeBase correct{"/Game/VehicleTemplate/Blueprints/BP_VehicleAdvGameMode.BP_VehicleAdvGameMode_C"};
    AGameModeBase fallback{"/Script/QalaQapisi.QalaGameMode"};
    City loaded{&correct}, wrong{&fallback}, missing{nullptr};
    loaded.beforeWalk(); wrong.beforeWalk(); missing.beforeWalk();
    assert(!loaded.failed && wrong.failed && missing.failed);
    for(int fps : {120, 180, 240}){
        Fixture f;
        f.Intent.weapon=2;
        f.PC.attack=true;
        for(int i=0;i<30;++i) f.frame(1./60.);
        assert(f.Fight.draw>0);
        f.PC.tap=true;
        f.frame(1./fps);
        f.PC.tap=false;
        f.PC.attack=false;
        for(int i=0;i<fps/30;++i) f.frame(1./fps);
        assert(f.Fight.ammo==8 && f.Fight.draw==0 && !f.Fight.blocking);
        f.PC.held=true;
        f.frame(.05);
        assert(f.Fight.blocking);
        f.PC.held=false;
        f.frame(.05);
        assert(!f.Fight.blocking);
    }
    Fixture manual;
    manual.Intent.weapon=2;
    manual.PC.attack=true;
    for(int i=0;i<30;++i) manual.frame(1./60.);
    assert(manual.Fight.draw>0);
    manual.PC.tap=true;
    manual.frame(1./240.);
    assert(manual.Intent.block && manual.Debt>0);
    manual.focus=false;
    manual.frame(.04);
    assert(manual.Screen==EQalaView::Pause && !manual.Intent.block && !manual.Intent.attack);
    assert(manual.Fight.draw==0 && !manual.Fight.blocking && manual.Debt==0);
    assert(manual.Intent.weapon==2 && manual.Fight.ammo==8);
    for(int site=1;site<=5;++site){
        Fixture f;
        f.ReturnSite=site;
        f.focus=false;
        f.PC.pressF=true; // Stale press on the Enter frame.
        f.frame(.02);
        f.PC.pressF=false;
        assert(!f.done && f.PC.keyDown && !f.Fight.mounted);
        f.frame(.02); // A lost key must not count as success.
        assert(!f.done);
        f.PC.pressF=true;
        f.frame(.004);
        assert(!f.done);
        f.PC.pressF=false;
        f.frame(.02);
        assert(f.done && f.Fight.mounted && !f.PC.keyDown && f.ReturnSite==0);
    }
    puts("Active mode, 5 return sites, dropped F, focus pause and 120/180/240 Hz bow cancel passed. No UE.");
}
'''
with tempfile.TemporaryDirectory() as temp:
    exe = Path(temp) / 'return'
    subprocess.run([os.getenv('CXX', 'c++'), '-std=c++20', '-Wall', '-Wextra', '-Werror',
                    '-I', str(source), '-x', 'c++', '-', '-o', str(exe)],
                   input=code, text=True, check=True)
    subprocess.run([str(exe)], cwd=temp, check=True)
