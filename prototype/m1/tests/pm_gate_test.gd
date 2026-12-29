extends SceneTree
## Extra QA-006–008 boundaries in the merged World courtyard.

const Main = preload("res://main.tscn")
const DT := 1.0 / 60.0
var checks := 0
var errors := 0

func _initialize() -> void:
	run.call_deferred()

func check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		printerr("FAIL ", label)
		errors += 1

func mouse(button: MouseButton, pressed: bool) -> void:
	var event := InputEventMouseButton.new()
	event.button_index = button
	event.pressed = pressed
	Input.parse_input_event(event)
	Input.flush_buffered_events()

func run() -> void:
	var game = Main.instantiate()
	root.add_child(game)
	current_scene = game
	for i in 3:
		await physics_frame
	game.menu(0)
	mouse(MOUSE_BUTTON_RIGHT, true)
	await physics_frame
	await physics_frame
	check(game.duel.player_block and game.weapon == 1, "sword still blocks")
	var key := InputEventKey.new()
	key.physical_keycode = KEY_2
	key.pressed = true
	Input.parse_input_event(key)
	Input.flush_buffered_events()
	# A fresh left press while cancel is down cannot queue a shot.
	mouse(MOUSE_BUTTON_LEFT, true)
	for i in 3:
		await physics_frame
	mouse(MOUSE_BUTTON_RIGHT, false)
	for i in 5:
		await physics_frame
	check(game.weapon == 2 and game.duel.draw == 0.0, "no queued bow draw")
	mouse(MOUSE_BUTTON_LEFT, false)
	await physics_frame
	await physics_frame
	check(game.duel.ammo == 8, "no queued shot")

	game.set_physics_process(false)
	var space := root.get_world_3d().direct_space_state
	for x in [-1.4, -1.0, -0.5, 0.0, 0.5, 1.0, 1.4]:
		# World gate.glb underside, sampled separately from collision geometry.
		var height: float = {1.4: 3.065, 1.0: 3.560, 0.5: 3.907, 0.0: 4.082}[absf(x)]
		for delta in [-0.05, 0.05]:
			var ray := PhysicsRayQueryParameters3D.create(
				Vector3(x, height+delta, 2), Vector3(x, height+delta, -2), 1)
			check(space.intersect_ray(ray).is_empty() == (delta < 0), "arch %s %s" % [x, delta])

	game.yaw = 0.0
	game.pitch = 0.0
	game.foe.position = game.hero.position + Vector3(0.26, 0, 2)
	await physics_frame
	game._update_camera(DT)
	var distance: float = game.camera.global_position.distance_to(game.hero.pivot())
	check(distance < 1.7, "guard stops camera")
	game.foe.position.x += 3.0
	await physics_frame
	game._update_camera(DT)
	var reopened: float = game.camera.global_position.distance_to(game.hero.pivot())
	check(reopened > distance and reopened-distance < 0.16, "release without pop")
	for i in 32:
		game._update_camera(DT)
	check(game.camera.global_position.distance_to(game.hero.pivot()) > 4.0, "camera reopens")

	for riding in [false, true]:
		game.hero.position = Vector3(0, 0.002, 3)
		game.horse.position = Vector3(1.7, 0, 3)
		game.hero.move_tick(DT,Vector2.ZERO,0,false,false,1,false)
		await physics_frame
		if riding:
			check(game.hero.toggle_mount(), "mount before crossing")
			game.hero.position = Vector3(0, 0.002, 3)
		for i in 120:
			await physics_frame
			game.hero.move_tick(DT,Vector2.UP,0,false,false,1,false)
		check(game.hero.position.z < -2.0, "full gate crossing, riding=%s" % riding)
	print("PM gate checks ", checks, ", failures ", errors)
	quit(1 if errors else 0)
