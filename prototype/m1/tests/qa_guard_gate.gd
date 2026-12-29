extends SceneTree
## Fresh gate at spawn, no prior sightings. Compare actual main scene at 60 Hz.
const Main = preload("res://main.tscn")
const OPEN := 90
var errors := 0

func _initialize() -> void:
    call_deferred("_run")

func _require(ok: bool, label: String) -> void:
    if not ok:
        errors += 1
        push_error(label)

func _trial(label: String, reveal: bool, shielded: bool) -> Array:
    var game = Main.instantiate()
    root.add_child(game)
    current_scene = game
    var wall := StaticBody3D.new()
    var hit := CollisionShape3D.new()
    var shape := BoxShape3D.new()
    shape.size = Vector3(5, 4.4, 0.2)
    hit.shape = shape
    wall.add_child(hit)
    wall.position = Vector3(0, 2.2, 0)
    game.add_child(wall)
    game.hero.position.x = 0.7 if shielded else -0.47
    await physics_frame
    await physics_frame
    _require(game.rules.elapsed == 0 and game.duel._ai.brain.memory._time == 0.0, "intro clock")
    game.menu(0)
    if shielded:
        var event := InputEventMouseButton.new()
        event.button_index = MOUSE_BUTTON_RIGHT
        event.pressed = true
        game._input(event)
    var trace := []
    var first := -1
    var active := -1
    var first_hit := -1
    var shield_ticks := 0
    var max_drift := 0.0
    var ai = game.duel._ai
    var memory = ai.brain.memory
    _require(ai.steering.get_script().resource_path == "res://game/guard_steering.gd", "wrong adapter")
    for i in (450 if reveal else OPEN):
        if i == OPEN and reveal:
            wall.free()
        await physics_frame
        var d = game.duel
        memory = ai.brain.memory  # First tick binds the subject and replaces memory.
        if d.player_block:
            shield_ticks += 1
        max_drift = maxf(max_drift, absf(memory._time - float(game.rules.elapsed)/60.0))
        if d.enemy_aware and first < 0:
            first = i
        if d.enemy_action != "idle" and active < 0:
            active = i
        if i < OPEN:
            trace.append([d.enemy_action, game.foe.position, game.foe.rotation, d.enemy_aware,
                d.enemy_stamina, d.enemy_swing, d.enemy_block, memory.known, memory.point, memory.pose])
        if d.player_hp != 140:
            first_hit = i
            break
    _require(shield_ticks == (OPEN if shielded else 0), "invalid shield stimulus")
    _require(max_drift < 0.000001, "AI clock vs duel clock")
    if reveal:
        _require(first >= OPEN+12 and first <= OPEN+14 and active == first, "sight delay")
        _require(first_hit > first and game.duel.player_hp == 111, "no single hit after open gate")
    else:
        _require(first == -1 and active == -1 and first_hit == -1 and not memory.known, "hidden target")
    print(label, " ticks=", game.rules.elapsed, " shield=", shield_ticks,
        " first_seen=", first, " active=", active, " hit=", first_hit, " hp=", game.duel.player_hp,
        " AI_clock_error_s=%.8f" % max_drift)
    game.free()
    await physics_frame
    return trace

func _run() -> void:
    var a := await _trial("A", false, false)
    var b := await _trial("B", false, true)
    var c := await _trial("C", true, false)
    _require(a.size() == OPEN and a == b and a == c, "guard diverged without sight")
    print("Hidden traces equal=", a == b and a == c, " steps=", a.size(), " failures=", errors)
    quit(1 if errors else 0)
