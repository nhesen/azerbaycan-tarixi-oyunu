extends SceneTree
## Input events between physics ticks, with real scene restarts and no state injection.
const Main = preload("res://main.tscn")
var game
var shots := 0
var swings := 0
var checks := 0
var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _tap(key: Key) -> void:
	for pressed in [true, false]:
		var event := InputEventKey.new()
		event.physical_keycode = key
		event.keycode = key
		event.pressed = pressed
		Input.parse_input_event(event)
		Input.flush_buffered_events()


func _left(pressed: bool) -> void:
	var event := InputEventMouseButton.new()
	event.button_index = MOUSE_BUTTON_LEFT
	event.pressed = pressed
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _ticks(count: int) -> void:
	for i in count:
		await physics_frame


func _feedback(kind: String, _point: Vector3) -> void:
	if kind == "arrow":
		shots += 1
	if kind == "player_swing":
		swings += 1


func _check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
	print("%s %s | ammo=%d shots=%d draw=%.3f swings=%d" % [
		"PASS" if ok else "FAIL", label, game.duel.ammo, shots, game.duel.draw, swings])


func _start() -> void:
	await _ticks(4)
	game = current_scene
	shots = 0
	swings = 0
	game.duel.feedback.connect(_feedback)
	_check(game.state == game.State.INTRO and game.rules.elapsed == 0 and game.duel.ammo == 8
			and game.duel._arrows.is_empty() and game.weapon == 1, "clean intro")
	_tap(KEY_ENTER)
	await _ticks(3)


func _run() -> void:
	game = Main.instantiate()
	root.add_child(game)
	current_scene = game
	await _start()
	_tap(KEY_2)
	_left(true)
	await _ticks(30)
	_check(game.state == game.State.PLAY and game.duel.draw > 0.45, "draw")
	_left(false)
	_left(true)
	_tap(KEY_ESCAPE)
	var paused_at: int = game.rules.elapsed
	await _ticks(3)
	_check(game.state == game.State.PAUSE and game.rules.elapsed == paused_at
			and game.duel.draw == 0.0, "pause cancels pending shot")
	_tap(KEY_ESCAPE)
	await _ticks(6)
	_left(false)
	await _ticks(2)
	_check(game.state == game.State.PLAY and shots == 0 and game.duel.ammo == 8,
			"held button across pause cannot fire")
	_left(true)
	await _ticks(30)
	# Both edges reach the game before another physics step.
	_left(false)
	_left(true)
	await _ticks(1)
	_check(shots == 1 and game.duel.ammo == 7 and game.duel.reload > 0.8
			and not game.duel._arrows.is_empty(), "first release fires immediately")
	await _ticks(5)
	_left(false)
	await _ticks(55)
	_check(shots == 1 and game.duel.ammo == 7 and game.duel.draw == 0.0
			and game.duel.reload == 0.0, "second release during reload costs nothing")

	_tap(KEY_ESCAPE)
	_tap(KEY_R)
	await _start()
	_tap(KEY_2)
	await _ticks(3)
	_tap(KEY_1)
	_left(true)
	_tap(KEY_2)
	await _ticks(6)
	_left(false)
	await _ticks(2)
	_check(game.weapon == 2 and shots == 0 and game.duel.ammo == 8
			and swings == 0, "discard sword input on rapid return to bow")

	_tap(KEY_ESCAPE)
	_tap(KEY_R)
	await _start()
	_left(true)
	_left(false)
	await _ticks(4)
	_check(swings == 1 and game.duel.player_swing > 0, "short sword click")
	_tap(KEY_2)
	_left(true)
	await _ticks(10)
	_tap(KEY_1)
	await _ticks(32)
	_left(false)
	_check(game.weapon == 1 and swings == 1 and game.duel.player_swing == 0.0,
			"abandoned bow input cannot repeat a sword swing")
	print("M1 Baki input %d/%d" % [checks - failures, checks])
	quit(1 if failures else 0)
