extends SceneTree
const Opponent = preload("../opponent.gd")
const Brain = preload("../duel_brain.gd")
const Utility = preload("../utility.gd")
const Scenarios = preload("scenarios.gd")
const DT := 1.0 / 60.0

var count := 0
var failures := 0
var seen := 0
var cue := ""
var bot: CharacterBody3D
var player: CharacterBody3D


func check(ok: bool, label: String) -> void:
	count += 1
	if not ok:
		failures += 1
		printerr("FAIL ", label)
	else:
		print("ok ", label)


func _initialize() -> void:
	if Engine.is_editor_hint():
		printerr("Run python prototype/m1/ai/tests/run.py to create a temporary Godot project.")
		quit(2)
		return
	call_deferred("_run")


func _pose() -> String:
	seen += 1
	return cue


func _box(where: Vector3, extent: Vector3, actor := false) -> PhysicsBody3D:
	var body: PhysicsBody3D = CharacterBody3D.new() if actor else StaticBody3D.new()
	var shape := BoxShape3D.new()
	shape.size = extent
	var collider := CollisionShape3D.new()
	collider.shape = shape
	collider.position.y = extent.y * 0.5
	body.add_child(collider)
	body.position = where
	body.collision_layer = 2 if actor else 1
	body.collision_mask = 3
	root.add_child(body)
	return body


func _place(where: Vector3) -> void:
	player.position = where
	bot.position = Vector3.ZERO
	bot.rotation = Vector3.ZERO
	bot.velocity = Vector3.ZERO
	cue = ""
	seen = 0


func _drive(cmd: Dictionary) -> void:
	bot.look_at(bot.global_position + cmd.facing)
	bot.velocity = cmd.velocity
	bot.move_and_slide()


func _run() -> void:
	print("ENGINE ", ProjectSettings.get_setting("physics/3d/physics_engine"))
	_box(Vector3(0, -0.5, 0), Vector3(52, 0.5, 52))
	bot = _box(Vector3.ZERO, Vector3(0.7, 1.8, 0.7), true)
	player = _box(Vector3.FORWARD * 8, Vector3(0.8, 2, 0.8), true)
	await physics_frame
	await _first_duel()
	await _visibility()
	await _defeat()
	await _gate()
	await _block_duel()
	await _movement()
	_decisions()
	_port()
	var replays := Scenarios.run(1024)
	print(replays)
	check(replays.mismatches == 0, "paired hidden-data invariance")
	check(replays.invalid == 0, "replay reach, cooldown, speed and mutually exclusive requests")
	check(replays.actions.has_all(["counter", "guard", "attack", "pass", "retreat", "approach"]),
		"replays cannot pass with an inert bot")
	if failures == 0:
		print("M1 AI PASS ", count)
		quit(0)
	else:
		printerr("M1 AI FAIL ", failures, "/", count)
		quit(1)


func _first_duel() -> void:
	# Real physics first. One bot, one player, no knowledge of hidden state.
	var ai := Opponent.new()
	var first := -1
	var swings := 0
	var nearest := INF
	var at_contact := INF
	for frame in 240:
		await physics_frame
		var cmd := ai.tick(DT, bot, player, _pose, {})
		if first < 0 and cmd.action != "idle":
			first = frame
		if cmd.attack:
			swings += 1
			at_contact = minf(at_contact, bot.position.distance_to(player.position))
		_drive(cmd)
		nearest = minf(nearest, bot.position.distance_to(player.position))
	print("foot first_frame=", first, " swings=", swings, " contact=", at_contact)
	check(first == 15, "first reaction after 250 ms")
	check(swings >= 1 and at_contact <= Brain.FOOT_REACH, "close 8 m and request melee in reach")
	check(nearest >= 0.74, "no collider penetration")


