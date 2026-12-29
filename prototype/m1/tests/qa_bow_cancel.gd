extends SceneTree
# m1-game: input-level test. Button cancellation must survive either release order.
const Main = preload("res://main.tscn")
var errors := 0
var arrows := 0

func _initialize() -> void:
	_run.call_deferred()

func _button(id: MouseButton, down: bool) -> void:
	var event := InputEventMouseButton.new()
	event.button_index = id
	event.pressed = down
	Input.parse_input_event(event)
	Input.flush_buffered_events()

func _ticks(n: int) -> void:
	for i in n:
		await physics_frame

func _key(code: Key) -> void:
	for down in [true, false]:
		var event := InputEventKey.new()
		event.keycode = code
		event.physical_keycode = code
		event.pressed = down
		Input.parse_input_event(event)
		Input.flush_buffered_events()

func _run() -> void:
	for order in ["left-first", "right-first"]:
		var g = Main.instantiate()
		root.add_child(g)
		current_scene = g
		await _ticks(3)
		_key(KEY_ENTER)
		_key(KEY_2)
		await _ticks(5)
		arrows = 0
		g.duel.feedback.connect(func(kind: String, _at: Vector3):
			if kind == "arrow":
				arrows += 1)
		_button(MOUSE_BUTTON_LEFT, true)
		await _ticks(30)
		var initial: float = g.duel.draw
		_button(MOUSE_BUTTON_RIGHT, true)
		await _ticks(4)
		var cancelled: float = g.duel.draw
		var right_first: bool = order == "right-first"
		_button(MOUSE_BUTTON_RIGHT if right_first else MOUSE_BUTTON_LEFT, false)
		await _ticks(6)
		var resumed: float = g.duel.draw
		_button(MOUSE_BUTTON_LEFT if right_first else MOUSE_BUTTON_RIGHT, false)
		await _ticks(3)
		var ok: bool = initial > 0.45 and cancelled == 0 and resumed == 0 and g.duel.ammo == 8 and arrows == 0
		print("%s %s draw=%.3f cancelled=%.3f resumed=%.3f ammo=%d shots=%d" % [
			"PASS" if ok else "FAIL", order, initial, cancelled, resumed, g.duel.ammo, arrows])
		if not ok:
			errors += 1
		await _ticks(55)
		var before: int = g.duel.ammo
		_button(MOUSE_BUTTON_LEFT, true)
		await _ticks(15)
		_button(MOUSE_BUTTON_LEFT, false)
		await _ticks(2)
		var accepted: bool = g.duel.ammo == before - 1
		if not accepted:
			errors += 1
		print("%s fresh click after %s: %d -> %d" % ["PASS" if accepted else "FAIL", order, before, g.duel.ammo])
		g.free()
	quit(1 if errors else 0)
