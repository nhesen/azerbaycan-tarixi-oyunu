extends SceneTree
## Compare shield vs sprint across a real loss and reload of the shipped duel.
const MAIN = preload("res://main.tscn")
const OPEN := 36
const DELAY := 12
var checks := 0
var failures := 0


func _initialize() -> void:
	call_deferred("_run")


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


func _stimulus(guard: bool, down: bool) -> void:
	if guard:
		var event := InputEventMouseButton.new()
		event.button_index = MOUSE_BUTTON_RIGHT
		event.pressed = down
		Input.parse_input_event(event)
		Input.flush_buffered_events()
	else:
		_key(KEY_SHIFT, down)
		_key(KEY_W, down)


func _trial(game, guard: bool) -> Array:
	var wall := StaticBody3D.new()
	var hit := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(6, 5, 0.2)
	hit.shape = shape
	wall.add_child(hit)
	wall.position = Vector3(0, 2.5, 0)
	game.add_child(wall)
	await physics_frame
	await physics_frame
	var duel = game.duel
	var ai = duel._ai
	_check(ai.steering.brain == ai.brain and ai.sight.mask == 3 and ai.sight.radius == 22.0
		and is_equal_approx(ai.brain.memory.latency, 0.20), "live sight and steering")
	var start: Vector3 = game.hero.position
	game.menu(0)
	_stimulus(guard, true)
	var trace := []
	var first := -1
	var last := ""
	for i in OPEN + DELAY + 12:
		if i == OPEN:
			_check(duel.player_block if guard else game.hero.position.z < start.z - 1.0,
				"shield or forward motion behind gate")
			wall.free()
		await physics_frame
		var m = ai.brain.memory
		if i < OPEN + DELAY:
			trace.append([duel.enemy_action, duel.enemy_block, duel.enemy_swing, duel.enemy_aware,
				duel.enemy_stamina, game.foe.transform, m.known, m.pose, m.point, m.attacks, m.guarding])
		if first < 0 and (m.known or duel.enemy_action != "idle"):
			first = i
		if last != duel.enemy_action:
			last = duel.enemy_action
			var age: float = i / 60.0 - m._last_seen if m.known else -1.0
			var distance: float = game.foe.position.distance_to(m.point) if m.known else -1.0
			print("shield=", guard, " tick=", i, " action=", last, " pose=", m.pose,
				" goal=", m.point, " distance_m=%.3f age_s=%.3f" % [distance, age])
	_stimulus(guard, false)
	_check(first == OPEN + DELAY and last == "approach" and duel.enemy_aware,
		"first sight and active pursuit after delay")
	_check(ai.brain.memory.pose == ("guard" if guard else "")
		and (ai.brain.memory.guarding > 0.0) == guard, "visible cue distinguishes players")
	return trace


func _run() -> void:
	var game = MAIN.instantiate()
	root.add_child(game)
	current_scene = game
	var shield := await _trial(game, true)
	for i in 1050:
		if game.state == game.State.OVER:
			break
		await physics_frame
	var old = game.duel._ai.brain
	_check(game.rules.result == "loss" and old.memory.known and not old.memory._queue.is_empty(),
		"loss with live contact and observations pending")
	_key(KEY_ENTER, true)
	_key(KEY_ENTER, false)
	await scene_changed
	game = current_scene
	var fresh = game.duel._ai.brain
	var m = fresh.memory
	_check(fresh != old and game.state == game.State.INTRO and game.rules.elapsed == 0
		and not m.known and not m.visible and m._queue.is_empty() and m._time == 0.0
		and m.attacks == 0.0 and m.guarding == 0.0 and m.point == Vector3.ZERO,
		"Enter on result creates a fresh guard")
	var run := await _trial(game, false)
	_check(run.size() == OPEN + DELAY and shield == run, "hidden decisions and transforms match")
	print("AI scene traces=", run.size(), " identical=", shield == run, " failures=", failures)
	if failures == 0:
		print("M1 AI SCENE PASS ", checks)
	quit(1 if failures else 0)
