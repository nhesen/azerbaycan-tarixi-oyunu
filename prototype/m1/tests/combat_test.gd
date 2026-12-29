extends SceneTree
## godot --headless --path . --script tests/combat_test.gd
const Duel := preload("res://game/combat.gd")
const STEP := 1.0 / 60.0
var hero := CharacterBody3D.new()
var foe := CharacterBody3D.new()
var duel := Duel.new()
var checks := 0
var failures := 0
var events: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _shape(body: PhysicsBody3D, size: Vector3, at: Vector3) -> void:
	var c := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = size
	c.shape = box
	c.position = at
	body.add_child(c)


func _solid(size: Vector3, at: Vector3, layer := 1) -> StaticBody3D:
	var body := StaticBody3D.new()
	body.position = at
	body.collision_layer = layer
	_shape(body, size, Vector3.ZERO)
	root.add_child(body)
	return body


func _reset(distance := 1.55) -> void:
	hero.position = Vector3.ZERO
	hero.rotation = Vector3.ZERO
	foe.position = Vector3.FORWARD * distance
	foe.rotation.y = PI
	hero.force_update_transform()
	foe.force_update_transform()
	duel.setup(hero, foe)
	events.clear()


func _expect(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		push_error(label)


func _ticks(n: int, attack := false, block := false, weapon := 1, mounted := false) -> void:
	for i in n:
		duel.tick(STEP, attack, block, weapon, foe.position + Vector3.UP, mounted)


func _run() -> void:
	_solid(Vector3(50, 0.5, 50), Vector3.DOWN * 0.25)
	for body in [hero, foe]:
		body.collision_layer = 2
		body.collision_mask = 7
		_shape(body, Vector3(0.76, 1.8, 0.76), Vector3.UP * 0.9)
		root.add_child(body)
	root.add_child(duel)
	duel.feedback.connect(func(kind: String, _pos: Vector3) -> void: events.append(kind))
	await physics_frame
	_reset()
	_ticks(10, true)
	_expect(duel.enemy_hp == 94 and duel.player_swing > 0, "readable windup")
	_ticks(25, true)
	_expect(duel.enemy_hp == 65 and events.count("enemy_hit") == 1, "one contact per slash")
	_reset()
	hero.rotation.y = PI
	_ticks(23, true)
	_expect(duel.enemy_hp == 94, "sword cannot hit behind")
	_reset(2.45)
	_ticks(23, true)
	_expect(duel.enemy_hp == 94, "outside foot reach")
	_reset(2.45)
	_ticks(23, true, false, 1, true)
	_expect(duel.enemy_hp == 55, "longer mounted reach and damage")
	_reset()
	_ticks(128, false, true)
	_expect(duel.player_hp == 140 and events.has("block"), "frontal guard")
	_reset()
	hero.rotation.y = PI
	_ticks(128, false, true)
	_expect(duel.player_hp == 111 and not events.has("block"), "unguarded back")
	_reset()
	duel.player_hp = 29
	duel.enemy_hp = 29
	# Enemy telegraphs on frame 90; blade contacts on frame 115.
	_ticks(100)
	_ticks(15, true)
	_expect(duel.player_hp == 0 and duel.enemy_hp == 0, "simultaneous defeat")
	var last := events.size()
	_ticks(120, true)
	_expect(events.size() == last, "no postgame hits")
	_reset(9.0)
	await physics_frame
	_ticks(30, true, false, 2)
	_expect(is_equal_approx(duel.draw, 0.5), "bow draw time")
	_ticks(1, true, true, 2)
	_expect(duel.draw == 0 and duel.ammo == 8, "block cancels without cost")
	_ticks(5, true, false, 2)
	duel.cancel()
	_ticks(1, false, false, 2)
	_expect(duel.ammo == 8, "pause does not release arrow")
	_reset(9.0)
	await physics_frame
	_ticks(60, true, false, 2)
	_ticks(1, false, false, 2)
	_expect(duel.ammo == 7 and duel.enemy_hp == 94 and duel._arrows.size() == 1, "projectile flight")
	_ticks(26, true, false, 2)
	_expect(duel.enemy_hp == 30 and duel.draw == 0 and duel._arrows.is_empty(), "full draw and reload")
	_ticks(9, false, false, 2)
	_expect(duel.ammo == 7, "release during reload")
	duel.ammo = 0
	_ticks(50, true, false, 2)
	_ticks(1, false, false, 2)
	_expect(not duel.draw and duel.ammo == 0, "empty quiver")
	for layer in [1, 4]:
		var obstruction := _solid(Vector3(3, 3, 0.025), Vector3(0, 1.5, -0.73), layer)
		await physics_frame
		_reset()
		_ticks(22, true)
		_expect(duel.enemy_hp == 94, "blade obstructed by layer %d" % layer)
		_reset(9.0)
		await physics_frame
		_ticks(60, true, false, 2)
		_ticks(25, false, false, 2)
		_expect(duel.enemy_hp == 94 and events.has("stone"), "swept arrow layer %d" % layer)
		_expect(duel.enemy_aware == (layer == 4), "walls hide fighters; horse only blocks shot")
		obstruction.queue_free()
		await physics_frame
	for x in [0.0, 0.45, 0.8]:
		var mount := _solid(Vector3(1.2, 1.85, 2.35), Vector3(x, 0.925, -5), 4)
		_reset(16.0)
		await physics_frame
		_ticks(560)
		_expect(duel.player_hp < 140, "clear loose horse at lateral offset %s" % x)
		mount.queue_free()
		await physics_frame
	_reset(16.0)
	await physics_frame
	_ticks(60, true, false, 2, true)
	_ticks(40, false, false, 2, true)
	_expect(duel.enemy_hp == 30, "mounted arrow descends toward foot target")
	_reset()
	await physics_frame
	_ticks(95)
	_expect(duel.enemy_swing > 0.0 and duel.player_hp == 140, "opponent telegraphs before contact")
	_ticks(36, false, true)
	_expect(duel.player_hp == 140 and events.has("block"), "guard after telegraph")
	_ticks(32)
	_expect(duel.enemy_block, "enemy raises shield in recovery")
	_ticks(5, true, false, 2)
	_ticks(8, false, false, 2)
	_expect(duel.enemy_hp == 94 and events.count("block") == 2, "shield catches frontal arrow")
	_reset(23.0)
	_ticks(160)
	_expect(not duel.enemy_aware and foe.position.z == -23.0, "sight range")
	_reset(16.0)
	_ticks(440)
	_expect(duel.player_hp < 140 and events.has("enemy_swing"), "opponent closes and attacks")
	_reset()
	_expect(duel.player_hp == 140 and duel.enemy_hp == 94 and duel.ammo == 8, "fresh duel")
	print("Combat: %d/%d" % [checks - failures, checks])
	quit(int(failures > 0))
