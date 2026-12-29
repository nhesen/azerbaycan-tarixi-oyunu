extends RefCounted
## Small, per-joint mesh builder. All ornament on a bone shares one draw call.
const SIDES := 12
var points := PackedVector3Array()
var normals := PackedVector3Array()
var colors := PackedColorArray()
var material: StandardMaterial3D

func _init() -> void:
	material = StandardMaterial3D.new()
	material.vertex_color_use_as_albedo = true
	material.vertex_color_is_srgb = true
	material.roughness = 0.73
	material.metallic = 0.12

func flush(bone: Node3D) -> void:
	if points.is_empty():
		return
	var data := []
	data.resize(Mesh.ARRAY_MAX)
	data[Mesh.ARRAY_VERTEX] = points
	data[Mesh.ARRAY_NORMAL] = normals
	data[Mesh.ARRAY_COLOR] = colors
	var model := MeshInstance3D.new()
	model.name = "Geometry"
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, data)
	mesh.surface_set_material(0, material)
	model.mesh = mesh
	bone.add_child(model)
	points = PackedVector3Array()
	normals = PackedVector3Array()
	colors = PackedColorArray()

func triangle(a: Vector3, b: Vector3, c: Vector3, col: Color) -> void:
	var n := (b-a).cross(c-a).normalized()
	if n.is_zero_approx():
		return
	points.append(a)
	points.append(c)
	points.append(b)
	for i in 3:
		normals.append(n)
		colors.append(col)

## Each ring = [height, half width, half depth, optional z offset].
func loft(col: Color, center: Vector3, rings: Array, basis := Basis.IDENTITY, count := SIDES) -> void:
	var prev: Array[Vector3] = []
	for j in rings.size():
		var ring: Array = rings[j]
		var row: Array[Vector3] = []
		var start: Vector3 = center+basis*Vector3(0, ring[0], ring[3] if ring.size()>3 else 0.0)
		for i in count:
			var a := TAU*float(i)/count
			row.append(start+basis*Vector3(sin(a)*ring[1],0,cos(a)*ring[2]))
		for i in count:
			var k := (i+1)%count
			if j == 0:
				triangle(start,row[k],row[i],col)
			else:
				triangle(prev[i],prev[k],row[i],col)
				triangle(row[i],prev[k],row[k],col)
			if j == rings.size()-1:
				triangle(start,row[i],row[k],col)
		prev = row

func oval(col: Color, center: Vector3, radii: Vector3, basis := Basis.IDENTITY, count := SIDES) -> void:
	var rings := []
	for i in 9:
		var angle := PI*(float(i)/8.0 - 0.5)
		var scale := maxf(0,cos(angle))
		rings.append([radii.y*sin(angle),radii.x*scale,radii.z*scale])
	loft(col,center,rings,basis,count)

func rod(col: Color, a: Vector3, b: Vector3, width: float, top := -1.0, sides := 8) -> void:
	var axis := b-a
	var r := width if top<0 else top
	if axis.length_squared()>1e-9:
		loft(col,a,[[0,width,width],[axis.length(),r,r]],Basis(Quaternion(Vector3.UP,axis.normalized())),sides)

func band(col: Color,y: float, width: float, depth: float, height: float) -> void:
	loft(col,Vector3.ZERO,[[y,width,depth],[y+height,width,depth]])