func _visibility() -> void:
	_place(Vector3.FORWARD * 4)
	var wall := _box(Vector3(0, 0, -2), Vector3(5, 3, 0.3))
	var ai := Opponent.new()
	var secret := true
	for frame in 75:
		await physics_frame
		player.position.x = sin(frame * 0.2)
		cue = "windup" if frame % 2 else "guard"
		var cmd := ai.tick(DT, bot, player, _pose, {})
		secret = secret and cmd.action == "idle" and not ai.brain.memory.known
	check(secret and seen == 0, "wall hides both movement and animation callback")
	wall.queue_free()
	await physics_frame
	for p in [Vector3.BACK * 2, Vector3.RIGHT * 4, Vector3.FORWARD * 26]:
		player.position = p
		await physics_frame
		check(ai.sight.sample(bot, player, _pose).is_empty(), "rejected point %s" % p)
	check(seen == 0, "off-axis and distant pose never read")
	player.position = Vector3.FORWARD * 5
	player.hide()
	await physics_frame
	check(ai.sight.sample(bot, player, _pose).is_empty(), "hidden node")
	player.show()
	cue = "windup"
	await physics_frame
	var snap := ai.sight.sample(bot, player, _pose)
	check(snap.size() == 2 and snap.get("pose") == cue and snap.get("point") == player.position,
		"only pose and point cross the boundary")
	check(ai.sight.sample(bot, null, _pose).is_empty(), "target removed")
	ai.sight.mask = 1
	check(ai.sight.sample(bot, player, _pose).is_empty(), "empty ray is not confirmation")
	ai = Opponent.new()
	_place(Vector3.FORWARD * 1.5)
	await physics_frame
	for i in 12:
		ai.tick(DT, bot, player, _pose, {})
	var other := _box(Vector3.BACK * 2, Vector3(0.8, 2, 0.8), true)
	var clean := true
	for i in 16:
		var result := ai.tick(DT, bot, other, _pose, {})
		clean = clean and result.action == "idle"
	check(clean, "new duel subject cannot inherit queued strike")
	other.queue_free()


func _defeat() -> void:
	# End the observer's life with a report still in flight. Reuse both bodies
	# behind cover: no expired life may supply a strike for the next one.
	_place(Vector3.FORWARD * 1.5)
	var ai := Opponent.new(0.20)
	await physics_frame
	for i in 12:
		ai.tick(DT, bot, player, _pose, {})
	check(seen == 6 and not ai.brain.memory.visible and ai.brain.memory._queue.size() == 6,
		"contact sampled but still pending at defeat")
	var idle := ai.tick(DT, bot, player, _pose, {"health": 0.0})
	check(idle.action == "idle" and seen == 6 and ai.brain.memory._queue.is_empty(),
		"defeat discards the queue without sampling")
	player.hide()
	var first := ""
	for i in 24:
		var cmd := ai.tick(DT, bot, player, _pose, {})
		if cmd.action != "idle" and first == "":
			first = cmd.action
	print("hidden after defeat: first=", first, " pose_reads=", seen)
	check(first == "" and seen == 6 and not ai.brain.memory.known,
		"reusing the observer cannot hit a hidden subject from old reports")
	player.show()
	cue = "windup"
	var reaction := -1
	for frame in 16:
		var cmd := ai.tick(DT, bot, player, _pose, {})
		if cmd.guard and reaction < 0:
			reaction = frame
	check(reaction == 12 and ai.brain.memory.attacks > 0.0,
		"fresh visible windup still earns a delayed guard")
	ai.tick(DT, bot, player, _pose, {"health": 0.0})
	var memory := ai.brain.memory
	ai.tick(DT, bot, player, _pose, {"health": 0.0})
	check(not memory.known and not memory.visible and memory.attacks == 0.0
		and memory.pose == "" and memory.point == Vector3.ZERO and memory == ai.brain.memory,
		"defeat clears learned cues and repeated dead ticks keep one empty memory")


