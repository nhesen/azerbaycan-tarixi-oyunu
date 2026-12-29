extends Node3D
## Render-only adapter. One incomplete import must not remove the playable rig.
const Rig = preload("res://game/rig.gd")
const HUMAN := ["idle","walk","run","jump","sword","guard","bow","ride","ride_sword","ride_guard","ride_bow","fall"]
const HORSE := ["idle","trot","gallop","jump"]
var rig := Rig.new()
var rider: Node3D
var steed: Node3D
var man_anim: AnimationPlayer
var mount_anim: AnimationPlayer
var role := ""

func _import(path: String, clips: Array) -> AnimationPlayer:
	if not ResourceLoader.exists(path):
		return null
	var pack := load(path) as PackedScene
	if not pack:
		return null
	var root := pack.instantiate() as Node3D
	if not root:
		return null
	var anim := root.find_child("AnimationPlayer",true,false) as AnimationPlayer
	var ok := anim != null and not root.find_children("*","Skeleton3D",true,false).is_empty()
	ok = ok and root.find_children("*","CollisionObject3D",true,false).is_empty()
	for clip in clips:
		if not anim or not anim.has_animation(clip):
			ok=false
			break
	if not ok:
		push_warning("M1 model contract failed: "+path)
		root.free()
		return null
	add_child(root)
	if clips == HUMAN:
		rider=root
	else:
		steed=root
	anim.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	return anim

func build(kind: String) -> void:
	role=kind
	add_child(rig)
	rig.build(kind)
	if kind!="horse":
		man_anim=_import("res://assets/characters/"+kind+".glb",HUMAN)
		if man_anim:
			rig.rider_root.hide()
	if kind!="enemy":
		mount_anim=_import("res://assets/horse/horse.glb",HORSE)

func _sample(anim: AnimationPlayer, clip: String, dt: float, progress := -1.0) -> void:
	if anim.assigned_animation != clip:
		anim.play(clip,.115)
	if progress>=0:
		anim.seek(clampf(progress,0.,1.)*anim.current_animation_length,true)
		anim.advance(0)
	else:
		if clip!="fall" and anim.current_animation_position+dt>=anim.current_animation_length:
			anim.seek(0.0)
		anim.advance(dt)

func pose(dt: float, speed: float, mounted: bool, airborne: bool, weapon: int, block: bool, draw: float, swing: float, dead: bool, local_velocity := Vector3.ZERO) -> void:
	rig.pose(dt,speed,mounted,airborne,weapon,block,draw,swing,dead,local_velocity)
	if mount_anim:
		rig.horse_root.hide()
		steed.visible=mounted or role=="horse"
		if steed.visible:
			var gait := "gallop" if speed>6.2 else ("trot" if speed>.15 else "idle")
			_sample(mount_anim,"jump" if airborne else gait,dt)
	if man_anim:
		rider.position.y=1.49 if mounted and not dead else 0.0
		var clip := "run" if speed>4.1 else ("walk" if speed>.15 else "idle")
		var phase := -1.
		var prefix := "ride_" if mounted else ""
		if dead:
			clip="fall"
		elif swing>0:
			clip=prefix+"sword"
			phase=swing
		elif block:
			clip=prefix+"guard"
		elif weapon==2:
			clip=prefix+"bow"
			phase=draw
		elif mounted:
			clip="ride"
		elif airborne:
			clip="jump"
		_sample(man_anim,clip,dt,phase)
