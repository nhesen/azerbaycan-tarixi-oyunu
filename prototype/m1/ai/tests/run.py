"""Isolate one-opponent tests. Optionally verify the actual imported duel as well."""
import argparse
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

SOURCE = Path(__file__).resolve().parents[1]
ENGINE = os.environ.get("GODOT") or shutil.which("godot4") or shutil.which("godot")


def run(backend):
    with tempfile.TemporaryDirectory(prefix="m1_ai_") as tmp:
        root = Path(tmp)
        (root / "ai/tests").mkdir(parents=True)
        for pattern in ("*.gd", "tests/*.gd"):
            for script in SOURCE.glob(pattern):
                shutil.copyfile(script, root / "ai" / script.relative_to(SOURCE))
        project = (
            'config_version=5\n[application]\nconfig/name="M1 AI tests"\n'
            f'[physics]\n3d/physics_engine="{backend}"\ncommon/physics_ticks_per_second=60\n'
        )
        (root / "project.godot").write_text(project, encoding="utf-8")
        print(f"Testing {backend}", flush=True)
        return verify(tmp, "run.gd", ("M1 AI PASS 81", f"ENGINE {backend}"))


def verify(project, script, expected):
    result = subprocess.run(
        [ENGINE, "--headless", "--path", str(project), "--script", f"res://ai/tests/{script}",
         "--fixed-fps", "60", "--quit-after", "3000"],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        timeout=120, encoding="utf-8", errors="replace", check=False,
    )
    print(result.stdout, flush=True)
    # Bad dependencies can return zero. Require each exact final count as well.
    lines = result.stdout.splitlines()
    return (result.returncode == 0 and "ERROR:" not in result.stdout
            and "FAIL" not in result.stdout and all(lines.count(s) == 1 for s in expected))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--scene", action="store_true", help="Also test the imported main.tscn")
    args = parser.parse_args()
    if not ENGINE:
        raise SystemExit("Set GODOT to the path of a Godot 4 executable.")
    results = [run(name) for name in ("GodotPhysics3D", "Jolt Physics")]
    if args.scene:
        results.append(verify(SOURCE.parent, "scene_memory.gd", ("M1 AI SCENE PASS 11",)))
        results.append(verify(SOURCE.parent, "arch_sight.gd", ("M2 AI ARCH PASS 18",)))
    raise SystemExit(0 if all(results) else 1)
