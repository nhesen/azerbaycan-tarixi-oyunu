extends SceneTree
## godot --headless --fixed-fps 60 --path . --script res://tests/motor_test.gd

const Motor := preload("res://game/motor.gd")
const DT := 1.0 / 60.0

var rider := Motor.new()
var horse := StaticBody3D.new()
var failures := 0
var checks := 0


func _check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		push_error("Motor test: " + label)


func _wall(at: Vector3, size: Vector3) -> StaticBody3D:
	var body := StaticBody3D.new()
	var collision := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = size
	collision.shape = box
	body.position = at
	body.add_child(collision)
	root.add_child(body)
	return body


func _move(steps: int, axes := Vector2.ZERO, sprint := false, jump := false) -> void:
	for i in steps:
		await physics_frame
		rider.move_tick(DT, axes, 0.0, sprint, jump and i == 0, 1.0, false)


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	_wall(Vector3(0, -0.5, 0), Vector3(50, 1, 50))
	root.add_child(rider)
	horse.position = Vector3(1.6, 0, 0)
	root.add_child(horse)
	rider.bind_horse(horse)
	await _move(5)
	_check(rider.is_on_floor() and rider.can_mount(), "spawn on ground near horse")
	var eye := rider.camera_position(0, 0, 4, 0.6)
	_check(eye.is_equal_approx(rider.pivot() + Vector3(0.6, 0, 4)), "free shoulder")
	var wall := _wall(Vector3(0.4, 1.5, 2), Vector3(0.28, 3, 0.08))
	await _move(2)
	eye = rider.camera_position(0, 0, 4, 0.6)
	_check(eye.z > 1.0 and eye.z < 1.85, "off-centre wall stops shoulder")
	eye = rider.camera_position(0, 1.0, 4, 0.6)
	_check(eye.y > 0.15, "orbit above ground")
	wall.queue_free()
	var divider := _wall(Vector3(0.75, 1.5, 0), Vector3(0.1, 3, 4))
	await _move(3)
	_check(not rider.toggle_mount(), "cannot mount through stone")
	divider.queue_free()
	var roof := _wall(Vector3(1.6, 2.25, 0), Vector3(1.8, 0.2, 3))
	await _move(3)
	_check(not rider.can_mount(), "low beam prevents mounting")
	roof.queue_free()
	await _move(3)
	_check(rider.toggle_mount() and rider.mounted and horse.collision_layer == 0, "mount")
	await _move(3)
	var right := _wall(Vector3(2.85, 1.5, 0), Vector3(0.4, 3, 3))
	var left := _wall(Vector3(0.35, 1.5, 0), Vector3(0.4, 3, 3))
	var front := _wall(Vector3(1.6, 1.5, -1.75), Vector3(2.4, 3, 0.2))
	var back := _wall(Vector3(1.6, 1.5, 1.75), Vector3(2.4, 3, 0.2))
	await _move(2)
	_check(not rider.toggle_mount() and rider.mounted, "no free dismount")
	left.queue_free()
	await _move(3)
	_check(rider.toggle_mount() and rider.position.x < 0.5 and horse.collision_layer == 4, "free left flank")
	right.queue_free()
	front.queue_free()
	back.queue_free()
	await _move(12, Vector2.RIGHT)
	_check(rider.position.x < 0.65, "parked horse blocks movement")
	_check(rider.toggle_mount(), "remount")
	await _move(36, Vector2.UP)
	_check(rider.velocity.z < -2.7 and rider.velocity.z > -3.2, "gradual acceleration")
	_check(not rider.toggle_mount(), "no dismount at speed")
	await _move(50, Vector2.UP)
	_check(absf(rider.velocity.z + 5.9) < 0.01, "trot")
	await _move(48, Vector2.UP, true)
	_check(rider.velocity.z < -9.5, "gallop")
	await _move(12, Vector2(1, -1), true)
	_check(rider.velocity.x > 0.5 and rider.rotation.y < 0, "steer right")
	await _move(80)
	_check(rider.velocity.length() < 0.1, "stop")
	await _move(12, Vector2.ZERO, false, true)
	_check(rider.position.y > 0.5 and not rider.toggle_mount(), "mounted jump")
	await _move(55)
	_check(rider.toggle_mount(), "dismount after landing")
	await _move(45, Vector2.UP)
	_check(absf(rider.velocity.z + 3.45) < 0.01 and not rider.can_mount(), "walk and leave horse")
	await _move(20, Vector2.UP, true)
	_check(rider.velocity.z < -5, "sprint")
	await _move(10, Vector2.ZERO, false, true)
	_check(rider.position.y > 0.45, "jump on foot")
	await _move(55)
	rider.global_position = Vector3(0, 0.03, 0)
	rider.rotation = Vector3.ZERO
	rider.velocity = Vector3.ZERO
	horse.global_position = Vector3(1.6, 0, 0)
	horse.rotation = Vector3.ZERO
	await _move(4)
	var rail := _wall(Vector3(1.6, 1.5, -8), Vector3(8, 3, 0.04))
	_check(rider.toggle_mount(), "mount for wall run")
	await _move(150, Vector2.UP, true)
	_check(rider.position.z > -6.84 and rider.position.z < -6.70, "thin wall stops gallop at muzzle")
	_check(rider.toggle_mount(), "can dismount after wall stop")
	rail.queue_free()
	await _move(3)
	var p := rider.global_position
	for i in 48:
		await physics_frame
		rider.move_tick(DT, Vector2.UP, -PI * 0.5, false, false, 1.0, true)
	_check(rider.global_position.x > p.x + 2.0 and absf(rider.rotation.y + PI * 0.5) < 0.001, "camera-relative aim and movement")
	for i in 24:
		await physics_frame
		rider.move_tick(DT, Vector2(1, -1), -PI * 0.5, false, false, 0.48, true)
	_check(absf(rider.velocity.length() - 3.45 * 0.48) < 0.03, "shield pace and no diagonal boost")
	print("Motor: ", checks - failures, "/", checks)
	quit(1 if failures else 0)
