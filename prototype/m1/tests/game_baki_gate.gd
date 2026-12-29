extends SceneTree
## godot --headless --path . --fixed-fps 60 --script res://tests/game_baki_gate.gd
## Replay world/check_entry through dismount. Remount, back out and ride in again.
const Main := preload("res://main.tscn")
var game
var lens := SphereShape3D.new()
var previous := Vector3.ZERO
var hidden := 0
var blocked := 0
var crossings := 0
var peak := 0.0
var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, label: String) -> void:
	if not ok:
		failures += 1
		printerr("FAIL ", label)


func _key(code: Key, down: bool) -> void:
	var event := InputEventKey.new()
	event.keycode = code
	event.physical_keycode = code
	event.pressed = down
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _tap(code: Key) -> void:
	_key(code, true)
	_key(code, false)


func _turn(yaw: float, pitch: float) -> void:
	var event := InputEventMouseMotion.new()
	event.screen_relative = Vector2(wrapf(game.yaw - yaw, -PI, PI) / .0024, (game.pitch - pitch) / .0021)
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _sweep(a: Vector3, b: Vector3) -> bool:
	var query := PhysicsShapeQueryParameters3D.new()
	query.shape = lens
	query.collision_mask = 7
	query.exclude = [game.hero.get_rid()]
	query.transform = Transform3D(Basis.IDENTITY, a)
	var space := root.get_world_3d().direct_space_state
	if not space.intersect_shape(query, 1).is_empty():
		return false
	query.motion = b - a
	return query.motion.is_zero_approx() or space.cast_motion(query)[0] >= 1.0


func _sample(tick: int) -> void:
	var cam: Vector3 = game.camera.global_position
	var pivot: Vector3 = game.hero.pivot()
	if not game.own.is_visible_in_tree():
		hidden += 1
	if not _sweep(pivot, cam) or not _sweep(cam, pivot):
		blocked += 1
	if tick > 0 and not _sweep(previous, cam):
		crossings += 1
		print("lens crossed an obstacle at tick ", tick)
	if (tick > 20 and tick <= 45) or (tick > 272 and tick <= 297) or (tick > 320 and tick <= 345):
		peak = maxf(peak, cam.distance_to(previous))
	if tick in [0, 251, 272, 273, 292, 320, 321]:
		var foot: Vector3 = game.hero.global_position
		var height: float = game.hero.RIDER_HEIGHT if game.hero.mounted else game.hero.FOOT_HEIGHT
		var bottom: Vector2 = game.camera.unproject_position(foot)
		var top: Vector2 = game.camera.unproject_position(foot + Vector3.UP * height)
		var ratio := (bottom.y - top.y) / root.get_visible_rect().size.y
		print("tick %d move %.3f m reach %.3f m body/frame %.3f" % [
			tick, cam.distance_to(previous), cam.distance_to(pivot), ratio])
		if tick == 320:
			_check(not game.hero.mounted and game.parked.is_visible_in_tree(), "dismount")
			_check(game.camera.is_position_in_frustum(foot)
				and game.camera.is_position_in_frustum(foot + Vector3.UP * height), "foot framing after dismount")
	previous = cam


func _jamb() -> void:
	# Recreate a second stopping point measured during a WebGL replay.
	# The right flank here is clear for the body, but the lens faces the stone jamb.
	game.free()
	game = Main.instantiate()
	root.add_child(game)
	current_scene = game
	for i in 3:
		await physics_frame
	_tap(KEY_ENTER)
	_tap(KEY_F)
	for i in 50:
		await physics_frame
	game.hero.position = Vector3(.963044, .00054, -2.628219)
	game.hero.rotation.y = -.3225
	_turn(0., -.10)
	for i in 3:
		await physics_frame
	_tap(KEY_F)
	var obstruction := 0
	var last: Vector3 = game.camera.global_position
	var max_step := 0.
	var cut := 0
	var visible_blocked := 0
	for i in 48:
		await physics_frame
		var next: Vector3 = game.camera.global_position
		max_step = maxf(max_step, last.distance_to(next))
		if not _sweep(last,next): cut += 1
		last = next
		# The world-space body is on the far side of the jamb before the rider reaches it.
		var chest: Vector3 = game.own.rider.global_position + Vector3.UP * 1.14
		if not _sweep(chest, next):
			visible_blocked += 1
		if game.own.boarding >= 1.0 and not _sweep(game.hero.pivot(), next):
			obstruction += 1
	var reach: float = game.camera.global_position.distance_to(game.hero.pivot())
	print("Jamb camera peak ",max_step," crossings ",cut," chest occluded ",visible_blocked)
	_check(visible_blocked == 0, "visible rider stays in sight during dismount")
	_check(cut == 0 and max_step < .35, "jamb handoff clear")
	print("Jamb position ", game.hero.position, " reach ", reach, " blocked ", obstruction)
	_check(not game.hero.mounted and game.hero.position.x > 2., "right flank dismount")
	_check(obstruction == 0 and reach > 2.4 and game.camera.is_position_in_frustum(game.hero.position),
		"jamb leaves both boots and hero in frame")


func _run() -> void:
	# A 64 px dummy window would discard the first intentional turn as a cursor warp.
	root.size = Vector2i(1920, 1080)
	lens.radius = 0.18
	game = Main.instantiate()
	root.add_child(game)
	current_scene = game
	for i in 3:
		await physics_frame
	previous = game.camera.global_position
	var initial: Vector3 = -game.camera.global_basis.z
	_tap(KEY_ENTER)
	var entry := -1
	var reverse := -1
	var return_tick := -1
	for tick in 621:
		await physics_frame
		_sample(tick)
		match tick:
			0: print("intro turn %.2f degrees" % rad_to_deg(initial.angle_to(-game.camera.global_basis.z)))
			6: _key(KEY_W, true)
			12: _key(KEY_W, false)
			20: _tap(KEY_F)
			66: _turn(1.29, -.264)
			72:
				_turn(0., -.10)
				_key(KEY_D, true)
			81:
				_key(KEY_D, false)
				_key(KEY_W, true)
			107: _key(KEY_SHIFT, true)
			272: _tap(KEY_F)
			320: _tap(KEY_F)
			367: _key(KEY_S, true)
			515:
				_key(KEY_S, false)
				_key(KEY_W, true)
				_key(KEY_SHIFT, true)
		if entry < 0 and game.hero.mounted and game.hero.position.z < -1.05:
			entry = tick
			_key(KEY_W, false)
			_key(KEY_SHIFT, false)
		if tick > 367 and reverse < 0 and game.hero.mounted and game.hero.position.z > 1.05:
			reverse = tick
		if tick > 515 and return_tick < 0 and game.hero.mounted and game.hero.position.z < -1.05:
			return_tick = tick
	_key(KEY_W, false)
	_key(KEY_SHIFT, false)
	_check(entry > 0 and entry < 272 and reverse > 0 and return_tick > reverse, "three crossings")
	_check(hidden == 0, "hero stays visible")
	_check(blocked == 0, "camera arm clear both ways")
	_check(crossings == 0, "no obstacle between adjacent camera positions")
	print("Peak transfer %.3f m/tick" % peak)
	_check(peak < .35, "continuous handoff during mount and dismount")
	await _jamb()
	print("Gate ticks %d/%d/%d hidden %d blocked %d lens crossings %d failures %d" % [
		entry, reverse, return_tick, hidden, blocked, crossings, failures])
	quit(int(failures > 0))
