extends SceneTree
## A real F, D, W + Shift route from spawn, through the arched opening.
func key(code: Key, down: bool) -> void:
	var event := InputEventKey.new()
	event.physical_keycode = code
	event.keycode = code
	event.pressed = down
	Input.parse_input_event(event)
	Input.flush_buffered_events()

func _initialize() -> void:
	run.call_deferred()

func run() -> void:
	var g = load("res://main.tscn").instantiate()
	root.add_child(g)
	current_scene = g
	await physics_frame
	key(KEY_ENTER,true)
	key(KEY_ENTER,false)
	key(KEY_F,true)
	key(KEY_F,false)
	for i in 18:
		await physics_frame
	key(KEY_D,true)
	for i in 9:
		await physics_frame
	key(KEY_D,false)
	key(KEY_W,true)
	var peak := 0.
	var passed := false
	for tick in 128:
		if tick == 26:
			key(KEY_SHIFT,true)
		await physics_frame
		peak = maxf(peak, g.hero.velocity.length())
		if g.hero.position.z < -1.05 and g.hero.mounted:
			passed = true
			break
	key(KEY_W,false)
	key(KEY_SHIFT,false)
	print("arch ",g.hero.position," peak ",peak," guard ",g.foe.position)
	for i in 80:
		await physics_frame
	key(KEY_F,true)
	key(KEY_F,false)
	for i in 20:
		await physics_frame
	var ok: bool = passed and peak > 6.2 and not g.hero.mounted and g.parked.is_visible_in_tree()
	print("Stopped and dismounted ",g.hero.position," pass=",ok)
	quit(0 if ok else 1)
