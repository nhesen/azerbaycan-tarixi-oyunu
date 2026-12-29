extends SceneTree
## Main scene only. Run at 60 fixed ticks/s. Pass -- /absolute/path [clean]
## to capture the same walk, vault, gate crossing, dismount, duel and restart.
const MAIN := preload("res://main.tscn")
var scene
var failures := 0
var target := ""
var clean := false
var capture := ""
var exit_frames := false
var helmet_outside := 0
var exit_samples := 0
var departed := false
var seen_contact := false

func _initialize() -> void:
	call_deferred("_run")

func require(ok: bool, label: String) -> void:
	if not ok:
		failures += 1
		printerr("FAIL ", label)

func key(k: Key, pressed: bool) -> void:
	var e := InputEventKey.new()
	e.physical_keycode = k
	e.keycode = k
	e.pressed = pressed
	Input.parse_input_event(e)
	Input.flush_buffered_events()

func tap(k: Key) -> void:
	key(k, true)
	key(k, false)

func cut(pressed: bool) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = MOUSE_BUTTON_LEFT
	e.pressed = pressed
	Input.parse_input_event(e)
	Input.flush_buffered_events()

func turn(yaw: float, pitch: float) -> void:
	var e := InputEventMouseMotion.new()
	e.screen_relative = Vector2(wrapf(scene.yaw - yaw, -PI, PI) / .0024, (scene.pitch - pitch) / .0021)
	Input.parse_input_event(e)
	Input.flush_buffered_events()

func snap(label: String) -> void:
	if exit_frames and not label.begins_with("Exit_"):
		return
	if not target.is_empty():
		capture = label
		scene.hud.visible = not clean
		RenderingServer.render_loop_enabled = true

func save_frame() -> void:
	if capture.is_empty():
		return
	var im := root.get_texture().get_image()
	require(im.save_png(target.path_join(capture + ".png")) == OK, capture)
	print(capture, " camera ", scene.camera.global_position, " forward ", -scene.camera.global_basis.z, " FOV ", scene.camera.fov)
	capture = ""
	RenderingServer.render_loop_enabled = false

func check_visuals() -> void:
	var yard: Node = scene.get_node_or_null("Courtyard/BakuGate")
	require(yard != null and yard.has_node("Collision"), "collision root")
	if not yard:
		return
	for name in ["Gate","Land"]:
		var part: Node = yard.get_node_or_null(name)
		require(part is Node3D and part.is_visible_in_tree(), name + " visible")
		if not part:
			continue
		var count := 0
		for surface in part.find_children("*", "MeshInstance3D", true, false):
			if surface.is_visible_in_tree() and surface.mesh and surface.get_active_material(0) != null:
				count += 1
		require(count > 1, name + " surfaces missing")
	for actor in [scene.own, scene.parked, scene.opponent]:
		require(actor.complete() and not actor.rig.is_visible_in_tree(), "actor fallback")
	require(scene.parked.steed.is_visible_in_tree() != scene.own.steed.is_visible_in_tree(), "one horse")

# This diagnostic measures framing, separately from gameplay assertions.
# Head_helm is the bone origin, not an estimate of the whole helmet silhouette.
func observe_exit(tick: int) -> void:
	var cam: Camera3D = scene.camera
	var human: Skeleton3D = scene.own.human.skeleton
	var idx := human.find_bone("Head_helm")
	if idx < 0:
		return
	var point := human.global_transform * human.get_bone_global_pose(idx).origin
	var inside := cam.is_position_in_frustum(point)
	exit_samples += 1
	if not inside:
		helmet_outside += 1
	if tick in [272,273,281,292,309,320]:
		print("Dismount ", tick, " pivot distance ", cam.global_position.distance_to(scene.hero.pivot()),
				" head in frustum ", inside, " boarding ", scene.own.boarding)
	if exit_frames and tick in [273,281,292,309,319]:
		snap("Exit_%03d" % tick)

func _run() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size():
		target = args[0]
		clean = args.has("clean")
		exit_frames = args.has("exit")
		DirAccess.make_dir_recursive_absolute(target)
		RenderingServer.render_loop_enabled = false
		RenderingServer.frame_post_draw.connect(save_frame)
	scene = MAIN.instantiate()
	root.add_child(scene)
	current_scene = scene
	for i in 3:
		await physics_frame
	check_visuals()
	var spawn: Vector3 = scene.hero.position
	tap(KEY_ENTER)
	for tick in 700:
		await physics_frame
		match tick:
			4: snap("K1")
			6: key(KEY_W,true)
			12: key(KEY_W,false)
			20:
				require(scene.hero.position.distance_to(spawn) > .04, "foot movement")
				tap(KEY_F)
			40: snap("K2_vault")
			66:
				check_visuals()
				require(scene.hero.mounted, "mount")
				turn(1.29,-.264)
			70: snap("K2")
			72:
				turn(0,-.10)
				key(KEY_D,true)
			81:
				key(KEY_D,false)
				key(KEY_W,true)
			107: key(KEY_SHIFT,true)
			132: snap("K3")
			174: snap("K3_turn")
			196: snap("K3_a")
			231: snap("K4_sill")
			251: snap("K4")
			269: snap("K4_inner")
			272: tap(KEY_F)
			292: snap("K2_exit")
			320:
				check_visuals()
				require(not scene.hero.mounted and scene.parked.is_visible_in_tree(),"dismount")
				cut(true)
		if tick == 271 and exit_frames:
			snap("Exit_271")
		if tick >= 272 and tick <= 320:
			observe_exit(tick)
		if not departed and scene.hero.position.z < -1.05:
			departed = true
			key(KEY_W,false)
			key(KEY_SHIFT,false)
			print("Passage tick ",tick, " position ",scene.hero.position)
		if tick >= 320:
			var delta: Vector3 = scene.foe.position - scene.hero.position
			turn(atan2(-delta.x,-delta.z),-.22)
			key(KEY_W,delta.length() > 1.59)
			if tick in [330,350,380,400]:
				snap("K5_%d"%tick)
			if scene.duel.enemy_hp < 94 and not seen_contact:
				seen_contact = true
				snap("K5_hit")
		if scene.state == scene.State.OVER:
			print("Result ",scene.rules.result," tick ",tick," health ",scene.duel.player_hp,"/",scene.duel.enemy_hp)
			break
	cut(false)
	key(KEY_W,false)
	key(KEY_SHIFT,false)
	require(departed and seen_contact, "crossing and foot contact")
	require(scene.state == scene.State.OVER, "duel result")
	if scene.state == scene.State.OVER:
		var id: int = scene.get_instance_id()
		tap(KEY_ENTER)
		for i in 8:
			await physics_frame
		scene = current_scene
		require(scene.get_instance_id()!=id and scene.duel.ammo==8 and scene.state==scene.State.INTRO, "restart")
		check_visuals()
	print("Dismount head outside frustum ", helmet_outside, "/", exit_samples)
	require(exit_samples == 49, "complete dismount observation")
	print("Entry failures ",failures)
	quit(1 if failures else 0)
