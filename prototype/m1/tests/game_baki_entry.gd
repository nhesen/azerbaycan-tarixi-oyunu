extends SceneTree
## Enter should hand the same gate and character framing to the live camera.
const MAIN := preload("res://main.tscn")
var failed := 0
var checks := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		printerr("FAIL ", label)
		failed += 1


func _key(key: Key, down: bool) -> void:
	var ev := InputEventKey.new()
	ev.keycode = key
	ev.physical_keycode = key
	ev.pressed = down
	Input.parse_input_event(ev)
	Input.flush_buffered_events()


func _run() -> void:
	var game := MAIN.instantiate()
	root.add_child(game)
	current_scene = game
	for i in 4:
		await physics_frame
	var camera: Camera3D = game.camera
	var start := camera.global_transform
	var fov := camera.fov
	var gate := Vector3(0, 2.3, 0)
	var before := camera.unproject_position(gate)
	var size := camera.get_viewport().get_visible_rect().size
	_check(game.has_node("Courtyard/BakuGate/Collision"), "active World scene")
	_check(game.state == game.State.INTRO and game.rules.elapsed == 0, "intro")
	_check(camera.is_position_in_frustum(game.foe.position + Vector3.UP), "guard through portal")
	_check(camera.is_position_in_frustum(game.horse.position + Vector3.UP), "parked horse")
	_check(camera.is_position_in_frustum(gate) and absf(before.x / size.x - .5) < .10, "gate centred")
	_key(KEY_ENTER,true)
	_key(KEY_ENTER,false)
	await physics_frame
	var after := camera.unproject_position(gate)
	var distance := camera.global_position.distance_to(start.origin)
	var angle := rad_to_deg(start.basis.z.angle_to(camera.global_basis.z))
	var shift := before.distance_to(after) / size.y
	print("Enter step %.4f m, %.3f deg, FOV %.2f -> %.2f, portal shift %.3f heights" %
		[distance, angle, fov, camera.fov, shift])
	_check(game.state == game.State.PLAY and game.rules.elapsed == 1, "no delayed start")
	_check(distance < .03, "camera translation")
	_check(angle < .1 and absf(fov - camera.fov) < .1, "view direction and field")
	_check(shift < .01, "portal continuity")
	var motion := InputEventMouseMotion.new()
	motion.screen_relative = Vector2(8., -5.)
	Input.parse_input_event(motion)
	Input.flush_buffered_events()
	_key(KEY_W,true)
	await physics_frame
	_key(KEY_W,false)
	print("window ", game.get_window().size, " look ", camera.rotation," vs input ",game.pitch," ",game.yaw)
	_check(is_equal_approx(camera.rotation.y,-.0192) and is_equal_approx(camera.rotation.x,-.0415),
		"first mouse input without added easing")
	_check(game.hero.velocity.z < 0., "movement in first live step after input")
	print("M2 entry %d/%d" % [checks - failed, checks])
	quit(int(failed > 0))
