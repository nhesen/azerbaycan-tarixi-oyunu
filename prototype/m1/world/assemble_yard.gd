extends Node3D
## One-time art assembly. The m1-game host supplies all lights, cameras and input.

func _solid(shape: Shape3D, center: Vector3) -> void:
	var item := CollisionShape3D.new()
	item.shape = shape
	item.position = center
	$Collision.add_child(item)

func _block(center: Vector3, size: Vector3) -> void:
	var shape := BoxShape3D.new()
	shape.size = size
	_solid(shape, center)

# The arch in gate.glb is curved. These local (half-width, underside height)
# samples follow the visible opening at the courtyard scene's import scale.
# Keep separate wedges so a convex hull cannot fill the hollow under the apex.
func _arch() -> void:
	var profile := PackedVector2Array([
		Vector2(0.0,4.082), Vector2(0.3,3.992), Vector2(0.6,3.850),
		Vector2(0.9,3.647), Vector2(1.1,3.463), Vector2(1.3,3.224),
		Vector2(1.4,3.065), Vector2(1.5,2.874), Vector2(1.6,2.616)
	])
	for side in [-1.0,1.0]:
		for i in range(1,profile.size()):
			var points := PackedVector3Array()
			for endpoint in [profile[i-1],profile[i]]:
				for z in [-0.86,0.97]:
					points.append(Vector3(side*endpoint.x,endpoint.y,z))
					points.append(Vector3(side*endpoint.x,7.04,z))
			var wedge := ConvexPolygonShape3D.new()
			wedge.points = points
			_solid(wedge,Vector3.ZERO)

func _place(source: Mesh, center: Vector3) -> MeshInstance3D:
	var instance := MeshInstance3D.new()
	instance.mesh = source
	instance.position = center
	add_child(instance)
	return instance

func _rampart(source: Mesh, center: Vector3, yaw: float, width: float) -> void:
	var segment := _place(source, center)
	segment.rotation.y = yaw
	segment.scale = Vector3(width/31.0, 0.433, 0.375)
	segment.position -= segment.basis * source.get_aabb().get_center() * Vector3(1, 0, 1)

func _edge(p: Vector3, size: Vector3, bronze: Material) -> void:
	var strip := BoxMesh.new()
	strip.size = size
	strip.material = bronze
	_place(strip, p).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

# The review landscape has uneven banks. Keep roots attached after levelling
# the duel surface. Sample the matching 34 cm central terrain lattice once.
func _ground_blades(part: MeshInstance3D, heights: Dictionary) -> void:
	var data := part.mesh.surface_get_arrays(0)
	var points: PackedVector3Array = data[Mesh.ARRAY_VERTEX]
	for i in points.size():
		var v := points[i]
		var key := Vector2i(roundi(v.x / .34), roundi(v.z / .34))
		v.y -= float(heights.get(key, .43)) + .035
		points[i] = v
	data[Mesh.ARRAY_VERTEX] = points
	var level := ArrayMesh.new()
	level.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, data)
	level.surface_set_material(0, part.mesh.surface_get_material(0))
	part.mesh = level
	part.position.z += 6.1
	part.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

func _ready() -> void:
	var wall: Mesh
	for child in $Gate.get_children():
		if child is MeshInstance3D:
			if child.name.begins_with("Sea wall"):
				wall = child.mesh
			elif child.name.begins_with("Inner city"):
				# Push the backdrop fully beyond the playable northern limit.
				child.position.z -= 27.0
	var heights := {}
	for child in $Land.get_children():
		if not child is MeshInstance3D:
			continue
		var part := child as MeshInstance3D
		if part.name.begins_with("Road "):
			# Keep the horizon. Re-use the road PBR maps on level riding ground.
			part.position.y = -1.5
			var points: PackedVector3Array = part.mesh.surface_get_arrays(0)[Mesh.ARRAY_VERTEX]
			for v in points:
				heights[Vector2i(roundi(v.x/.34),roundi(v.z/.34))] = v.y
			var earth := part.mesh.surface_get_material(0).duplicate() as StandardMaterial3D
			earth.uv1_scale = Vector3(8.0, 10.0, 1.0)
			earth.vertex_color_use_as_albedo = false
			earth.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
			var pad := PlaneMesh.new()
			pad.size = Vector2(30.2, 38.2)
			pad.material = earth
			_place(pad, Vector3.ZERO)
		elif part.name.begins_with("Willow"):
			part.position.x = signf(part.position.x) * 16.4
			part.position.y = -0.12
		elif part.name.begins_with("Coastal"):
			part.position.x = signf(part.position.x) * maxf(absf(part.position.x), 7.4)
			part.position.y = -0.075
		elif part.name.begins_with("Roadside"):
			part.visible = false
		else:
			_ground_blades(part, heights)
	_block(Vector3(0,-0.5,0), Vector3(30,1,38))
	_arch()
	var bronze := StandardMaterial3D.new()
	bronze.albedo_color = Color("eeb25a")
	bronze.metallic = 0.43
	bronze.roughness = 0.49
	for i in [-1.0,1.0]:
		var side := float(i)
		_block(Vector3(7.8*side, 2.92, 0), Vector3(12.4,5.84,2.0))
		var drum := CylinderShape3D.new()
		drum.radius = 2.4
		drum.height = 7.38
		_solid(drum,Vector3(5.163*side,3.69,0.536))
		_block(Vector3(14.5*side,1.86,0),Vector3(1,3.72,38))
		_block(Vector3(0,1.86,18.5*side),Vector3(28,3.72,1))
		_rampart(wall,Vector3(14.5*side,0,0),-side*PI/2,37.8)
		_rampart(wall,Vector3(0,0,18.5*side),PI if side>0 else 0.0,28.25)
		_edge(Vector3(5*side,.009,-9),Vector3(.092,.014,8),bronze)
		_edge(Vector3(0,.009,-9+4*side),Vector3(10,.014,.092),bronze)
	preload("res://world/daylight_detail.gd").apply($Gate, $Land)
