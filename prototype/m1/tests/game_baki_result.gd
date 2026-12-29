extends SceneTree
## godot --headless --path . --fixed-fps 60 --script res://tests/game_baki_result.gd
## Launch an arrow during the lethal windup. Only a pause can preserve its flight.
const Main := preload("res://main.tscn")
var failures := 0
var checks := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		printerr("FAIL ", label)


func _send(event: InputEvent) -> void:
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _tap(code: Key) -> void:
	for down in [true, false]:
		var event := InputEventKey.new()
		event.keycode = code
		event.physical_keycode = code
		event.pressed = down
		_send(event)


func _draw(down: bool) -> void:
	var event := InputEventMouseButton.new()
	event.button_index = MOUSE_BUTTON_LEFT
	event.pressed = down
	_send(event)


func _ticks(count: int) -> void:
	for i in count:
		await physics_frame


func _run() -> void:
	var game = Main.instantiate()
	root.add_child(game)
	current_scene = game
	await _ticks(3)
	_tap(KEY_ENTER)
	var duel = game.duel
	for i in 990:
		await physics_frame
		if duel.player_hp == 24 and duel.enemy_swing > 0.0 and duel.enemy_swing < 0.05:
			break
	print("windup tick ", game.rules.elapsed, " HP ", duel.player_hp)
	_check(duel.player_hp == 24 and duel.enemy_swing > 0.0, "lethal windup")
	_tap(KEY_2)
	_draw(true)
	for i in 18:
		if i < 10:
			var motion := InputEventMouseMotion.new()
			motion.screen_relative.y = -30.0
			_send(motion)
		await physics_frame
	_draw(false)
	await _ticks(2)
	_check(duel.ammo == 7 and duel._arrows.size() == 1, "one live shot")
	if duel._arrows.size() != 1:
		quit(1)
		return
	var mesh: MeshInstance3D = duel._arrows[0].mesh
	var at := mesh.global_position
	var launch: int = game.rules.elapsed
	print("in flight tick ", launch, " at ", at)
	_tap(KEY_ESCAPE)
	await _ticks(100)
	_check(game.state == game.State.PAUSE and game.rules.elapsed == launch and duel._arrows.size() == 1
		and is_instance_valid(mesh) and mesh.global_position == at, "pause keeps arrow")
	_tap(KEY_ESCAPE)
	await physics_frame
	_check(game.state == game.State.PLAY and duel._arrows.size() == 1 and is_instance_valid(mesh)
		and mesh.global_position.distance_to(at) > 0.1, "resume moves arrow")
	for i in 20:
		if game.state == game.State.OVER:
			break
		await physics_frame
	var end: int = game.rules.elapsed
	_check(game.state == game.State.OVER and game.rules.result == "loss" and duel.player_hp == 0, "defeat")
	print("loss tick ", end, " active arrows ", duel._arrows.size())
	if is_instance_valid(mesh):
		print("arrow at loss ", mesh.global_position)
	await _ticks(180)
	_check(game.rules.elapsed == end and duel.enemy_hp == 94 and duel.ammo == 7, "frozen result")
	if is_instance_valid(mesh):
		print("after 180 ticks at ", mesh.global_position,
			" in frustum ", game.camera.is_position_in_frustum(mesh.global_position),
			" visible ", mesh.is_visible_in_tree(), " screen ", game.camera.unproject_position(mesh.global_position))
	_check(duel._arrows.is_empty() and not is_instance_valid(mesh), "no lingering arrow on result")
	_tap(KEY_ENTER)
	await _ticks(5)
	game = current_scene
	_check(game.state == game.State.INTRO and game.rules.elapsed == 0 and game.duel.ammo == 8
		and game.duel.player_hp == 140 and game.duel._arrows.is_empty() and not is_instance_valid(mesh), "clean restart")
	print("M1 result %d/%d" % [checks - failures, checks])
	quit(int(failures > 0))
