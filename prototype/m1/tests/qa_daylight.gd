extends SceneTree
## M1-QA-012. Run with --headless --script tests/qa_daylight.gd after a clean import.

func _initialize() -> void:
	call_deferred("run")

func run() -> void:
	var failures := 0
	var original: Node3D = load("res://assets/landscape.glb").instantiate()
	for scene in ["courtyard", "mounted_review"]:
		var stage: Node3D = load("res://world/" + scene + ".tscn").instantiate()
		root.add_child(stage)
		var lamps := 0
		var stone := 0
		var grass := 0
		var plants := {}
		var heights := {}
		var paired := true
		var land := stage.get_node("Land")
		var gate := stage.get_node("Gate")
		for part in gate.get_children():
			if not part is MeshInstance3D:
				continue
			for i in part.mesh.get_surface_count():
				var src := part.mesh.surface_get_material(i) as StandardMaterial3D
				var mat: Material = part.get_surface_override_material(i)
				if src.resource_name == "Lamp glass" and mat is StandardMaterial3D:
					if mat.emission_energy_multiplier < 0.2 and src.emission_energy_multiplier > 1.0:
						lamps += 1
				elif mat is ShaderMaterial and mat.get_shader_parameter("stone") == src.albedo_texture:
					if mat.get_shader_parameter("arm") == src.roughness_texture and mat.get_shader_parameter("relief") == src.normal_texture:
						stone += 1
		for part in land.get_children():
			if part.name.begins_with("Foxtail") and part.get_surface_override_material(0) is ShaderMaterial:
				grass += 1
			if part.name.begins_with("Coastal scrub"):
				plants[part] = part.transform
				var src := original.get_node(NodePath(part.name)) as Node3D
				var ratio: Vector3 = part.scale / src.scale
				var key: Vector3 = part.position
				if heights.has(key):
					paired = paired and is_equal_approx(heights[key], ratio.y)
				heights[key] = ratio.y
		preload("res://world/daylight_detail.gd").apply(gate, land)
		var stable := plants.size() == 50 and paired and heights.size() == 25
		stable = stable and heights.values().max() - heights.values().min() > 0.3
		for part in plants:
			stable = stable and part.transform == plants[part]
		var ok := lamps == 2 and stone == 14 and grass == 1 and stable
		print("PASS " if ok else "FAIL ", scene, " lights=", lamps, " stone=", stone, " grass=", grass, " scrub=", plants.size(), " stable=", stable)
		if not ok:
			failures += 1
		stage.free()
	original.free()
	quit(failures)
