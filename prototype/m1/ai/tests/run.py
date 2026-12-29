"""Isolate one-opponent tests from the project's autoloads and physics settings."""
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
        result = subprocess.run(
            [ENGINE, "--headless", "--path", tmp, "--script", "res://ai/tests/run.gd",
             "--fixed-fps", "60", "--quit-after", "3000"],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
            timeout=120, encoding="utf-8", errors="replace", check=False,
        )
        print(result.stdout, flush=True)
        # Failed dependency parsing may otherwise return code zero.
        return (result.returncode == 0 and "ERROR:" not in result.stdout
                and "M1 AI PASS 76" in result.stdout.splitlines()
                and f"ENGINE {backend}" in result.stdout.splitlines())


if __name__ == "__main__":
    if not ENGINE:
        raise SystemExit("Set GODOT to the path of a Godot 4 executable.")
    results = [run(name) for name in ("GodotPhysics3D", "Jolt Physics")]
    raise SystemExit(0 if all(results) else 1)
