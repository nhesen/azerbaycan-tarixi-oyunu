"""Test production startup routing in C++ with a controlled map loader and clock.
This exercises the controller decision; it cannot render the Unreal level.
"""
import os
from pathlib import Path
import subprocess
import tempfile

source = (Path(__file__).resolve().parents[1]/'Source/QalaQapisi/QalaPlay.cpp').read_text('utf8')


def extract(start, end):
    i = source.index(start)
    return source[i:source.index(end, i)]


cpp = r'''
#include <cassert>
#include <string>
#include <string_view>
#define TEXT(v) v
struct FString : std::string {
    using std::string::string;
    int Len() const {return int(size());}
};
struct UWorld {
    double now=27;
    double GetTimeSeconds() const {return now;}
};
enum class EQalaView {Title,CityStart,Error};
struct PCStub {
    int views=0;
    void SetViewTarget(bool camera) {assert(camera);++views;}
};
struct Session {
    UWorld* World=nullptr;
    EQalaView Screen=EQalaView::Title;
    int Site=1, Opens=0, Begins=0;
    bool bOpeningCity=false, View=false, Available=true, Ready=true;
    double CityRequestedAt=0.;
    std::string CityStatus;
    bool OpenCity(){++Opens;return Available;}
    bool Begin(UWorld* w){assert(w==World);++Begins;View=true;Screen=EQalaView::Title;return Ready;}
''' + extract('    bool QueueCity(', '    bool InStreet()') + r'''
    void Tick(PCStub& PC){
''' + extract('        if(Screen==EQalaView::CityStart){', '        auto Down=') + r'''
    }
};

int main(int argc,char **argv) {
    assert(argc==3);
    UWorld game;
    PCStub pc;
    Session first, next;
    for(auto invalid: {"","0","-1","6","11"," 4","2?game=bad"})
        assert(!first.QueueCity(&game, invalid, false, false));
    assert(!first.QueueCity(&game, argv[1], true, false));
    assert(!first.QueueCity(&game, argv[1], false, true));
    assert(first.QueueCity(&game, argv[1], false, false));
    assert(first.Site==argv[1][0]-'0' && first.World==&game);
    assert(first.Screen==EQalaView::CityStart && first.Begins==0);
    const std::string_view mode=argv[2];
    first.Available=mode!="missing";
    first.Ready=mode!="broken";
    first.Tick(pc);
    assert(first.Opens==1);
    if(first.Available){
        game.now+=9.9;
        first.Tick(pc);
        assert(first.Begins==0 && first.Opens==1 && first.bOpeningCity);
        game.now+=.2;
        first.Tick(pc);
        assert(!first.CityStatus.empty());
    }
    assert(first.Opens==1 && first.Begins==1 && pc.views==1);
    assert(first.Screen==(first.Ready?EQalaView::Title:EQalaView::Error));
    assert(!next.QueueCity(&game,argv[1],true,false));
    assert(!next.QueueCity(&game,argv[1],false,false));
}
'''
begin = extract('void AQalaController::BeginPlay()', 'void AQalaController::PlayerTick')
assert begin.index('Session->QueueCity(') < begin.index('Session->Begin(')
assert 'QalaReturned=' in begin and 'QALA_START_SITE' in begin
assert 'QalaCitySmoke' in begin and 'QalaSmoke' in begin
assert 'QalaSite=%d' in extract('    bool OpenCity()', '    bool QueueCity(')
with tempfile.TemporaryDirectory() as folder:
    path = Path(folder)/'direct'
    subprocess.run([os.getenv('CXX', 'c++'), '-std=c++20', '-Wall', '-Wextra', '-Werror',
                    '-x', 'c++', '-', '-o', str(path)], input=cpp, text=True, check=True)
    for site in '12345':
        for mode in ('timeout', 'missing', 'broken'):
            subprocess.run([str(path),site,mode], check=True)
print('Direct city routing: 5 entries, one-shot launch, F10, smoke isolation and recovery OK')
