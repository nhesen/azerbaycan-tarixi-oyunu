extends Node3D
## Temporary play space. No files in the World team's directories are generated.
const Stone = preload("res://game/masonry.gdshader")
const Silk = preload("res://game/cloth.gdshader")
var masonry := ShaderMaterial.new()
var road := ShaderMaterial.new()
var bronze := StandardMaterial3D.new()
var oak := StandardMaterial3D.new()
var charcoal := StandardMaterial3D.new()
var rng := RandomNumberGenerator.new()
var _batches := {}

func _paint(hex: String) -> StandardMaterial3D:
	var paint := StandardMaterial3D.new()
	paint.albedo_color = Color(hex)
	paint.roughness = 0.88
	return paint

func _solid(shape: Shape3D, p: Vector3, rot:=Vector3.ZERO) -> void:
	var body := StaticBody3D.new()
	body.position = p
	body.rotation = rot
	body.collision_layer = 1
	body.collision_mask = 0
	var solid := CollisionShape3D.new()
	solid.shape = shape
	body.add_child(solid)
	add_child(body)

func _primitive(mesh: Mesh, p: Vector3) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.mesh = mesh
	node.position = p
	add_child(node)
	return node

func _block(p: Vector3, size: Vector3, material: Material, solid := false, rot := Vector3.ZERO) -> void:
	if solid:
		var shape := BoxShape3D.new()
		shape.size = size
		_solid(shape,p,rot)
	if not _batches.has(material):
		_batches[material]=[]
	_batches[material].append(Transform3D(Basis.from_euler(rot).scaled_local(size),p))

func _flush() -> void:
	for mat in _batches:
		var mesh := BoxMesh.new()
		mesh.material = mat
		mesh.size = Vector3.ONE
		var batch := MultiMesh.new()
		batch.transform_format = MultiMesh.TRANSFORM_3D
		batch.mesh = mesh
		batch.instance_count = _batches[mat].size()
		for i in batch.instance_count:
			batch.set_instance_transform(i,_batches[mat][i])
		var blocks := MultiMeshInstance3D.new()
		blocks.multimesh = batch
		add_child(blocks)
	_batches.clear()

func _round(p: Vector3, r: float, height: float, mat: Material, solid := false) -> void:
	var mesh := CylinderMesh.new()
	mesh.top_radius = r
	mesh.bottom_radius = r
	mesh.radial_segments = 32
	mesh.height = height
	mesh.material = mat
	_primitive(mesh,p)
	if solid:
		var shape := CylinderShape3D.new()
		shape.radius = r
		shape.height = height
		_solid(shape,p)

func _flag(p: Vector3, back: bool, dye: Color) -> void:
	var material := ShaderMaterial.new()
	material.shader = Silk
	material.set_shader_parameter("dye",dye)
	var plane := PlaneMesh.new()
	plane.size = Vector2(1.02,2.45)
	plane.orientation = PlaneMesh.FACE_Z
	plane.subdivide_width = 9
	plane.subdivide_depth = 12
	plane.material = material
	_primitive(plane,p).rotation.y = PI if back else 0.0
	_block(p+Vector3.UP*1.24,Vector3(1.36,.062,.07),bronze)

func _tower(x: float) -> void:
	var origin := Vector3(x,0,0)
	_round(origin+Vector3.UP*3.6,2.22,7.2,masonry,true)
	for y in [.25,4.23,6.46,6.77,7.12]:
		_round(origin+Vector3.UP*y,2.34 if y>6 else 2.26,.18,masonry)
	for i in 16:
		var a := i*TAU/16.0
		var axis := Vector3(sin(a),0,cos(a))
		_block(origin+axis*2.06+Vector3.UP*7.62,Vector3(.49,.9,.44),masonry,false,Vector3(0,a,0))
		_block(origin+axis*2.15+Vector3.UP*6.64,Vector3(.24,.66,.46),masonry,false,Vector3(0,a,0))
		if i%2==0:
			_block(origin+axis*2.216+Vector3.UP*5.43,Vector3(.13,.82,.045),charcoal,false,Vector3(0,a,0))
	for s in [-1,1]:
		_flag(origin+Vector3(0,2.94,2.51*s),s<0,Color("962f26") if s>0 else Color("104748"))

func _gate() -> void:
	for s in [-1,1]:
		_block(Vector3(s*7.8,2.38,0),Vector3(12.4,4.76,1.8),masonry,true)
		_block(Vector3(s*7.8,4.61,0),Vector3(12.4,.25,2.08),masonry,true)
		for i in 12:
			_block(Vector3(s*(1.9+i*1.07),5.,0),Vector3(.56,.64,1.8),masonry,true)
		_tower(5.74*s)
		for side in [-1,1]:
			_block(Vector3(s*1.83,1.45,side*.96),Vector3(.46,2.9,.22),masonry,true)
			_block(Vector3(s*1.89,2.90,side*.97),Vector3(.56,.18,.34),masonry,true)
			_block(Vector3(s*2.27,1.46,side*.94),Vector3(.39,2.91,.11),oak)
			for k in 5:
				_block(Vector3(s*2.27,.31+.52*k,side*1.015),Vector3(.43,.085,.07),bronze)
	# Voussoirs and concealed backing over the clear, 3.2 m wide opening.
	_block(Vector3(0,4.62,0),Vector3(3.2,1.16,1.8),masonry,true)
	for i in 21:
		var a := (i+.5)*PI/21.
		var p := Vector3(cos(a)*1.812,2.94+sin(a)*1.34,0)
		_block(p,Vector3(.505,.296,2.19),masonry,true,Vector3(0,0,a))
		if i>1 and i<19:
			_block(Vector3(p.x,(p.y+4.3)*.5,0),Vector3(.32,absf(4.3-p.y)+.15,1.83),masonry)
	for i in 3:
		_block(Vector3((i-1)*1.08,5.42,0),Vector3(.6,.62,1.8),masonry,true)
	var rose: PackedScene=load("res://game/gate_rosette.glb")
	for side in [-1,1]:
		var medallion:=rose.instantiate() as Node3D
		medallion.position=Vector3(0,4.89,1.105*side)
		medallion.rotation.y=PI if side<0 else 0.0
		add_child(medallion)

