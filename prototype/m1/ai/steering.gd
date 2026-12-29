extends RefCounted
## Local steering only. Probe the body's real shape, without moving it.
## Optional ground_mask should contain only walkable scenery (0 disables ledge probes).
var ground_mask := 0
var _side := 1.0
var _floor_clearance := 0.0


func _free(body: CharacterBody3D, shift: Vector3) -> bool:
	# A horizontal sweep touches the ground as soon as an incline starts.
	# Slide the remaining probe up the floor and still reject walls beyond it.
	var hit := KinematicCollision3D.new()
	var start := body.global_transform.translated(body.up_direction * _floor_clearance)
	if body.test_move(start, shift, hit):
		var normal := hit.get_normal()
		if normal.dot(body.up_direction) < cos(body.floor_max_angle):
			return false
		start.origin += hit.get_travel() + normal * body.safe_margin * 2.0
		if body.test_move(start, hit.get_remainder().slide(normal)):
			return false
	if ground_mask == 0:
		return true
	# Check the next footing as well as the end of the lookahead.
	var samples := maxi(1, ceili(shift.length() / 0.28))
	for i in samples:
		if not _supported(body, body.global_position + shift * (float(i + 1) / samples)):
			return false
	return true


func _supported(body: CharacterBody3D, end: Vector3) -> bool:
	var ray := PhysicsRayQueryParameters3D.create(end + body.up_direction * 0.36,
		end - body.up_direction * 0.55, ground_mask, [body.get_rid()])
	var floor_hit := body.get_world_3d().direct_space_state.intersect_ray(ray)
	return not floor_hit.is_empty() and floor_hit.normal.dot(body.up_direction) >= cos(body.floor_max_angle)


static func turn(forward: Vector3, goal: Vector3, limit: float) -> Vector3:
	var angle := forward.signed_angle_to(goal, Vector3.UP)
	return forward.rotated(Vector3.UP, clampf(angle, -limit, limit)).normalized()


func resolve(body: CharacterBody3D, dt: float, rider: bool, intent: Dictionary) -> Dictionary:
	var ahead := -body.global_basis.z
	ahead.y = 0.0
	ahead = ahead.normalized()
	var velocity: Vector3 = intent.velocity
	var speed := velocity.length()
	var heading: Vector3 = intent.facing
	var desired := velocity.normalized()
	var detour := false
	if speed > 0.0:
		var look := maxf(speed * dt, clampf(speed * 0.28, 0.30, 1.80))
		if not _free(body, desired * look):
			detour = true
			var found := false
			for angle in [35.0, 65.0, 95.0]:
				for sign_value in [_side, -_side]:
					var alt := desired.rotated(Vector3.UP, deg_to_rad(angle) * sign_value)
					if _free(body, alt * look):
						_side = sign_value
						desired = alt
						found = true
						break
				if found:
					break
			if not found:
				speed = 0.0
		if rider:
			heading = desired
	var facing := turn(ahead, heading, dt * (2.15 if rider else 5.60))
	if rider and speed > 0.0:
		# No reverse or lateral horse motion. Brake into a sharp turn.
		speed = maxf(minf(speed, 1.1), speed * clampf(facing.dot(desired), 0.0, 1.0))
		var flat_speed := Vector2(body.velocity.x, body.velocity.z).length()
		speed = minf(speed, flat_speed + 4.5 * dt)
		if not _free(body, facing * maxf(speed * dt, 0.10)):
			speed = 0.0
			detour = true
		desired = facing
	intent.facing = facing
	intent.velocity = desired * speed
	intent.obstructed = detour
	return intent
