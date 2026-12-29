extends SceneTree
## Run after import with godot --headless --fixed-fps 60 --script res://tests/transitions.gd
## Exercise real player inputs and the main controller. Never alter HP, transforms or timers.
const MAIN = preload("res://main.tscn")
var failures := 0


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, what: String) -> void:
	if not ok:
		failures += 1
		push_error(what)


func _tap(key: Key) -> void:
	for down in [true, false]:
		var event := InputEventKey.new()
		event.keycode = key
		event.physical_keycode = key
		event.pressed = down
		Input.parse_input_event(event)
		Input.flush_buffered_events()


func _button(button: MouseButton, down: bool) -> void:
	var event := InputEventMouseButton.new()
	event.button_index = button
	event.pressed = down
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _start():
	var game = MAIN.instantiate()
	root.add_child(game)
	current_scene = game
	for i in 3:
		await physics_frame
	_tap(KEY_ENTER)
	for i in 5:
		await physics_frame
	_check(game.state == game.State.PLAY, "Duel failed to start")
	return game


func _vault(mode: String) -> void:
	var game = await _start()
	_tap(KEY_F)
	var dismount := mode == "dismount_attack"
	if dismount:
		for n in 48:
			await physics_frame
		_check(game.hero.mounted, "Dismount precondition")
		_tap(KEY_F)
	var previous: Vector3 = game.own.rider.global_position
	var peak := 0.
	var acted := false
	for i in 50:
		await physics_frame
		var now: Vector3 = game.own.rider.global_position
		peak = maxf(peak, now.distance_to(previous))
		previous = now
		if i == 2:
			_check(game.own.man_anim.assigned_animation == "mount", mode + " missing mount clip")
			match mode:
				"attack", "dismount_attack":
					_button(MOUSE_BUTTON_LEFT, true)
				"guard":
					_button(MOUSE_BUTTON_RIGHT, true)
				"jump":
					_tap(KEY_SPACE)
		if i == 10:
			_button(MOUSE_BUTTON_LEFT, false)
			_button(MOUSE_BUTTON_RIGHT, false)
		var clip: String = game.own.man_anim.assigned_animation
		match mode:
			"attack":
				acted = acted or clip == "ride_sword"
			"dismount_attack":
				acted = acted or clip == "sword"
			"guard":
				acted = acted or clip == "ride_guard"
			"jump":
				acted = acted or game.own.mount_anim.assigned_animation == "jump"
	_check(acted, mode + " input was lost")
	_check(game.hero.mounted != dismount, mode + " ended in the wrong mount state")
	_check(peak < .24, mode + " rider snapped %.3f m in one tick" % peak)
	print("transition ", mode, " peak displacement %.3f m/tick" % peak)
	game.free()


func _airborne_victory() -> void:
	var game = await _start()
	_tap(KEY_2)
	_button(MOUSE_BUTTON_LEFT, true)
	var shots := 0
	var jump_at := -1
	for i in 400:
		# Correct the shoulder offset while the guard approaches after shot one.
		if shots > 0:
			var offset: Vector3 = game.foe.position - game.hero.position
			var distance := maxf(.53, Vector2(offset.x, offset.z).length())
			var heading := atan2(-offset.x, -offset.z) + asin(.53 / distance)
			var motion := InputEventMouseMotion.new()
			motion.screen_relative.x = clampf(wrapf(game.yaw - heading, -PI, PI) / .0024, -32., 32.)
			Input.parse_input_event(motion)
			Input.flush_buffered_events()
		if shots < 2:
			if game.duel.draw >= .999:
				_button(MOUSE_BUTTON_LEFT, false)
				shots += 1
				if shots == 2:
					jump_at = i + 1
			elif not Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
				_button(MOUSE_BUTTON_LEFT, true)
		if jump_at == i:
			_tap(KEY_SPACE)
		await physics_frame
		if game.state == game.State.OVER:
			break
	_check(game.state == game.State.OVER and game.duel.enemy_hp <= 0, "Expected archery win")
	var height: float = game.hero.position.y
	_check(height > .3 and not game.hero.is_on_floor(), "Final arrow must land during jump")
	var result = game.rules.result
	var elapsed = game.rules.elapsed
	for n in 96:
		await physics_frame
	_check(game.hero.is_on_floor() and absf(game.hero.position.y) < .025, "Midair victory freeze")
	_check(game.state == game.State.OVER and game.rules.result == result, "Result changed")
	_check(game.rules.elapsed == elapsed, "Combat clock continued after victory")
	print("victory altitude %.3f -> %.3f m" % [height, game.hero.position.y])
	game.free()


func _run() -> void:
	for mode in ["attack", "guard", "jump", "dismount_attack"]:
		await _vault(mode)
	await _airborne_victory()
	print("transitions failures=", failures)
	quit(1 if failures else 0)
