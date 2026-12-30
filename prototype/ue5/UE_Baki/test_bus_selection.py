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
    catalog = json.loads((base / 'cars.json').read_text(encoding='utf8'))['pieces']
    test = r'''
#include <cassert>
#include <string>
#include <vector>
#include "QalaPolicy.h"
#define TEXT(x) x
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
    assert(!visit(&bus));
    assert(!visit(&bus));
    for (const auto& prop : props) { assert(!visit(&prop)); }
    assert(Kinds.size() == 1 && Kinds[Bus] == &bus);
    for (const std::string name : {''' + ','.join(json.dumps(n) for n in catalog) + r'''}) {
        const std::string path = "/Game/City/Kits/Cars/" + name + "." + name;
        const Asset model{path.c_str(), name.c_str()};
        assert(visit(&model) == (name != "CityBus"));
    }
    assert(Kinds.size() == 1 && Kinds[Bus] == &bus);
}
'''
    with tempfile.TemporaryDirectory() as tmp:
        binary = Path(tmp) / 'filter'
        subprocess.run([os.getenv('CXX', 'c++'), '-std=c++20', '-Wall', '-Wextra', '-Werror',
                        '-I', str(base), '-x', 'c++', '-', '-o', str(binary)],
                       input=test, text=True, check=True)
        subprocess.run([str(binary)], check=True)
    print(f'Bus selection passed for {len(catalog)} vehicle names, props, empty and duplicate meshes.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    check(parser.parse_args().source)