func _gate() -> void:
	# Same body and world in A/B/C. Only C opens the gate during the replay.
	var wall := _box(Vector3(0, 0, -2.5), Vector3(6, 3, 0.3))
	var baseline := []
	var equal := true
	var changed := false
	var reached := false
	for trial in 3:
		_place(Vector3.FORWARD * 5)
		var ai := Opponent.new()
		for frame in 215:
			if frame == 40 and trial == 2:
				wall.queue_free()
			player.position.x = sin(frame * 0.17) if trial == 1 else 0.0
			cue = "strike" if trial == 1 else ""
			await physics_frame
			var cmd := ai.tick(DT, bot, player, _pose, {})
			if trial == 0:
				baseline.append(cmd)
			elif trial == 1 or frame < 55:
				equal = equal and cmd == baseline[frame]
			else:
				changed = changed or cmd.action == "approach"
				reached = reached or cmd.attack
			_drive(cmd)
		if trial < 2:
			equal = equal and seen == 0
	check(equal, "S06 A/B hidden movement and pose do not change decisions")
	check(changed and reached, "S06/S07 C opens gate and provokes pursuit and melee")


func _block_duel() -> void:
	_place(Vector3.FORWARD * 1.65)
	var ai := Opponent.new()
	var block_frame := -1
	var riposte_frame := -1
	var valid := true
	for frame in 52:
		await physics_frame
		cue = "windup" if frame < 26 else ("strike" if frame <= 29 else "recover")
		var before := bot.global_transform
		var cmd := ai.tick(DT, bot, player, _pose, {"blocked": frame == block_frame + 1 and block_frame >= 0})
		valid = valid and before == bot.global_transform and not (cmd.guard and cmd.attack)
		# One active impact frame. Only this mock combat host confirms the block.
		if frame == 26 and cmd.guard and bot.position.distance_to(player.position) < 2.0:
			block_frame = frame
		if cmd.action == "counter":
			riposte_frame = frame
		_drive(cmd)
	check(valid, "tick never moves the body or issues attack plus guard")
	check(block_frame == 26 and riposte_frame == 37, "visible windup, confirmed block and delayed riposte")
	_place(Vector3.FORWARD * 6.0)
	ai = Opponent.new()
	var seen_approach := false
	for frame in 56:
		await physics_frame
		player.position.z += 0.035
		var cmd := ai.tick(DT, bot, player, _pose, {})
		if frame == 40:
			seen_approach = cmd.action == "approach" and ai.brain.memory.point.z < player.position.z - 0.45
		_drive(cmd)
	check(seen_approach, "moving target is tracked with lag, not its live position")


func _movement() -> void:
	_place(Vector3.FORWARD * 8)
	var barrier := _box(Vector3(0, 0, -3), Vector3(1.4, 0.75, 0.45))
	var ai := Opponent.new()
	ai.steering.ground_mask = 1
	var sidestep := 0.0
	var obstruction := false
	var arrived := false
	for frame in 320:
		await physics_frame
		var cmd := ai.tick(DT, bot, player, _pose, {})
		obstruction = obstruction or cmd.obstructed
		_drive(cmd)
		sidestep = maxf(sidestep, absf(bot.position.x))
		if cmd.attack:
			arrived = true
			break
	print("detour lateral=", sidestep, " end=", bot.position)
	check(obstruction and sidestep > 1.0 and arrived, "avoid low obstacle, rejoin and attack")
	barrier.queue_free()
	_place(Vector3.FORWARD * 11)
	var rider := Opponent.new()
	var phases := {}
	var stable := true
	var passes := 0
	var pivots := 0
	for frame in 535:
		await physics_frame
		var ahead := -bot.global_basis.z
		var cmd := rider.tick(DT, bot, player, _pose, {"mounted": true})
		phases[cmd.action] = true
		stable = stable and cmd.facing.angle_to(ahead) <= 2.15 * DT + 0.0001
		stable = stable and cmd.velocity.dot(cmd.facing) >= -0.00001
		stable = stable and cmd.velocity.length() <= 6.501
		stable = stable and absf(cmd.velocity.cross(cmd.facing).y) < 0.001
		if cmd.attack:
			passes += 1
		if cmd.action == "search" and cmd.facing.angle_to(ahead) > 0.02 and cmd.velocity.length() < 0.01 and not cmd.obstructed:
			pivots += 1
		_drive(cmd)
	print("rider phases=", phases.keys(), " attacks=", passes, " end=", bot.position)
	check(phases.has("charge") and phases.has("pass") and passes >= 1, "rider closes and rides through")
	check(stable, "rider speed, heading change and no strafing")
	check(passes >= 2, "rider wheels back for a new pass")
	check(pivots == 0, "rider turns on an arc in open space")
	_place(Vector3.FORWARD * 3.0)
	var wounded := Opponent.new()
	var best := 0.0
	var returned := false
	for frame in 195:
		await physics_frame
		var cmd := wounded.tick(DT, bot, player, _pose, {"mounted":true, "health":0.12})
		if cmd.action == "search" or cmd.attack:
			returned = true
		_drive(cmd)
		best = maxf(best, bot.position.distance_to(player.position))
	print("mounted retreat distance=", best)
	check(best >= 5.0 and not returned, "hurt mount breaks away without resuming pursuit")
	_place(Vector3.FORWARD * 4)
	bot.position = Vector3(25.95, 0, 0)
	await physics_frame
	var steer := ai.steering.resolve(bot, DT, false,
		{"velocity": Vector3.RIGHT * 2, "facing": Vector3.RIGHT})
	check(steer.obstructed and steer.velocity.x <= 0.01, "do not step off ledge")


