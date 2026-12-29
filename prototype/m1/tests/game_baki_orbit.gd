extends SceneTree
## Real mouse orbits. F must not discard an active look or the first new delta.
const Main := preload("res://main.tscn")
var game
var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _tap(key: Key) -> void:
	for down in [true,false]:
		var e := InputEventKey.new()
		e.physical_keycode = key
		e.keycode = key
		e.pressed = down
		Input.parse_input_event(e)
		Input.flush_buffered_events()


func _pan(angle: float) -> void:
	var event := InputEventMouseMotion.new()
	event.screen_relative = Vector2(wrapf(game.yaw-angle,-PI,PI)/.0024,(game.pitch+.19)/.0021)
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _check(ok: bool, label: String) -> void:
	if not ok:
		failures += 1
		printerr("FAIL ",label)


func _flank(angle: float, idle := false) -> void:
	game = Main.instantiate()
	root.add_child(game)
	current_scene = game
	for tick in 4: await physics_frame
	_tap(KEY_ENTER)
	_pan(0.)
	await physics_frame
	_pan(angle)
	await physics_frame
	for ride in [true,false]:
		_pan(angle)
		await physics_frame
		if idle:
			for tick in 80: await physics_frame
		var old: Vector3 = game.camera.global_position
		var aim := angle
		var error := 0.
		var peak := 0.
		var lost := 0
		var crossings := 0
		_tap(KEY_F)
		for i in 46:
			if i==12:
				aim += .026
				var delta := InputEventMouseMotion.new()
				delta.screen_relative.x = -.026/.0024
				Input.parse_input_event(delta)
				Input.flush_buffered_events()
			await physics_frame
			var now: Vector3 = game.camera.global_position
			peak = maxf(peak, now.distance_to(old))
			if not game.hero.lens_clear(old,now): crossings += 1
			old = now
			var facing: Vector3 = -game.camera.global_basis.z
			error = maxf(error,absf(angle_difference(aim,atan2(-facing.x,-facing.z))))
			var chest: Vector3 = game.own.last_world.origin + Vector3.UP * 1.14
			if not game.own.visible or not game.camera.is_position_in_frustum(chest): lost += 1
		print("side %.2f ride=%s error %.3f deg step %.3f m lost %d crossings %d" % [
				angle,ride,rad_to_deg(error),peak,lost,crossings])
		_check(game.hero.mounted==ride and game.own.boarding>=1., "finish transfer")
		_check(error < .002,"retain current mouse view during transfer")
		_check(lost==0 and crossings==0,"rider in frame and clear lens")
		_check(peak<.4,"smooth transfer from side view")
	game.free()


func _run() -> void:
	for angle in [1.42,-1.42,3.08]:
		await _flank(angle)
	await _flank(1.42,true)
	print("M3 orbit failures ",failures)
	quit(int(failures>0))
