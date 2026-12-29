extends SceneTree
## Exercise sight, memory, routing and contact together in the shipped duel.
## The temporary gate and waist-high training barriers exist only in this test.
const Scene = preload("res://main.tscn")
var game
var checks := 0
var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		push_error(label + "  " + str(game.foe.position) + "  " + game.duel.enemy_action)


func _fresh() -> void:
	if is_instance_valid(game):
		game.free()
	game = Scene.instantiate()
	root.add_child(game)
	current_scene = game
	await physics_frame
	game.menu(0)


func _box(x: float, z: float, width: float, depth: float, height: float) -> StaticBody3D:
	var wall := StaticBody3D.new()
	var collision := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = Vector3(width, height, depth)
	collision.shape = box
	wall.add_child(collision)
	wall.position = Vector3(x, height * 0.5, z)
	game.add_child(wall)
	return wall


func _occluded(shift: bool) -> Array:
	await _fresh()
	for i in 40:
		await physics_frame
	_check(game.duel.enemy_aware, "acquire the player through the arch")
	var gate := _box(0, 0, 3.3, 0.18, 3.8)
	await physics_frame
	var start: Vector3 = game.hero.position
	var key := InputEventKey.new()
	key.physical_keycode = KEY_D
	key.pressed = shift
	Input.parse_input_event(key)
	var attack := InputEventMouseButton.new()
	attack.button_index = MOUSE_BUTTON_LEFT
	attack.pressed = shift
	Input.parse_input_event(attack)
	Input.flush_buffered_events()
	var trace := []
	var searched := false
	for i in 120:
		await physics_frame
		var action: String = game.duel.enemy_action
		searched = searched or action == "search"
		trace.append([action, game.foe.position, game.duel.enemy_aware, game.duel.enemy_swing])
	_check(searched and not game.duel._ai.brain.memory.known, "search ends when last report expires")
	_check(game.duel.enemy_action == "idle" and not game._visible_foe, "sealed gate hides both actors")
	_check(game.duel.enemy_hp == 94 and game.duel.player_hp == 140, "no damage through stone")
	_check((start.distance_to(game.hero.position) > 4.0) == shift, "hidden movement actually happened")
	key.pressed = false
	attack.pressed = false
	Input.parse_input_event(key)
	Input.parse_input_event(attack)
	Input.flush_buffered_events()
	if not shift:
		gate.queue_free()
		for i in 9:
			await physics_frame
		_check(not game.duel.enemy_aware and game._visible_foe, "HUD uses camera, not enemy reaction")
		for i in 18:
			await physics_frame
		_check(game.duel.enemy_action == "approach", "pursuit resumes after fresh sight")
	return trace


func _detour() -> void:
	await _fresh()
	# The guard can see over the U but must physically go around its far end.
	_box(-0.4, 4.0, 6.2, 0.2, 0.85)
	_box(-3.4, 7.0, 0.2, 6.0, 0.85)
	_box(2.6, 7.0, 0.2, 6.0, 0.85)
	var rear := false
	var flank := false
	var invalid := false
	var old: Vector3 = game.foe.position
	for i in 1000:
		await physics_frame
		var here: Vector3 = game.foe.position
		flank = flank or (absf(here.x + 0.4) > 3.45 and here.z > 4.0)
		rear = rear or here.z > 10.35
		var delta := here - old
		invalid = invalid or Vector2(delta.x, delta.z).length() > 0.055
		old = here
		if game.duel.player_hp < 140:
			break
	print("U detour ticks ", game.rules.elapsed, " hit at ", game.foe.position)
	_check(flank and rear, "route follows the outside of the U")
	_check(not invalid, "no warp across a corner")
	_check(game.duel.player_hp == 111 and game.duel.enemy_hp == 94, "reach hero and strike after detour")


func _run() -> void:
	var a := await _occluded(false)
	var b := await _occluded(true)
	_check(a == b, "identical actions and positions despite hidden movement and slashes")
	await _detour()
	print("Pursuit: ", checks - failures, "/", checks)
	quit(int(failures > 0))
