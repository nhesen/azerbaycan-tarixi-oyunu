extends SceneTree
## Exercise the real duel. An AnimationPlayer without a visible mesh must fail.
var checks := 0
var failed := 0

func check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		printerr("FAIL ",label)
		failed += 1

func _initialize() -> void:
	run.call_deferred()

func tap(k: Key) -> void:
	for down in [true,false]:
		var e := InputEventKey.new()
		e.physical_keycode = k
		e.pressed = down
		Input.parse_input_event(e)
		Input.flush_buffered_events()

func shown(actor: Node, label: String) -> bool:
	for m in actor.find_children(label,"MeshInstance3D",true,false):
		if m.mesh and m.is_visible_in_tree():
			return true
	return false

func run() -> void:
	var game = load("res://main.tscn").instantiate()
	root.add_child(game)
	current_scene = game
	await physics_frame
	tap(KEY_ENTER)
	for i in 5:
		await physics_frame
	var suit = game.own
	check(game.state == game.State.PLAY,"Enter")
	check(game.duel._ai.get_script().resource_path=="res://ai/opponent.gd","Opponent")
	check(game.duel._ai.steering.get_script().resource_path=="res://game/guard_steering.gd","GuardSteering")
	for actor in [suit,game.opponent]:
		check(not actor.rig.rider_root.is_visible_in_tree(),"fallback")
		for part in ["Cuirass","Head_helm","UpperL","BracerR","Shield","BladeHand"]:
			check(shown(actor,part),actor.role+" "+part)
		if not actor.man_anim or not actor.rider:
			quit(1)
			return
		check(not actor.man_anim.assigned_animation.is_empty(),"active action")
		check(not shown(actor,"Saddle_coat"),"no floating boots")
		print(actor.role," ",actor.man_anim.assigned_animation," armor=",actor.rider.find_child("Cuirass",true,false).mesh.resource_path)
	check(shown(game.parked,"Qizili_Skin") and not shown(suit,"Qizili_Skin"),"exactly one tied horse")
	check(game.parked.mount_anim.assigned_animation=="Qizili_Idle","actual tied idle")
	tap(KEY_F)
	for i in 20:
		await physics_frame
	check(game.hero.mounted and suit.man_anim.assigned_animation=="ride","F")
	check(not game.parked.is_visible_in_tree() and shown(suit,"Qizili_Skin"),"only mounted")
	check(not suit.rig.horse_root.is_visible_in_tree(),"horse fallback")
	check(shown(suit,"Saddle_coat") and not shown(suit,"Sash"),"saddle layer")
	var sk: Skeleton3D = suit.horse_driver.bones
	check(sk.is_visible_in_tree() and sk.get_bone_count()==25,"horse skeleton")
	print("Horse ",suit.steed.scene_file_path," ",sk.get_bone_count()," bones")
	var start: Transform3D = sk.get_bone_pose(sk.find_bone("FrontLHoof"))
	var arm: Node3D = suit.rider.find_child("BladeHand",true,false)
	var idle: Basis = arm.global_basis
	for i in 12:
		suit.pose(1./60.,2.,true,false,1,false,0.,0.,false)
	check(suit.mount_anim.assigned_animation=="Qizili_Walk","distance cycle")
	check(not start.is_equal_approx(sk.get_bone_pose(sk.find_bone("FrontLHoof"))),"hoof actually moves")
	var idx := sk.find_bone("Back")
	var skin := sk.get_bone_global_pose(idx) * sk.get_bone_global_rest(idx).affine_inverse()
	var rest: Vector3 = suit.steed.to_global(Vector3(0,1.6,0))
	var expected := sk.to_global(skin * sk.to_local(rest))
	check(suit.field.pelvis.global_position.distance_to(expected)<.001,"Back anchor")
	suit.pose(.02,0.,true,false,1,false,0.,.46,false)
	check(suit.man_anim.assigned_animation=="ride_sword" and not idle.is_equal_approx(arm.global_basis),"sword follows wrist")
	suit.pose(.02,0.,true,false,2,false,.7,0.,false)
	check(suit.man_anim.assigned_animation=="ride_bow" and not shown(suit,"BladeHand") and shown(suit,"BowHand"),"no blade with bow")
	check(not shown(suit,"Shield") and suit.field.joints[suit.rig.bow].is_visible_in_tree(),"bow replaces shield")
	suit.pose(.02,0.,true,false,1,true,0.,0.,false)
	check(shown(suit,"Shield") and suit.man_anim.assigned_animation=="ride_guard","block")
	tap(KEY_F)
	for i in 20:
		await physics_frame
	check(not game.hero.mounted and shown(suit,"Sash") and not shown(suit,"Saddle_coat"),"back on foot")
	check(shown(game.parked,"Qizili_Skin") and not shown(suit,"Qizili_Skin"),"dismount")
	print("PM models ",checks," checks, ",failed," failures")
	quit(1 if failed else 0)
