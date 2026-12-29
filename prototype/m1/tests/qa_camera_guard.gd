extends SceneTree
# m1-game: drive the stock camera through mouse input. Neither actor is teleported.
const Main = preload("res://main.tscn")
var errors := 0
func _initialize() -> void:
	_run.call_deferred()

func _turn(screen_delta: Vector2) -> void:
	var m := InputEventMouseMotion.new()
	m.screen_relative = screen_delta
	Input.parse_input_event(m)
	Input.flush_buffered_events()

func _run() -> void:
	for turn in [false, true]:
		var g = Main.instantiate()
		root.add_child(g)
		current_scene = g
		for i in 3:
			await physics_frame
		g.menu(0)
		_turn(Vector2(0, -0.052 / 0.0021))
		if turn:
			for i in 10:
				_turn(Vector2(-124.2, 0))
		var query := PhysicsPointQueryParameters3D.new()
		query.collision_mask = 2
		query.exclude = [g.hero.get_rid()]
		var inside := 0
		var samples := 0
		var best := INF
		var best_tick := 0
		var best_point := Vector3.ZERO
		var best_guard := Vector3.ZERO
		var distance_passed := false
		for i in 338:
			await physics_frame
			query.position = g.camera.global_position
			var target: Vector3 = g.foe.global_position
			var distance: float = g.hero.global_position.distance_to(target)
			if distance < 3.0:
				distance_passed = true
			var gap: float = Vector2(target.x - query.position.x, target.z - query.position.z).length()
			if gap < best:
				best = gap
				best_tick = g.rules.elapsed
				best_point = query.position
				best_guard = target
			for hit in g.get_world_3d().direct_space_state.intersect_point(query):
				if hit.collider == g.foe:
					inside += 1
			samples += 1
		var ok: bool = inside == 0 and distance_passed and absf(g.yaw - (2.9808 if turn else 0.0)) < 0.01
		print("%s yaw=%.4f pitch=%.4f guard_crossed=%s camera_inside_guard=%d/%d" % [
			"PASS" if ok else "FAIL", g.yaw, g.pitch, distance_passed, inside, samples])
		print("closest XZ gap=%.4f at tick=%d camera=%s guard=%s" % [best, best_tick, best_point, best_guard])
		if not ok:
			errors += 1
		g.free()
	quit(1 if errors else 0)
