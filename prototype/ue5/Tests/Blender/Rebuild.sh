#!/bin/bash
# Run in this folder. Pass an absolute path to the root of QalaQapisi.
set -euo pipefail
src="${1:?Path to QalaQapisi project}"
test -r "$src/Source/QalaQapisi/QalaStage.h"
run=$(mktemp -d)
trap 'rm -rf "$run"' EXIT
mkdir -p "$run"/{ue5dev,ueproof}
ln -s "$(realpath "$src")" "$run"/ue5dev/QalaQapisi
cp pose.cpp proof.py "$run"/ueproof/
dest="$PWD/Qala_Baki_UE_Data_Blender.jpg"
cd "$run"/ueproof
g++ -I../ue5dev/QalaQapisi/Source/QalaQapisi -O2 -std=c++17 pose.cpp -o pose
./pose
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=4 BLENDER_USER_CONFIG=$PWD/conf TMPDIR=$PWD
OUT="$dest" SAMPLES=128 PCT=100 blender -b --factory-startup -t 4 --python-exit-code 31 -P proof.py
