extends RefCounted
## One foot guard on the level courtyard floor. The caller supplies a perceived
## point. Other fighters (mask 2) affect move_and_slide, never route selection.
const CELL := 0.4
const PROBE_OFFSET := Vector3.UP * 0.94 # Capsule centre plus 2 cm floor clearance.
const PER_TICK := 48
const SEARCH_LIMIT := 6144
const DIRECTIONS := [
	Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP,
	Vector2i(1, 1), Vector2i(-1, 1), Vector2i(-1, -1), Vector2i(1, -1)
]

var _probe := PhysicsShapeQueryParameters3D.new()
var _space: PhysicsDirectSpaceState3D
var _origin: Vector3
var _target: Vector3
var _frontier: Array[Vector3] = []
var _parent: Dictionary[Vector2i, Vector2i] = {}
var _cost: Dictionary[Vector2i, float] = {}
var _closed: Dictionary[Vector2i, bool] = {}
var _route: Array[Vector3] = []
var _retry := 0.0


func _init() -> void:
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.39
	capsule.height = 1.84
	_probe.shape = capsule
	_probe.collision_mask = 1 | 4


func reset() -> void:
	_frontier.clear()
	_parent.clear()
	_cost.clear()
	_closed.clear()
	_route.clear()
	_retry = 0.0


func _fits(point: Vector3) -> bool:
	_probe.transform = Transform3D(Basis.IDENTITY, point + PROBE_OFFSET)
	_probe.motion = Vector3.ZERO
	return _space.intersect_shape(_probe, 1).is_empty()


func _adjust(point: Vector3) -> Vector3:
	# A resting capsule may penetrate a wall a few millimetres. cast_motion
	# ignores initial overlaps, so start and finish at a nearby free point.
	if _fits(point):
		return point
	for direction: Vector2i in DIRECTIONS:
		var near := point + Vector3(direction.x, 0, direction.y) * 0.035
		if _fits(near):
			return near
	return Vector3.INF


func _clear(a: Vector3, b: Vector3) -> bool:
	_probe.transform = Transform3D(Basis.IDENTITY, a + PROBE_OFFSET)
	_probe.motion = b - a
	return _space.cast_motion(_probe)[0] >= 1.0


func _uphill_clear(body: CharacterBody3D, start: Vector3, goal: Vector3) -> bool:
	var distance := start.distance_to(goal)
	var count := maxi(1, ceili(distance / CELL))
	if count > 128:
		return false
	var next_height := distance / count * tan(body.floor_max_angle) + 0.04
	var previous := start
	var ray := PhysicsRayQueryParameters3D.create(start, goal, 1, [body.get_rid()])
	for i in range(1, count + 1):
		var current := start.lerp(goal, float(i) / count)
		ray.from = Vector3(current.x, previous.y + next_height, current.z)
		ray.to = Vector3(current.x, previous.y - next_height, current.z)
		var support := _space.intersect_ray(ray)
		if support.is_empty() or support.normal.dot(body.up_direction) < cos(body.floor_max_angle):
			return false
		current.y = support.position.y
		if not _fits(current) or not _clear(previous, current):
			return false
		previous = current
	return previous.y > start.y + 0.01


func _point(cell: Vector2i) -> Vector3:
	return _origin + Vector3(cell.x, 0, cell.y) * CELL


func _begin(here: Vector3, goal: Vector3) -> void:
	reset()
	_origin = here
	_target = goal
	_cost[Vector2i.ZERO] = 0.0
	_frontier.append(Vector3.ZERO)


func _plan() -> void:
	# Incremental weighted A*. A sorted array holds (-estimated total cost, x, z)
	# so the cheapest cell is at the end. Skip stale entries on removal.
	for i in PER_TICK:
		if _frontier.is_empty() or _closed.size() >= SEARCH_LIMIT:
			_frontier.clear()
			_retry = 0.5
			return
		var entry := _frontier.pop_back() as Vector3
		var cell := Vector2i(int(entry.y), int(entry.z))
		if _closed.has(cell):
			continue
		_closed[cell] = true
		var p := _point(cell)
		if (i % 8 == 0 or p.distance_to(_target) <= CELL * 1.5) and _clear(p, _target):
			# Follow in reverse order so consuming a waypoint costs O(1).
			while cell != Vector2i.ZERO:
				_route.append(_point(cell))
				cell = _parent[cell]
			_frontier.clear()
			return
		for direction: Vector2i in DIRECTIONS:
			var next := cell + direction
			if _closed.has(next):
				continue
			var cost := _cost[cell] + direction.length() * CELL
			if cost >= _cost.get(next, INF):
				continue
			var q := _point(next)
			# Check the whole edge. Free endpoints cannot guarantee a diagonal
			# fits past a corner, a narrow post or the parked horse's barrel.
			if not _clear(p, q):
				continue
			_cost[next] = cost
			_parent[next] = cell
			var item := Vector3(-(cost + 1.4 * q.distance_to(_target)), next.x, next.y)
			_frontier.insert(_frontier.bsearch(item), item)


func steer(body: CharacterBody3D, goal: Vector3, speed: float, dt: float) -> Vector3:
	if speed <= 0.0 or dt <= 0.0 or not is_finite(speed) or not is_finite(dt) or not goal.is_finite():
		return Vector3.ZERO
	var here := body.global_position
	goal.y = here.y
	_space = body.get_world_3d().direct_space_state
	var start := _adjust(here)
	if start != here:
		reset()
		if not start.is_finite():
			return Vector3.ZERO
		return ((start - here) / dt).limit_length(speed)
	# On an uphill approach the far point at our current Y may be underground.
	# Only accept a stripe when its entire length fits the capsule, including
	# the changes in elevation. Keep the returned steering velocity horizontal.
	if not _fits(goal) and _uphill_clear(body, here, goal):
		reset()
		return ((goal - here) / dt).limit_length(speed)
	goal = _adjust(goal)
	if not goal.is_finite():
		reset()
		return Vector3.ZERO
	# Always take a newly clear straight line, even during a failed-route delay.
	if _clear(here, goal):
		if not _cost.is_empty() or _retry > 0:
			reset()
		return ((goal - here) / dt).limit_length(speed)

	_retry = maxf(0.0, _retry - dt)
	# Tolerate small target changes while rounding an obstacle. A moving
	# target should not continuously restart a multi-tick search.
	if _target.distance_to(goal) > maxf(1.2, 0.35 * here.distance_to(goal)):
		reset()
	if _retry > 0:
		return Vector3.ZERO
	while not _route.is_empty() and here.distance_to(_route.back()) < 0.06:
		_route.pop_back()
	if _route.is_empty() and _frontier.is_empty():
		_begin(here, goal)
	if not _frontier.is_empty():
		_plan()
	if _route.is_empty():
		return Vector3.ZERO

	# Skip grid turns where the capsule now fits. Validate even the immediate
	# step against live geometry so a new obstruction invalidates the route.
	for i in 8:
		if _route.size() < 2 or not _clear(here, _route[-2]):
			break
		_route.pop_back()
	var waypoint: Vector3 = _route.back()
	waypoint.y = here.y
	if not _clear(here, waypoint):
		reset()
		return Vector3.ZERO
	return ((waypoint - here) / dt).limit_length(speed)
