extends Node3D
## Render adapter for main.tscn. Combat owns time, ammo, collisions and hit events.
const Rig = preload("res://game/rig.gd")
const Turn = preload("res://world/turn.gd")
const Trail = preload("res://world/trail.gd")
const HUMAN := [
	"idle",
	"walk",
	"run",
	"jump",
	"sword",
	"guard",
	"bow",
	"ride",
	"ride_sword",
	"ride_guard",
	"ride_bow",
	"fall",
	"mount"
]
const HORSE := ["idle", "walk", "trot", "gallop", "jump"]
const STRIDES := {"walk": 1.44, "trot": 3.54, "gallop": 5.25}
const SEAT := Transform3D(Basis.IDENTITY, Vector3(0, 1.60, 0))
const WEAPONS := ["Sword", "Bow", "Shield", "Stirrups", "Mantle"]
var role := ""
var sources: Array[PackedScene] = []
var rig := Rig.new()
var steed: Node3D
var rider: Node3D
var man_anim: AnimationPlayer
var mount_anim: AnimationPlayer
var bones: Skeleton3D
var back := -1
var hand := -1
var rein := -1
var grip := Vector3.ZERO
var rein_weight := 0.0
var steering := Turn.new()
var trail: Trail
var human := Sampler.new()
var horse := Sampler.new()
var equipped := {}
var step := 0.0
var foot_step := 0.0
var was_mounted := false
var changed := false
var boarding := 1.0
var start_pose := Transform3D.IDENTITY
var last_world := Transform3D.IDENTITY
var previous := false
var jump_time := 0.0
var jumped := false
var fallen := false


# Use authored transforms and short, deterministic blends. Seeking never fires a gameplay action.
class Sampler:
	var player: AnimationPlayer
	var skeleton: Skeleton3D
	var previous_pose: Array[Transform3D] = []
	var name := ""
	var seconds := 0.0
	var mix := 1.0

	func bind(anim: AnimationPlayer, sk: Skeleton3D) -> void:
		player = anim
		skeleton = sk
		player.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL

	func sample(clip: String, dt: float, phase := -1.0, blend := .1) -> void:
		if clip != name:
			previous_pose.clear()
			if not name.is_empty():
				for i in skeleton.get_bone_count():
					previous_pose.append(skeleton.get_bone_pose(i))
			mix = 1.0 if previous_pose.is_empty() else 0.0
			name = clip
			seconds = 0.0
			player.play(clip, 0.0)
		var duration := player.current_animation_length
		seconds = seconds + dt
		var at := fposmod(seconds, duration)
		if clip == "fall":
			at = minf(seconds, duration)
		if phase >= 0.0:
			at = clampf(phase, 0., 1.) * duration
		# Restore unkeyed joints when switching to a sparse action (e.g. idle).
		skeleton.reset_bone_poses()
		player.seek(at, true)
		if mix < 1.0:
			mix = minf(1., mix + dt / maxf(blend, .001))
			var w := smoothstep(0.0, 1.0, mix)
			for i in skeleton.get_bone_count():
				var pose := skeleton.get_bone_pose(i)
				skeleton.set_bone_pose(i, previous_pose[i].interpolate_with(pose, w))

		# Raise the two stirrup treads 2 mm into contact with the boot soles.
		if clip.begins_with("ride") or clip == "mount":
			for key in ["Stirrup_L", "Stirrup_R"]:
				var joint := skeleton.find_bone(key)
				var tread := skeleton.get_bone_global_pose(joint)
				tread.origin.y += .002
				skeleton.set_bone_global_pose(joint, tread)


func _sync_reins(dt: float, held: bool) -> void:
	# The left glove carries the reins during a cut and a shield block.
	# During archery, both hands are occupied, so lay the reins over the pommel.
	rein_weight = move_toward(rein_weight, 1.0 if held else 0.0, dt * 10.)
	var contact := human.skeleton.global_transform * (human.skeleton.get_bone_global_pose(hand) * grip)
	var target := bones.get_bone_global_pose(rein)
	var slack := bones.get_bone_global_pose(back) * bones.get_bone_global_rest(back).affine_inverse()
	var tucked := slack * Vector3(-.228, 1.655, -.535)
	var local_grip := bones.global_transform.affine_inverse() * contact
	target.origin = tucked.lerp(local_grip, rein_weight)
	bones.set_bone_global_pose(rein, target)


