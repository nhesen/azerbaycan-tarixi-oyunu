extends "res://world/check_entry.gd"
## Extra K3–K4 sight lines. Use --fixed-fps 60 --script world/view_terraces.gd -- OUTPUT [clean].
func _run() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size():
		target = args[0]
		clean = args.has("clean")
		DirAccess.make_dir_recursive_absolute(target)
		RenderingServer.render_loop_enabled = false
		RenderingServer.frame_post_draw.connect(save_frame)
	scene = MAIN.instantiate()
	root.add_child(scene)
	current_scene = scene
	await physics_frame
	tap(KEY_ENTER)
	tap(KEY_F)
	for i in 255:
		await physics_frame
		match i:
			18: key(KEY_D,true)
			27:
				key(KEY_D,false)
				key(KEY_W,true)
			53: key(KEY_SHIFT,true)
			76: snap("A")
			111: snap("B")
			129: snap("C")
			138:
				key(KEY_W,false)
				key(KEY_SHIFT,false)
				turn(-.07,.033)
			142: snap("D")
			153: snap("E")
			166: snap("F")
			181: snap("G")
			200: snap("H")
			210: turn(.45,.031)
			218: snap("I")
			224: turn(-.55,-.015)
			230: snap("J")
			235: turn(-1.32,-.13)
			244: snap("K")
	print("Horse ",scene.hero.global_position," camera ",scene.camera.global_position)
	require(scene.hero.mounted and scene.hero.global_position.z < -3., "terrace route")
	print("Terrace failures ",failures)
	quit(1 if failures else 0)
