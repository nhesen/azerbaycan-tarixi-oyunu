extends RefCounted
## The gate's beaten-earth approach. All the relief here is visual, generated
## once per courtyard in metres. No new shapes, simulation or gameplay state.

static func _bend(z: float) -> float:
	return -.138*z + .004*pow(minf(z,0.),2.) + .16*sin(.78*z) + .06*sin(.29*z)

# Spend the existing plane's samples on the two wheel grooves. The outside
# margins remain fixed so there is no overlap with the GLB horizon.
static func _road(yard: Node3D, earth: StandardMaterial3D) -> void:
	var plane := PlaneMesh.new()
	plane.size = Vector2(30.2,38.2)
	plane.subdivide_width = 127
	plane.subdivide_depth = 155
	var a := plane.get_mesh_arrays()
	var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
	var n: PackedVector3Array = a[Mesh.ARRAY_NORMAL]
	var c := PackedColorArray()
	c.resize(v.size())
	var uv: PackedVector2Array = a[Mesh.ARRAY_TEX_UV]
	for i in v.size():
		var z := v[i].z
		var u := v[i].x / 15.1
		var off := absf(u)
		var side := signf(u)
		# Equal vertex count, denser centres (3–6 cm spacing).
		var lane := off*1.85 + 13.25*pow(off,3.9)
		var x := side*lane + _bend(z)*(1.-smoothstep(2.,15.1,lane))
		v[i].x = x
		var irregular := sin(z*5.74+x*2.) * cos(x*4.23-z*.86)
		var patch := sin(2.18*x+z)*sin(z*1.7-.83*x)
		var verge := smoothstep(1.38,3.56,lane+.38*patch+.31*sin(1.2*z)+.15*irregular)
		var groove := lane - .748 - .028*sin(z*2.31 + side) - .038*irregular
		var traffic := (.81 + .36*patch + .23*irregular + .135*sin(z*3.1+side*3.14)) * (1.-smoothstep(11.,17.,absf(z)))
		var trench := exp(-pow(groove/.112,2.))*traffic
		var berm := exp(-pow((absf(groove)-.172)/.091,2.))*traffic
		var path := Color(.88,.77,.61).lerp(Color(.29,.41,.19),verge*(.86+.14*patch))
		var drum := Vector2(absf(x)-5.163,z-.536).length()-2.4
		var wall := maxf(1.6-absf(x),absf(z)-1.)
		var foot := maxf(0.,minf(minf(14.-absf(x),18.-absf(z)),minf(wall,drum)))
		var dust := 1.-smoothstep(.0,.83+.21*patch,foot)
		path = path.lerp(Color(.95,.73,.46),dust*.78)
		var tone := .96+.12*patch+.07*irregular-.388*trench+.176*berm
		tone *= (1.-.48*exp(-4.*foot))
		# Dark fines and seasonal dirt settle into the seams of the old sill.
		tone *= 1.-.26*(1.-smoothstep(1.35,2.32,lane))*(1.-smoothstep(1.8,4.7,absf(z+.45)))
		c[i] = Color(path.r*tone,path.g*tone,path.b*tone)
		n[i] = Vector3(-side*groove*trench*4.,1.,-.035*patch).normalized()
		uv[i] = Vector2(x+.11*sin(z*.79+x*.56),z+.13*cos(x*.92-z*.39)) / 2.27
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_NORMAL] = n
	a[Mesh.ARRAY_COLOR] = c
	a[Mesh.ARRAY_TEX_UV] = uv
	var worn := ArrayMesh.new()
	worn.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,a)
	earth.vertex_color_use_as_albedo = true
	earth.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	worn.surface_set_material(0,earth)
	var road := MeshInstance3D.new()
	road.name = "Wheel tracks"
	road.mesh = worn
	road.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	yard.add_child(road)

# Clip a cell by each neighbour's perpendicular bisector. Variable gap
# widths and chipped corners avoid a periodic cobblestone pattern.
static func _cut(poly: PackedVector2Array, delta: Vector2) -> PackedVector2Array:
	var out := PackedVector2Array()
	var last := poly[-1]
	var bound := .5*delta.length_squared()
	var prev := last.dot(delta)-bound
	for p in poly:
		var d := p.dot(delta)-bound
		if (prev>0.) != (d>0.):
			out.append(last.lerp(p,prev/(prev-d)))
		if d<=0.:
			out.append(p)
		last = p
		prev = d
	return out

static func _point(s: SurfaceTool, p: Vector2, y: float, normal: Vector3, uv: Vector2, col: Color) -> void:
	s.set_color(col)
	s.set_normal(normal)
	s.set_uv(uv)
	s.add_vertex(Vector3(p.x,y,p.y))

