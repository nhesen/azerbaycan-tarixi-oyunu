"""Blender -> GLB -> Godot 4. Only the temporary folder receives generated files."""
from pathlib import Path
import os
import shutil
import subprocess
import tempfile

EXPORT = """
import bpy, os
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1.0
scene.render.fps = 24
scene.frame_start, scene.frame_end = 0, 24
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for name, xyz in [('Right', (1,0,0)), ('Front', (0,2,0)), ('Saddle', (0,0,1.5))]:
    bpy.ops.mesh.primitive_cube_add(size=0.1, location=xyz)
    marker = bpy.context.object
    marker.name = name
marker.keyframe_insert(data_path='location', frame=0)
marker.location.z += 0.1
marker.keyframe_insert(data_path='location', frame=12)
marker.location.z -= 0.1
marker.keyframe_insert(data_path='location', frame=24)
scene.frame_set(0)
bpy.ops.export_scene.gltf(filepath=os.path.join(os.path.dirname(__file__), "probe.glb"), export_format='GLB',
    export_yup=True, export_animations=True, export_frame_range=True, export_force_sampling=True)
"""

CHECK = """
extends SceneTree
var failed := false

func check_position(node: Node3D, point: Vector3, tolerance := 0.001) -> void:
    if node == null or node.global_position.distance_to(point) > tolerance:
        failed = true
        push_error("Expected ", point, " got ", node.global_position if node else null)
        quit(1)

func _initialize() -> void:
    run.call_deferred()

func run() -> void:
    var packed := load("res://probe.glb") as PackedScene
    if packed == null:
        quit(1)
        return
    var model := packed.instantiate()
    root.add_child(model)
    check_position(model.find_child("Right",true,false), Vector3.RIGHT)
    check_position(model.find_child("Front",true,false), Vector3.FORWARD * 2)
    var saddle := model.find_child("Saddle",true,false) as Node3D
    check_position(saddle, Vector3.UP * 1.5)
    var players := model.find_children("*","AnimationPlayer",true,false)
    if players.size() != 1:
        push_error("Missing or extra AnimationPlayer")
        quit(1)
        return
    var player := players[0] as AnimationPlayer
    for clip in player.get_animation_list():
        if clip == "RESET":
            continue
        if absf(player.get_animation(clip).length - 1.0) > 0.01:
            push_error("Unexpected animation duration ", player.get_animation(clip).length, clip)
            quit(1)
            return
        player.play(clip)
        # The rest transform is not necessarily the first animated sample.
        player.seek(0.0, true)
        check_position(saddle, Vector3.UP * 1.5)
        player.seek(0.5, true)
        check_position(saddle, Vector3.UP * 1.6, 0.002)
        player.seek(1.0, true)
        check_position(saddle, Vector3.UP * 1.5)
        if not failed:
            print("M1_PROBE_OK")
        quit(1 if failed else 0)
        return
    push_error("Animation missing")
    quit(1)
"""

def main():
    blender = os.getenv("BLENDER") or "blender"
    godot = os.getenv("GODOT") or shutil.which("godot4") or "godot"
    with tempfile.TemporaryDirectory(prefix="m1-pipeline-") as folder:
        root = Path(folder)
        (root / "export.py").write_text(EXPORT, encoding="utf8")
        (root / "check.gd").write_text(CHECK, encoding="utf8")
        (root / "project.godot").write_text('config_version=5\n[application]\nconfig/name="M1Probe"\n', encoding="utf8")
        for argv in [
            [blender, "-b", "-t", "2", "--factory-startup", "--python-exit-code", "1", "-P", str(root / "export.py")],
            [godot, "--headless", "--path", folder, "--import"],
            [godot, "--headless", "--path", folder, "--script", "check.gd"],
        ]:
            proc = subprocess.run(argv, cwd=root, env=dict(os.environ, PWD=folder), stdout=subprocess.PIPE,
                                  stderr=subprocess.STDOUT, timeout=90)
            log = proc.stdout.decode("utf8", errors="replace")
            if proc.returncode or "ERROR:" in log or ("--script" in argv and "M1_PROBE_OK" not in log):
                raise SystemExit(log)
        print("PASS: Blender -> GLB -> Godot | +X right, +Y up, -Z forward | metres | 1 s clip, 10 cm lift")

if __name__ == "__main__":
    main()
