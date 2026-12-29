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
		var cluster := sin(v.x*1.7 + sin(v.z*2.1)) * cos(v.z*1.1)
		v.y = (v.y - float(heights.get(key, .43)) - .024) * (.81 + .34*cluster)
		if data[Mesh.ARRAY_COLOR] != null:
			var tint := Color(.73,.96,.70) if cluster>0 else Color(1.0,.87,.69)
			data[Mesh.ARRAY_COLOR][i] *= tint
		points[i] = v
	data[Mesh.ARRAY_VERTEX] = points
	var level := ArrayMesh.new()
	level.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, data)
	level.surface_set_material(0, part.mesh.surface_get_material(0))
	part.mesh = level
	part.position.z += 6.1
	part.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

# The opening follows the same pair of arcs as the cut stones in gate.blend.
# A single convex hull across the opening would fill the central passage.
func _vault(side: float) -> void:
	var sx: float = $Gate.scale.x
	var sy: float = $Gate.scale.y
	var last := Vector2.ZERO
	for j in 12:
		var t := acos(.64/3.04) * float(j)/11.0
		var at := Vector2(sx*(3.04*cos(t)-.64),sy*(2.73+3.04*sin(t)))
		if j>0 and at.x<1.6:
			var vertices := PackedVector3Array()
			for z in [-.92,.93]:
				for v in [last, at, Vector2(at.x,4.16), Vector2(last.x,4.16)]:
					vertices.append(Vector3(side*v.x,v.y,z))
			var shape := ConvexPolygonShape3D.new()
			shape.points = vertices
			shape.margin = .001
			_solid(shape,Vector3.ZERO)
		last=at

func _ready() -> void:
	var wall: Mesh
	var earth: StandardMaterial3D
	for child in $Gate.get_children():
		if child is MeshInstance3D:
			if child.name.begins_with("Sea wall"):
				wall = child.mesh
			elif child.name.begins_with("Inner city"):
				# Only the studio review uses the old skyline at full height.
				child.position = Vector3(-36, 0, -65)
				child.scale.y = .68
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
			earth = part.mesh.surface_get_material(0).duplicate() as StandardMaterial3D
		elif part.name.begins_with("Willow"):
			part.position.x = signf(part.position.x) * 14.95
			part.position.y = -0.12
		elif part.name.begins_with("Coastal"):
			part.position.x = signf(part.position.x) * maxf(absf(part.position.x), 7.4)
			part.position.y = -0.075
		elif part.name.begins_with("Roadside"):
			part.visible = false
			# The irregular pebbles share the same relief correction as the vegetation.
			var scatter := part.duplicate() as MeshInstance3D
			scatter.visible = true
			add_child(scatter)
			_ground_blades(scatter, heights)
			scatter.scale.y = .51
		else:
			_ground_blades(part, heights)
	# Share the original two mesh resources. This is a separate pocket
	# of foliage behind the terraces, outside the two collision planes.
	for part in $Land.get_children():
		if part is MeshInstance3D and part.name.begins_with("Willow") and not "." in str(part.name):
			for pocket in [Vector4(-5.78,2.73,-26.38,1.11),Vector4(11.22,1.45,-22.98,1.04),Vector4(-8.99,.21,22.46,1.32),Vector4(13.3,.05,22.96,1.13)]:
				var tree := _place(part.mesh, Vector3(pocket.x,pocket.y,pocket.z))
				tree.rotation.y = pocket.x * .628
				tree.scale = Vector3(pocket.w*.83,pocket.w,pocket.w*.77)
				tree.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_block(Vector3(0,-0.5,0), Vector3(30,1,38))
	# Keep the flat backing above the 4.082 m crown. The curved stones
	# below reach 4.16 m and fully overlap this backing at 4.12 m.
	_block(Vector3(0,5.58,0), Vector3(3.2,2.92,2.0))
	var bronze := StandardMaterial3D.new()
	bronze.albedo_color = Color("eeb25a")
	bronze.metallic = 0.43
	bronze.roughness = 0.49
	for i in [-1.0,1.0]:
		var side := float(i)
		_vault(side)
		_block(Vector3(7.8*side, 2.92, 0), Vector3(12.4,5.84,2.0))
		var drum := CylinderShape3D.new()
		drum.radius = 2.4
		drum.height = 7.38
		_solid(drum,Vector3(5.163*side,3.69,0.536))
		_block(Vector3(14.5*side,1.86,0),Vector3(1,3.72,38))
		_block(Vector3(0,1.86,18.5*side),Vector3(28,3.72,1))
		_rampart(wall,Vector3(14.5*side,0,0),-side*PI/2,37.8)
		if side > 0:
			_rampart(wall,Vector3(0,0,18.5),PI,28.25)
		_edge(Vector3(5*side,.009,-9),Vector3(.092,.014,8),bronze)
		_edge(Vector3(0,.009,-9+4*side),Vector3(10,.014,.092),bronze)
	preload("res://world/approach.gd").apply(self, earth)