func _landscape() -> void:
	var greens := [_paint("405337"),_paint("293f2e"),_paint("59633c")]
	var mountains := [_paint("7d8175"),_paint("666e69"),_paint("928679")]
	for i in 40:
		var a := TAU*i/40.
		var h := rng.randf_range(11,29)
		var m := SphereMesh.new()
		m.material = mountains[i%3]
		m.radial_segments = 9
		m.rings = 5
		var ridge := _primitive(m,Vector3(sin(a)*64,-5,cos(a)*62))
		ridge.scale=Vector3(37,h,38)
		ridge.rotation.z = rng.randf_range(-.45,.45)
	for i in 38:
		var a := i*TAU/38.
		var p := Vector3(sin(a)*rng.randf_range(21,31),0,cos(a)*rng.randf_range(25,35))
		var h := rng.randf_range(5.8,9.)
		_block(p+Vector3.UP*h*.25,Vector3(.26,h*.5,.26),oak)
		var crown := SphereMesh.new()
		crown.material = greens[i%3]
		crown.radial_segments=8
		crown.rings=6
		_primitive(crown,p+Vector3.UP*h*.51).scale=Vector3(1.9,h*.54,1.85)
	for i in 460:
		var p := Vector3(rng.randf_range(3.1,13.6)*(-1 if i%2 else 1),0,rng.randf_range(-17.5,17.5))
		if absf(p.x)<5.4 and p.z < -4: continue
		var h := rng.randf_range(.08,.31)
		for j in 3:
			_block(p+Vector3.UP*h*.3,Vector3(.024,h,.03),greens[i%3],false,Vector3(rng.randf_range(-.55,.55),j,(j-1)*.5))

func _light() -> void:
	var sky_material := ProceduralSkyMaterial.new()
	sky_material.sky_top_color = Color("407aaa")
	sky_material.sky_horizon_color = Color("f5d6ab")
	sky_material.ground_horizon_color = Color("e1c39b")
	sky_material.sky_curve = .24
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = Sky.new()
	env.sky.sky_material = sky_material
	if ResourceLoader.exists("res://assets/sky.hdr"):
		var panorama := PanoramaSkyMaterial.new()
		panorama.panorama = load("res://assets/sky.hdr")
		panorama.energy_multiplier = 1.12
		env.sky.sky_material = panorama
		env.sky_rotation = Vector3(0,1.50,0)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("c4d6ed")
	env.ambient_light_energy = .39
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.tonemap_exposure = .83
	env.fog_enabled = true
	env.fog_light_color = Color("ecd2b2")
	env.fog_density = .005
	env.fog_sky_affect = .06
	var sky := WorldEnvironment.new()
	sky.environment = env
	add_child(sky)
	var sun := DirectionalLight3D.new()
	sun.rotation = Vector3(-.80,1.00,0)
	sun.light_color = Color("ffe4c1")
	sun.light_energy = .86
	sun.shadow_enabled = true
	sun.shadow_bias = .035
	sun.directional_shadow_max_distance = 48
	add_child(sun)

func build() -> void:
	rng.seed=1453
	_light()
	if ResourceLoader.exists("res://world/courtyard.tscn"):
		var replacement: Node = load("res://world/courtyard.tscn").instantiate()
		if replacement is Node3D and replacement.get_node_or_null("Collision") != null:
			add_child(replacement)
			return
		replacement.free()
	masonry.shader=Stone
	road.shader=Stone
	road.set_shader_parameter("road",true)
	bronze=_paint("ce9652")
	bronze.metallic=.51
	oak=_paint("603a25")
	charcoal=_paint("271e1c")
	_block(Vector3(0,-.45,0),Vector3(130,.9,130),road,true)
	for s in [-1,1]:
		_block(Vector3(14.5*s,1.55,0),Vector3(1,3.1,37),masonry,true)
		_block(Vector3(0,1.55,18.5*s),Vector3(28,3.1,1),masonry,true)
		_block(Vector3(14.5*s,3.1,0),Vector3(1.23,.2,37),masonry,true)
		_block(Vector3(0,3.1,18.5*s),Vector3(28,.2,1.23),masonry,true)
		for i in 27:
			_block(Vector3(14.5*s,3.48,(i-13)*1.34),Vector3(1,.78,.69),masonry,true)
		for i in 21:
			_block(Vector3((i-10)*1.32,3.48,18.5*s),Vector3(.73,.78,1),masonry,true)
		for x in [-9,-4,4,9]:
			_flag(Vector3(x,2.13,17.73*s),s>0,Color("96382d") if s<0 else Color("145256"))
		_block(Vector3(s*5,.008,-9),Vector3(.083,.009,8),bronze)
		_block(Vector3(0,.008,-9+s*4),Vector3(10,.009,.083),bronze)
	_gate()
	_landscape()
	_flush()
