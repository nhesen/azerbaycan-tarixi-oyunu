extends SceneTree
## Offline smoke test. No renderer, user input or network required.
var failures := 0


func check(ok: bool, what: String) -> void:
	print("PASS " if ok else "FAIL ", what)
	if not ok:
		failures += 1


func _initialize() -> void:
	call_deferred("run")


func run() -> void:
	var stage = load("res://world/mounted_review.tscn").instantiate()
	root.add_child(stage)
	stage.set_process(false)
	var rig: Skeleton3D = stage.bones
	var motion: AnimationPlayer = stage.gait
	check(rig.get_bone_count() >= 25, "horse bones")
	check(abs(motion.get_animation("walk").length - 32.0 / 30) < .0001, "32/30 s walk")
	check(abs(motion.get_animation("idle").length - 4.0) < .0001, "4 s idle")
	var first: Transform3D = rig.get_bone_pose(stage.back)
	stage.time = .53
	stage.animate_mount()
	check(not first.is_equal_approx(rig.get_bone_pose(stage.back)), "breathing at rest")
	stage.begin_demo()
	var max_error := 0.0
	var max_step := 0.0
	var dust_frames := 0
	var last := Vector3.ZERO
	var min_y := 100.0
	var max_y := -100.0
	for i in 360:
		stage._process(1.0 / 24.0)
		var delta_pose := (
			rig.get_bone_global_pose(stage.back) * rig.get_bone_global_rest(stage.back).affine_inverse()
		)
		var origin := Vector3(0, 1.6, 0)
		var expected: Vector3 = (
			rig.global_transform
			* delta_pose
			* rig.global_transform.affine_inverse()
			* stage.mount.to_global(origin)
		)
		max_error = maxf(max_error, stage.actor.global_position.distance_to(expected))
		var pos: Vector3 = stage.mount.position
		min_y = minf(min_y, stage.actor.position.y)
		max_y = maxf(max_y, stage.actor.position.y)
		if i > 0:
			max_step = maxf(max_step, absf(pos.distance_to(last) - 1.35 / 24.0))
		last = pos
		if stage.active_dust.max() > 0.0:
			dust_frames += 1
	check(max_error < .001, "seat follows Back, max error in metres = " + str(max_error))
	check(
		max_y - min_y > .023 and max_y - min_y < .05,
		"saddle vertical travel in metres = " + str(max_y - min_y)
	)
	check(max_step < .0001, "uniform speed along bend and straight")
	check(dust_frames > 310, "hoof dust on route")
	check(last.z < -7.0 and abs(last.x) < .01, "reached gate")
	stage.paused = true
	stage._process(.06)
	check(last.is_equal_approx(stage.mount.position), "pause")
	stage.paused = false
	stage.begin_demo()
	stage._process(1.0 / 24.0)
	check(stage.mount.position.distance_to(Vector3(-2.16, 0, 11.82)) < .001, "replay")
	stage.free()
	var yard = load("res://world/courtyard.tscn").instantiate()
	root.add_child(yard)
	await physics_frame
	await physics_frame
	check(
		yard.has_node("Collision") and yard.find_children("*", "Camera3D", true, false).is_empty(),
		"passive game adapter"
	)
	var space: PhysicsDirectSpaceState3D = yard.get_world_3d().direct_space_state
	for x in [-1.61, -1.59, 0.0, 1.59, 1.61]:
		var line := PhysicsRayQueryParameters3D.create(Vector3(x, 1, 4), Vector3(x, 1, -4), 1)
		check(space.intersect_ray(line).is_empty() == (abs(x) < 1.6), "portal at x = " + str(x))
	# Independent samples of the visible lip in gate.glb, after courtyard scaling.
	# Both 5 cm below and 5 cm above the crown must agree with the artwork.
	var profile := {0.0: 4.082, 0.5: 3.907, 1.0: 3.560, 1.4: 3.065}
	for x in [-1.4, -1.0, -.5, 0.0, .5, 1.0, 1.4]:
		for offset in [-.05,.05]:
			var y := float(profile[absf(x)]) + float(offset)
			var ray := PhysicsRayQueryParameters3D.create(Vector3(x,y,2),Vector3(x,y,-2),1)
			check(space.intersect_ray(ray).is_empty() == (offset < 0.), "arch x=%s y=%s" % [x,y])
	yard.free()
	print("Failures = ", failures)
	quit(1 if failures != 0 else 0)
