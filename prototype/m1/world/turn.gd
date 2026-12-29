extends RefCounted
## Run after the animation player has sampled the skeleton and the motor has
## moved the root. All four anchors are stored in world space. The two diagonal
## pairs alternate when pivoting. The hoof only changes its anchor off the floor.
const CHAINS := ["FrontL", "HindR", "FrontR", "HindL"]
const SEGMENTS := ["Top", "Upper", "Lower", "Pastern", "Hoof"]
const SUPPORT_BAND := 0.021
var parked := false
var _hold: int
var _back: int
var _rig: Skeleton3D
var _legs: Array[PackedInt32Array] = []
var _rest: Array[Transform3D] = []
var _anchor: Array[Transform3D] = []
var _target: Array[Transform3D] = []
var _support: Array[bool] = []
var _takeoff: Array[Transform3D] = []
var _latest: Array[Transform3D] = []
var _swing_age: Array[float] = []
var _adjustment: Array[float] = []
var _turn_rate := 0.0
var _prev: Transform3D
var _ready := false
var _swing := -1
var _next := 0
var _progress := 0.0
var _duration := 0.18


func setup(skeleton: Skeleton3D) -> void:
	_rig = skeleton
	_hold = _rig.find_bone("ReinHold")
	_back = _rig.find_bone("Back")
	_legs.clear()
	_rest.clear()
	_target.clear()
	_anchor.clear()
	_support.clear()
	_takeoff.clear()
	_latest.clear()
	_swing_age.clear()
	_adjustment.clear()
	for chain in CHAINS:
		var ids := PackedInt32Array()
		for segment in SEGMENTS:
			var index := _rig.find_bone(chain + segment)
			assert(index >= 0)
			ids.append(index)
		var foot := _rig.get_bone_global_rest(ids[4])
		_legs.append(ids)
		_rest.append(foot)
		_target.append(foot)
		_anchor.append(foot)
		_support.append(false)
		_takeoff.append(foot)
		_latest.append(foot)
		_swing_age.append(0.0)
		_adjustment.append(0.0)
	reset()


func reset() -> void:
	_ready = false
	_swing = -1
	_progress = 0.0
	_next = 0
	_turn_rate = 0.0


func _plant(i: int, goal: Transform3D) -> void:
	var ids := _legs[i]
	var native: Array[Transform3D] = []
	for index in ids:
		native.append(_rig.get_bone_global_pose(index))
	var change := goal * native[4].affine_inverse()
	var pastern := change * native[3]
	var delta := pastern.origin - native[3].origin
	var shoulder := native[0].origin
	var upper := native[1].origin + Vector3(delta.x * .26, delta.y * .13, delta.z * .22)
	var a := native[2].origin.distance_to(native[1].origin)
	var b := native[2].origin.distance_to(native[3].origin)
	var line := pastern.origin - upper
	var axis := line.normalized()
	var distance := clampf(line.length(), absf(a - b) + .0001, a + b - .0001)
	upper += axis * (line.length() - distance)
	var along := (a * a - b * b + distance * distance) / (2.0 * distance)
	var height := sqrt(maxf(0.0, a * a - along * along))
	var pole := Vector3.FORWARD if (i == 0 or i == 2) else Vector3.BACK
	var knee := upper + axis * along + pole.slide(axis).normalized() * height
	var points: Array[Vector3] = [shoulder, upper, knee, pastern.origin]
	for j in 3:
		var original := (native[j + 1].origin - native[j].origin).normalized()
		var aligned := (points[j + 1] - points[j]).normalized()
		var pose := Transform3D(Basis(Quaternion(original, aligned)) * native[j].basis, points[j])
		_rig.set_bone_global_pose(ids[j], pose)
	_rig.set_bone_global_pose(ids[3], pastern)
	_rig.set_bone_global_pose(ids[4], goal)


func _travel(at: Transform3D, dt: float, velocity: float) -> void:
	# Each hoof keeps a fixed transform while supporting the body. In the air,
	# ease out from that anchor and anticipate the next curved stance.
	var inv := at.affine_inverse()
	var speed := absf(velocity)
	var release := clampf(.16 - speed * .01, .080, .155)
	for i in 4:
		var pose := _rig.get_bone_global_pose(_legs[i][4])
		var wx := at * pose
		var height := pose.origin.y - _rest[i].origin.y
		# On a tight curve the capture band of a straight walk can exceed the
		# horse's lateral reach. Pick up a strained foot for a short side-step
		# before the two hind legs would otherwise cross.
		var shift := absf((_anchor[i].origin - wx.origin).dot(at.basis.x))
		if (
			_adjustment[i] <= 0.0
			and _support[i]
			and speed < 2.9
			and absf(_turn_rate) > .25
			and height < SUPPORT_BAND
			and shift > .155
		):
			_adjustment[i] = .19
		if _adjustment[i] > 0.0:
			_adjustment[i] = maxf(0.0, _adjustment[i] - dt)
			var lift := .102 * sin(PI * _adjustment[i] / .19)
			wx.origin.y += lift
			height += lift
		var planted := height <= SUPPORT_BAND
		if not planted:
			if _support[i]:
				_takeoff[i] = _anchor[i]
				_swing_age[i] = 0.0
			_swing_age[i] += dt
			var projected := wx
			var advance := smoothstep(.016, .17, _swing_age[i])
			if absf(_turn_rate) > .02:
				var half := .34 if speed < 3. else (.10 if speed < 6.2 else .056)
				var a := _turn_rate * half
				var bias := _rest[i].origin.rotated(Vector3.UP, a) - _rest[i].origin
				bias += Vector3(
					(cos(a) - 1.) * velocity / _turn_rate,
					0.,
					velocity * half - sin(a) * velocity / _turn_rate
				)
				bias.x = clampf(bias.x, -.156, .156)
				projected.origin += at.basis * bias * advance
			var sample := _takeoff[i].interpolate_with(
				projected, smoothstep(0., release, _swing_age[i])
			)
			sample.origin.y = wx.origin.y
			_plant(i, inv * sample)
			_anchor[i] = sample
		elif _support[i] and _anchor[i].origin.distance_to(wx.origin) < .98:
			var fixed := _anchor[i]
			fixed.origin.y = wx.origin.y
			_plant(i, inv * fixed)
		else:
			# Carry the lateral landing correction across the contact boundary.
			var goal := wx
			if _swing_age[i] < release:
				# An interrupted pivot can end before the walking pose has
				# fully recovered. Land from the latest arc, never snap to bind.
				goal = _takeoff[i].interpolate_with(wx, smoothstep(0.0, release, _swing_age[i] + dt))
				goal.origin.y = wx.origin.y
			if _swing_age[i] >= .110 and absf(_turn_rate) > .02:
				var lateral := (_anchor[i].origin - wx.origin).dot(at.basis.x)
				goal.origin += at.basis.x * clampf(lateral, -.156, .156)
			_anchor[i] = goal
			_plant(i, inv * goal)
		_support[i] = planted


