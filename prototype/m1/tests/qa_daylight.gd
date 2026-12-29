extends SceneTree
## M1-QA-012. Test the actual game host and the mounted review after import.

func _initialize() -> void:
	call_deferred("run")

func daylight(stage: Node3D) -> bool:
	var skies := stage.find_children("*", "WorldEnvironment", true, false)
	var suns := stage.find_children("*", "DirectionalLight3D", true, false)
	if skies.size() != 1 or suns.size() != 1:
		return false
	var env: Environment = skies[0].environment
	var sun: DirectionalLight3D = suns[0]
	if env != load("res://world/sunlight.tres") or not env.sky:
		return false
	var sky := env.sky.sky_material as PanoramaSkyMaterial
	return sky != null and sky.panorama == load("res://assets/sky.hdr") and env.background_mode == Environment.BG_SKY \
		and sun.is_visible_in_tree() and sun.shadow_enabled and sun.light_energy > 0 and sun.global_basis.z.y > 0

func varied(part: MeshInstance3D, i: int, minimum: int) -> bool:
	var mat := part.get_active_material(i) as StandardMaterial3D
	if not mat or not mat.vertex_color_use_as_albedo or not mat.albedo_texture:
		return false
	var colors = part.mesh.surface_get_arrays(i)[Mesh.ARRAY_COLOR]
	if colors == null:
		return false
	var palette := {}
	for color in colors:
		palette[color] = true
		if palette.size() >= minimum:
			return true
	return false

func run() -> void:
	var failures := 0
	for scene in ["main", "world/mounted_review"]:
		var stage: Node3D = load("res://" + scene + ".tscn").instantiate()
		root.add_child(stage)
		var yard := stage.get_node_or_null("Courtyard/BakuGate") if scene == "main" else stage
		if not yard or not daylight(stage):
			printerr("FAIL ",scene," missing yard, HDR sky or shadow-casting sun")
			stage.free()
			failures += 1
			continue
		var lamps := 0
		var stone := 0
		var grass := 0
		var roads := 0
		var heights := {}
		var pairs := {}
		var paired := true
		for part in yard.find_children("*","MeshInstance3D",true,false):
			if not part.is_visible_in_tree() or not part.mesh:
				continue
			if part.name.begins_with("Coastal scrub"):
				var key: Vector3 = part.position
				if heights.has(key):
					paired = paired and is_equal_approx(heights[key],part.scale.y)
				heights[key] = part.scale.y
				pairs[key] = pairs.get(key,0) + 1
			for i in part.mesh.get_surface_count():
				var mat := part.get_active_material(i) as StandardMaterial3D
				if not mat:
					continue
				if part.get_parent() == yard.get_node("Gate"):
					if mat.resource_name == "Lamp glass" and mat.emission_enabled:
						# glTF bakes daylight brightness into the emission colour.
						var e := mat.emission.srgb_to_linear() * mat.emission_energy_multiplier
						if e.r > e.g and e.g > e.b and e.b > 0 and e.r < .2:
							lamps += 1
					elif mat.resource_name in ["Absheron ashlar","Dressed arch stones"]:
						if mat.normal_enabled and mat.normal_texture and mat.roughness_texture and varied(part,i,4):
							stone += 1
				elif part.name.begins_with("Foxtail") and varied(part,i,128):
					grass += 1
				elif mat.resource_name.begins_with("Abşeron") and varied(part,i,128):
					roads += 1
		var scrub := paired and heights.size() == 25 and pairs.values().count(2) == 25
		scrub = scrub and heights.values().max() - heights.values().min() > .3
		var ok := lamps == 2 and stone == 14 and grass == 1 and scrub and roads == (2 if scene == "main" else 1)
		print("PASS " if ok else "FAIL ", scene," lamps=",lamps," stone=",stone," grass=",grass," roads=",roads," scrub=",scrub)
		if not ok:
			failures += 1
		stage.free()
	quit(failures)
