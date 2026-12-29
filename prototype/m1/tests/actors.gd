extends SceneTree
## Exercise the shipped main scene at 60 Hz. No direct clip selection, seek or pose calls.
const MAIN = preload("res://main.tscn")
const HUMAN := [
	"idle",
	"walk",
	"run",
	"jump",
	"sword",
	"guard",
	"bow",
	"ride",
	"ride_sword",
	"ride_guard",
	"ride_bow",
	"fall",
	"mount"
]
const HORSE := ["idle", "walk", "trot", "gallop", "jump"]
var game
var checked := 0
var failed := 0
var seated_ticks := 0
var seat_samples := 0
var jump_samples := 0
var seat_error := 0.0
var angle_error := 0.0
var grip_error := 0.0
var held_in := {}
var observed := {"player": {}, "enemy": {}, "horse": {}}


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, what: String) -> void:
	checked += 1
	if not ok:
		failed += 1
		printerr("FAIL ", what)


func _key(code: Key, down: bool) -> void:
	var event := InputEventKey.new()
	event.physical_keycode = code
	event.keycode = code
	event.pressed = down
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _tap(code: Key) -> void:
	_key(code, true)
	_key(code, false)


func _button(code: MouseButton, down: bool) -> void:
	var event := InputEventMouseButton.new()
	event.button_index = code
	event.pressed = down
	Input.parse_input_event(event)
	Input.flush_buffered_events()


func _seat() -> void:
	var actor = game.own
	var rig: Skeleton3D = actor.bones
	var back := rig.find_bone("Back")
	var world := rig.global_transform
	var posed := world * rig.get_bone_global_pose(back)
	var bind := world * rig.get_bone_global_rest(back)
	var seat: Transform3D = actor.global_transform * Transform3D(Basis.IDENTITY, Vector3.UP * 1.60)
	var expected := posed * bind.affine_inverse() * seat
	var actual: Transform3D = actor.rider.global_transform
	seat_error = maxf(seat_error, expected.origin.distance_to(actual.origin))
	angle_error = maxf(
		angle_error, expected.basis.get_rotation_quaternion().angle_to(actual.basis.get_rotation_quaternion())
	)
	seat_samples += 1
	var clip := String(actor.man_anim.assigned_animation)
	if actor.rein_weight > .9999 and clip in ["ride", "ride_sword", "ride_guard"]:
		var person: Skeleton3D = actor.human.skeleton
		var left := person.find_bone("Hand_L")
		var local := person.get_bone_global_rest(left).affine_inverse() * Vector3(-.185, .31, -.49)
		var hand := person.global_transform * (person.get_bone_global_pose(left) * local)
		var hold := world * rig.get_bone_global_pose(rig.find_bone("ReinHold")).origin
		grip_error = maxf(grip_error, hand.distance_to(hold))
		held_in[clip] = true
	if not game.hero.is_on_floor():
		jump_samples += 1


func _steps(frames: int) -> void:
	for i in frames:
		await physics_frame
		observed.player[String(game.own.man_anim.assigned_animation)] = true
		observed.enemy[String(game.opponent.man_anim.assigned_animation)] = true
		var shown = game.own if game.hero.mounted else game.parked
		observed.horse[String(shown.mount_anim.assigned_animation)] = true
		if game.hero.mounted and game.duel.player_hp > 0:
			seated_ticks += 1
			if seated_ticks >= 45:
				_seat()
		else:
			seated_ticks = 0


func _gear(which, mounted: bool, bow: bool) -> void:
	var expected := {"Bow": bow, "Sword": not bow, "Shield": true, "Mantle": mounted, "Stirrups": mounted}
	for slot in expected:
		var mesh := which.rider.find_child(slot, true, false) as MeshInstance3D
		_check(
			mesh != null and mesh.is_visible_in_tree() == expected[slot],
			"%s %s visibility, mounted=%s bow=%s" % [which.role, slot, mounted, bow]
		)


func _human(name: String) -> void:
	var active: String = game.own.man_anim.assigned_animation
	print(
		"player=", active, " horse=", game.own.mount_anim.assigned_animation, " mounted=", game.hero.mounted
	)
	_check(active == name, "expected player %s, got %s" % [name, active])
	_gear(game.own, name.begins_with("ride"), name.ends_with("bow"))


func _bind(actor, path: String, person: bool) -> void:
	var node: Node3D = actor.rider if person else actor.steed
	var anim: AnimationPlayer = actor.man_anim if person else actor.mount_anim
	var expected: Array = HUMAN if person else HORSE
	_check(
		node != null and node.scene_file_path == "res://assets/" + path + ".glb",
		actor.role + " source " + path
	)
	_check(not actor.rig.visible and not actor.rig.is_visible_in_tree(), actor.role + " fallback hidden")
	var old = actor.rig.rider_root if person else actor.rig.horse_root
	_check(not old.visible, actor.role + " old geometry disabled " + path)
	if anim == null:
		_check(false, "missing animation player " + path)
		return
	for clip in expected:
		var action := anim.get_animation(clip)
		_check(action != null and action.length > 0.0 and action.get_track_count() > 0, path + " " + clip)


