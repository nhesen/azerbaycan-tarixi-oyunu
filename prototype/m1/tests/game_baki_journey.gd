extends SceneTree
## godot --headless --path . --fixed-fps 60 --script res://tests/game_baki_journey.gd
## A single match. Drive the scene through the input queue, including restart.
const Main := preload("res://main.tscn")
var game
var checks := 0
var failures := 0
var events := {}


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		printerr("FAIL ", label, " at tick ", game.rules.elapsed)


func _send(event: InputEvent) -> void:
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _key(code: Key, down: bool) -> void:
	if Input.is_physical_key_pressed(code) == down:
		return
	var event := InputEventKey.new()
	event.keycode = code
	event.physical_keycode = code
	event.pressed = down
	_send(event)


func _tap(code: Key) -> void:
	_key(code, true)
	_key(code, false)


func _button(code: MouseButton, down: bool) -> void:
	var event := InputEventMouseButton.new()
	event.button_index = code
	event.pressed = down
	_send(event)


func _look(dx: float) -> void:
	var event := InputEventMouseMotion.new()
	event.screen_relative.x = dx
	_send(event)


func _track(bow := false) -> void:
	var delta: Vector3 = game.foe.position - game.hero.position
	var heading := atan2(-delta.x, -delta.z)
	if bow:
		heading += asin(0.53 / maxf(0.53, Vector2(delta.x, delta.z).length()))
	_look(clampf(wrapf(game.yaw - heading, -PI, PI) / 0.0024, -32.0, 32.0))


func _ticks(count: int) -> void:
	for i in count:
		await physics_frame


func _contact(kind: String, at: Vector3) -> void:
	if kind == "block":
		kind = "shield" if at.distance_to(game.hero.position) < at.distance_to(game.foe.position) else "guard"
	events[kind] = events.get(kind, 0) + 1
	if kind in ["shield", "enemy_hit", "arrow"]:
		print("tick ", game.rules.elapsed + 1, " ", kind)


func _ride() -> void:
	var hero = game.hero
	var spawn: Vector3 = hero.position
	_key(KEY_W, true)
	_key(KEY_SHIFT, true)
	await _ticks(12)
	_key(KEY_W, false)
	_key(KEY_SHIFT, false)
	_check(hero.position.z < spawn.z - 0.4 and hero.velocity.length() > 4.0, "run")
	_key(KEY_A, true)
	await _ticks(10)
	_key(KEY_A, false)
	_look(30)
	_look(30)
	await _ticks(2)
	_check(hero.position.x < spawn.x - 0.1 and game.camera.rotation.y < -0.1, "strafe and look")
	print("tick ", game.rules.elapsed, " on foot ", hero.position)
	_tap(KEY_F)
	await _ticks(2)
	_check(hero.mounted and not game.parked.visible, "mount")
	_key(KEY_D, true)
	await _ticks(11)
	_key(KEY_D, false)
	var right: float = hero.rotation.y
	_key(KEY_W, true)
	_key(KEY_SHIFT, true)
	_key(KEY_A, true)
	await _ticks(2)
	_key(KEY_A, false)
	_check(right < -0.3 and hero.rotation.y > right, "steer")
	var peak := 0.0
	for i in 145:
		if i == 95:
			print("moving at %.2f m/s, hint '%s'" % [hero.velocity.length(), game.hud.action_hint()])
			_check(game.hud.action_hint().find("Atdan düş") == -1, "no unusable F prompt")
			_tap(KEY_F)
		await physics_frame
		peak = maxf(peak, hero.velocity.length())
		if i == 95:
			_check(hero.mounted and hero.velocity.length() > 6.2, "no dismount at speed")
			_check(game.hud.action_hint() == "Əvvəl atı saxla", "explain unsafe speed")
		if hero.position.z < -1.2:
			break
	_key(KEY_W, false)
	_key(KEY_SHIFT, false)
	_check(hero.mounted and hero.position.z < -1.2 and peak > 6.2, "gallop through gate")
	print("tick %d gate %s, peak %.2f m/s" % [game.rules.elapsed, hero.position, peak])
	_key(KEY_S, true)
	for i in 70:
		await physics_frame
		if hero.velocity.length() < 0.2:
			break
	_key(KEY_S, false)
	await _ticks(5)
	_check(hero.velocity.length() < 0.1 and hero.mounted, "brake")
	_check(game.hud.action_hint().begins_with("F") and game.hud.action_hint().contains("Atdan düş"),
		"offer dismount after braking")
	_tap(KEY_F)
	await _ticks(3)
	_check(not hero.mounted and game.parked.visible and hero.is_on_floor(), "dismount")
	print("tick ", game.rules.elapsed, " dismounted ", hero.position)