# UV centres are inside single blocks of the existing gate ashlar atlas.
# Keep seams and mortar out of these single stones, including their edges.
const FACES := [Vector2(.128,.087), Vector2(.318,.089), Vector2(.52,.086),
	Vector2(.743,.088), Vector2(.161,.242), Vector2(.56,.24),
	Vector2(.87,.24), Vector2(.218,.39), Vector2(.398,.395),
	Vector2(.581,.39), Vector2(.79,.393), Vector2(.236,.555),
	Vector2(.528,.55), Vector2(.762,.549), Vector2(.634,.801)]

static func _slab(s: SurfaceTool, rng: RandomNumberGenerator, pos: Vector2, ring: PackedVector2Array, h: float, first: int) -> int:
	var face: Vector2 = FACES[rng.randi()%FACES.size()]
	var angle := rng.randf()*TAU
	var value := rng.randf_range(.38,.64)
	var tint := Color(value,value*rng.randf_range(.909,.961),value*rng.randf_range(.792,.854))
	var peak := Color(tint.r*1.08,tint.g*1.08,tint.b*1.08)
	var radius := .001
	for v in ring:
		radius = maxf(radius,v.length())
	var texel := minf(.36,.05/radius)
	var inset := .91 if radius>.095 else .66
	_point(s,pos,h,Vector3.UP,face,peak)
	for i in ring.size():
		var v := ring[i]
		var uv := v.rotated(angle)*texel
		var dir := Vector3(v.x,0,v.y).normalized()
		var y := rng.randf_range(.55,.98)*h
		var slope := (Vector3.UP + dir*.56).normalized()
		_point(s,pos+v*inset,y,(Vector3.UP+dir*.05).normalized(),face+uv*inset,tint)
		_point(s,pos+v,-.002,slope,face+uv,Color(tint.r*.21,tint.g*.19,tint.b*.18))
		var a := first+1+i*2
		var b := first+1+((i+1)%ring.size())*2
		for k in [first,a,b,a,a+1,b,b,a+1,b+1]:
			s.add_index(k)
	return first+1+2*ring.size()

static func _paving(s: SurfaceTool,rng: RandomNumberGenerator) -> int:
	var first := 0
	var centers := PackedVector2Array()
	for j in range(-20,17):
		for i in range(-6,7):
			centers.append(Vector2((i+rng.randf_range(-.41,.41))*.538,(j+rng.randf_range(-.45,.45))*.37))
	for p in centers:
		var lane := absf(p.x-_bend(p.y))
		var z := absf(p.y+.64)
		var worn := smoothstep(1.8,5.7,z+.43*sin(2.1*p.x+p.y))
		if lane > 1.77+.32*sin(1.8*p.y) or z>5.9 or rng.randf()<.045+.91*worn:
			continue
		var cell := PackedVector2Array([Vector2(-1,-1),Vector2(1,-1),Vector2(1,1),Vector2(-1,1)])
		for q in centers:
			if q != p and p.distance_squared_to(q)<1.26:
				cell = _cut(cell,q-p)
		var ring := PackedVector2Array()
		var size := rng.randf_range(.93,.998)-.28*worn
		for i in cell.size():
			var v := cell[i]
			var next := cell[(i+1)%cell.size()]
			if v.distance_squared_to(next)>.011:
				ring.append(v.lerp(next,rng.randf_range(.035,.21))*size)
				ring.append(next.lerp(v,rng.randf_range(.035,.16))*size)
			else:
				ring.append(v.lerp(next,.5)*size)
		first = _slab(s,rng,p,ring,rng.randf_range(.005,.012),first)
	return first

