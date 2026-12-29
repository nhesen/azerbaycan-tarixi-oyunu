extends SceneTree
## PM smoke check for real skinned geometry. actors.gd covers the full clip matrix.
var checks := 0
var failures := 0

func _initialize() -> void:
	run.call_deferred()

func check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		printerr("FAIL ", label)
		failures += 1

func send(code: int, down: bool) -> void:
	var event: InputEvent
	if code in [MOUSE_BUTTON_LEFT, MOUSE_BUTTON_RIGHT]:
		event = InputEventMouseButton.new()
		event.button_index = code
	else:
		event = InputEventKey.new()
		event.physical_keycode = code
	event.pressed = down
	Input.parse_input_event(event)
	Input.flush_buffered_events()

func tap(code: Key) -> void:
	send(code, true)
	send(code, false)

func steps(n: int) -> void:
	for i in n:
		await physics_frame

func shown(model: Node3D, part: String, skeleton: Skeleton3D) -> bool:
	if not model or not skeleton:
		return false
	var node := model.find_child(part, true, false) as MeshInstance3D
	return (node != null and node.is_visible_in_tree() and node.mesh != null
		and node.skin != null and node.get_node_or_null(node.skeleton) == skeleton)

func run() -> void:
	var game = load("res://main.tscn").instantiate()
	root.add_child(game)
	current_scene = game
	await steps(3)
	tap(KEY_ENTER)
	await steps(5)
	var hero = game.own
	check(game.state == game.State.PLAY, "Enter")
	check(game.duel._ai.get_script().resource_path == "res://ai/opponent.gd", "Opponent")
	check(game.duel._ai.steering.get_script().resource_path == "res://game/guard_steering.gd", "GuardSteering")
	for actor in [hero, game.opponent, game.parked]:
		check(actor.complete() and not actor.rig.is_visible_in_tree(), actor.role + " fallback")
	for actor in [hero, game.opponent]:
		check(shown(actor.rider, "Body", actor.human.skeleton), actor.role + " skinned body")
	check(shown(game.parked.steed, "Qizili_Skin", game.parked.bones), "parked horse")
	if failures:
		quit(1)
		return
	var sk: Skeleton3D = hero.bones
	var human: Skeleton3D = hero.human.skeleton
	tap(KEY_F)
	await steps(50)
	check(game.hero.mounted and hero.man_anim.assigned_animation == "ride", "seated")
	check(shown(hero.steed, "Qizili_Skin", sk) and not game.parked.steed.is_visible_in_tree(), "one horse")
	var back := sk.find_bone("Back")
	var hoof := sk.find_bone("FrontLHoof")
	var wrist := human.find_bone("Hand_R")
	if mini(back, mini(hoof, wrist)) < 0:
		printerr("FAIL missing functional joint")
		quit(1)
		return
	var initial := sk.get_bone_pose(hoof)
	send(KEY_W, true)
	await steps(20)
	send(KEY_W, false)
	check(hero.mount_anim.assigned_animation == "walk" and not initial.is_equal_approx(sk.get_bone_pose(hoof)), "hoof movement")
	var skin := sk.get_bone_global_pose(back) * sk.get_bone_global_rest(back).affine_inverse()
	var rest := sk.to_local(hero.to_global(Vector3.UP * 1.60))
	check(hero.rider.global_position.distance_to(sk.to_global(skin * rest)) < .001, "Back anchor")
	await steps(15)
	send(MOUSE_BUTTON_RIGHT, true)
	await steps(10)
	check(hero.man_anim.assigned_animation == "ride_guard" and shown(hero.rider, "Shield", human), "shield block")
	send(MOUSE_BUTTON_RIGHT, false)
	tap(KEY_2)
	await steps(5)
	var ready := human.get_bone_global_pose(wrist)
	send(MOUSE_BUTTON_LEFT, true)
	await steps(32)
	check(hero.man_anim.assigned_animation == "ride_bow" and shown(hero.rider, "Bow", human), "draw")
	check(not hero.equipped.Sword.is_visible_in_tree() and not ready.is_equal_approx(human.get_bone_global_pose(wrist)), "wrist moves without blade")
	send(MOUSE_BUTTON_LEFT, false)
	await steps(5)
	tap(KEY_F)
	await steps(50)
	check(not game.hero.mounted and not hero.steed.is_visible_in_tree() and shown(game.parked.steed, "Qizili_Skin", game.parked.bones), "dismount")
	print("PM models ", checks, " checks, ", failures, " failures")
	quit(1 if failures else 0)
