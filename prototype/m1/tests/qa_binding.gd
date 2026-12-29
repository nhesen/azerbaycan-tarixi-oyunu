extends SceneTree
# Inspect current m1-game contract in a clean local union of Game + World + AI.
# Loading or caching a script is not proof its tick drives the guard.
func _initialize() -> void:
	_run.call_deferred()

func _run() -> void:
	var game = load("res://main.tscn").instantiate()
	root.add_child(game)
	current_scene = game
	await physics_frame
	await physics_frame
	game.menu(0)
	var start: Vector3 = game.foe.global_position
	var event := InputEventKey.new()
	event.physical_keycode = KEY_F
	event.pressed = true
	Input.parse_input_event(event)
	Input.flush_buffered_events()
	event = event.duplicate()
	event.pressed = false
	Input.parse_input_event(event)
	Input.flush_buffered_events()
	for i in 110:
		await physics_frame
	var yard := false
	for node in game.get_node("Courtyard").get_children():
		if node.scene_file_path == "res://world/courtyard.tscn" and node.has_node("Collision"):
			yard = true
	print("World yard + collision=", yard, "  mounted=", game.hero.mounted)
	for path in ["res://assets/horse.glb","res://assets/rider.glb","res://ai/opponent.gd"]:
		print(path," exists=",ResourceLoader.exists(path)," cached=",ResourceLoader.has_cached(path))
	print("Game animators: player=",game.own.man_anim," mount=",game.own.mount_anim,
		" parked=",game.parked.mount_anim," guard=",game.opponent.man_anim)
	print("Visible fallback rider=",game.own.rig.rider_root.is_visible_in_tree(),
		" horse=",game.own.rig.horse_root.is_visible_in_tree())
	print("Combat=",game.duel.get_script().resource_path," aware=",game.duel.enemy_aware,
		" guard travel (m)=",start.distance_to(game.foe.global_position))
	var actors := is_instance_valid(game.own.mount_anim) and is_instance_valid(game.own.man_anim) and is_instance_valid(game.opponent.man_anim)
	if not yard or not game.hero.mounted:
		print("INCONCLUSIVE: yard or mount missing")
		quit(2)
	elif not actors:
		print("FAIL: current Game adapter has not bound all actors")
		quit(1)
	else:
		print("Animators present. Verify clip identity and AI decision trace separately.")
		quit(0)
