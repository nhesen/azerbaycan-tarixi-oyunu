extends RefCounted
## One instance per duel. No scene dependency, player object, input or damage.
const Reports = preload("observations.gd")
const Utility = preload("utility.gd")
const ORDER := ["guard", "circle", "attack"]
const FOOT_REACH := 2.05
const HORSE_REACH := 2.65

var memory: Reports
var _previous := ""
var _cooldown := 0.0
var _committed := 0.0
var _counter := 0.0
var _last_block := false
var _tired := false
var _ride_through := 0.0
var _exit := Vector3.ZERO
var _side := 1.0


func _init(reaction_seconds: float = 0.25) -> void:
	memory = Reports.new(reaction_seconds)


func forget_subject() -> void:
	# A new duel target invalidates pending sightings, not the bot's recovery.
	memory = Reports.new(memory.latency)
	_previous = ""
	_counter = 0.0
	_ride_through = 0.0


static func _intent(action: String, facing: Vector3, velocity := Vector3.ZERO) -> Dictionary:
	return {"action": action, "facing": facing, "velocity": velocity,
		"guard": action == "guard", "attack": action in ["attack", "counter"]}


func _strike(direction: Vector3, forward: Vector3, rider: bool, riposte: bool) -> Dictionary:
	_counter = 0.0
	_cooldown = 1.15 if rider else 0.92
	_committed = 0.46 if rider else 0.40
	_side *= -1.0
	_previous = ""
	if rider:
		_ride_through = 0.82
		_exit = forward
	return _intent("counter" if riposte else "attack", direction,
		forward * 5.0 if rider else Vector3.ZERO)


func _weigh(can_hit: bool, shield: bool, danger: bool, stamina: float) -> String:
	# M0 utility dimensions mapped to opportunity, safety, stamina and initiative.
	var options := {"circle": [500, 650, 800, 600]}
	var recovering := memory.pose == "recover"
	var cautious := memory.attacks >= 2.35 and not recovering
	if can_hit:
		var opportunity := 980 if recovering else 820
		if memory.pose == "guard":
			opportunity = 140 if memory.guarding >= 0.85 else 730
		options.attack = [opportunity, 200 if danger else 640, roundi(stamina * 650), 900]
	if shield:
		var need := 1000 if danger else (890 if cautious else 290)
		options.guard = [need, 950 if danger or cautious else 550, 680, 280]
	_previous = Utility.choose(ORDER, options, _previous).plan
	return _previous


## body_position is the bot's own position. sight contains only the last sampled
## pose and position. blocked means the game confirmed a successful own block.
func step(dt: float, body_position: Vector3, forward: Vector3,
		own: Dictionary, sight: Dictionary) -> Dictionary:
	if not is_finite(dt) or dt <= 0.0 or not body_position.is_finite() or not forward.is_finite():
		return _intent("idle", Vector3.FORWARD)
	forward = Vector3(forward.x, 0, forward.z).normalized()
	if forward.is_zero_approx():
		forward = Vector3.FORWARD
	var hp := clampf(own.get("health", 1.0), 0.0, 1.0)
	var stamina := clampf(own.get("stamina", 1.0), 0.0, 1.0)
	if not is_finite(hp) or not is_finite(stamina) or hp <= 0.0:
		return _intent("idle", forward)
	var rider: bool = own.get("mounted", false)
	var shield: bool = own.get("shield", true) and stamina >= 0.15
	memory.advance(dt, sight)
	_cooldown = maxf(0.0, _cooldown - dt)
	_committed = maxf(0.0, _committed - dt)
	_counter = maxf(0.0, _counter - dt)
	_ride_through = maxf(0.0, _ride_through - dt) if rider else 0.0
	var blocked: bool = own.get("blocked", false)
	if blocked and not _last_block and shield:
		_counter = 0.62
	_last_block = blocked
	_tired = stamina < (0.45 if _tired else 0.18)
	if own.get("busy", false):
		_ride_through = 0.0
		return _intent("recover", forward)
	if _ride_through > 0.0:
		return _intent("pass", _exit, _exit * 5.0)
	if not memory.known:
		_previous = ""
		return _intent("idle", forward)
	var offset := memory.point - body_position
	var height := absf(offset.y)
	offset.y = 0
	var distance := offset.length()
	var direction := offset.normalized() if distance > 0.001 else forward
	var tangent := direction.cross(Vector3.UP) * _side
	if _committed > 0.0:
		return _intent("recover", direction)
	var reach := HORSE_REACH if rider else FOOT_REACH
	var aligned := direction.dot(forward) >= (0.38 if rider else 0.76)
	var can_hit: bool = (aligned and distance <= reach and height <= 1.1 and
		_cooldown <= 0.0 and stamina >= 0.26 and own.get("ready", true))
	var danger := memory.pose in ["windup", "strike"] and distance <= reach + 1.15
	if hp <= 0.20 or _tired or (danger and not shield):
		_previous = ""
		if distance >= 7.0:
			return _intent("hold", direction)
		return _intent("retreat", -direction if rider else direction,
			-direction * (4.5 if rider else 2.5))
	if not memory.visible:
		_previous = ""
		var pace := 1.6 if distance > 0.6 else 0.0
		return _intent("search", direction, direction * pace)
	if _counter > 0.0 and can_hit and shield:
		# Allow the guard to absorb the impact before asking to riposte.
		if _counter > 0.46:
			return _intent("guard", direction)
		return _strike(direction, forward, rider, true)
	# A small exit margin stabilizes footwork, never extends weapon reach.
	var exit_margin := 0.28 if _previous == "circle" else 0.0
	if distance > reach + exit_margin and not danger:
		_previous = ""
		if rider:
			# Pass beside the target, not straight through its collider.
			var line := (direction * distance + tangent * minf(1.25, distance * 0.40)).normalized()
			return _intent("charge", line, line * (6.5 if distance > 4.0 else 4.2))
		return _intent("approach", direction, direction * minf(3.1, 0.9 + distance - reach))
	var plan := _weigh(can_hit, shield, danger, stamina)
	if plan == "attack":
		return _strike(direction, forward, rider, false)
	if plan == "guard":
		return _intent("guard", direction)
	if rider:
		var arc := (tangent + direction * 0.55).normalized()
		return _intent("circle", arc, arc * 2.4)
	return _intent("circle", direction, tangent * 1.55 - direction * maxf(0.0, 1.4 - distance))
