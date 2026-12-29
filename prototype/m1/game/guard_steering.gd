extends "res://ai/steering.gd"
## Keep the AI's local probes for close footwork. Only a delivered observation
## can provide a route destination. The planner never receives the player.
const Brain = preload("res://ai/duel_brain.gd")
const Navigator = preload("res://game/navigation.gd")
var brain: Brain
var route := Navigator.new()
var _flank := 1.0
var _windup := 0.0


func _init(source: Brain) -> void:
	brain = source
	ground_mask = 1


func _free(body: CharacterBody3D, shift: Vector3) -> bool:
	# Ground contact can leave the feet a few millimetres below y=0.
	# Probe horizontally above that tolerance. Actual motion still collides.
	var start := body.global_transform.translated(Vector3.UP * 0.02)
	if body.test_move(start, shift):
		return false
	var samples := maxi(1, ceili(shift.length() / 0.28))
	for i in samples:
		if not _supported(body, body.global_position + shift * (float(i + 1) / samples)):
			return false
	return true


func resolve(body: CharacterBody3D, dt: float, rider: bool, intent: Dictionary) -> Dictionary:
	# Only repeated, *observed* long windups justify a sidestep. A feint
	# works too. Never sample the bow, button or projectile on this path.
	_windup = _windup + dt if brain.memory.visible and brain.memory.pose == "windup" else 0.0
	if rider or not brain.memory.known:
		route.reset()
		return super.resolve(body, dt, rider, intent)
	var goal := brain.memory.point
	if intent.action in ["approach", "search"]:
		var request: Vector3 = intent.velocity
		var motion := route.steer(body, goal, request.length(), dt)
		if intent.action == "approach" and brain.memory.attacks > 1.5 and _windup >= 0.30 and _windup < 0.70:
			var sidestep := request.cross(Vector3.UP) * _flank
			if _free(body, sidestep * 0.25):
				motion = sidestep
				intent.action = "sidestep"
		intent.obstructed = not motion.is_equal_approx(request)
		intent.facing = turn(-body.global_basis.z, intent.facing, dt * 5.6)
		intent.velocity = motion if _supported(body, body.global_position + motion * dt) else Vector3.ZERO
		return intent
	route.reset()
	if intent.action == "circle":
		# A purely tangential step gradually spirals outside striking range.
		var offset := (goal - body.global_position) * Vector3(1, 0, 1)
		var pull := clampf((offset.length() - 1.75) * 2.0, 0.0, 0.95)
		var inward := offset.normalized() * pull
		var tangent: Vector3 = intent.velocity * _flank
		var step := (tangent + inward).limit_length(1.55)
		# Commit to the open flank instead of retrying a blocked side every tick.
		if not _free(body, step * 0.28):
			var opposite := (-tangent + inward).limit_length(1.55)
			if _free(body, opposite * 0.28):
				_flank = -_flank
				step = opposite
		intent.velocity = step
	return super.resolve(body, dt, rider, intent)