func _start() -> void:
	if is_instance_valid(game):
		game.free()
	game = MAIN.instantiate()
	root.add_child(game)
	current_scene = game
	for i in 3:
		await physics_frame
	_bind(game.own, "rider", true)
	_bind(game.opponent, "enemy", true)
	_bind(game.own, "horse", false)
	_bind(game.parked, "horse", false)
	if failed:
		print("Actor setup error")
		quit(1)
		return
	_gear(game.opponent, false, false)
	_check(game.parked.steed.is_visible_in_tree() and not game.own.steed.visible, "only parked horse visible")
	_tap(KEY_ENTER)
	await _steps(5)
	_human("idle")


func _mount() -> void:
	_tap(KEY_F)
	await _steps(21)
	_check(game.own.man_anim.assigned_animation == "mount", "mounting")
	await _steps(29)
	_check(
		(
			game.hero.mounted
			and game.own.steed.is_visible_in_tree()
			and not game.parked.steed.is_visible_in_tree()
		),
		"mount swap"
	)
	_human("ride")


func _combat(mounted: bool) -> void:
	var prefix := "ride_" if mounted else ""
	_button(MOUSE_BUTTON_LEFT, true)
	await _steps(10)
	_button(MOUSE_BUTTON_LEFT, false)
	_human(prefix + "sword")
	_check(game.duel.player_swing > 0, "sword phase live")
	await _steps(32)
	_button(MOUSE_BUTTON_RIGHT, true)
	await _steps(10)
	_human(prefix + "guard")
	_check(game.duel.player_block, "combat block")
	_button(MOUSE_BUTTON_RIGHT, false)
	_tap(KEY_2)
	await _steps(4)
	var ammo: int = game.duel.ammo
	_button(MOUSE_BUTTON_LEFT, true)
	await _steps(32)
	_human(prefix + "bow")
	_check(game.duel.draw > .45, "draw reached 45%")
	_button(MOUSE_BUTTON_LEFT, false)
	await _steps(3)
	_check(game.duel.ammo == ammo - 1, "one arrow")
	_tap(KEY_1)
	await _steps(5)


func _run() -> void:
	await _start()
	await _combat(false)
	_tap(KEY_SPACE)
	await _steps(12)
	_human("jump")
	await _steps(36)
	_key(KEY_W, true)
	await _steps(10)
	_human("walk")
	_key(KEY_SHIFT, true)
	await _steps(12)
	_human("run")
	_key(KEY_W, false)
	_key(KEY_SHIFT, false)
	await _start()
	await _mount()
	await _combat(true)
	_tap(KEY_SPACE)
	await _steps(14)
	_human("ride")
	_check(game.own.mount_anim.assigned_animation == "jump" and game.hero.position.y > .25, "mounted leap")
	await _steps(39)
	_tap(KEY_F)
	await _steps(17)
	_check(game.own.man_anim.assigned_animation == "mount", "dismounting")
	await _steps(31)
	_human("idle")
	_check(
		not game.hero.mounted and game.parked.steed.is_visible_in_tree() and not game.own.steed.visible,
		"dismount swap"
	)
	await _start()
	await _mount()
	_key(KEY_D, true)
	await _steps(9)
	_key(KEY_D, false)
	_key(KEY_SHIFT, true)
	_key(KEY_W, true)
	await _steps(86)
	_check(game.own.mount_anim.assigned_animation == "gallop", "gallop after sprint")
	_key(KEY_SHIFT, false)
	_key(KEY_W, false)
	await _start()
	# One guard impact should now be lethal. The live combat controller handles the hit and fall.
	game.duel.player_hp = 1
	for i in 480:
		await _steps(1)
		if game.duel.player_hp == 0:
			break
	await _steps(34)
	_human("fall")
	_check(game.duel.player_hp == 0 and game.state == game.State.OVER, "guard won")
	_check(observed.enemy.has("sword") and observed.enemy.has("walk"), "active guard walk and sword")
	for clip in HUMAN:
		_check(observed.player.has(clip), "player never used " + clip)
	for clip in HORSE:
		_check(observed.horse.has(clip), "horse never used " + clip)
	_check(seat_samples > 120 and jump_samples >= 25, "mounted sample coverage")
	_check(seat_error < .001 and angle_error < .002, "saddle anchor position and orientation")
	_check(held_in.size() == 3 and grip_error < .001, "hand to rein attachment")
	print("Rein targets ", held_in, " max metres=", grip_error)
	print("Observed ", observed)
	print(
		"Saddle samples=",
		seat_samples,
		" airborne=",
		jump_samples,
		" max metres=",
		seat_error,
		" max rad=",
		angle_error
	)
	print("Actor checks ", checked - failed, "/", checked)
	game.free()
	quit(1 if failed else 0)
