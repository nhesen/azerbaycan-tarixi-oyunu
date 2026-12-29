extends SceneTree
## godot --headless --path . --fixed-fps 60 --script tests/navigation_test.gd

const Navigator = preload("res://game/navigation.gd")
const Courtyard = preload("res://game/courtyard.gd")
const Motor = preload("res://game/motor.gd")
const DT := 1.0 / 60.0
const SPEED := 3.1
var guard := CharacterBody3D.new()
var nav := Navigator.new()
var failures := 0
var checks := 0
var invalid_velocity := false


func _check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		push_error("Navigation: " + label + " at " + str(guard.position))


func _wall(x: float, z: float, width: float, depth: float) -> StaticBody3D:
	var body := StaticBody3D.new()
	var collision := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = Vector3(width, 2.4, depth)
	collision.shape = box
	body.position = Vector3(x, 1.2, z)
	body.add_child(collision)
	root.add_child(body)
	return body


func _step(goal: Vector3) -> void:
	await physics_frame
	var velocity := nav.steer(guard, goal, SPEED, DT)
	if not velocity.is_finite() or velocity.y != 0.0 or velocity.length() > SPEED + 0.001:
		invalid_velocity = true
	guard.velocity = velocity + Vector3.DOWN * 0.5
	guard.move_and_slide()


func _place(x: float, z: float) -> void:
	guard.position = Vector3(x, 0.001, z)
	guard.velocity = Vector3.ZERO
	nav.reset()
	await physics_frame


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var arena := Courtyard.new()
	root.add_child(arena)
	arena.build()
	var collision := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.39
	capsule.height = 1.84
	collision.shape = capsule
	collision.position.y = 0.92
	guard.add_child(collision)
	guard.collision_layer = 2
	guard.collision_mask = 7
	root.add_child(guard)

	# The towers and gate pillars obstruct a straight approach on both sides.
	await _place(9, 5)
	var target := Vector3(8, 0, -5)
	var passed := false
	for i in 540:
		await _step(target)
		if absf(guard.position.z) < 0.05 and absf(guard.position.x) < 1.22:
			passed = true
		if guard.position.distance_to(target) < 0.1:
			break
	_check(passed and guard.position.distance_to(target) < 0.1, "cross the real gate off axis")

	# Feed a moving *reported* point directly to the planner. A stream of
	# fresh goals should not starve the route search on a long detour.
	await _place(12, 4)
	for i in 490:
		target = Vector3(8 + 4 * sin(i * DT * 2.625), 0, -5)
		await _step(target)
		if guard.position.z < -2:
			break
	_check(guard.position.z < -2, "moving reports still allow progress through the gate")

	# A U forces an initial move away from the target. Once a route is in
	# use, close its chosen flank. The guard must backtrack around the U.
	var walls := [_wall(0, 5, 4.2, 0.2), _wall(-2, 8, 0.2, 6), _wall(2, 8, 0.2, 6)]
	# Start and end 7 mm inside contact tolerance on opposite faces. A
	# sweep from an initial overlap alone can miss that wall entirely.
	await _place(0, 5.483)
	target = Vector3(0, 0, 4.517)
	var flank := 0.0
	var reversed := false
	for i in 620:
		await _step(target)
		if flank == 0 and absf(guard.position.x) > 2 and guard.position.z > 11.35:
			flank = signf(guard.position.x)
			walls.append(_wall(flank * 8, 8, 12, 0.15))
		if guard.position.x * flank < -2.45:
			reversed = true
		if guard.position.distance_to(target) < 0.1:
			break
	_check(flank != 0 and reversed, "exit the U and switch sides after a route is blocked")
	_check(guard.position.distance_to(target) < 0.1, "reach the target after backtracking")
	for wall in walls:
		wall.queue_free()

	# Use the two actual horse capsules. The horizontal barrel is longer
	# than the upright body, and both vanish from mask 4 when mounted.
	var hero := Motor.new()
	var horse := StaticBody3D.new()
	root.add_child(hero)
	root.add_child(horse)
	hero.bind_horse(horse)
	horse.position = Vector3(0, 0, 8)
	hero.position = Vector3(2, 0, 12)
	await _place(-4, 8)
	target = Vector3(4, 0, 8)
	_check(nav.steer(guard, horse.position, SPEED, DT) == Vector3.ZERO,
		"do not pursue a point buried inside solid geometry")
	var detour := 0.0
	for i in 225:
		await _step(target)
		detour = maxf(detour, absf(guard.position.z - 8))
		if guard.position.distance_to(target) < 0.1:
			break
	_check(detour > 1.54 and guard.position.distance_to(target) < 0.1, "pass the parked horse")
	await _place(-4, 8)
	horse.collision_layer = 0
	hero.position = Vector3(0, 0, 8)
	await physics_frame
	_check(nav.steer(guard, target + Vector3.UP, SPEED, DT).is_equal_approx(Vector3.RIGHT * SPEED),
		"ignore actor bodies and target elevation")
	_check(nav.steer(guard, target, 0, DT) == Vector3.ZERO, "respect a stop request")

	# Seal the gate, let a failed plan enter backoff and reopen it.
	var door := _wall(0, 0, 3.2, 0.2)
	await _place(0, -3)
	target = Vector3(0, 0, 3)
	var bounded := true
	for i in 300:
		var before := nav._closed.size()
		await _step(target)
		bounded = bounded and nav._closed.size() - before <= Navigator.PER_TICK
		if nav._retry > 0.0:
			break
	_check(bounded, "per-tick expansion cap")
	_check(nav._retry > 0 and guard.position.distance_to(Vector3(0, 0, -3)) < 0.01,
		"unreachable target leads to a bounded search and a pause")
	door.queue_free()
	await physics_frame
	await _step(target)
	_check(guard.velocity.z > 3, "newly clear route bypasses the retry delay")
	_check(not invalid_velocity, "all outputs finite, horizontal and speed limited")
	print("Navigation: ", checks - failures, "/", checks)
	quit(1 if failures else 0)
