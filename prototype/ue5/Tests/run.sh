#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -B Tools/Scenes.py
bin="$(mktemp -d)"
trap 'rm -f "$bin"/{Duel,Mesh,Stage}; rmdir "$bin"' EXIT
for unit in Duel Mesh Stage; do
    "${CXX:-c++}" -std=c++20 -Wall -Wextra -Wshadow -Werror -pedantic -O2 -fno-exceptions -fno-rtti "Tests/$unit.cpp" -o "$bin/$unit"
    "$bin/$unit" Content/Scene
done
