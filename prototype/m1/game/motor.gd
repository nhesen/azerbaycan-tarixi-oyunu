extends CharacterBody3D
## Ground-relative controller. All motion is driven by move_tick on physics ticks.

const WALK := 3.45
const TROT := 5.9
const FOOT_HEIGHT := 1.84
const RIDER_HEIGHT := 2.92
const SOLID := 1 | 2 | 4
const CAMERA_SKIN := 0.045

var mounted := false
var horse: StaticBody3D
var _speed := 0.0
var _body: CollisionShape3D
var _barrel: CollisionShape3D
var _foot_shape := CapsuleShape3D.new()
var _ride_shape := CapsuleShape3D.new()
var _horse_body := CapsuleShape3D.new()
var _horse_length := CapsuleShape3D.new()
var _lens := SphereShape3D.new()


func _collider(parent: CollisionObject3D, shape: Shape3D, y: float) -> CollisionShape3D:
	var c := CollisionShape3D.new()
	c.shape = shape
	c.position.y = y
	parent.add_child(c)
	return c


func _ready() -> void:
	collision_layer = 2
	collision_mask = SOLID
	floor_snap_length = 0.25
	floor_max_angle = deg_to_rad(42.0)
	floor_constant_speed = true
	_foot_shape.radius = 0.39
	_foot_shape.height = FOOT_HEIGHT
	_ride_shape.radius = 0.61
	_ride_shape.height = RIDER_HEIGHT
	_horse_body.radius = 0.61
	_horse_body.height = 1.85
	_horse_length.radius = 0.49
	_horse_length.height = 2.35
	_lens.radius = 0.18
	_body = _collider(self, _foot_shape, FOOT_HEIGHT * 0.5)
	_barrel = _collider(self, _horse_length, 1.13)
	_barrel.rotation.x = PI * 0.5
	_barrel.disabled = true


func bind_horse(node: StaticBody3D) -> void:
	horse = node
	horse.collision_layer = 4
	horse.collision_mask = 2
	_collider(horse, _horse_body, _horse_body.height * 0.5)
	_collider(horse, _horse_length, 1.13).rotation.x = PI * 0.5


func _query(shape: Shape3D, at: Vector3, ignore_horse := true) -> PhysicsShapeQueryParameters3D:
	var q := PhysicsShapeQueryParameters3D.new()
	q.shape = shape
	q.transform = Transform3D(Basis.IDENTITY, at)
	q.collision_mask = SOLID
	var skip: Array[RID] = [get_rid()]
	if ignore_horse and is_instance_valid(horse):
		skip.append(horse.get_rid())
	q.exclude = skip
	return q


func _clear(q: PhysicsShapeQueryParameters3D) -> bool:
	var space := get_world_3d().direct_space_state
	if not space.intersect_shape(q, 1).is_empty():
		return false
	return q.motion.is_zero_approx() or space.cast_motion(q)[0] >= 1.0


func _fits_horse(at: Vector3, facing: Basis) -> bool:
	var barrel := _query(_horse_length, at + Vector3.UP * 1.13)
	barrel.transform = Transform3D(facing * Basis(Vector3.RIGHT, PI * 0.5), barrel.transform.origin)
	return _clear(barrel)


func _foot_path(start: Vector3, end: Vector3) -> bool:
	# Keep the test just above the floor. The destination also needs headroom.
	var centre := Vector3.UP * (FOOT_HEIGHT * 0.5 + 0.025)
	var q := _query(_foot_shape, start + centre)
	q.motion = end - start
	return _clear(q) and _clear(_query(_foot_shape, end + centre))


func can_mount() -> bool:
	if not is_instance_valid(horse) or mounted or not is_on_floor():
		return false
	var at := horse.global_position
	if global_position.distance_to(at) > 2.35 or absf(global_position.y - at.y) > 0.35:
		return false
	return _foot_path(global_position, at) and _fits_horse(at, horse.global_basis) and \
		_clear(_query(_ride_shape, at + Vector3.UP * (0.5 * RIDER_HEIGHT + 0.025)))


func stopped_for_dismount() -> bool:
	return mounted and is_on_floor() and absf(_speed) <= 0.8


func can_dismount() -> bool:
	return _dismount_spot() != null


