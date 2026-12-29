extends "res://world/check_entry.gd"
## The real stone gate is the occluder. No extra wall, AI overrides or mocked poses.
## Compare both jambs before contact, then replay one route with a different camera.
const STEPS := 132
const STOP := 74
const DELAY := 12 # 0.20 s in Combat at 60 Hz
var checks := 0


func check(ok: bool, label: String) -> void:
	checks += 1
	require(ok, label)


func trial(side: int, look_away: bool) -> Dictionary:
	scene = MAIN.instantiate()
	root.add_child(scene)
	current_scene = scene
	scene.hero.position = Vector3(4.3 * side, .012, 3.8)
	for i in 3:
		await physics_frame
	var guard = scene.foe
	var ai = scene.duel._ai
	var start: Vector3 = guard.position
	var eye := start + Vector3.UP * 1.55
	var space: PhysicsDirectSpaceState3D = guard.get_world_3d().direct_space_state
	var move := KEY_A if side > 0 else KEY_D
	var trace := []
	var path := []
	var clear := -1
	var seen := -1
	var acted := -1
	var remembered := -1
	var first_point := Vector3.ZERO
	var age := -1.0
	tap(KEY_ENTER)
	key(move, true)
	for tick in STEPS:
		if tick == STOP:
			key(move, false)
		if look_away and tick >= STOP + 12 and tick < STOP + 45:
			# Small mouse steps also work with the headless capture-warp filter.
			turn(scene.yaw + .064, scene.pitch)
		await physics_frame
		var hero: Vector3 = scene.hero.position
		var mem = ai.brain.memory
		var action: String = scene.duel.enemy_action
		path.append(hero)
		# Independent, stationary eye until first contact. Check masonry only.
		if clear < 0 and space.intersect_ray(PhysicsRayQueryParameters3D.create(
				eye, hero + Vector3.UP * 1.14, 1)).is_empty():
			clear = tick
		if remembered < 0 and mem.known:
			remembered = tick
		if seen < 0 and mem.visible:
			seen = tick
			first_point = mem.point
			age = mem._time - mem._last_seen
		if acted < 0 and action != "idle":
			acted = tick
		trace.append([action, guard.position, guard.rotation, scene.duel.enemy_block,
			scene.duel.enemy_swing, mem.visible, mem.known, mem.point, mem.pose])
	check(clear > 20 and clear < STOP - DELAY, "occlusion then actual opening")
	check(remembered == seen and seen >= clear + DELAY and seen <= clear + DELAY + 1, "sample cadence and reaction")
	check(acted == seen and acted >= DELAY and trace[acted][0] == "approach", "no early decision")
	check(seen >= DELAY and first_point.is_equal_approx(path[seen - DELAY])
			and first_point.distance_to(path[seen]) > .25, "moving target uses delayed point")
	check(guard.position.distance_to(start) > 1.0, "positive pursuit control")
	print("Arch side ", side, " yaw ", scene.camera.rotation.y, " clear ", clear,
			" seen ", seen, " action ", acted, " age after step ", age)
	var result := {"trace": trace, "path": path, "clear": clear, "yaw": scene.camera.rotation.y}
	scene.free()
	await physics_frame
	return result


func _run() -> void:
	var left := await trial(-1, false)
	var right := await trial(1, false)
	var turned := await trial(1, true)
	var hidden := mini(left.clear, right.clear)
	check(hidden > 0 and left.trace.slice(0, hidden) == right.trace.slice(0, hidden),
			"identical trace behind both jambs")
	check(absf(turned.yaw - right.yaw) > 1.8 and turned.path == right.path,
			"changed camera with identical movement")
	check(turned.trace.size() == STEPS and turned.trace == right.trace, "camera affected guard")
	if not failures:
		print("M2 AI ARCH PASS ", checks)
	quit(1 if failures else 0)
