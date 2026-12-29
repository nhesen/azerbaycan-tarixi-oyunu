extends SceneTree
## godot --headless --path . --fixed-fps 30 --script res://tests/game_baki_gait.gd
## Repeat at 60 and 120. Only render cadence changes. Input times are physics ticks.
const Main := preload("res://main.tscn")
# Same forged shoe centre as qa_hoof_stance. Measure in the live duel.
const SOLE := Vector3(0, -.05445, -.054653)
const FEET := ["FrontLHoof", "FrontRHoof", "HindLHoof", "HindRHoof"]
var game
var failures := 0
var planted := {}
var drift := 0.0


func _initialize() -> void:
	_run.call_deferred()


func _send(event: InputEvent) -> void:
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _key(code: Key, down: bool) -> void:
	var event := InputEventKey.new()
	event.keycode = code
	event.physical_keycode = code
	event.pressed = down
	_send(event)


func _tap(code: Key) -> void:
	_key(code, true)
	_key(code, false)


func _check(ok: bool, label: String) -> void:
	if not ok:
		failures += 1
		printerr("FAIL ", label)


func _contact() -> void:
	var sk: Skeleton3D = game.own.bones
	for foot in FEET:
		var p := sk.global_transform * sk.get_bone_global_pose(sk.find_bone(foot)) * SOLE
		if p.y - game.hero.position.y > .01:
			planted.erase(foot)
		else:
			if not planted.has(foot):
				planted[foot] = p
			var slip := (p - Vector3(planted[foot])).slide(Vector3.UP).length()
			drift = maxf(drift, slip)


func _run() -> void:
	game = Main.instantiate()
	root.add_child(game)
	current_scene = game
	for i in 4:
		await physics_frame
	_tap(KEY_ENTER)
	var hero = game.hero
	var own = game.own
	var forward := 0.0
	var reverse := 0.0
	var mismatch := 0.0
	var onset := -1
	var restarts := 0
	var stopped := true
	var start := Engine.get_process_frames()
	for tick in 443:
		match tick:
			3: _key(KEY_W, true)
			8, 9, 10, 11:
				var turn := InputEventMouseMotion.new()
				turn.screen_relative.x = -25
				_send(turn)
			15: _key(KEY_W, false)
			27: _tap(KEY_F)
			# Approach the stone obliquely. The ending velocity can be a sideways slide.
			70: _key(KEY_A, true)
			77:
				_key(KEY_A, false)
				_key(KEY_W, true)
			189: _key(KEY_W, false)
			241: _key(KEY_S, true)
			341: _key(KEY_S, false)
			395: _tap(KEY_F)
		var prev: Vector3 = hero.position
		var phase: float = own.step
		var last: String = own.horse.name
		await physics_frame
		match tick:
			20: _check(hero.position.z < 6.5 and hero.rotation.y > .2, "walk and turn")
			76: _check(hero.mounted and own.boarding >= 1.0 and hero.rotation.y > .2, "mount and steer")
			230, 390: _check(planted.size() == 4, "four shoes grounded after stop")
			442: _check(not hero.mounted and own.boarding >= 1.0 and game.parked.visible, "dismount")
		if tick < 76 or tick >= 395:
			continue
		_contact()
		var moved: float = (prev - hero.position).dot(hero.global_basis.z)
		var stride := float(own.STRIDES.get(own.horse.name, 0.))
		var animated: float = wrapf(own.step - phase, -.5, .5) * stride
		if absf(moved - animated) > mismatch:
			mismatch = absf(moved - animated)
			onset = tick
		if tick < 189:
			forward += moved
			if hero.is_on_wall() and last == "idle" and own.horse.name == "walk":
				restarts += 1
		if tick >= 241:
			reverse -= moved
		if (tick >= 215 and tick < 241) or tick >= 369:
			stopped = stopped and phase == own.step and own.horse.name == "idle" and absf(moved) < .001
	_check(game.rules.elapsed == 443 and Engine.physics_ticks_per_second == 60, "physics timeline")
	_check(forward > 3. and reverse > 3., "forward and reverse travel")
	_check(stopped and drift < .03, "idle phase and planted shoes")
	# Allow a sub-step dead zone where stopping does not trigger a new walk cycle.
	_check(mismatch < .005, "signed stride disagrees with actual travel")
	_check(restarts == 0, "contact jitter must not relaunch the walk")
	print("Gait ticks=%d process=%d forward=%.4f reverse=%.4f max_error=%.3f mm tick=%d" % [
		game.rules.elapsed, Engine.get_process_frames() - start, forward, reverse, mismatch * 1000., onset])
	print("Gait planted_drift=%.3f mm wall_restarts=%d failures=%d" % [drift * 1000., restarts, failures])
	quit(int(failures > 0))
