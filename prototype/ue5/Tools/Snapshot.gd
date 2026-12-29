extends SceneTree
# Rebuild static geometry only from the supplied Qala Godot source.
var dest: String
var stream: FileAccess
var maps := {}
var batches := []
var boxes := []
func tex(t) -> String:
	if not t is Texture2D: return ""
	if maps.has(t): return maps[t]
	var path = t.resource_path
	var output = "s%03d" % maps.size()
	if (path.ends_with(".png") or path.ends_with(".jpg")) and FileAccess.file_exists(path):
		output += "."+path.get_extension()
		assert(DirAccess.copy_absolute(ProjectSettings.globalize_path(path),dest+"/"+output)==OK)
	else:
		var im:Image=t.get_image()
		assert(im!=null)
		if im.is_compressed(): assert(im.decompress()==OK)
		output+=".png"
		assert(im.save_png(dest+"/"+output)==OK)
	maps[t] = output
	return output
func surface(m):
	var out={"rgb":[1.,1.,1.,1.],"uv":[1.,1.,0.,0.],"modulate":false,"base":"","normal":"","orm":"","r":.76,"m":0.}
	if m is BaseMaterial3D:
		var c=m.albedo_color.srgb_to_linear()
		out.rgb=[c.r,c.g,c.b,c.a]
		out.uv=[m.uv1_scale.x,m.uv1_scale.y,m.uv1_offset.x,m.uv1_offset.y]
		out.modulate=m.vertex_color_use_as_albedo
		out.base=tex(m.albedo_texture)
		out.normal=tex(m.normal_texture) if m.normal_enabled else ""
		out.orm=tex(m.roughness_texture)
		out.r=m.roughness
		out.m=m.metallic
	elif m is ShaderMaterial:
		out.base=tex(m.get_shader_parameter("stone"))
		if not out.base: out.base=tex(m.get_shader_parameter("blade"))
		out.normal=tex(m.get_shader_parameter("relief"))
		out.orm=tex(m.get_shader_parameter("arm"))
		out.modulate=true
	elif m!=null: print("Other material ",m)
	return out
func store(mesh:Mesh,mat,i:int,t:Transform3D,node:String,color:Color):
	if mesh.surface_get_primitive_type(i)!=Mesh.PRIMITIVE_TRIANGLES: return
	var a=mesh.surface_get_arrays(i)
	var part={"node":node,"tr":[t.basis.x.x,t.basis.y.x,t.basis.z.x,t.origin.x,t.basis.x.y,t.basis.y.y,t.basis.z.y,t.origin.y,t.basis.x.z,t.basis.y.z,t.basis.z.z,t.origin.z],"mat":surface(mat),"offset":stream.get_position(),"sizes":[],"color":[color.r,color.g,color.b,color.a]}
	for channel in [Mesh.ARRAY_VERTEX,Mesh.ARRAY_NORMAL,Mesh.ARRAY_TANGENT,Mesh.ARRAY_TEX_UV,Mesh.ARRAY_COLOR,Mesh.ARRAY_INDEX]:
		var entry=a[channel]
		if entry==null:
			part.sizes.append(0)
		else:
			var raw=entry.to_byte_array()
			part.sizes.append(raw.size())
			stream.store_buffer(raw)
	batches.append(part)
func _initialize():
	call_deferred("extract")
func extract():
	dest=OS.get_cmdline_user_args()[0]
	for pair in [["yard","world/courtyard.tscn"],["quarter","baki/quarter.tscn"],["lane","baki/testkit/site.tscn"]]:
		var scene=load("res://"+pair[1]).instantiate()
		root.add_child(scene)
		await process_frame
		stream=FileAccess.open(dest+"/"+pair[0]+".raw",FileAccess.WRITE)
		batches=[]; boxes=[]
		for ob in scene.find_children("*","MeshInstance3D",true,false):
			if not ob.is_visible_in_tree() or not ob.mesh:continue
			for i in ob.mesh.get_surface_count():
				store(ob.mesh,ob.get_active_material(i),i,ob.global_transform,str(ob.get_path()),Color.WHITE)
		for ob in scene.find_children("*","MultiMeshInstance3D",true,false):
			if not ob.is_visible_in_tree() or not ob.multimesh:continue
			var mm=ob.multimesh
			for j in mm.instance_count:
				for i in mm.mesh.get_surface_count():
					store(mm.mesh,ob.material_override if ob.material_override else mm.mesh.surface_get_material(i),i,ob.global_transform*mm.get_instance_transform(j),str(ob.get_path()),mm.get_instance_color(j) if mm.use_colors else Color.WHITE)
		for ob in scene.find_children("*","CollisionShape3D",true,false):
			if ob.shape is BoxShape3D:
				var p=ob.global_position
				var s=ob.shape.size
				if p.y+s.y/2.>.05 and p.y-s.y/2.<1.72: boxes.append([-p.z,p.x,s.z*.5,s.x*.5])
		stream.close()
		var meta=FileAccess.open(dest+"/"+pair[0]+".json",FileAccess.WRITE)
		meta.store_string(JSON.stringify({"sections":batches,"bounds":boxes},"",true,true))
		meta.close()
		print(pair[0]," exported ",batches.size()," sections and ",boxes.size()," boxes, maps ",maps.size())
		scene.free()
	quit()
