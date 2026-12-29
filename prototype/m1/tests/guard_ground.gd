extends SceneTree
## QA-009 / 013. Test both the AI's own steering and the game's route adapter.
const Opponent = preload("res://ai/opponent.gd")
const GuardSteering = preload("res://game/guard_steering.gd")
const DT := 1.0 / 60
var reads := 0
var failures := 0


func _initialize() -> void:
	call_deferred("_run")


func _pose() -> String:
	reads += 1
	return ""


func _check(ok: bool, message: String) -> void:
	print("PASS " if ok else "FAIL ", message)
	failures += 0 if ok else 1


func _make_box(node: PhysicsBody3D, base: Vector3, size: Vector3) -> void:
	var shape := BoxShape3D.new()
	shape.size = size
	var collision := CollisionShape3D.new()
	collision.shape = shape
	var actor := node is CharacterBody3D
	collision.position.y = size.y * (.5 if actor else -.5)
	node.position = base
	node.collision_layer = 2 if actor else 1
	node.collision_mask = 3
	node.add_child(collision)
	root.add_child(node)


func _trial(adapter: bool, degrees: float) -> void:
	var angle := deg_to_rad(degrees)
	var approach := StaticBody3D.new()
	var slope := StaticBody3D.new()
	var bot := CharacterBody3D.new()
	var target := CharacterBody3D.new()
	var surface := Vector3(40, .5, 10)
	_make_box(approach, Vector3(0, 0, 5), surface)
	_make_box(slope, Vector3(0, 5 * sin(angle), -5 * cos(angle)), surface)
	slope.rotation.x = angle
	_make_box(bot, Vector3(0, 0, 2), Vector3(.7, 1.8, .7))
	_make_box(target, Vector3(0, 6.4 * tan(angle), -6), Vector3(.8, 2, .8))
	var ai := Opponent.new()
	if adapter:
		ai.steering = GuardSteering.new(ai.brain)
	ai.steering.ground_mask = 1
	var impact := -1
	for tick in 300:
		await physics_frame
		var output := ai.tick(DT, bot, target, Callable(), {})
		if output.attack:
			impact = tick
			break
		bot.look_at(bot.position + output.facing)
		bot.velocity = output.velocity
		bot.velocity.y = -.3
		bot.move_and_slide()
	_check(
		impact >= 0 and bot.position.z < -3.0,
		"host=%s, slope=%s degrees, attack tick=%d" % [adapter, degrees, impact]
	)
	for node in [approach, slope, bot, target]:
		node.free()


func _run() -> void:
	var bot := CharacterBody3D.new()
	var target := CharacterBody3D.new()
	_make_box(bot, Vector3.ZERO, Vector3(.8, 2, .8))
	_make_box(target, Vector3.FORWARD * 5, Vector3(.8, 2, .8))
	for mode in ["live", "hidden", "dead"]:
		target.visible = mode != "hidden"
		var health := 0.0 if mode == "dead" else 1.0
		var ai := Opponent.new()
		reads = 0
		for tick in 60:
			await physics_frame
			ai.tick(DT, bot, target, _pose, {"health": health})
		_check(reads == (30 if mode == "live" else 0), "%s observer, %d reads" % [mode, reads])
	bot.free()
	target.free()
	for adapter in [false, true]:
		for angle in [0, 5, -5]:
			await _trial(adapter, angle)
	quit(1 if failures else 0)
