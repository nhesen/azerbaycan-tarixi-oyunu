extends SceneTree
## godot --headless --path . --fixed-fps 60 --script tests/balance_test.gd
## Each run starts in the shipped scene. Only keyboard and mouse events drive play.
const Scene := preload("res://main.tscn")
const HZ := 60
var game
var events: Dictionary
var actions: Dictionary
var first_swing: int
var first_hit: int
var min_stamina: float
var checks := 0
var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		push_error("Balance: " + label)


func _key(code: Key, down: bool) -> void:
	if Input.is_physical_key_pressed(code) == down:
		return
	var event := InputEventKey.new()
	event.physical_keycode = code
	event.keycode = code
	event.pressed = down
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _tap(code: Key) -> void:
	_key(code, true)
	_key(code, false)


func _button(code: MouseButton, down: bool) -> void:
	if Input.is_mouse_button_pressed(code) == down:
		return
	var event := InputEventMouseButton.new()
	event.button_index = code
	event.pressed = down
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _face_foe(shoulder := false) -> void:
	var offset: Vector3 = game.foe.position - game.hero.position
	var heading := atan2(-offset.x, -offset.z)
	if shoulder:
		# Centre the over-the-shoulder reticle on the currently visible guard.
		heading += asin(0.53 / maxf(0.53, Vector2(offset.x, offset.z).length()))
	var turn := wrapf(game.yaw - heading, -PI, PI)
	var event := InputEventMouseMotion.new()
	event.screen_relative.x = clampf(turn / 0.0024, -32.0, 32.0)
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _event(kind: String, at: Vector3) -> void:
	if kind == "block":
		var player_guard := at.distance_to(game.hero.position) < at.distance_to(game.foe.position)
		kind = "player_block" if player_guard else "enemy_block"
	events[kind] = events.get(kind, 0) + 1
	if kind == "enemy_swing" and first_swing == 0:
		first_swing = game.rules.elapsed + 1
	if kind in ["player_hit", "player_block"] and first_hit == 0:
		first_hit = game.rules.elapsed + 1


func _controls(plan: String, t: int) -> void:
	var duel = game.duel
	var distance: float = game.hero.position.distance_to(game.foe.position)
	match plan:
		"open flank":
			_key(KEY_W, t < 100)
			_button(MOUSE_BUTTON_RIGHT, true)
		"fixed guard":
			_button(MOUSE_BUTTON_RIGHT, true)
		"rush":
			_face_foe()
			_key(KEY_W, distance > 1.5)
			_button(MOUSE_BUTTON_LEFT, distance < 3.0)
		"guard":
			_face_foe()
			_button(MOUSE_BUTTON_RIGHT, duel.enemy_swing >= 0.2)
		"sword":
			# Step in, guard a visible swing, then attack on recovery. Pursue a retreat.
			_face_foe()
			_key(KEY_W, distance > 1.5)
			var guard: bool = duel.enemy_swing > 0.12 and duel.enemy_swing < 0.55
			_button(MOUSE_BUTTON_RIGHT, guard)
			_button(MOUSE_BUTTON_LEFT, not guard and distance < 2.15 and duel.player_swing == 0.0)
		"bow", "fixed bow":
			if plan == "bow" and events.get("arrow", 0) > 0:
				_face_foe(true)
			if t == 0:
				_tap(KEY_2)
			_button(MOUSE_BUTTON_LEFT, duel.draw < 0.999 and events.get("arrow", 0) < 2)
		"rider":
			if t == 0:
				_tap(KEY_F)
			# Turn slightly on approach. Once the wounded guard flees, ride after him.
			var chase: bool = events.get("enemy_hit", 0) >= 2
			var local: Vector3 = game.hero.to_local(game.foe.position)
			_key(KEY_D, (t > 0 and t <= 4) or (chase and local.x > 0.14))
			_key(KEY_A, chase and local.x < -0.14)
			_key(KEY_W, t < 52 or (chase and distance > 2.3))
			_button(MOUSE_BUTTON_LEFT, distance < 2.95)
		"wall":
			# Sprint right until the tower separates the fighters, then shoot at stone.
			_key(KEY_SHIFT, t < 78)
			_key(KEY_D, t < 78)
			if t == 78:
				_tap(KEY_2)
			if t >= 78:
				_face_foe()
				_button(MOUSE_BUTTON_LEFT, t < 138)