func _fight() -> void:
	var hero = game.hero
	var duel = game.duel
	# Walk back towards the guard and strafe into his view.
	_button(MOUSE_BUTTON_RIGHT, true)
	for i in 370:
		_key(KEY_W, hero.position.distance_to(game.foe.position) > 1.65)
		_key(KEY_A, i >= 125 and i < 196)
		_track()
		await physics_frame
		if events.has("shield"):
			break
	_key(KEY_W, false)
	_key(KEY_A, false)
	_check(duel.player_block and events.has("shield") and duel.player_hp == 140, "shield stops a strike")
	_button(MOUSE_BUTTON_RIGHT, false)
	_button(MOUSE_BUTTON_LEFT, true)
	await physics_frame
	_button(MOUSE_BUTTON_LEFT, false)
	await _ticks(39)
	_check(events.get("player_swing", 0) == 1 and events.get("enemy_hit", 0) == 1
		and duel.enemy_hp == 65, "one sword strike")
	_tap(KEY_2)
	_button(MOUSE_BUTTON_LEFT, true)
	for i in 28:
		_track(true)
		await physics_frame
	_check(game.weapon == 2 and duel.draw > 0.4, "bow draw")
	_button(MOUSE_BUTTON_RIGHT, true)
	await _ticks(3)
	_button(MOUSE_BUTTON_RIGHT, false)
	await _ticks(6)
	_check(duel.draw == 0.0 and duel.ammo == 8, "held left must not resume a cancelled draw")
	_button(MOUSE_BUTTON_LEFT, false)
	await _ticks(2)
	_check(duel.draw == 0.0 and duel.ammo == 8 and not events.has("arrow"), "cancel")
	_button(MOUSE_BUTTON_LEFT, true)
	for i in 60:
		_track(true)
		await physics_frame
	_button(MOUSE_BUTTON_LEFT, false)
	await _ticks(2)
	_check(duel.ammo == 7 and events.get("arrow", 0) == 1 and duel._arrows.size() == 1, "one arrow")
	# Pause in flight. Damage must wait for the next live simulation step.
	var tip: Vector3 = duel._arrows[0].tip if duel._arrows.size() == 1 else Vector3.ZERO
	_tap(KEY_ESCAPE)
	var stamp: int = game.rules.elapsed
	var before: Vector3 = game.foe.position
	await _ticks(30)
	_check(game.state == game.State.PAUSE and game.rules.elapsed == stamp
		and game.foe.position == before, "pause")
	_check(duel._arrows.size() == 1 and duel._arrows[0].tip == tip and duel.enemy_hp == 65, "frozen arrow")
	_tap(KEY_ESCAPE)
	await _ticks(18)
	_check(game.state == game.State.PLAY and game.rules.elapsed == stamp + 18 and duel.ammo == 7, "resume")
	_check(duel._arrows.is_empty() and events.get("enemy_hit", 0) == 2 and duel.enemy_hp == 1, "arrow hit once")
	_tap(KEY_1)
	_button(MOUSE_BUTTON_LEFT, true)
	for i in 450:
		_track()
		_key(KEY_W, hero.position.distance_to(game.foe.position) > 1.5)
		await physics_frame
		if game.state == game.State.OVER:
			break
	_key(KEY_W, false)
	_button(MOUSE_BUTTON_LEFT, false)
	_check(game.state == game.State.OVER and game.rules.result == "win"
		and duel.enemy_hp == 0 and duel.player_hp > 0, "victory")
	print("tick %d result %s, HP %d/%d, ammo %d" % [
		game.rules.elapsed, game.rules.result, duel.player_hp, duel.enemy_hp, duel.ammo])


func _run() -> void:
	game = Main.instantiate()
	root.add_child(game)
	current_scene = game
	game.duel.feedback.connect(_contact)
	await _ticks(3)
	_check(game.state == game.State.INTRO and game.rules.elapsed == 0, "intro")
	_tap(KEY_ENTER)
	await _ticks(2)
	_check(game.state == game.State.PLAY and game.hero.is_on_floor(), "start")
	await _ride()
	await _fight()
	var final_tick: int = game.rules.elapsed
	await _ticks(20)
	_check(game.rules.elapsed == final_tick and game.hud.buttons[0].is_visible_in_tree(), "result menu")
	_tap(KEY_ENTER)
	await _ticks(5)
	game = current_scene
	_check(game.state == game.State.INTRO and game.rules.elapsed == 0 and game.rules.result == "", "restart")
	_check(game.weapon == 1 and not game.hero.mounted and game.duel.ammo == 8
		and game.duel.player_hp == 140 and game.duel.enemy_hp == 94, "reset")
	_tap(KEY_ENTER)
	await _ticks(3)
	_check(game.state == game.State.PLAY and game.rules.elapsed > 0, "second duel")
	print("M1 journey %d/%d" % [checks - failures, checks])
	quit(int(failures > 0))
