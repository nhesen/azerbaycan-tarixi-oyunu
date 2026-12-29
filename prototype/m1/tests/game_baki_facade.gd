extends "res://world/check_entry.gd"
## Actual main.tscn draws. A private triangle layer measures the view and the
## ballistic arc separately. A hit beyond the reticle is not necessarily a miss.
const VISIBLE := 16
const DT := 1./60.
var impacts: Array[Vector3] = []


func _reference() -> void:
	var town := scene.get_node("Courtyard/BakuGate/Mahalla") as Node3D
	for part in town.find_children("*","MeshInstance3D",true,false):
		if not part.is_visible_in_tree() or part.mesh==null:
			continue
		var body := StaticBody3D.new()
		body.collision_layer = VISIBLE
		body.collision_mask = 0
		var shape := CollisionShape3D.new()
		var surface: ConcavePolygonShape3D = part.mesh.create_trimesh_shape()
		surface.backface_collision = true
		shape.shape = surface
		part.add_child(body)
		body.add_child(shape)


func _trace(start: Vector3, end: Vector3, mask := VISIBLE) -> Vector3:
	var ray := PhysicsRayQueryParameters3D.create(start,end,mask)
	var hit: Dictionary = scene.get_world_3d().direct_space_state.intersect_ray(ray)
	return hit.get("position",Vector3.INF)


func _flight(p: Vector3, v: Vector3) -> Vector3:
	for tick in 54:
		var end := p + v*DT + Vector3.DOWN*(4.905*DT*DT)
		var hit := _trace(p,end)
		if hit.is_finite():
			return hit
		p = end
		v.y -= 9.81*DT
	return Vector3.INF


func _cross_sections() -> void:
	var missing := 0
	var early := 0
	var worst := 0.
	var camera: Camera3D = scene.camera
	var saved := camera.global_transform
	for i in 109:
		var a := Vector3(-13.5+.25*i,1.55,-14.)
		var b := a+Vector3.FORWARD*26.
		var limit := _trace(a,b,1)
		var surface := _trace(a,b)
		camera.global_transform = Transform3D(Basis.IDENTITY,a)
		var hit: Vector3 = scene._aim_point()
		if absf(limit.z+18.)>.001 or not surface.is_finite() or not hit.is_finite():
			missing += 1
			continue
		if limit.z-surface.z>1.: early += 1
		worst = maxf(worst,surface.distance_to(hit))
	print("North samples 109 missing ",missing," gaps over 1m ",early," peak error ",worst)
	require(missing==0 and worst<.005,"movement boundary and first visible faces across the court")
	var a := Vector3(0.,1.86,3.)
	camera.global_transform = Transform3D(Basis.IDENTITY,a)
	require(scene._aim_point().z < -3.,"centre of gate stays open")
	camera.global_position += Vector3.RIGHT*2.
	require(scene._aim_point().z > 0.,"gate stone still blocks the shot")
	camera.global_transform = saved


func _feedback(kind: String, at: Vector3) -> void:
	if kind=="stone":
		impacts.append(at)


func _trial(x: float, pitch: float) -> void:
	scene = MAIN.instantiate()
	root.add_child(scene)
	current_scene = scene
	scene.hero.global_position = Vector3(x,.012,-10)
	_reference()
	impacts.clear()
	scene.duel.feedback.connect(_feedback)
	for i in 3: await physics_frame
	if pitch==0.: _cross_sections()
	tap(KEY_ENTER)
	tap(KEY_2)
	turn(0.,-.052)
	turn(0.,pitch)
	cut(true)
	for i in 65: await physics_frame
	var from: Vector3 = scene.camera.global_position
	var visible := _trace(from,from-scene.camera.global_basis.z*60.)
	var aim: Vector3 = scene._aim_point()
	require(visible.is_finite() and aim.distance_to(visible)<.005,"reticle selects visible surface")
	var origin: Vector3 = scene.hero.global_position + Vector3.UP*1.41
	cut(false)
	await physics_frame
	require(scene.duel._arrows.size()==1,"one arrow launched")
	if not scene.duel._arrows.is_empty():
		var shot = scene.duel._arrows[0]
		var expected := _flight(origin,shot.velocity+Vector3.UP*(9.81*DT))
		for i in 54:
			if scene.duel._arrows.is_empty(): break
			await physics_frame
		print("x=",x," pitch=",pitch," aim=",aim," visual=",visible," impact=",impacts," arc=",expected)
		require(expected.is_finite() and impacts.size()==1 and impacts[0].distance_to(expected)<.005,
				"first ballistic contact matches the visible triangles")
		require(scene.duel._arrows.is_empty(),"arrow stopped")
	require(scene.duel.ammo==7 and scene.duel.enemy_hp==94 and scene.duel.player_hp==140,"one shot, no damage")
	scene.free()


func _run() -> void:
	root.size = Vector2i(1920,1080)
	await _trial(-1.05,0.)
	await _trial(-7.53,.20)
	await _trial(-7.53,.39)
	print("M2 facade failures ",failures)
	quit(int(failures>0))
