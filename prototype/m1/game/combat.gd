extends Node3D
## Duel controller. Call tick once per physics frame, after the player's motion.
## Coordinates are world metres; both fighters' origins are below their feet.

signal feedback(kind: String, at: Vector3)

const PLAYER_MAX := 140
const ENEMY_MAX := 94
const QUIVER := 8
const PLAYER_TIME := 0.55
const ENEMY_TIME := 0.95
const CONTACT := 0.44
const ENVIRONMENT := 1
const BODIES := 2
const HORSE := 4
const OBSTACLES := ENVIRONMENT | HORSE
const GRAVITY := 9.81
const EPS := 0.000001

var player_hp := PLAYER_MAX
var enemy_hp := ENEMY_MAX
var ammo := QUIVER
var draw := 0.0
var reload := 0.0
var player_block := false
var enemy_block := false
var player_swing := 0.0
var enemy_swing := 0.0
var enemy_aware := false

var _hero: CharacterBody3D
var _foe: CharacterBody3D
var _enemy_cd := 0.0
var _reaction := 1.5
var _last_seen := Vector3.ZERO
var _memory := 0.0
var _player_dir := Vector3.FORWARD
var _foe_dir := Vector3.FORWARD
var _riding_attack := false
var _probe := SphereShape3D.new()
var _arrows: Array[Shot] = []


class Shot:
	var tip: Vector3
	var velocity: Vector3
	var damage: int
	var remaining := 1.45
	var mesh: MeshInstance3D


func setup(hero: CharacterBody3D, foe: CharacterBody3D) -> void:
	_hero = hero
	_foe = foe
	_probe.radius = 0.42
	player_hp = PLAYER_MAX
	enemy_hp = ENEMY_MAX
	ammo = QUIVER
	player_swing = 0.0
	enemy_swing = 0.0
	enemy_block = false
	enemy_aware = false
	reload = 0.0
	_enemy_cd = 0.0
	_memory = 0.0
	_reaction = 1.5
	_foe.velocity = Vector3.ZERO
	cancel()
	for arrow in _arrows:
		arrow.mesh.queue_free()
	_arrows.clear()


func cancel() -> void:
	# Cancelling the string never spends ammunition or skips sword recovery.
	draw = 0.0
	player_block = false


func tick(dt: float, attack: bool, block: bool, weapon: int, aim_point: Vector3, mounted: bool) -> void:
	if dt <= 0.0 or player_hp <= 0 or enemy_hp <= 0:
		return
	var ready_time := maxf(0.0, dt - reload)
	reload = maxf(0.0, reload - dt)
	_enemy_cd = maxf(0.0, _enemy_cd - dt)
	_reaction = maxf(0.0, _reaction - dt)
	player_block = block and player_swing <= 0.0
	if block or weapon != 2:
		draw = 0.0
	if not block and player_swing <= 0.0:
		if weapon == 1 and attack and reload <= EPS:
			player_swing = EPS
			_player_dir = -_hero.global_basis.z.normalized()
			_riding_attack = mounted
			reload = 0.61
			feedback.emit("player_swing", _hero.global_position)
		elif weapon == 2 and ammo > 0:
			if attack:
				draw = minf(1.0, draw + ready_time)
			elif draw > EPS:
				_shoot(aim_point, mounted)
	_advance_enemy(dt, mounted)

	# Evaluate both directions before applying either casualty (M0 R01b).
	var to_hero := 0
	var to_foe := _fly(dt)
	if player_swing > 0.0:
		var next := player_swing + dt / PLAYER_TIME
		if player_swing < CONTACT and next >= CONTACT and mounted == _riding_attack:
			to_foe += _strike(_hero, _foe, _player_dir, mounted, false, enemy_block)
		player_swing = next if next < 1.0 else 0.0
	if enemy_swing > 0.0:
		var next := enemy_swing + dt / ENEMY_TIME
		if enemy_swing < CONTACT and next >= CONTACT:
			to_hero = _strike(_foe, _hero, _foe_dir, false, mounted, player_block)
		enemy_swing = next if next < 1.0 else 0.0
	player_hp = maxi(0, player_hp - to_hero)
	enemy_hp = maxi(0, enemy_hp - to_foe)
	if to_hero:
		feedback.emit("player_hit", _chest(_hero, mounted))
	if to_foe:
		feedback.emit("enemy_hit", _chest(_foe, false))


func _chest(body: CharacterBody3D, mounted: bool) -> Vector3:
	return body.global_position + Vector3.UP * (2.02 if mounted else 1.14)


func _ray(a: Vector3, b: Vector3, mask: int) -> Dictionary:
	var query := PhysicsRayQueryParameters3D.create(a, b, mask, [_hero.get_rid()])
	query.hit_from_inside = true
	return get_world_3d().direct_space_state.intersect_ray(query)


func _guard(target: CharacterBody3D, incoming: Vector3, blocking: bool) -> bool:
	var flat := Vector3(incoming.x, 0, incoming.z).normalized()
	return blocking and target.global_basis.z.normalized().dot(flat) > 0.32


func _strike(source: CharacterBody3D, target: CharacterBody3D, facing: Vector3,
		riding: bool, target_rides: bool, guarding: bool) -> int:
	var a := _chest(source, riding)
	var b := _chest(target, target_rides)
	var direction := b - a
	var flat := Vector3(direction.x, 0, direction.z)
	# Reach measured to the front of the defender's body, allowing blade width.
	var reach := (2.22 if riding else 1.65) + (0.61 if target_rides else 0.39) + 0.19
	if flat.length() > reach or absf(direction.y) > 1.56 or facing.dot(flat.normalized()) < 0.64:
		return 0
	if not _ray(a, b, OBSTACLES).is_empty():
		return 0
	if _guard(target, direction, guarding):
		feedback.emit("block", b)
		return 0
	return 39 if riding else 29


