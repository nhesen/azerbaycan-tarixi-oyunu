extends SceneTree
## Measure each contact, so merely lifting all four feet cannot pass QA-005.
const SOLE := Vector3(0, -.05445, -.054653) # Forged shoe centre in hoof space
const NAMES := ["FrontLHoof", "FrontRHoof", "HindLHoof", "HindRHoof"]

func _initialize() -> void:
	_run.call_deferred()

func _key(code: Key, down: bool) -> void:
	var event := InputEventKey.new()
	event.keycode = code
	event.pressed = down
	Input.parse_input_event(event)
	Input.flush_buffered_events()

func _run() -> void:
	var stage = load("res://world/mounted_review.tscn").instantiate()
	root.add_child(stage)
	stage.set_process(false)
	var rig: Skeleton3D = stage.bones
	var worst := 0.0
	var min_support := 4
	var min_lifts := 100
	var failures := 0
	var anchors := {}
	var lifts := {}
	var max_step := 0.0
	var previous := {}
	for key in [KEY_A, KEY_D]:
		_key(key, true)
		var yaw: float = stage.mount.rotation.y
		lifts.clear()
		for frame in 180:
			stage._process(1.0/120)
			var support := 0
			for foot in NAMES:
				var bone := rig.find_bone(foot)
				var p := rig.global_transform * rig.get_bone_global_pose(bone) * SOLE
				max_step = maxf(max_step, p.distance_to(previous.get(foot, p)))
				previous[foot] = p
				if p.y > .01:
					if anchors.erase(foot):
						lifts[foot] = lifts.get(foot, 0) + 1
					continue
				support += 1
				if not anchors.has(foot):
					anchors[foot] = p
				worst = maxf(worst, p.distance_to(anchors[foot]))
			min_support = mini(support, min_support)
		_key(key, false)
		var angle := angle_difference(yaw, stage.mount.rotation.y)
		if absf(angle - (1.65 if key == KEY_A else -1.65)) > .002:
			failures += 1
		for foot in NAMES:
			min_lifts = mini(min_lifts, lifts.get(foot, 0))
	if min_lifts < 2 or min_support < 2 or worst > .03 or max_step > .065:
		failures += 1
	print("Worst planted drift (m) ", worst, ", min supports ", min_support,
		", min lifts per leg/direction ", min_lifts, ", max step at 120 Hz (m) ", max_step)
	for i in 84:
		stage._process(1.0/120)
	for foot in NAMES:
		var p := rig.global_transform * rig.get_bone_global_pose(rig.find_bone(foot)) * SOLE
		if absf(p.y) > .01:
			failures += 1
	print("QA-005 stance failures ",failures)
	stage.free()
	quit(1 if failures else 0)
