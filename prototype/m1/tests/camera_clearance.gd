extends SceneTree
## Re-open the camera on the safe arm only, without cutting through the guard.
const Main = preload("res://main.tscn")
const DT := 1.0 / 60
var failures := 0


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, msg: String) -> void:
	print("PASS " if ok else "FAIL ", msg)
	failures += 0 if ok else 1


func _run() -> void:
	var game = Main.instantiate()
	root.add_child(game)
	game.set_physics_process(false)
	game.menu(0)
	game.yaw = 0.0
	game.pitch = 0.0
	for riding in [false, true]:
		for tick in 4:
			await physics_frame
			game.hero.move_tick(DT, Vector2.ZERO, 0.0, false, false, 1.0, false)
		if riding:
			_check(game.hero.toggle_mount(), "mount")
		var pivot: Vector3 = game.hero.pivot()
		var side := .53
		var length := 5.28 if riding else 4.10
		var ray := Vector3(side, 0.0, length).normalized()
		var center: Vector3 = pivot + ray * 2.1
		game.foe.global_position = center - Vector3.UP * 1.2
		await physics_frame
		game._update_camera(DT)
		var reach: float = pivot.distance_to(game.camera.global_position)
		_check(reach < 1.6 and reach > 1.2, "guard limits the arm to %.3f m, mounted=%s" % [reach, riding])
		game.foe.position.x += 5.0
		var largest := 0.0
		for tick in 35:
			await physics_frame
			game._update_camera(DT)
			var new_reach: float = pivot.distance_to(game.camera.global_position)
			largest = maxf(largest, absf(new_reach - reach))
			reach = new_reach
		_check(
			largest < .2 and is_equal_approx(reach, Vector2(side, length).length()),
			"release at most %.3f m/tick with full recovery" % largest
		)
	game.free()
	quit(1 if failures else 0)