func _dismount_spot() -> Variant:
	if not stopped_for_dismount():
		return null
	# Check both flanks first. If walled in, try the rear, then the front.
	for offset in [Vector3.RIGHT * 1.32, Vector3.LEFT * 1.32, Vector3.BACK * 1.85, Vector3.FORWARD * 1.85]:
		var at: Vector3 = global_position + global_basis * offset
		var ray := PhysicsRayQueryParameters3D.create(at + Vector3.UP * 0.32, at + Vector3.DOWN * 0.42, 1)
		var ground := get_world_3d().direct_space_state.intersect_ray(ray)
		if ground.is_empty() or ground.normal.y < cos(floor_max_angle):
			continue
		if _foot_path(global_position, ground.position):
			return ground.position
	return null


func toggle_mount() -> bool:
	if not mounted:
		if not can_mount():
			return false
		horse.collision_layer = 0
		horse.collision_mask = 0
		global_transform = horse.global_transform
	else:
		var next: Variant = _dismount_spot()
		if next == null:
			return false
		horse.global_transform = global_transform
		global_position = next
		horse.collision_layer = 4
		horse.collision_mask = 2
	mounted = not mounted
	_body.shape = _ride_shape if mounted else _foot_shape
	_body.position.y = (RIDER_HEIGHT if mounted else FOOT_HEIGHT) * 0.5
	_barrel.disabled = not mounted
	velocity = Vector3.ZERO
	_speed = 0.0
	reset_physics_interpolation()
	return true


func move_tick(delta: float, axes: Vector2, yaw: float, sprint: bool, jump: bool, pace: float, aiming: bool) -> void:
	var speed_factor := clampf(pace, 0.0, 1.0)
	var input := axes.limit_length()
	var planar := Vector3(velocity.x, 0.0, velocity.z)
	if mounted:
		var target := -input.y * ((10.5 if sprint else TROT) if input.y <= 0.0 else 2.35) * speed_factor
		if is_on_floor():
			var brake := target * _speed < 0.0 or absf(target) < absf(_speed)
			_speed = move_toward(_speed, target, (9.5 if brake else 5.0) * delta)
			var steer := lerpf(2.15, 0.98, minf(1.0, absf(_speed) / 10.5))
			var angle := rotation.y - input.x * steer * delta
			if input.x != 0.0 and _fits_horse(global_position, Basis(Vector3.UP, angle)):
				rotation.y = angle
			planar = -global_basis.z * _speed
	else:
		var wish := Basis(Vector3.UP, yaw) * Vector3(input.x, 0.0, input.y)
		var target := wish * (5.55 if sprint else WALK) * speed_factor
		planar = planar.move_toward(target, (25.0 if is_on_floor() else 5.0) * delta)
		if aiming:
			rotation.y = yaw
		elif not wish.is_zero_approx():
			rotation.y = rotate_toward(rotation.y, atan2(-wish.x, -wish.z), 12.0 * delta)
	velocity.x = planar.x
	velocity.z = planar.z
	if is_on_floor():
		velocity.y = (5.4 if mounted else 5.0) if jump else -0.5
	else:
		velocity.y -= 15.0 * delta
	move_and_slide()
	if mounted and is_on_wall():
		_speed = velocity.dot(-global_basis.z)


func pivot() -> Vector3:
	return global_position + Vector3.UP * (2.52 if mounted else 1.55)


func lens_clear(start: Vector3, end: Vector3) -> bool:
	var q := _query(_lens, start, false)
	q.motion = end - start
	return _clear(q) and _clear(_query(_lens, end, false))


func camera_position(yaw: float, pitch: float, distance: float, shoulder: float) -> Vector3:
	# Sweep the actual diagonal rather than applying an unchecked shoulder
	# shift after a centre ray. Ignore the player, not the parked horse.
	var anchor := pivot()
	var offset := Basis.from_euler(Vector3(pitch, yaw, 0.0)) * Vector3(shoulder, 0.0, distance)
	var q := _query(_lens, anchor, false)
	# _query already includes the guard and excludes our own RID.
	var space := get_world_3d().direct_space_state
	if not space.intersect_shape(q, 1).is_empty():
		return anchor
	q.motion = offset
	var fraction := space.cast_motion(q)[0]
	if fraction >= 1.0:
		return anchor + offset
	return anchor + offset.normalized() * maxf(0.0, offset.length() * fraction - CAMERA_SKIN)