static func gear(root: Node3D) -> Dictionary:
	var slots := {}
	for node in root.find_children("*", "MeshInstance3D", true, false):
		for slot in WEAPONS:
			if String(node.name).begins_with(slot):
				slots[slot] = node
	return slots


static func dress(slots: Dictionary, archery: bool, riding: bool) -> void:
	for key in slots:
		var active := true
		match key:
			"Bow":
				active = archery
			"Sword":
				active = not archery
			"Stirrups", "Mantle":
				active = riding
		slots[key].visible = active


func _import(path: String, clips: Array, driver: Sampler) -> AnimationPlayer:
	var scene := load(path) as PackedScene
	if not scene:
		push_error("Missing combat actor " + path)
		return null
	var model := scene.instantiate() as Node3D
	var anim := model.find_child("AnimationPlayer", true, false) as AnimationPlayer
	var joints := model.find_children("*", "Skeleton3D", true, false)
	var valid := (
		anim != null
		and joints.size() == 1
		and model.find_children("*", "CollisionObject3D", true, false).is_empty()
	)
	for clip in clips:
		if not anim or not anim.has_animation(clip):
			valid = false
	if not valid:
		push_error("Invalid M1 rig or animation set " + path)
		model.free()
		return null
	sources.append(scene)
	add_child(model)
	driver.bind(anim, joints.front())
	if driver == human:
		rider = model
		equipped = gear(model)
		hand = driver.skeleton.find_bone("Hand_L")
		grip = driver.skeleton.get_bone_global_rest(hand).affine_inverse() * Vector3(-.185, .31, -.49)
	else:
		steed = model
		bones = driver.skeleton
		back = bones.find_bone("Back")
		rein = bones.find_bone("ReinHold")
		steering.setup(bones)
		steering.parked = role == "horse"
		trail = Trail.new()
		add_child(trail)
		trail.setup(steed)
		var body: MeshInstance3D = bones.get_node("Qizili_Skin")
		for i in body.mesh.get_surface_count():
			var surface := body.mesh.surface_get_material(i) as StandardMaterial3D
			if surface and surface.resource_name.begins_with("Copper bay"):
				var coat := surface.duplicate() as StandardMaterial3D
				coat.roughness = .72
				coat.albedo_color = Color(.82, .94, .92)
				body.set_surface_override_material(i, coat)
	return anim


func build(kind: String) -> void:
	role = kind
	add_child(rig)
	rig.build(kind)
	if kind != "horse":
		man_anim = _import(
			"res://assets/enemy.glb" if kind == "enemy" else "res://assets/rider.glb", HUMAN, human
		)
		if man_anim:
			rig.rider_root.hide()
			dress(equipped, false, false)
	if kind != "enemy":
		mount_anim = _import("res://assets/horse.glb", HORSE, horse)
		if mount_anim:
			rig.horse_root.hide()
			steed.visible = kind == "horse"
	rig.visible = not complete()
	pose(0., 0., false, false, 1, false, 0., 0., false)


func complete() -> bool:
	return (man_anim != null or role == "horse") and (mount_anim != null or role == "enemy")


func saddle() -> Transform3D:
	var shift := bones.get_bone_global_pose(back) * bones.get_bone_global_rest(back).affine_inverse()
	var ref := global_transform.affine_inverse() * bones.global_transform
	return ref * shift * ref.affine_inverse() * SEAT


func horse_pose(dt: float, speed: float, mounted: bool, airborne: bool, reverse: bool) -> void:
	steed.visible = mounted or role == "horse"
	if steed.visible:
		var gait := "idle"
		var cycle := -1.0
		if airborne:
			gait = "jump"
			cycle = clampf(jump_time / .7333, 0., 1.)
		elif speed > .055:
			gait = "gallop" if speed > 6.2 else ("trot" if speed > 2.75 else "walk")
			step = fposmod(step + (-1.0 if reverse else 1.0) * dt * speed / float(STRIDES[gait]), 1.)
			cycle = step
		horse.sample(gait, dt, cycle, .095)
		if changed:
			steering.reset()
		steering.apply(dt, speed, not airborne)
	trail.update_dust(dt, speed if mounted and not airborne else 0., step)