func _misaligned(at: Transform3D, pair: int) -> float:
	var gap := 0.0
	for i in [pair * 2, pair * 2 + 1]:
		gap = maxf(gap, (at * _rest[i]).origin.distance_to(_anchor[i].origin))
	return gap


func apply(dt: float, speed: float, grounded: bool) -> void:
	if _hold >= 0:
		var delta := (
			_rig.get_bone_global_pose(_back) * _rig.get_bone_global_rest(_back).affine_inverse()
		)
		var hand := _rig.get_bone_global_rest(_hold)
		if parked:
			hand.origin = Vector3(-.228, 1.655, -.535)
		_rig.set_bone_global_pose(_hold, delta * hand)
	var at := _rig.global_transform
	var yaw := _prev.basis.z.signed_angle_to(at.basis.z, Vector3.UP)
	var step := at.origin.distance_to(_prev.origin)
	var forward := (_prev.origin - at.origin).dot(at.basis.z)
	_prev = at
	if not grounded:
		reset()
		return
	if dt <= 0.0 or dt > .16 or step > 1.5 or absf(yaw) > .52:
		reset()
	if not _ready:
		for i in 4:
			var native := _rig.get_bone_global_pose(_legs[i][4])
			_anchor[i] = at * native
			_support[i] = native.origin.y <= _rest[i].origin.y + SUPPORT_BAND
			_swing_age[i] = 0.3
			_takeoff[i] = _anchor[i]
			_adjustment[i] = 0.0
		_ready = true
		return
	var omega := clampf(yaw / dt, -2.5, 2.5)
	_turn_rate = lerpf(_turn_rate, omega, 1.0 - exp(-dt * 18.0))
	if absf(speed) > .06 or step > .001:
		# A forward command may arrive halfway through a pivot step. Release
		# from the actual raised pose rather than the previous planted target.
		if _swing >= 0:
			for i in 4:
				if not _support[i]:
					_takeoff[i] = _latest[i]
					_swing_age[i] = 0.0
		_swing = -1
		_travel(at, dt, forward / dt)
		return
	_adjustment.fill(0.0)
	if _swing < 0:
		if absf(omega) < .005:
			var one := _misaligned(at, _next)
			var two := _misaligned(at, 1 - _next)
			if maxf(one, two) < .006:
				for i in 4:
					_anchor[i] = at * _rest[i]
					_support[i] = true
				return
			if two > one:
				_next = 1 - _next
		elif _misaligned(at, 0) < .024 and _misaligned(at, 1) < .024:
			_next = 0 if omega > 0 else 1
		_swing = _next
		_progress = 0.0
		_duration = clampf(.225 - .043 * absf(omega), .125, .215)
	_progress = minf(1.0, _progress + dt / _duration)
	var u := smoothstep(.125, .875, _progress)
	var lift := .103 * pow(sin(PI * _progress), 1.32)
	var inv := at.affine_inverse()
	for i in 4:
		var planted := _anchor[i]
		if i / 2 == _swing:
			# A short lead-in puts the landing slightly ahead of the rotating
			# fetlock. Freeze the goal before contact even on reversal.
			if _progress < .79 or _progress <= dt / _duration + .00001:
				var aim := at
				var lead := omega * (.43 + 1.0 - _progress) * _duration
				aim.basis = Basis(Vector3.UP, lead) * at.basis
				if _progress <= dt / _duration + .00001:
					_target[i] = aim * _rest[i]
				else:
					_target[i] = _target[i].interpolate_with(aim * _rest[i], 1. - exp(-dt * 13.0))
			planted = planted.interpolate_with(_target[i], u)
			planted.origin.y += lift
			if _progress >= 1.0:
				_anchor[i] = _target[i]
		_support[i] = planted.origin.y - at.origin.y <= _rest[i].origin.y + SUPPORT_BAND
		_latest[i] = planted
		_plant(i, inv * planted)
	if _progress >= 1.0:
		_next = 1 - _swing
		_swing = -1
