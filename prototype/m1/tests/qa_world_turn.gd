extends SceneTree
# Run after a clean import with the world example project.
# Uses the actual sole of each forged shoe, not the hoof bone pivot.
func _initialize() -> void:
    call_deferred("run")

func run() -> void:
    var stage = load("res://world/mounted_review.tscn").instantiate()
    root.add_child(stage)
    stage.set_process(false)
    var rig: Skeleton3D = stage.bones
    var horse: MeshInstance3D = rig.get_node("Qizili_Skin")
    var points := {}
    for s in horse.mesh.get_surface_count():
        if not horse.mesh.surface_get_material(s).resource_name.begins_with("Forged"):
            continue
        var a = horse.mesh.surface_get_arrays(s)
        for bind in horse.skin.get_bind_count():
            var name = horse.skin.get_bind_name(bind)
            if not name.ends_with("Hoof"):
                continue
            var bone = rig.find_bone(name)
            var sole := Vector3.ZERO
            var count := 0
            for i in a[Mesh.ARRAY_VERTEX].size():
                if a[Mesh.ARRAY_BONES][4*i] != bind or a[Mesh.ARRAY_WEIGHTS][4*i] < 0.999:
                    continue
                var v: Vector3 = a[Mesh.ARRAY_VERTEX][i]
                if (rig.global_transform * rig.get_bone_global_pose(bone) * horse.skin.get_bind_pose(bind) * v).y < -0.004:
                    sole += v
                    count += 1
            assert(count > 0)
            points[bone] = horse.skin.get_bind_pose(bind) * (sole / count)
    assert(points.size() == 4)
    # Terrain collider is used only to read the local height of the visible road.
    for road in stage.get_node("Land").get_children():
        if road.name.begins_with("Road "):
            road.create_trimesh_collision()
    await physics_frame
    await physics_frame
    var space = stage.get_world_3d().direct_space_state
    var failures := 0
    for key in [0, KEY_A, KEY_D]:
        var event = InputEventKey.new()
        if key:
            event.keycode = key
            event.pressed = true
            Input.parse_input_event(event)
            Input.flush_buffered_events()
            assert(Input.is_key_pressed(key))
        var start := {}
        var gaps := {}
        var yaw: float = stage.mount.rotation.y
        for i in range(61):
            if i:
                stage._process(1.0 / 120.0)
            for bone in points:
                var p: Vector3 = rig.global_transform * rig.get_bone_global_pose(bone) * points[bone]
                var q = PhysicsRayQueryParameters3D.create(p + Vector3.UP, p + Vector3.DOWN)
                var hit = space.intersect_ray(q)
                assert(not hit.is_empty())
                var gap: float = p.y - hit.position.y
                if not i:
                    start[bone] = p
                    gaps[bone] = Vector2(gap, gap)
                gaps[bone] = Vector2(minf(gaps[bone].x, gap), maxf(gaps[bone].y, gap))
                if i == 60:
                    var slip := Vector2(p.x - start[bone].x, p.z - start[bone].z).length()
                    print("%s %s | yaw=%.2f rad | slip=%.1f cm | sole-road=%.1f..%.1f mm" %
                        [OS.get_keycode_string(key) if key else "Idle", rig.get_bone_name(bone),
                         stage.mount.rotation.y - yaw, slip*100, gaps[bone].x*1000, gaps[bone].y*1000])
                    if gaps[bone].y <= 0.01 and gaps[bone].x >= -0.02 and slip > .03:
                        failures += 1
        if key:
            event = event.duplicate()
            event.pressed = false
            Input.parse_input_event(event)
            Input.flush_buffered_events()
    print("Slips above 3 cm while planted: ",failures)
    stage.free()
    quit(1 if failures else 0)