# The authored mount action describes posture. The root follows the actual
# starting flank or dismount point returned by the collision controller.
func _boarding_pose(foot: Transform3D, seat: Transform3D, u: float) -> Transform3D:
	var times := [0., .22, .52, .82, 1.]
	var lift := [0., .28, .84, 1.53, 1.60]
	var radius := [1., .92, .71, .28, 0.]
	var flank := foot.origin - seat.origin
	flank.y = 0.
	radius[0] = flank.length()
	var idx := 0
	while idx < 3 and u > times[idx + 1]:
		idx += 1
	var weight := inverse_lerp(times[idx], times[idx + 1], u)
	var y := lerpf(lift[idx], lift[idx + 1], weight)
	var x := lerpf(radius[idx], radius[idx + 1], weight)
	var shift := seat.origin + flank.normalized() * x
	shift.y = lerpf(foot.origin.y, seat.origin.y, y / 1.6)
	return Transform3D(foot.basis.slerp(seat.basis, smoothstep(0., .8, u)), shift)


func pose(
	dt: float,
	speed: float,
	mounted: bool,
	airborne: bool,
	weapon: int,
	block: bool,
	draw: float,
	swing: float,
	dead: bool,
	local_velocity := Vector3.ZERO
) -> void:
	if not complete():
		rig.pose(dt, speed, mounted, airborne, weapon, block, draw, swing, dead, local_velocity)
		if man_anim:
			rider.hide()
		if mount_anim:
			steed.hide()
		return
	changed = previous and mounted != was_mounted
	jump_time = (jump_time + dt if jumped else 0.) if airborne else 0.
	jumped = airborne
	if mount_anim:
		horse_pose(dt, speed, mounted, airborne, local_velocity.z > .01)
	if man_anim:
		var seated := mounted and not dead
		var clip := "idle"
		var phase := -1.
		var prefix := "ride_" if seated else ""
		if dead:
			clip = "fall"
		elif swing > 0:
			clip = prefix + "sword"
			phase = swing
		elif block:
			clip = prefix + "guard"
		elif weapon == 2:
			clip = prefix + "bow"
			phase = draw
		elif seated:
			clip = "ride"
			phase = step if speed > .05 else -1.
		elif airborne:
			clip = "jump"
			phase = minf(jump_time / .6833, 1.)
		elif speed > .07:
			clip = "run" if speed > 4.1 else "walk"
			var stride := (5.55 if clip == "run" else 3.45) * man_anim.get_animation(clip).length
			foot_step = fposmod(foot_step + dt * speed / stride * (-1. if local_velocity.z > .15 else 1.), 1.)
			phase = foot_step
		if changed or (dead and not fallen and mounted):
			boarding = 0.
			start_pose = global_transform.affine_inverse() * last_world
		fallen = dead
		var vault := man_anim.has_animation("mount") and not dead
		boarding = minf(1., boarding + dt / (.7 if vault else .42))
		var target := saddle() if seated else Transform3D.IDENTITY
		if dead and mounted:
			target.origin.x = 1.12
		var dressed := seated
		if boarding < 1. and vault:
			# Keep the root on its arc even when the controller accepts an early hit or jump.
			var vault_phase := boarding if mounted else 1. - boarding
			rider.transform = (
				_boarding_pose(start_pose, target, vault_phase)
				if mounted
				else _boarding_pose(target, start_pose, vault_phase)
			)
			if swing <= 0. and not block and draw <= 0.:
				clip = "mount"
				phase = vault_phase
			dressed = vault_phase > .78
		elif boarding < 1.:
			rider.transform = start_pose.interpolate_with(target, smoothstep(0., 1., boarding))
			rider.position.y += .31 * sin(PI * boarding)
		else:
			rider.transform = target
		human.sample(clip, dt, phase, .065 if swing > 0 or clip == "mount" else .095)
		if mounted:
			_sync_reins(dt, seated and boarding >= .94 and not clip.ends_with("bow"))
		else:
			rein_weight = 0.
		dress(equipped, clip.ends_with("bow"), dressed)
		last_world = rider.global_transform
	was_mounted = mounted
	previous = true
