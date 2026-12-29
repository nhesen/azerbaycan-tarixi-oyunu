extends SceneTree
const Opponent = preload("res://ai/opponent.gd")
var calls := 0

func _initialize() -> void:
    call_deferred("_run")

func _pose() -> String:
    calls += 1
    return "guard"

func _actor(pos: Vector3) -> CharacterBody3D:
    var body := CharacterBody3D.new()
    var box := BoxShape3D.new()
    box.size = Vector3(0.8, 2.0, 0.8)
    var c := CollisionShape3D.new()
    c.shape = box
    c.position.y = 1.0
    body.add_child(c)
    body.position = pos
    root.add_child(body)
    return body

func _run() -> void:
    print("ENGINE ",ProjectSettings.get_setting("physics/3d/physics_engine"))
    var bot := _actor(Vector3.ZERO)
    var subject := _actor(Vector3.FORWARD * 5)
    var readings := []
    for state in ["live", "hidden", "dead"]:
        var ai := Opponent.new()
        calls = 0
        subject.visible = (state != "hidden")
        for frame in 60:
            await physics_frame
            ai.tick(1.0/60, bot, subject, _pose, {"health": 0.0 if state == "dead" else 1.0})
        readings.append(calls)
        print("60 steps at 60 Hz observer=",state," pose_calls=",calls)
    if readings[0] != 30 or readings[1] != 0:
        print("INCONCLUSIVE: visible or hidden control failed")
        quit(2)
    elif readings[2] != 0:
        print("FAIL: defeated opponent must not sample a pose")
        quit(1)
    else:
        print("PASS: visible 30, hidden 0, dead 0")
        quit(0)