static func _scree(s: SurfaceTool,rng: RandomNumberGenerator,first: int) -> void:
	# Larger fragments nestle within the shadow of each drum.
	for i in 58:
		var side := -1. if i%2 else 1.
		var angle := rng.randf_range(.32,2.81) if i<43 else rng.randf_range(3.71,5.86)
		var pos := Vector2(5.163*side,.536)+Vector2.from_angle(angle)*rng.randf_range(2.36,2.57)
		var ring := PackedVector2Array()
		var r := rng.randf_range(.105,.251)
		for k in 7:
			var point := Vector2.from_angle(TAU*(k+rng.randf()*.44)/7.)*r*rng.randf_range(.66,1.)
			ring.append((point*Vector2(.56,1.)).rotated(angle))
		first = _slab(s,rng,pos,ring,r*.26,first)
	for i in 178:
		var side := -1. if i%2 else 1.
		var z := rng.randf_range(-14.,14.)
		var center := Vector2(_bend(z)+side*rng.randf_range(1.18,2.36),z)
		if i<57:
			center = Vector2(5.163*side,.536)+Vector2.from_angle(rng.randf()*TAU)*rng.randf_range(2.41,2.87)
		elif i<96:
			center = Vector2(rng.randf_range(1.69,14.)*side,rng.randf_range(1.12,1.89)*(-1. if i%3 else 1.))
		for j in rng.randi_range(3,11):
			var pos := center+Vector2.from_angle(rng.randf()*TAU)*rng.randf_range(.06,.49)
			var yard := Vector2(absf(pos.x)-5.,absf(pos.y+9.)-4.)
			if absf(maxf(yard.x,yard.y))<.18:
				continue
			var r := .011+.09*pow(rng.randf(),3.)
			var ring := PackedVector2Array()
			var sides := rng.randi_range(4,7)
			for k in sides:
				ring.append(Vector2.from_angle(TAU*(k+rng.randf()*.34)/sides)*r*rng.randf_range(.49,1.))
			first = _slab(s,rng,pos,ring,minf(r*.48,.038),first)


# Old tracks, distinct from live hoof dust. Discontinuous paired prints with
# an open heel and a compressed band under the toe, about 12 by 14 cm.
static func _tracks(yard: Node3D, earth: StandardMaterial3D, rng: RandomNumberGenerator) -> void:
	var s := SurfaceTool.new()
	s.begin(Mesh.PRIMITIVE_TRIANGLES)
	var first := 0
	for route in 3:
		var z := -14.+rng.randf()
		for j in 40:
			z += rng.randf_range(.59,.84)
			if absf(z)<4.3 or absf(z)>13.7 or rng.randf()<.29:
				continue
			var x := _bend(z)+.38*(route-1)+.13*sin(z*1.5+route)+(.151 if j%2 else -.151)
			var pos := Vector2(x,z)
			var yaw := atan(_bend(z-.5)-_bend(z+.5))+rng.randf_range(-.17,.17)
			if route == 2:
				yaw += PI
			var size := rng.randf_range(.86,1.11)
			var tone := rng.randf_range(.35,.64)
			for step in 15:
				var arc := lerpf(-2.34,2.39,step/14.)
				var d := Vector2(sin(arc)*.062,-cos(arc)*.073).rotated(yaw)*size
				var fade := smoothstep(1.58,2.46,absf(arc))
				var center := tone+rng.randf_range(-.1,.09)
				for k in 4:
					var radius: float = [.51,.76,1.,1.24][k]
					var value: float = [.78,center,center+.13,1.][k]
					value = lerpf(value,.88,fade)
					var at := pos+d*radius*rng.randf_range(.94,1.06)
					var normal := Vector3(d.x*(k-1.5),1.,d.y*(k-1.5)).normalized()
					var uv := Vector2(at.x+.11*sin(at.y*.79+at.x*.56),at.y+.13*cos(at.x*.92-at.y*.39))/2.27
					_point(s,at,.0016+route*.0002,normal,uv,Color(value,value*.83,value*.63))
					if step<14 and k<3:
						var a := first+step*4+k
						for index in [a,a+1,a+4,a+4,a+1,a+5]:
							s.add_index(index)
			first += 60
	var worn := earth.duplicate() as StandardMaterial3D
	worn.resource_name = "Old hoof marks"
	worn.normal_scale = .29
	s.generate_tangents()
	s.set_material(worn)
	var node := MeshInstance3D.new()
	node.name = "Compressed hoof impressions"
	node.mesh = s.commit()
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	yard.add_child(node)

static func apply(yard: Node3D, earth: StandardMaterial3D) -> void:
	var limestone: StandardMaterial3D
	_road(yard,earth)
	for part in yard.get_node("Gate").get_children():
		if part is MeshInstance3D:
			var mat := part.mesh.surface_get_material(0) as StandardMaterial3D
			if mat and mat.resource_name == "Absheron ashlar":
				limestone = mat.duplicate()
				break
	if not limestone:
		return
	var rng := RandomNumberGenerator.new()
	rng.seed = 1147
	var s := SurfaceTool.new()
	s.begin(Mesh.PRIMITIVE_TRIANGLES)
	var offset := _paving(s,rng)
	_scree(s,rng,offset)
	s.generate_tangents()
	limestone.resource_name = "Worn sill and limestone flakes"
	limestone.vertex_color_use_as_albedo = true
	limestone.normal_scale = .43
	limestone.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	s.set_material(limestone)
	var node := MeshInstance3D.new()
	node.name = "Limestone approach"
	node.mesh = s.commit()
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	yard.add_child(node)
	if earth:
		_tracks(yard,earth,rng)