func _advance(brain: RefCounted, frames: int, own: Dictionary, report: Dictionary) -> Dictionary:
	var result: Dictionary
	for i in frames:
		result = brain.step(DT, Vector3.ZERO, Vector3.FORWARD, own, report)
	return result


func _decisions() -> void:
	var close := {"point": Vector3.FORWARD * 1.7, "pose": ""}
	var windup := {"point": Vector3.FORWARD * 1.7, "pose": "windup"}
	var far := {"point": Vector3.FORWARD * 4.0}
	var brain := Brain.new()
	check(_advance(brain, 15, {}, close).action == "idle", "no access to undelivered observations")
	check(_advance(brain, 1, {}, close).attack, "attack on delivered sight")
	check(_advance(brain, 1, {}, close).action == "recover", "swing is a pulse")
	check(_advance(brain, 26, {}, close).action == "circle", "cooldown prevents extra attack")
	check(_advance(Brain.new(), 18, {"ready": false}, close).action == "circle", "game can veto attack")
	check(_advance(Brain.new(), 18, {}, {"point": Vector3(0, 3, -1)}).action == "circle",
		"no sword across floors")
	check(_advance(Brain.new(), 16, {}, windup).guard, "windup prompts shield")
	check(_advance(Brain.new(), 16, {"shield": false}, windup).action == "retreat",
		"no phantom shield")
	brain = Brain.new()
	_advance(brain, 20, {}, windup)
	check(_advance(brain, 1, {"blocked": true}, windup).guard, "no instant riposte")
	check(_advance(brain, 10, {"blocked": true}, windup).action == "counter", "riposte after own block")
	check(_advance(brain, 65, {"blocked": true}, windup).guard, "held block event cannot rearm")
	brain = Brain.new()
	_advance(brain, 20, {}, windup)
	_advance(brain, 1, {"blocked": true}, windup)
	_advance(brain, 45, {"ready": false}, windup)
	check(_advance(brain, 1, {}, windup).guard, "missed counter window expires")
	check(_advance(Brain.new(), 30, {}, windup).guard, "no counter on mere guard")
	brain = Brain.new()
	check(_advance(brain, 18, {"stamina": 0.1}, far).action == "retreat", "exhaustion")
	check(_advance(brain, 1, {"stamina": 0.3}, far).action == "retreat", "retreat hysteresis")
	check(_advance(brain, 1, {"stamina": 0.6}, far).action == "approach", "energy recovered")
	check(_advance(brain, 1, {"health": 0.1}, far).action == "retreat", "hurt")
	check(_advance(brain, 20, {"health": 0.1}, {}).velocity.z >= 0, "hurt bot never searches forward")
	check(_advance(brain, 1, {"busy": true}, {}).velocity == Vector3.ZERO, "busy suppresses search")
	check(_advance(brain, 1, {"health": 0.0}, far).action == "idle", "dead")
	brain = Brain.new()
	_advance(brain, 16, {"mounted": true}, close)
	check(_advance(brain, 1, {"mounted": true, "busy": true}, close).velocity == Vector3.ZERO,
		"stun stops mounted pass")
	brain = Brain.new()
	_advance(brain, 20, {}, far)
	var lost := _advance(brain, 20, {}, {})
	check(lost.action == "search" and not lost.attack and brain.memory.point == far.point,
		"search only last delivered point")
	check(_advance(brain, 90, {}, {}).action == "idle" and brain.memory.point == Vector3.ZERO,
		"forget old contact")
	brain = Brain.new()
	var raw := {"point": Vector3.FORWARD * 5, "pose": "fake", "health": 0.1}
	_advance(brain, 1, {}, raw)
	raw.point = Vector3.RIGHT
	raw.pose = "strike"
	_advance(brain, 15, {}, {})
	check(brain.memory.point == Vector3.FORWARD * 5 and brain.memory.pose == "", "queued snapshot is a copy")
	check(_advance(Brain.new(), 60, {}, {"point": Vector3(NAN, 0, 0)}).action == "idle",
		"reject invalid sensor point")
	var trained := Brain.new()
	for i in 3:
		_advance(trained, 18, {"ready": false}, windup)
		_advance(trained, 20, {"ready": false}, close)
	var plain := Brain.new()
	_advance(plain, 38, {"ready": false}, close)
	check(_advance(trained, 1, {}, close).guard and _advance(plain, 1, {}, close).attack,
		"repeated observed attack starts change next choice")
	_advance(trained, 960, {}, {})
	check(_advance(trained, 17, {}, close).attack, "caution decays")
	brain = Brain.new()
	_advance(brain, 70, {}, windup)
	check(brain.memory.attacks <= 1.0, "one long pose is one attack")
	brain = Brain.new()
	_advance(brain, 90, {"ready": false}, {"point": close.point, "pose": "guard"})
	check(_advance(brain, 1, {}, close).action == "circle", "sustained shield prompts flanking")
	for fps in [30, 60, 120]:
		for latency in [0.18, 0.25, 0.42]:
			brain = Brain.new(latency)
			var when := -1.0
			for frame in fps:
				if brain.step(1.0 / fps, Vector3.ZERO, Vector3.FORWARD, {}, close).attack:
					when = float(frame) / fps
					break
			check(when >= latency and when < latency + 1.0 / fps + 0.00001,
				"reaction %s s at %s Hz" % [latency, fps])

	var near := Brain.new()
	_advance(near, 20, {"ready": false}, close)
	var switches := 0
	var previous := "circle"
	for i in 60:
		var point := Vector3.FORWARD * (Brain.FOOT_REACH + (0.04 if i % 4 < 2 else -0.04))
		var action: String = _advance(near, 1, {"ready": false}, {"point": point}).action
		if action != previous:
			switches += 1
			previous = action
	check(switches <= 1, "S07 tiny range changes do not alternate approach and circle")
	check(_advance(near, 20, {"ready": false}, far).action == "approach", "S07 leave close range")


func _port() -> void:
	var order := ["hold", "split", "commit"]
	var options := {"hold": [1000,300,1000,1000], "split": [900,800,800,500],
		"commit": [200,1000,700,0]}
	var pick := Utility.choose(order, options)
	check(pick.scores == {"hold":79000, "split":81500, "commit":49500} and pick.plan == "split",
		"M0 R04 scores")
	for reserve in [250, 500, 750, 760]:
		options.split[3] = reserve
		check(Utility.choose(order, options, "hold").plan == ("split" if reserve == 760 else "hold"),
			"M0 hold boundary %d" % reserve)
	options.split = options.hold
	check(Utility.choose(order, options).plan == "hold", "M0 tie order")
	options.split = [0,1001,0,0]
	check(Utility.choose(order, options, "split").plan == "hold", "M0 invalidate")
	check(Utility.choose(order, {}).plan == "", "M0 no available plan")