func _trial(plan: String, seconds: int) -> void:
	game = Scene.instantiate()
	root.add_child(game)
	current_scene = game
	events = {}
	actions = {}
	first_swing = 0
	first_hit = 0
	min_stamina = 1.0
	game.duel.feedback.connect(_event)
	await physics_frame
	_tap(KEY_ENTER)
	var duel = game.duel
	var fair := true
	for t in seconds * HZ:
		_controls(plan, t)
		await physics_frame
		actions[duel.enemy_action] = true
		min_stamina = minf(min_stamina, duel.enemy_stamina)
		fair = fair and duel.enemy_stamina >= 0.0 and duel.enemy_stamina <= 1.0
		fair = fair and not (duel.enemy_block and duel.enemy_swing > 0.0)
		if game.rules.result != "":
			break
	_check(fair, plan + " legal stance and stamina")
	print("%s %s %.2fs hp %d/%d first enemy swing/contact (ticks) %d/%d min stamina %.2f %s %s" % [
		plan, game.rules.result if game.rules.result else "playing", game.rules.elapsed / float(HZ),
		duel.player_hp, duel.enemy_hp, first_swing, first_hit, min_stamina, actions.keys(), events])
	match plan:
		"idle":
			_check(game.rules.result == "loss" and duel.enemy_hp == duel.ENEMY_MAX, "idle loss")
			_check(first_swing > 0 and first_hit - first_swing >= 18, "visible warning before hit")
			_check(actions.has("approach") and actions.has("attack") and min_stamina < 1.0, "active opponent")
		"guard":
			_check(events.has("player_block") and duel.player_hp == duel.PLAYER_MAX, "reactive frontal guard")
		"open flank":
			_check(actions.has("circle") and events.has("player_hit"), "exploit open flank")
		"fixed guard":
			_check(actions.has("circle") and events.has("player_hit"), "flank beside parked horse")
		"rush":
			_check(events.has("enemy_block") and actions.has("counter"), "punish an early swing")
		"sword":
			_check(game.rules.result == "win" and events.has("player_block"), "guard and sword victory")
		"fixed bow":
			_check(actions.has("sidestep"), "react to repeated visible draw")
			_check(events.get("arrow", 0) == 2 and events.get("enemy_hit", 0) == 1, "same aim misses after dodge")
		"bow":
			_check(events.get("arrow", 0) == 2 and duel.ammo == duel.QUIVER - 2, "two shots")
			_check(game.rules.result == "win" and events.get("enemy_hit", 0) == 2, "bow victory")
		"rider":
			_check(game.hero.mounted and events.has("enemy_hit"), "mounted sword contact")
			_check(actions.has("retreat") and game.rules.result == "win", "mounted pursuit")
		"wall":
			_check(actions.has("search") and not duel.enemy_aware, "lost sight behind wall")
			_check(events.get("stone", 0) == 1 and duel.ammo == duel.QUIVER - 1, "wall stops arrow")
			_check(duel.enemy_hp == duel.ENEMY_MAX and duel.player_hp == duel.PLAYER_MAX, "cover")
	for code in [KEY_A, KEY_D, KEY_W, KEY_SHIFT]:
		_key(code, false)
	_button(MOUSE_BUTTON_LEFT, false)
	_button(MOUSE_BUTTON_RIGHT, false)
	game.free()


func _run() -> void:
	await _trial("idle", 20)
	await _trial("guard", 8)
	await _trial("fixed guard", 12)
	await _trial("open flank", 10)
	await _trial("rush", 12)
	await _trial("sword", 15)
	await _trial("fixed bow", 5)
	await _trial("bow", 5)
	await _trial("rider", 12)
	await _trial("wall", 3)
	print("Balance %d/%d" % [checks - failures, checks])
	quit(int(failures > 0))
