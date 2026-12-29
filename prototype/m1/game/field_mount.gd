extends RefCounted
## Qizili has two source takes. Drive the travel cycle by distance, never by
## frame count. A fast stride is an approximation, not a captured gallop.
const Motion = preload("res://world/horse_motion.gd")
var motion := Motion.new()
var bones: Skeleton3D
var back: int
var horse: Node3D
var anim: AnimationPlayer
var phase := 0.0
var lift := 0.0

func setup(root: Node3D) -> AnimationPlayer:
	horse = root
	anim = root.find_child("AnimationPlayer",true,false)
	bones = root.find_children("*","Skeleton3D",true,false)[0]
	back = bones.find_bone("Back")
	anim.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	motion.setup(bones)
	var mesh := bones.get_node("Qizili_Skin") as MeshInstance3D
	for i in mesh.mesh.get_surface_count():
		var m := mesh.mesh.surface_get_material(i) as StandardMaterial3D
		if m and m.resource_name.begins_with("Copper bay"):
			var bay := m.duplicate() as StandardMaterial3D
			bay.albedo_color = Color(.82,.94,.92)
			bay.roughness = .72
			mesh.set_surface_override_material(i,bay)
		elif m and m.resource_name == "Eye reflection":
			var glint := m.duplicate() as StandardMaterial3D
			glint.albedo_color = Color(.38,.32,.26)
			glint.roughness = .41
			mesh.set_surface_override_material(i,glint)
	return anim

func sample_pose(dt: float, speed: float, airborne: bool) -> Transform3D:
	var moving := speed > .12
	var key := "Qizili_Walk" if moving else "Qizili_Idle"
	if anim.assigned_animation != key:
		anim.play(key,.14)
		anim.advance(0)
	if moving:
		var stride := maxf(1.44, speed / 2.35)
		phase = fposmod(phase + dt * speed/stride,1.)
		anim.advance(dt)
		anim.seek(anim.current_animation_length * phase,true)
		anim.advance(0)
	else:
		anim.advance(dt)
	lift = move_toward(lift,1. if airborne else 0.,dt*6.)
	horse.rotation.x = lift * .105
	motion.step(dt,speed,airborne)
	var skin := bones.get_bone_global_pose(back) * bones.get_bone_global_rest(back).affine_inverse()
	var xf := horse.global_transform.affine_inverse() * bones.global_transform
	return horse.transform * xf * skin * xf.affine_inverse() * Transform3D(Basis.IDENTITY,Vector3(0,1.60,0))
