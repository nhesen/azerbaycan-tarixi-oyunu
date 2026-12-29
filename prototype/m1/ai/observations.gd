extends RefCounted
## Bounded FIFO of value snapshots, not a view of the live world.
## A fixed reaction time per encounter prevents fast later samples overtaking
## earlier ones. Sight loss is delayed by exactly the same amount as sight gain.

const MEMORY := 1.60
const INTERVAL := 1.0 / 30.0
const CUES := ["windup", "strike", "guard", "recover"]
var latency: float
var visible := false
var known := false
var point := Vector3.ZERO
var pose := ""
var attacks := 0.0
var guarding := 0.0
var _time := 0.0
var _last_seen := -INF
var _next := 0.0
var _queue: Array[Dictionary] = []
var _in_swing := false


func _init(seconds: float = 0.25) -> void:
	latency = clampf(seconds, 0.18, 0.42) if is_finite(seconds) else 0.25


func due() -> bool:
	return _time + 0.000001 >= _next


func advance(dt: float, raw: Dictionary) -> void:
	if due():
		_next = _time + INTERVAL
		var snapshot := {"time": _time}
		var p: Variant = raw.get("point")
		if p is Vector3 and p.is_finite():
			snapshot.point = p
			var cue: Variant = raw.get("pose")
			snapshot.pose = cue if cue is String and cue in CUES else ""
		_queue.append(snapshot)
	attacks = maxf(0.0, attacks - dt * 0.12)
	guarding = maxf(0.0, guarding - dt * 0.35)
	while not _queue.is_empty() and _queue[0].time + latency <= _time + 0.000001:
		var report: Dictionary = _queue.pop_front()
		visible = report.has("point")
		pose = report.get("pose", "")
		if visible:
			_last_seen = report.time
			point = report.point
			var swing := pose == "windup" or pose == "strike"
			if swing and not _in_swing:
				attacks = minf(4.0, attacks + 1.0)
			_in_swing = swing
	known = _time - _last_seen <= MEMORY
	if not known:
		point = Vector3.ZERO
		_in_swing = false
	if pose == "guard":
		guarding = minf(3.0, guarding + dt * 1.35)
	_time += dt
