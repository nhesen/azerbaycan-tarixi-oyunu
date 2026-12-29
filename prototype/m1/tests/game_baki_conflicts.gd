extends SceneTree
## Same-tick commands in main.tscn. The four temporary walls are test fixtures only.
const Main := preload("res://main.tscn")
var game
var checks := 0
var failures := 0
var horse_errors := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, label: String) -> void:
	checks += 1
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


func _chord(down: bool) -> void:
	_key(KEY_F, down)
	_key(KEY_SPACE, down)
	var event := InputEventMouseButton.new()
	event.button_index = MOUSE_BUTTON_LEFT
	event.pressed = down
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _ticks(count: int) -> void:
	for i in count:
		await physics_frame
		var riding: bool = game.hero.mounted
		if game.own.steed.is_visible_in_tree() != riding or game.parked.steed.is_visible_in_tree() == riding:
			horse_errors += 1


func _start() -> void:
	if is_instance_valid(game):
		game.free()
	game = Main.instantiate()
	root.add_child(game)
	current_scene = game
	await _ticks(3)
	_tap(KEY_ENTER)
	await _ticks(4)
	_check(game.state == game.State.PLAY and game.hero.can_mount(), "ready on foot")


func _pause(early: bool) -> void:
	await _start()
	var elapsed: int = game.rules.elapsed
	var start: Vector3 = game.hero.global_position
	if early:
		_tap(KEY_ESCAPE)
	_chord(true)
	if not early:
		_tap(KEY_ESCAPE)
	await _ticks(4)
	print("Esc %s: paused=%s elapsed_delta=%d swing=%.3f" % ["first" if early else "last",
			game.state == game.State.PAUSE, game.rules.elapsed - elapsed, game.duel.player_swing])
	_check(game.state == game.State.PAUSE and game.rules.elapsed == elapsed,
			"pause must win even if Space arrives after Esc in the same tick")
	if game.state == game.State.PAUSE:
		_tap(KEY_ESCAPE)
	await _ticks(6)
	_chord(false)
	await _ticks(2)
	_check(game.state == game.State.PLAY and not game.hero.mounted and game.hero.is_on_floor()
			and start.distance_to(game.hero.global_position) < .01 and game.duel.player_swing == 0.,
			"held inputs must not execute after resume")
	if not early:
		_tap(KEY_ESCAPE)
		await _ticks(2)
		_tap(KEY_SPACE)
		await _ticks(3)
		_check(game.state == game.State.PLAY and game.hero.is_on_floor(),
				"a later Space still resumes without jumping")


func _wall(offset: Vector3) -> StaticBody3D:
	var wall := StaticBody3D.new()
	var collider := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = Vector3(.5, 1., .5)
	collider.shape = box
	wall.add_child(collider)
	game.add_child(wall)
	wall.global_position = game.hero.to_global(offset + Vector3.UP * .5)
	return wall


func _blocked_exit() -> void:
	await _start()
	_chord(true)
	await _ticks(6)
	_chord(false)
	_check(game.hero.mounted and game.hero.is_on_floor() and game.duel.player_swing == 0.
			and game.own.man_anim.assigned_animation == "mount", "only mount without Esc")
	await _ticks(42)
	_check(game._can_dismount, "free dismount before walls")
	var saddle: Vector3 = game.hero.global_position
	_wall(Vector3.RIGHT * 1.32)
	var left := _wall(Vector3.LEFT * 1.32)
	_wall(Vector3.BACK * 1.85)
	_wall(Vector3.FORWARD * 1.85)
	await _ticks(3)
	_check(not game._can_dismount, "no exit on any side")
	_tap(KEY_F)
	await _ticks(2)
	print("blocked exit: '%s', mounted=%s" % [game.hud.action_hint(), game.hero.mounted])
	_check(game.hero.mounted and game.hero.global_position.distance_to(saddle) < .01
			and game.hud.action_hint() == "Enmək üçün boş yer yoxdur", "blocked F leaves horse in place")
	left.queue_free()
	await _ticks(54)
	_check(game.hero.mounted and game.hud.action_hint().contains("Atdan düş"), "offer fresh F")
	_tap(KEY_F)
	await _ticks(48)
	_check(not game.hero.mounted and game.hero.is_on_floor() and game.own.boarding >= 1.
			and game.hero.global_position.x < saddle.x - 1. and game.horse.global_position.distance_to(saddle) < .01,
			"land on reopened left flank, horse stays put")


func _run() -> void:
	await _pause(false)
	await _pause(true)
	await _blocked_exit()
	_check(horse_errors == 0, "only one visible horse at every step")
	print("M3 conflicts %d/%d horse_errors=%d" % [checks - failures, checks, horse_errors])
	quit(int(failures > 0))
