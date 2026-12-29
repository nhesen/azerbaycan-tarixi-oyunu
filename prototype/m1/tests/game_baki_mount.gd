extends SceneTree
## F during the active vault must not reverse the controller or queue a second vault.
const Main = preload("res://main.tscn")
var game
var failures := 0
var checks := 0
var horse_errors := 0


func _initialize() -> void:
	_run.call_deferred()


func _tap(key: Key) -> void:
	for down in [true, false]:
		var event := InputEventKey.new()
		event.keycode = key
		event.physical_keycode = key
		event.pressed = down
		Input.parse_input_event(event)
		Input.flush_buffered_events()


func _check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		printerr("FAIL ", label)


func _ticks(count: int) -> void:
	for i in count:
		await physics_frame
		var riding: bool = game.hero.mounted
		if game.own.steed.is_visible_in_tree() != riding or game.parked.steed.is_visible_in_tree() == riding:
			horse_errors += 1


func _settled(riding: bool) -> bool:
	var target: Vector3 = game.own.saddle().origin if riding else Vector3.ZERO
	return (game.hero.mounted == riding and game.own.boarding >= 1.0
			and game.own.man_anim.assigned_animation == ("ride" if riding else "idle")
			and game.own.rider.position.distance_to(target) < 0.001)


func _trial(mounting: bool) -> void:
	var label := "mount" if mounting else "dismount"
	game = Main.instantiate()
	root.add_child(game)
	current_scene = game
	await _ticks(3)
	_tap(KEY_ENTER)
	await _ticks(5)
	if not mounting:
		_tap(KEY_F)
		await _ticks(48)
	_check(game.state == game.State.PLAY and _settled(not mounting), label + " setup")
	_tap(KEY_F)
	await _ticks(8)
	var phase: float = game.own.boarding
	var body: Vector3 = game.hero.global_position
	var rider: Vector3 = game.own.rider.global_position
	_check(game.hero.mounted == mounting and phase > 0.0 and phase < 1.0
			and game.own.man_anim.assigned_animation == "mount", label + " started")
	_tap(KEY_F)
	await _ticks(1)
	var moved := body.distance_to(game.hero.global_position)
	print("%s repeat F: mounted=%s phase=%.3f->%.3f body=%.3fm rider=%.3fm" % [
		label, game.hero.mounted, phase, game.own.boarding, moved,
		rider.distance_to(game.own.rider.global_position)])
	_check(game.hero.mounted == mounting and game.own.boarding > phase and moved < 0.025,
			label + " reversed during its clip")
	await _ticks(48)
	_check(_settled(mounting), label + " did not finish as requested")
	# A deliberate F after the completed transition must still work in both directions.
	for i in 2:
		var expected: bool = not game.hero.mounted
		_tap(KEY_F)
		await _ticks(48)
		_check(_settled(expected), label + " subsequent F refused or pose incorrect")
	game.free()


func _run() -> void:
	await _trial(true)
	await _trial(false)
	_check(horse_errors == 0, "wrong visible horse on %d ticks" % horse_errors)
	print("M1 Baki mount %d/%d horse_errors=%d" % [checks - failures, checks, horse_errors])
	quit(1 if failures else 0)
