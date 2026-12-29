extends Node3D
## The IK solver drives separate rigid plates. On foot we retain its articulated
## legs. Mounted, use the original saddle coat and boots with the Back anchor.
const Rig = preload("res://game/rig.gd")
var joints := {}
var pieces := {}
var palette := {}
var pelvis: Node3D
var loose_hand: Node3D
var actor: Rig
var seat: Node3D
var sash: Node3D
var legs: Array[Node3D] = []

func _joint(source: Node3D, parent: Node3D, keep_mesh := false) -> Node3D:
	var pivot := Node3D.new()
	pivot.name = source.name
	parent.add_child(pivot)
	joints[source] = pivot
	if keep_mesh:
		for item in source.get_children():
			if item is MeshInstance3D:
				pivot.add_child(item.duplicate())
	return pivot

func _wear(label: String, pivot: Node3D, offset := Vector3.ZERO) -> MeshInstance3D:
	var piece := pieces[label] as MeshInstance3D
	piece.owner = null
	piece.get_parent().remove_child(piece)
	pivot.add_child(piece)
	piece.transform = Transform3D(Basis.IDENTITY, offset)
	for i in piece.mesh.get_surface_count():
		var m := piece.mesh.surface_get_material(i)
		if m and palette.has(m.resource_name):
			piece.set_surface_override_material(i, palette[m.resource_name])
	return piece

func _breathe(helm: Node3D, actions: Array) -> AnimationPlayer:
	# Additive head follow-through over the shared UAL/IK locomotion.
	var anim := AnimationPlayer.new()
	add_child(anim)
	anim.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	var lib := AnimationLibrary.new()
	for key in actions:
		var clip := Animation.new()
		var strike: bool = key.ends_with("sword")
		var hold: bool = key.ends_with("guard") or key.ends_with("bow")
		clip.length = .58 if strike else (1.0 if hold else 2.3)
		if key != "fall" and not strike:
			clip.loop_mode = Animation.LOOP_LINEAR
		var pitch := -.084 if hold else (-.055 if key in ["run","jump"] else 0.)
		var amount := .078 if strike else (.035 if key.begins_with("ride") else .018)
		var track := clip.add_track(Animation.TYPE_ROTATION_3D)
		clip.track_set_path(track, NodePath(str(get_path_to(helm))))
		for i in 9:
			var phase := i / 8.
			var nod := amount * (1.0 - cos(TAU * phase))
			var look := sin(TAU * phase) * (.16 if strike else .023)
			if key == "fall":
				nod = .31 * smoothstep(0.,.3,phase)
			clip.rotation_track_insert_key(track, clip.length * phase,Quaternion.from_euler(Vector3(pitch-nod,look,0)))
		lib.add_animation(key,clip)
	anim.add_animation_library("",lib)
	return anim

func _equipment(chest: Node3D) -> void:
	# Leather tube, two chased bands, individual shafts and split fletchings.
	var g := preload("res://game/rig_mesh.gd").new()
	var foot := Vector3(-.10,.045,.18)
	var rim := Vector3(.197,.531,.175)
	var axis := (rim-foot).normalized()
	var across := Vector3(-axis.y,axis.x,0.)
	g.rod(Color("442519"),foot,rim,.042,.065,18)
	for d in [0.,.04,.50,.55]:
		var width: float = .068 - d*.038
		g.rod(Color("b8894d"),rim-axis*d,rim-axis*(d+.012),width,width,18)
	for i in 6:
		var angle := TAU * float(i)/6.
		var base := rim + (across*sin(angle) + Vector3.BACK*cos(angle))*.038
		var end := base + axis*(.215 + .029*sin(2.5*i)) + (base-rim)*.65
		g.rod(Color("a47343"),base-axis*.028,end,.004)
		g.rod(Color("beac86"),end-axis*.082,end,.012,.006,4)
		g.rod(Color("673825"),end,end+axis*.017,.004)
	g.flush(chest)

func setup(rig: Rig, guard: bool, actions: Array) -> AnimationPlayer:
	actor = rig
	var base := (load("res://assets/rider.glb") as PackedScene).instantiate()
	var kit := (load("res://assets/armor.glb") as PackedScene).instantiate()
	for part in base.find_children("*","MeshInstance3D",true,false):
		pieces[part.name] = part
		for i in part.mesh.get_surface_count():
			var m := part.mesh.surface_get_material(i) as StandardMaterial3D
			if not m or palette.has(m.resource_name):
				continue
			var p := m.duplicate() as StandardMaterial3D
			if guard and m.resource_name.begins_with("01"):
				p.albedo_color = Color(5.8,.10,.09)
			if m.resource_name.begins_with("04"):
				p.roughness = .87
				p.metallic = 0.
			palette[m.resource_name] = p
	for part in kit.find_children("*","MeshInstance3D",true,false):
		pieces[part.name] = part
	pelvis = _joint(rig.rider_root,self)
	seat = _wear("Saddle_coat",pelvis)
	sash = _wear("Sash",pelvis)
	var chest := _joint(rig.torso,pelvis)
	_wear("Cuirass",chest)
	if not guard:
		_equipment(chest)
	var helmet := _wear("Head_helm",_joint(rig.head,chest),Vector3(0,.024,-.036))
	helmet.scale = Vector3.ONE * .955
	for i in 2:
		for segment in rig.legs[i]:
			legs.append(_joint(segment,pelvis,true))
		var side := "L" if i == 0 else "R"
		_wear("Upper"+side,_joint(rig.arms[i][0],chest))
		_wear("Bracer"+side,_joint(rig.arms[i][1],chest))
		var grip := _joint(rig.arms[i][2],chest)
		if i == 0:
			var glove := _wear("GloveL",grip)
			loose_hand = glove.duplicate()
			loose_hand.name = "BowHand"
			loose_hand.scale.x = -1.
			var buckler := _wear("Shield",_joint(rig.shield,grip))
			buckler.rotate_y(PI)
			var bow := _joint(rig.bow,grip,true)
			for cord in rig.cords:
				_joint(cord,bow,true)
		else:
			grip.add_child(loose_hand)
			_wear("BladeHand",_joint(rig.sword,grip))
	_joint(rig.nock,chest,true)
	kit.free()
	base.free()
	pieces.clear()
	palette.clear()
	sync(Transform3D.IDENTITY,false)
	return _breathe(helmet,actions)

func sync(anchor: Transform3D, anchored: bool) -> void:
	for src in joints:
		var node: Node3D = joints[src]
		node.transform = src.transform
		node.visible = src == actor.rider_root or src.visible
	var seated := actor.ride >= .5 and actor.fall < .46
	seat.visible = seated
	sash.visible = not seated
	for item in legs:
		item.visible = not seated
	loose_hand.visible = not actor.sword.visible
	if anchored and actor.fall <= .001:
		pelvis.transform = pelvis.transform.interpolate_with(anchor, smoothstep(.7,1.,actor.ride))
