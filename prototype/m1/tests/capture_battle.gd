extends SceneTree
var game
var n := -60
var path: String
var mode: String
## Render real camera and HUD through game input in a 24 Hz fixed-time replay.
const L = MOUSE_BUTTON_LEFT
const R = MOUSE_BUTTON_RIGHT


func _initialize():
	call_deferred("start")


func press(k, v):
	var a
	if k == L or k == R:
		a = InputEventMouseButton.new()
		a.button_index = k
	else:
		a = InputEventKey.new()
		a.keycode = k
		a.physical_keycode = k
	a.pressed = v
	Input.parse_input_event(a)
	Input.flush_buffered_events()


func tap(k):
	press(k, true)
	press(k, false)


func pan(yaw, pitch):
	var a := InputEventMouseMotion.new()
	a.screen_relative = Vector2(wrapf(game.yaw - yaw, -PI, PI) / .0024, (game.pitch - pitch) / .0021)
	Input.parse_input_event(a)
	Input.flush_buffered_events()


func sweep(lo, hi, a, b, up, down):
	if n >= lo and n <= hi:
		var k = smoothstep(lo, hi, n)
		pan(lerpf(a, b, k), lerpf(up, down, k))


func start():
	var args = OS.get_cmdline_user_args()
	if args.size() != 2 or args[0] not in ["video", "poses", "probe"]:
		printerr("Use --fixed-fps 24 --script tests/capture_battle.gd -- poses|video|probe OUTPUT_DIRECTORY")
		quit(2)
		return
	mode = args[0]
	path = ProjectSettings.globalize_path(args[1])
	if mode != "probe" and DirAccess.make_dir_recursive_absolute(path) != OK:
		quit(1)
		return
	game = load("res://main.tscn").instantiate()
	root.add_child(game)
	current_scene = game
	if mode != "probe":
		RenderingServer.frame_post_draw.connect(photo)
	game.duel.feedback.connect(func(kind, _p): print(n, " ", kind))


func event():
	if n == 0:
		tap(KEY_ENTER)
	if n == 5:
		tap(KEY_F)
	if n == 30:
		press(KEY_D, true)
	if n == 36:
		press(KEY_D, false)
	if n == 41:
		press(KEY_A, true)
	if n == 43:
		press(KEY_A, false)
	if n == 45:
		press(KEY_W, true)
	if n == 70:
		press(KEY_W, false)
	if n == 76:
		press(L, true)
	if n == 78:
		press(L, false)
	if n == 78:
		press(KEY_A, true)
	if n == 83:
		press(KEY_A, false)
	if n == 92:
		press(R, true)
	if n == 120:
		press(R, false)
	if n == 121:
		press(L, true)
	if n == 125:
		press(L, false)
	if n == 136:
		press(R, true)
	if n == 160:
		press(R, false)
	if n == 161:
		press(L, true)
	if n == 165:
		press(L, false)
	if n == 173:
		tap(KEY_2)
	if n == 177:
		press(L, true)
	if n == 197:
		press(R, true)
	if n == 200:
		press(R, false)
	if n == 203:
		press(L, false)
	if n == 207:
		tap(KEY_1)
	if n == 192:
		press(KEY_D, true)
	if n == 194:
		press(KEY_D, false)
	if n == 205:
		press(KEY_W, true)
	if n == 238:
		press(KEY_W, false)
	if n == 248:
		press(L, true)
	if n == 254:
		press(L, false)
	if n == 269:
		press(R, true)
	if n == 288:
		press(R, false)
	sweep(0, 26, 0., 1.27, -.052, -.273)
	sweep(27, 57, 1.27, -.27, -.273, -.235)
	sweep(58, 111, -.27, -1.15, -.235, -.287)
	sweep(112, 181, -1.15, -.11, -.287, -.133)
	sweep(193, 216, -.11, -.03, -.133, -.196)
	sweep(217, 247, -.03, 1.49, -.196, -.27)
	sweep(248, 292, 1.49, .02, -.27, -.146)


func _process(_dt):
	if not game:
		return false
	if mode == "poses":
		RenderingServer.render_loop_enabled = (
			n in [-5, 3, 12, 23, 29, 34, 57, 61, 79, 83, 102, 125, 149, 192, 221, 235, 244, 248, 254, 286]
		)
	event()
	if n % 6 == 0:
		print(
			"POSE ",
			n,
			(
				" pos %.2f %.2f yaw %.2f dist %.2f  rel %.2f "
				% [
					game.hero.position.x,
					game.hero.position.z,
					game.hero.rotation.y,
					game.hero.position.distance_to(game.foe.position),
					game.hero.global_basis.z.dot((game.hero.position - game.foe.position).normalized())
				]
			),
			game.duel.player_hp,
			" / ",
			game.duel.enemy_hp,
			" ",
			game.own.man_anim.assigned_animation,
			" ",
			game.own.mount_anim.assigned_animation,
			" ",
			game.opponent.man_anim.assigned_animation
		)
	n += 1
	if n > 300:
		quit()
	return false


func photo():
	var frame = n - 1
	if frame < -60 or frame >= 300:
		return
	if mode != "probe":
		var im := root.get_texture().get_image()
		var dest := path.path_join("%04d" % (frame + 60))
		var output := im.save_jpg(dest + ".jpg", .97) if mode == "video" else im.save_png(dest + ".png")
		if output != OK:
			printerr("Capture failed ", dest)
			quit(1)
