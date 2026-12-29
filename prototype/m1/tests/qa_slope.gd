extends SceneTree
const Opponent = preload("res://ai/opponent.gd")
const DT := 1.0 / 60.0

func _initialize() -> void:
    call_deferred("_run")

func _box(pos: Vector3, size: Vector3, actor := false) -> PhysicsBody3D:
    var body: PhysicsBody3D = CharacterBody3D.new() if actor else StaticBody3D.new()
    var col := CollisionShape3D.new()
    var shape := BoxShape3D.new()
    shape.size = size
    col.shape = shape
    col.position.y = size.y * (0.5 if actor else -0.5)
    body.add_child(col)
    body.position = pos
    body.collision_layer = 2 if actor else 1
    body.collision_mask = 3
    root.add_child(body)
    return body

func _opponent() -> Opponent:
    var ai := Opponent.new()
    if "--host" in OS.get_cmdline_user_args():
        ai.steering = load("res://game/guard_steering.gd").new(ai.brain)
    ai.steering.ground_mask = 1
    return ai

func _boundaries() -> bool:
    var floor0 := _box(Vector3(0,0,5),Vector3(4,0.5,10))
    var angle := deg_to_rad(5)
    var ramp := _box(Vector3(0,5*sin(angle),-5*cos(angle)),Vector3(4,0.5,10))
    ramp.rotation.x = angle
    var bot := _box(Vector3(0,0,0.5), Vector3(0.7,1.8,0.7), true) as CharacterBody3D
    var ai: Opponent = _opponent()
    var shift := Vector3.FORWARD * 1.5
    await physics_frame
    var walk := ai.steering._free(bot, shift)
    bot.floor_max_angle = deg_to_rad(2)
    var steep := ai.steering._free(bot, shift)
    bot.floor_max_angle = deg_to_rad(45)
    var wall := _box(Vector3(0,2.4,-0.7), Vector3(4,2.4,0.1))
    await physics_frame
    var blocked := ai.steering._free(bot, shift)
    bot.position = Vector3(1.8,0,1)
    var edge := ai.steering._free(bot, Vector3.RIGHT * 0.8)
    for node in [bot,ramp,floor0,wall]: node.queue_free()
    await physics_frame
    print("walkable=",walk," too_steep=",steep," through_wall=",blocked," off_ledge=",edge)
    return walk and not steep and not blocked and not edge

func _trial(degrees: float, direct: bool) -> bool:
    var floor0 := _box(Vector3(0,0,5),Vector3(40,0.5,10))
    var angle := deg_to_rad(degrees)
    var ramp := _box(Vector3(0,5 * sin(angle),-5 * cos(angle)),Vector3(40,0.5,10))
    ramp.rotation.x = angle
    var bot := _box(Vector3(0,0,2), Vector3(0.7,1.8,0.7), true) as CharacterBody3D
    var target := _box(Vector3(0,6.4*tan(angle),-6), Vector3(0.8,2.0,0.8),true)
    var ai: Opponent = _opponent()
    var reached := false
    var detours := 0
    var known := 0
    var first := 0
    for frame in 300:
        await physics_frame
        var cmd := ai.tick(DT,bot,target,Callable(),{})
        if cmd.obstructed: detours += 1
        if ai.brain.memory.visible: known += 1
        if cmd.attack:
            first = frame
            reached = true
            break
        bot.look_at(bot.global_position + cmd.facing)
        bot.velocity = cmd.velocity if not direct else Vector3.FORWARD * 3.1
        bot.velocity.y = -0.3
        bot.move_and_slide()
    print("angle=",degrees," mode=",("direct" if direct else "AI")," attack=",reached," tick=",first," detours=",detours," visible=",known," pos=",bot.position)
    for node in [bot,target,ramp,floor0]: node.queue_free()
    await physics_frame
    return reached

func _run() -> void:
    print("ENGINE ",ProjectSettings.get_setting("physics/3d/physics_engine"))
    print("host=", "--host" in OS.get_cmdline_user_args())
    var controls := await _boundaries()
    var flat := await _trial(0,false)
    var ramp_direct := await _trial(5,true)
    var ramp_ai := await _trial(5,false)
    var downhill := await _trial(-5,false)
    if not flat or not ramp_direct:
        print("INCONCLUSIVE: flat floor or direct physics control failed")
        quit(2)
    elif not controls:
        print("FAIL: slope, wall, or ledge control")
        quit(1)
    elif not ramp_ai or not downhill:
        print("FAIL: the bot cannot approach over a walkable 5 degree slope")
        quit(1)
    else:
        print("PASS: approach and attack on flat and +/-5 degrees")
        quit(0)
