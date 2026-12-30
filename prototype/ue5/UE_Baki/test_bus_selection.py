"""Compile the generated traffic filter against mesh doubles, without UE or city assets."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import tempfile

from adapter import MOD, base, validate


def check(source):
    if (source / 'unreal/BakuDrive.uproject').is_file():
        source /= 'unreal'
    _, overlay = validate(source)
    pawn = overlay[MOD + 'BakuDrivePawn.cpp'].decode('utf8')
    assert 'NewObject<UBakuPeopleTester>' not in pawn and 'NewObject<UBakuTrafficTester>' not in pawn
    assert pawn.index('bQalaPeopleTest = FParse::Param') < pawn.index('void ABakuDrivePawn::Tick(')
    begin = pawn.index('if (bQalaPeopleTest || bQalaTrafficTest)')
    probe = pawn[begin:pawn.index('if (Walker.IsValid() || Rides())', begin)]
    traffic = overlay[MOD + 'BakuTraffic.cpp'].decode('utf8')
    start = traffic.index('// Qala. Only traffic meshes')
    end = traffic.index('const UBodySetup* Setup = Mass >', start)
    assert 'bOn = QalaCity::BusesEnabled() &&' in traffic
    assert 'Shape = QalaCity::BusesEnabled() && FPackageName::DoesPackageExist' in traffic
    assert traffic.index('if (Kinds.IsEmpty())') < traffic.index('SetComponentTickEnabled(false);') < traffic.index('if (!Read())')
    people = overlay[MOD + 'BakuPeople.cpp'].decode('utf8')
    metro = overlay[MOD + 'BakuMetroCrowd.h'].decode('utf8')
    def statement(source, start):
        line = source.index(start)
        return source[line:source.index(';', line) + 1]
    passenger_rule = statement(metro, 'return QalaCity::CiviliansEnabled()')
    ride = overlay[MOD + 'BakuMetroTester.cpp'].decode('utf8')
    assert 'Check(Opened == 2,' in ride and 'Part == 9 && bRode' in ride
    crowd_check = statement(ride, 'Check(!Crowd,')
    assert 'Crowd->MostSeen' not in ride
    road_rule = statement(traffic, 'bOn = QalaCity::BusesEnabled()')
    street_rule = statement(people, 'bOn = QalaCity::CiviliansEnabled()')
    catalog = json.loads((base / 'cars.json').read_text(encoding='utf8'))['pieces']
    test = r'''
#include <cassert>
#include <string>
#include <vector>
#include "QalaPolicy.h"
#define TEXT(x) x
enum class EWorldType { Game, PIE, Editor };
bool passengers(EWorldType WorldType) { ''' + passenger_rule + r''' }
namespace FCommandLine { const char* Get() { return ""; } }
namespace FApp { bool unattended; bool IsUnattended() { return unattended; } }
namespace FParse {
    bool Param(const char*, std::string name) { return name != "BakuEmpty"; }
}
struct FString : std::string {
    using std::string::string;
    const char* operator*() const { return c_str(); }
    bool StartsWith(const char* prefix) const { return starts_with(prefix); }
};
struct Asset {
    FString path, name;
    const FString& GetPathName() const { return path; }
    const FString& GetName() const { return name; }
};
enum class ECollisionEnabled { NoCollision };
struct Instances {
    bool collides = true, visible = true, cleared = false;
    void SetCollisionEnabled(ECollisionEnabled) { collides = false; }
    void SetVisibility(bool show, bool) { visible = show; }
    void ClearInstances() { cleared = true; }
};
struct Crowd { Instances* Copies; };
struct Registry : std::vector<const Asset*> {
    bool IsValidIndex(int index) const { return index >= 0 && index < int(size()); }
};
#define UE_LOG(...) ((void)0)
struct UBakuMetroCrowd {};
namespace FParse { bool Value(const char*, const char*, FString&) { return true; } }
namespace FFileHelper {
    FString written;
    void SaveStringToFile(const FString& s, const char*) { written = s; }
}
namespace FPlatformMisc { int exits; void RequestExit(bool) { ++exits; } }
struct Probe {
    bool bQalaPeopleTest = false, bQalaTrafficTest = false;
    float Delta = 1.f, QalaTestSeconds = 0.f;
    bool foot = true, crowd = false, traffic = false;
    int civilians = 0, vehicles = 0;
    Probe *Traffic = this, *People = this;
    Probe& Walker = *this;
    bool IsValid() { return foot; }
    Probe* GetWorld() { return this; }
    template<class T> bool GetSubsystem() { return crowd; }
    bool IsOn() { return traffic; }
    int Count() { return civilians; }
    Probe& All() { return *this; }
    bool IsEmpty() { return vehicles == 0; }
    void tick() {
        ''' + probe + r'''
    }
};
int main() {
    for (int flags = 0; flags < 4; ++flags) {
        for (int fault = 0; fault <= 7; ++fault) {
            Probe p;
            p.bQalaPeopleTest = flags & 1;
            p.bQalaTrafficTest = flags & 2;
            p.crowd = fault == 1;
            p.civilians = fault == 2;
            p.traffic = fault == 3;
            p.vehicles = fault == 4;
            p.foot = fault != 5;
            if (fault == 6) p.Traffic = nullptr;
            if (fault == 7) p.People = nullptr;
            FPlatformMisc::exits = 0;
            FFileHelper::written.clear();
            p.tick();
            assert(!FPlatformMisc::exits);
            for (int n = 0; n < 45; ++n) p.tick();
            assert(FPlatformMisc::exits == int(flags != 0));
            FString expected;
            if (flags & 1) expected += fault ? "PEOPLE BAD 1\n" : "PEOPLE OK\n";
            if (flags & 2) expected += fault ? "TRAFFIC FAILED\n" : "TRAFFIC OK\n";
            assert(FFileHelper::written == expected);
        }
    }
    for (auto world : {EWorldType::Game, EWorldType::PIE, EWorldType::Editor}) {
        assert(!passengers(world));
    }
    for (bool spawned : {false, true}) {
        const bool* Crowd = spawned ? &spawned : nullptr;
        auto Check = [spawned](bool passed, const char*) { assert(passed == !spawned); };
        ''' + crowd_check + r'''
    }
    // Even a supplied crowd pack and explicit upstream test flags must not
    // silently restore street traffic or civilians in the Qala project.
    for (bool unattended : {false, true}) {
        FApp::unattended = unattended;
        bool bRead = true, bOn = true;
        ''' + road_rule + r'''
        assert(!bOn);
        ''' + street_rule + r'''
        assert(!bOn);
    }
    Registry Kinds;
    int Bus = -1;
    auto visit = [&](const Asset* Mesh, float Mass = 9000.f) {
        Instances copies;
        Crowd actor{&copies};
        Crowd* It = &actor;
        do {
''' + traffic[start:end] + r'''
            assert(Mesh);
            Bus = int(Kinds.size());
            Kinds.push_back(Mesh);
        } while (false);
        assert(copies.collides == !copies.cleared && copies.visible == !copies.cleared);
        return copies.cleared;
    };
    const Asset props[] = {
        {"/Game/City/Props/CityBusStop.CityBusStop", "CityBusStop"},
        {"/Game/City/Props/CityBus.CityBus", "CityBus"},
        {"/Game/City/Kits/Cars/CityBusSign.CityBusSign", "CityBusSign"},
        {"/Game/City/Props/Van.Van", "Van"}
    };
    assert(!visit(nullptr, 0));
    for (const auto& prop : props) { assert(!visit(&prop)); }
    assert(Kinds.empty() && Bus == -1);
    const Asset bus{"/Game/City/Kits/Cars/CityBus.CityBus", "CityBus"};
    assert(visit(&bus));
    assert(visit(&bus));
    assert(visit(&bus, 0.0f));
    for (const auto& prop : props) { assert(!visit(&prop)); }
    assert(Kinds.empty() && Bus == -1);
    for (const std::string name : {''' + ','.join(json.dumps(n) for n in catalog) + r'''}) {
        const std::string path = "/Game/City/Kits/Cars/" + name + "." + name;
        const Asset model{path.c_str(), name.c_str()};
        assert(visit(&model));
    }
    assert(Kinds.empty() && Bus == -1);
}
'''
    with tempfile.TemporaryDirectory() as tmp:
        binary = Path(tmp) / 'filter'
        subprocess.run([os.getenv('CXX', 'c++'), '-std=c++20', '-Wall', '-Wextra', '-Werror',
                        '-I', str(base), '-x', 'c++', '-', '-o', str(binary)],
                       input=test, text=True, check=True)
        subprocess.run([str(binary)], check=True)
    print(f'No road vehicles registered. Checked {len(catalog)} vehicle names, props, empty and duplicate meshes.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    check(parser.parse_args().source)
