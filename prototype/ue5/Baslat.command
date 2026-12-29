#!/bin/bash
# macOS • Qala Qapısı • UE 5.8
set -eu
base="$(cd "$(dirname "$0")" && pwd -P)"
project="$base/QalaQapisi.uproject"
engine="${QALA_UE_ROOT:-/Users/Shared/Epic Games/UE_5.8}"
mode=play
rebuild=0
fail(){ echo "$*" >&2; exit 1; }
usage(){ echo 'Baslat.command [--check | --editor | --smoke] [--prepare] [--engine "/Users/Shared/Epic Games/UE_5.8"]' >&2; exit 2; }
while [ "$#" -gt 0 ]; do
    case "$1" in
        --engine) [ "$#" -gt 1 ] || usage; engine="$2"; shift 2;;
        --prepare) rebuild=1; shift;;
        --check|--editor|--smoke) [ "$mode" = play ] || usage; mode="$1"; shift;;
        *) usage;;
    esac
done
for f in "$project" "$base/Config/DefaultEngine.ini" "$base/Source/QalaQapisiEditor.Target.cs" "$base/Source/QalaQapisi/QalaQapisi.Build.cs" "$base/Tools/Prepare.py"; do
    [ -s "$f" ] || fail "Fayl tapılmadı və ya boşdur. $f"
done
[ -d "$base/Content" ] || fail "Content qovluğu tapılmadı. ZIP-i tam çıxart."
editor="$engine/Engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor"
build="$engine/Engine/Build/BatchFiles/Mac/Build.sh"
version="$engine/Engine/Build/Build.version"
[ -x "$editor" ] && [ -f "$build" ] && [ -f "$version" ] || fail 'UE 5.8 tapılmadı. BASLAT.md faylına bax.'
grep -Eq '"MajorVersion"[[:space:]]*:[[:space:]]*5([,[:space:]}]|$)' "$version" &&
grep -Eq '"MinorVersion"[[:space:]]*:[[:space:]]*8([,[:space:]}]|$)' "$version" || fail 'Unreal Engine 5.8 tələb olunur.'
if ! xcode-select -p >/dev/null 2>&1 || ! xcrun --find xcodebuild >/dev/null 2>&1; then
    echo 'Xcode quraşdırılmasını yoxla.' >&2
    if [ "$mode" = --check ]; then exit 3; fi
fi
echo "UE 5.8 Mac OK   $engine"
if [ "$mode" = --check ]; then exit 0; fi
logs="$base/Saved/Logs"
mkdir -p "$logs"
run="$(date +%Y%m%d-%H%M%S)-$$"
buildlog="$logs/Build-$run.log"
gamelog="$logs/Qala-$run.log"
preplog="$logs/Prepare-$run.log"
material="$base/Content/Qala/M_Qala.uasset"
echo "İlk yığma vaxt ala bilər. Jurnal $buildlog"
/bin/bash "$build" QalaQapisiEditor Mac Development "-Project=$project" -WaitMutex -NoHotReloadFromIDE >"$buildlog" 2>&1 || fail "Yığma alınmadı. Jurnala bax. $buildlog"
stamp="$base/Saved/QalaMaterials.ok"
for n in lane yard quarter; do [ -s "$base/Content/Scene/$n.qgm" ] || rebuild=1; done
if [ "$rebuild" -eq 1 ] || [ ! -s "$material" ] || ! grep -qx 'QALA_MATERIALS_READY' "$stamp" 2>/dev/null; then
    echo "Material hazırlanır. Jurnal $preplog"
    "$editor" "$project" -run=pythonscript "-script=$base/Tools/Prepare.py" -unattended -nop4 -nullrhi -nosplash "-abslog=$preplog" || fail "Material hazırlanmadı. $preplog"
    [ -s "$material" ] || fail "Material faylı yoxdur. $preplog"
    grep -qx 'QALA_MATERIALS_READY' "$stamp" || fail "Bütün materiallar təsdiqlənmədi. $preplog"
fi
echo "Oyun jurnalı $gamelog"
case "$mode" in
    --editor) exec "$editor" "$project" -log "-abslog=$gamelog";;
    --smoke)
        "$editor" "$project" -game -QalaSmoke -unattended -nullrhi -nosound -nopause -nosplash -NoCrashDialog "-abslog=$gamelog" &
        pid=$!
        limit=$((SECONDS+180))
        while kill -0 "$pid" 2>/dev/null; do
            if [ "$SECONDS" -ge "$limit" ]; then
                kill -TERM "$pid" 2>/dev/null || :
                sleep 2
                kill -KILL "$pid" 2>/dev/null || :
                wait "$pid" || :
                echo 'Sınaq 180 saniyəni keçdi.' >&2
                exit 124
            fi
            sleep 1
        done
        wait "$pid" || fail "Sınaq xətası. $gamelog"
        grep -Fq 'QALA_SMOKE_PASS' "$gamelog" || fail "Sınağın uğuru təsdiqlənmədi. $gamelog"
        echo 'QALA_SMOKE_PASS';;
    play) exec "$editor" "$project" -game -windowed -ResX=1280 -ResY=720 -log "-abslog=$gamelog";;
esac
