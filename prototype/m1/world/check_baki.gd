extends "res://world/check_entry.gd"
## Checks the integrated level. Layer 16 only exists in this test instance.
## The gameplay collision layer stays untouched.
const VISUAL := 16
var town: Node3D
var yard: Node3D
var samples := 0
var last_x := 0.0
var last_bearing := Vector2.ZERO

func visible_mesh(part: MeshInstance3D) -> void:
	if not part.mesh or not part.is_visible_in_tree():
		return
	var ref := StaticBody3D.new()
	ref.collision_layer = VISUAL
	ref.collision_mask = 0
	var hull := CollisionShape3D.new()
	var surface := part.mesh.create_trimesh_shape()
	surface.backface_collision = true
	hull.shape = surface
	part.add_child(ref)
	ref.add_child(hull)

func check_meshes() -> void:
	for kind in ["Light3D", "Camera3D", "CollisionObject3D"]:
		require(town.find_children("*", kind, true, false).is_empty(), "no extra " + kind)
	var tris := 0
	for chunk in ["Caravan court", "Bend", "Upper court", "Hill", "West wing", "East wing", "South gardens"]:
		var node := town.get_node_or_null(chunk) as MeshInstance3D
		require(node != null and node.is_visible_in_tree() and node.mesh != null, chunk + " visible")
		if not node or not node.mesh:
			continue
		var box := node.global_transform * node.mesh.get_aabb()
		var outside := box.position.x >= 14.0 or box.end.x <= -14.0 or box.position.z >= 18.0 or box.end.z <= -18.0
		require(outside, "%s intersects arena %s" % [chunk, box])
		var stone := false
		for i in node.mesh.get_surface_count():
			var a := node.mesh.surface_get_arrays(i)
			tris += int(a[Mesh.ARRAY_INDEX].size()/3.0)
			var m := node.get_active_material(i) as StandardMaterial3D
			if m == null or m.resource_name != "Kohne limestone":
				continue
			stone = m.normal_enabled and m.normal_texture != null and m.albedo_texture != null and m.roughness_texture != null
			require(a[Mesh.ARRAY_TEX_UV] != null and a[Mesh.ARRAY_COLOR] != null and a[Mesh.ARRAY_TANGENT] != null, chunk + " UV, colour and tangents")
		require(stone, chunk + " PBR")
	print("Imported town triangles ", tris)
	for part in yard.get_children():
		if part is MeshInstance3D and part.mesh and part.mesh.get_aabb().size.y > 3.0:
			visible_mesh(part)
	for branch in [town, yard.get_node("Gate")]:
		for part in branch.find_children("*","MeshInstance3D",true,false):
			visible_mesh(part)

func sample_view(tag: String) -> void:
	# Sample the three-dimensional aperture from the live game camera.
	# Include the side and end ramparts. Physics bounds are checked separately.
	var cam: Camera3D = scene.camera
	var origin := cam.global_position
	var space := yard.get_world_3d().direct_space_state
	var hits := {}
	for ix in range(-10,11):
		for iy in range(3,28):
			var point := Vector3(ix*.142,iy*.145,0)
			if not cam.is_position_in_frustum(point):
				continue
			var query := PhysicsRayQueryParameters3D.create(origin, origin.direction_to(point)*75.0+origin, VISUAL)
			var hit := space.intersect_ray(query)
			if hit.is_empty():
				continue
			var obj: Node = hit.collider.get_parent()
			if obj.get_parent() == town:
				hits[obj.name] = hits.get(obj.name,0)+1
	print(tag," aperture ",hits)
	require(hits.get(&"Caravan court",0)>5,tag+" foreground doors")
	require(hits.get(&"Bend",0)>3,tag+" higher roofs")
	require(hits.get(&"Upper court",0)>2,tag+" upper gallery")
	samples += 1

# Fixed field of view, two real camera positions at the same yaw. Track
# a near arch and the upper terrace independently, in fractions of frame width.
func parallax(first: bool) -> void:
	var cam: Camera3D = scene.camera
	var width := root.get_visible_rect().size.x
	var bearing := Vector2(cam.unproject_position(Vector3(0,3.9,0)).x,
			cam.unproject_position(Vector3(-1.19,8.75,-26.7)).x)/width
	if first:
		last_bearing = bearing
		last_x = cam.global_position.x
	else:
		var shift := (bearing-last_bearing).abs()
		print("Camera x ",last_x," to ",cam.global_position.x," frame displacement ", shift)
		require(absf(cam.global_position.x-last_x)>.31, "camera moved across path")
		require(shift.x>shift.y*1.5 and shift.y>.001, "parallax")

func limits() -> void:
	var space := yard.get_world_3d().direct_space_state
	for delta in [Vector3.LEFT,Vector3.RIGHT,Vector3.FORWARD,Vector3.BACK]:
		var start := Vector3(0,1.46, 6*signf(delta.z) if delta.z!=0 else -6)
		var hit := space.intersect_ray(PhysicsRayQueryParameters3D.create(start,start+delta*30,1))
		var boundary := 14. if delta.x != 0 else 18.
		require(not hit.is_empty() and absf(hit.position.dot(delta)-boundary)<.005, "unchanged boundary "+str(delta))
	for x in [-1.57,0.,1.57]:
		var a := Vector3(x,1.86,3.0)
		var b := Vector3(x,1.86,-3.0)
		require(space.intersect_ray(PhysicsRayQueryParameters3D.create(a,b,1|VISUAL)).is_empty(),"clear passage "+str(x))

func _run() -> void:
	scene = MAIN.instantiate()
	root.add_child(scene)
	current_scene = scene
	for i in 3:
		await physics_frame
	yard = scene.get_node("Courtyard/BakuGate")
	town = yard.get_node_or_null("Mahalla")
	if town == null or not town.is_visible_in_tree():
		printerr("FAIL no visible city")
		quit(1)
		return
	require(yard.get_node_or_null("Collision") is StaticBody3D, "direct collision root")
	check_meshes()
	await physics_frame
	await physics_frame
	limits()
	tap(KEY_ENTER)
	for tick in 271:
		await physics_frame
		match tick:
			4: sample_view("K1")
			6: key(KEY_W,true)
			12: key(KEY_W,false)
			20: tap(KEY_F)
			66: turn(1.29,-.264)
			72:
				turn(0,-.10)
				key(KEY_D,true)
			81:
				key(KEY_D,false)
				key(KEY_W,true)
			107: key(KEY_SHIFT,true)
			132: parallax(true)
			174:
				sample_view("K3")
				parallax(false)
			251:
				sample_view("K4")
				key(KEY_SHIFT,false)
				key(KEY_W,false)
	require(samples==3 and scene.hero.mounted and scene.hero.position.z < -1., "mounted crossing")
	print("Baku failures ", failures)
	quit(1 if failures else 0)
