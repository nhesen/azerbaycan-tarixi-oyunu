extends SceneTree
const MAIN := preload("res://main.tscn")
const MODULE := preload("res://world/approach.gd")

func _initialize() -> void:
	call_deferred("run")

func elements_ok(y: Node3D) -> bool:
	for id in ["Limestone approach", "Compressed hoof impressions"]:
		var piece := y.get_node_or_null(id) as MeshInstance3D
		if not piece or not piece.is_visible_in_tree() or not piece.mesh is ArrayMesh:
			return false
		var m := piece.get_active_material(0) as StandardMaterial3D
		if not m or not m.normal_texture or not m.roughness_texture or not m.albedo_texture:
			return false
		var arrays := piece.mesh.surface_get_arrays(0)
		for v in arrays[Mesh.ARRAY_VERTEX]:
			var p: Vector3 = v
			if not p.is_finite():
				return false
			var extent := maxf(absf(p.x)-5.,absf(p.z+9.)-4.)
			if absf(extent)<.069 and p.y>=.016:
				return false
		for n in arrays[Mesh.ARRAY_NORMAL]:
			if not n.is_finite() or n.y<0.:
				return false
		for tangent in arrays[Mesh.ARRAY_TANGENT]:
			if not is_finite(tangent):
				return false
	return true

func run() -> void:
	var scene := MAIN.instantiate()
	root.add_child(scene)
	current_scene = scene
	for i in 4:
		await physics_frame
	var y := scene.get_node("Courtyard/BakuGate") as Node3D
	var ok := elements_ok(y)
	print("Visible/PBR/finite/marker clearance ",ok)
	for z in [8.,0.,-6.,-15.]:
		print("z ",z, " x ", MODULE._bend(z))
	quit(0 if ok else 1)