func _advance_enemy(dt: float, mounted: bool) -> void:
	var here := _foe.global_position
	var offset := _hero.global_position - here
	offset.y = 0
	var dist := offset.length()
	var chest := _chest(_foe, false)
	# A loose horse blocks weapons and motion, not sight over its back.
	enemy_aware = dist <= 22.0 and _ray(chest, _chest(_hero, mounted), ENVIRONMENT).is_empty()
	if enemy_aware:
		_last_seen = _hero.global_position
		_memory = 3.5
	else:
		_memory = maxf(0.0, _memory - dt)
	var motion := Vector3.ZERO
	enemy_block = false
	if _reaction <= EPS and _memory > 0 and enemy_swing <= 0.0:
		var goal := _last_seen
		# Route the fighter through the gate, without pursuing an unseen live position.
		if not enemy_aware and here.z * goal.z < 0.0 and absf(here.z) > 0.3:
			goal = Vector3(0, here.y, 0)
		var approach := (goal - here) * Vector3(1, 0, 1)
		var dir := approach.normalized()
		if dir.length_squared() > 0.0:
			_foe.rotation.y = atan2(-dir.x, -dir.z)
		var in_reach := enemy_aware and dist <= (1.99 if mounted else 1.79)
		var clear := in_reach and _ray(chest, _chest(_hero, mounted), OBSTACLES).is_empty()
		if clear and _enemy_cd <= EPS:
			_foe_dir = dir
			enemy_swing = EPS
			_enemy_cd = 1.65
			feedback.emit("enemy_swing", here)
		else:
			enemy_block = enemy_aware and dist < 3.0 and _enemy_cd > 0.28
			if not clear and approach.length() > 0.15:
				dir = _walk_direction(here, dir, minf(1.55, approach.length()))
				motion = dir * (1.65 if enemy_block else 3.45)
	_foe.velocity.x = motion.x
	_foe.velocity.z = motion.z
	_foe.velocity.y = -0.5 if _foe.is_on_floor() else _foe.velocity.y - GRAVITY * dt
	_foe.move_and_slide()


func _walk_direction(here: Vector3, forward: Vector3, span: float) -> Vector3:
	# Sweep the fighter's width. A centre ray can miss an obstacle that
	# catches the shoulder, leaving the fighter walking in place.
	var query := PhysicsShapeQueryParameters3D.new()
	query.shape = _probe
	query.transform = Transform3D(Basis.IDENTITY, here + Vector3.UP * 0.9)
	query.collision_mask = OBSTACLES
	var space := get_world_3d().direct_space_state
	for angle in [0, 20, -20, 40, -40, 60, -60, 82, -82, 100, -100]:
		var candidate := forward.rotated(Vector3.UP, deg_to_rad(angle))
		query.motion = candidate * span
		if space.cast_motion(query)[0] >= 1.0:
			return candidate
	return Vector3.ZERO


func _shoot(aim_point: Vector3, mounted: bool) -> void:
	var arrow := Shot.new()
	# Start inside the owner's silhouette so a wall against the bow cannot be skipped.
	arrow.tip = _hero.global_position + Vector3.UP * (2.33 if mounted else 1.41)
	var offset := aim_point - arrow.tip
	if offset.length_squared() < EPS:
		offset = -_hero.global_basis.z
	var speed := 18.0 + draw * 10.0
	# Solve the low ballistic arc to a picked surface. A far sky-ray is a
	# direction only. Arrows still collide along each actual parabolic step.
	var energy := speed * speed - GRAVITY * offset.y
	var discriminant := energy * energy - GRAVITY * GRAVITY * offset.length_squared()
	if discriminant >= 0.0 and energy > 0.0:
		var flight_sq := 2.0 * offset.length_squared() / (energy + sqrt(discriminant))
		if flight_sq <= arrow.remaining * arrow.remaining:
			offset.y += 0.5 * GRAVITY * flight_sq
	arrow.velocity = offset.normalized() * speed
	arrow.damage = 34 + roundi(30 * draw)
	arrow.mesh = MeshInstance3D.new()
	var shaft := BoxMesh.new()
	shaft.size = Vector3(0.028, 0.028, 0.77)
	var wood := StandardMaterial3D.new()
	wood.albedo_color = Color("d9b171")
	shaft.material = wood
	arrow.mesh.mesh = shaft
	add_child(arrow.mesh)
	_arrows.append(arrow)
	draw = 0.0
	reload = 0.86
	ammo -= 1
	feedback.emit("arrow", arrow.tip)


func _fly(dt: float) -> int:
	var damage := 0
	for i in range(_arrows.size() - 1, -1, -1):
		var arrow := _arrows[i]
		var step := minf(arrow.remaining, dt)
		var end := arrow.tip + arrow.velocity * step + Vector3.DOWN * (0.5 * GRAVITY * step * step)
		var hit := _ray(arrow.tip, end, OBSTACLES | BODIES)
		if not hit.is_empty():
			if hit.collider == _foe:
				if _guard(_foe, arrow.velocity, enemy_block):
					feedback.emit("block", hit.position)
				else:
					damage += arrow.damage
			else:
				feedback.emit("stone", hit.position)
		arrow.remaining -= step
		if not hit.is_empty() or arrow.remaining <= EPS:
			arrow.mesh.queue_free()
			_arrows.remove_at(i)
			continue
		arrow.tip = end
		arrow.velocity.y -= GRAVITY * step
		var dir := arrow.velocity.normalized()
		arrow.mesh.global_position = end - dir * 0.385
		arrow.mesh.look_at(end, Vector3.RIGHT if absf(dir.y) > 0.99 else Vector3.UP)
	return damage
