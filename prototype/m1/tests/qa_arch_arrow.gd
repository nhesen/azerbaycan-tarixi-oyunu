extends SceneTree
# Fire real Game shots into the passive World court. The second layer is
# a read-only reference made from gate triangles, outside Game's mask (7).
var stone := false

func _initialize() -> void:
	_go.call_deferred()

func _go() -> void:
	var map = load("res://world/courtyard.tscn").instantiate()
	root.add_child(map)
	for mesh in map.get_node("Gate").find_children("*","MeshInstance3D",true,false):
		if not mesh.is_visible_in_tree():
			continue
		var body := StaticBody3D.new()
		var shape := CollisionShape3D.new()
		var ref_mesh: ConcavePolygonShape3D = mesh.mesh.create_trimesh_shape()
		ref_mesh.backface_collision = true
		shape.shape = ref_mesh
		body.collision_layer = 8
		body.collision_mask = 0
		mesh.add_child(body)
		body.add_child(shape)
	var hero := CharacterBody3D.new()
	var foe := CharacterBody3D.new()
	var duel = load("res://game/combat.gd").new()
	root.add_child(hero)
	root.add_child(foe)
	root.add_child(duel)
	duel.setup(hero,foe)
	duel.feedback.connect(func(kind: String, _point: Vector3):
		if kind == "stone":
			stone = true)
	await physics_frame
	await physics_frame
	var space = map.get_world_3d().direct_space_state
	var issues := 0
	for x in [0.0, 1.8, 1.4, -1.4]:
		hero.global_position = Vector3(x,0,7)
		duel.draw = 1.0
		stone = false
		duel._shoot(Vector3(x,3.55,0),false)
		var triangle := false
		var past := false
		var contact := Vector3.ZERO
		for tick in 90:
			if duel._arrows.is_empty():
				break
			var shot = duel._arrows[0]
			var p: Vector3 = shot.tip
			var dt := 1.0 / 60.0
			var end: Vector3 = p + shot.velocity * dt + Vector3.DOWN * (4.905 * dt * dt)
			var hit = space.intersect_ray(PhysicsRayQueryParameters3D.create(p,end,8))
			if not triangle and not hit.is_empty():
				contact = hit.position
				triangle = true
			duel._fly(dt)
			if not duel._arrows.is_empty() and end.z < -2.0:
				past = true
				break
		print("x=",x," mesh_hit=",triangle," first=",contact," stone=",stone," past_gate=",past)
		if x == 0.0 and (triangle or not past) or x == 1.8 and (not triangle or not stone):
			print("INCONCLUSIVE: centre or wall control failed")
			quit(2)
			return
		if absf(x) < 1.5 and x != 0.0 and triangle and past:
			issues += 1
		duel.setup(hero,foe)
	print("Shots crossing visible stone=",issues)
	quit(1 if issues else 0)
