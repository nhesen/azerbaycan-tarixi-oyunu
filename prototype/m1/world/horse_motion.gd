extends RefCounted
## Qizili's leg chains are siblings under Base, not a hierarchy.
## Apply after sampling a fresh animation pose in skeleton space each tick.
const HAIR = preload("res://world/horse_hair.gdshader")
const LINKS := ["Top", "Upper", "Lower", "Pastern", "Hoof"]
const TURN_PERIOD := 0.44
const SWING := 0.425

class Leg:
	var joints := PackedInt32Array()
	var rest: Transform3D
	var planted: Transform3D
	var start: Transform3D
	var finish: Transform3D
	var phase := 1.0
	var delay := 0.0
	var left: bool
	var rear: bool

var rig: Skeleton3D
var legs: Array[Leg] = []
var hair: Array[ShaderMaterial] = []
var previous: Transform3D
var active := false
var hair_time := 0.0
var bend := 0.0
var tip := 0.0

func setup(skeleton: Skeleton3D) -> void:
	rig = skeleton
	legs.clear()
	hair.clear()
	active = false
	previous = rig.global_transform
	for prefix in ["FrontL", "HindR", "FrontR", "HindL"]:
		var leg := Leg.new()
		for suffix in LINKS:
			var idx := rig.find_bone(prefix + suffix)
			if idx < 0:
				legs.clear()
				return
			leg.joints.append(idx)
		leg.rest = rig.get_bone_global_rest(leg.joints[4])
		leg.left = prefix.ends_with("L")
		leg.rear = prefix.begins_with("Hind")
		legs.append(leg)
	var mesh := rig.get_node_or_null("Qizili_Skin") as MeshInstance3D
	if not mesh:
		return
	for i in mesh.mesh.get_surface_count():
		var source := mesh.mesh.surface_get_material(i) as StandardMaterial3D
		if source and source.resource_name.begins_with("Chestnut "):
			var mat := ShaderMaterial.new()
			mat.shader = HAIR
			mat.set_shader_parameter("hair_color", source.albedo_color)
			mat.set_shader_parameter("lock_index", source.resource_name.to_float())
			mesh.set_surface_override_material(i, mat)
			hair.append(mat)

func step(dt: float, speed: float, airborne := false) -> void:
	if legs.is_empty():
		return
	var xf := rig.global_transform
	var old := previous
	previous = xf
	var turn := old.basis.z.signed_angle_to(xf.basis.z, Vector3.UP)
	if dt <= 0.0 or absf(turn) > .45 or old.origin.distance_to(xf.origin) > .8:
		active = false
		return
	var yaw_rate := clampf(turn / dt, -2.5, 2.5)
	hair_time += dt
	bend = lerpf(bend, -yaw_rate * .075, 1.0 - exp(-dt * 8.0))
	tip = lerpf(tip, bend, 1.0 - exp(-dt * 5.5))
	for mat in hair:
		mat.set_shader_parameter("movement", Vector4(hair_time, bend, tip, minf(absf(speed) / 4.0, 1.0)))
	# The walk clip takes over as the horse gains speed.
	var weight := 1.0 - smoothstep(.14, 1.1, absf(speed))
	if airborne or weight <= 0.0:
		active = false
		return
	if not active:
		if absf(yaw_rate) < .001:
			return
		active = true
		for leg in legs:
			leg.planted = old * leg.rest
			leg.phase = 1.0
			# Stagger diagonal pairs. Start with the outside of the sweep.
			var leads := (leg.left != leg.rear) == (yaw_rate > 0)
			leg.delay = (0.0 if leads else .5) + (.075 if leg.rear else 0.0)
	var period := TURN_PERIOD / clampf(absf(yaw_rate) / 1.1, 1.0, 1.52)
	var movement := (xf.origin - old.origin) / dt
	var settled := absf(yaw_rate) < .001 and absf(speed) < .001
	for leg in legs:
		leg.delay -= dt / period
		if leg.phase >= 1.0 and leg.delay <= 0:
			leg.delay += 1.0
			var displaced := leg.planted.origin.distance_to(xf * leg.rest.origin)
			if absf(yaw_rate) > .01 or displaced > .018:
				# Land ahead of the body so the leg passes its neutral position in stance.
				var lead := period * (SWING + (1.0 - SWING) * .5) - dt
				var heading := Basis(Vector3.UP, yaw_rate * lead) * xf.basis
				leg.start = leg.planted
				leg.finish = Transform3D(heading, xf.origin + movement * lead) * leg.rest
				# A quick reversal can otherwise fling a hind leg across its mate.
				var stride := leg.finish.origin - leg.start.origin
				leg.finish.origin = leg.start.origin + stride.limit_length(.515)
				leg.phase = 0.0
		if leg.phase < 1.0:
			leg.phase = minf(1.0, leg.phase + dt / (SWING * period))
			# Lift before swinging, set the toe down after the horizontal motion.
			var t := leg.phase
			leg.planted = leg.start.interpolate_with(leg.finish, smoothstep(.145,.855,t))
			leg.planted.origin.y += .095 * sin(PI * t) * sin(PI * t)
		if leg.phase < 1.0 or leg.planted.origin.distance_to(xf * leg.rest.origin) > .018:
			settled = false
		var target := xf.affine_inverse() * leg.planted
		var hoof := rig.get_bone_global_pose(leg.joints[4])
		_solve(leg, hoof.interpolate_with(target, weight))
	if settled:
		active = false


func _solve(leg: Leg, target: Transform3D) -> void:
	# FABRIK retains the authored bend and segment lengths across the four links.
	var points := PackedVector3Array()
	var lengths := PackedFloat32Array()
	var pose: Array[Transform3D] = []
	for i in 5:
		pose.append(rig.get_bone_global_pose(leg.joints[i]))
		points.append(pose[i].origin)
		if i > 0:
			lengths.append(points[i].distance_to(points[i-1]))
	for iteration in 8:
		points[4] = target.origin
		for i in range(3,-1,-1):
			points[i] = points[i+1] + points[i+1].direction_to(points[i]) * lengths[i]
		points[0] = pose[0].origin
		for i in 4:
			points[i+1] = points[i] + points[i].direction_to(points[i+1]) * lengths[i]
		if points[4].distance_squared_to(target.origin) < .000001:
			break
	# Small remaining extension for nearly straight legs is spread across the chain.
	var residual := target.origin - points[4]
	for i in 5:
		points[i] += residual * (i * .25)
	for i in 4:
		var axis := pose[i].origin.direction_to(pose[i+1].origin)
		var rotation := Basis(Quaternion(axis, points[i].direction_to(points[i+1])))
		rig.set_bone_global_pose(leg.joints[i], Transform3D(rotation * pose[i].basis, points[i]))
	rig.set_bone_global_pose(leg.joints[4], target)
