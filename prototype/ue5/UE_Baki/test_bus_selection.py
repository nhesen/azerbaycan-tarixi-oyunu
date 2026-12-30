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
int main() {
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
