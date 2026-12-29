extends RefCounted
## Deterministic single-opponent decision replays. These are not game win rates.
## Each pair has the same visible motion; the other side carries irrelevant data.
const Brain = preload("../duel_brain.gd")
const Steer = preload("../steering.gd")


static func run(n: int) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = 1478
	var counts := {}
	var decisions := 0
	var mismatches := 0
	var invalid := 0
	for trial in n:
		var hz: int = [30, 60, 120][trial % 3]
		var dt := 1.0 / hz
		var delay := rng.randf_range(0.18, 0.42)
		var a := Brain.new(delay)
		var b := Brain.new(delay)
		var rider := trial % 2 == 0
		var start := rng.randf_range(1.1, 8.5)
		var lateral := rng.randf_range(-1.8, 1.8)
		var bot := Vector3.ZERO
		var ahead := Vector3.FORWARD
		var last_swing := -INF
		var guard := false
		var phase := rng.randf_range(0.0, 1.45)
		var tired := rng.randf_range(1.3, 2.9)
		for i in 3 * hz:
			var t := i * dt
			var p := Vector3(lateral * sin(t * 1.8), 0, -start + 0.6 * sin(t * 2.1))
			var line := (p - bot).normalized()
			var cover := (trial % 3 != 0 and t >= 0.68 and t < 1.48)
			var visible := not cover and line.dot(ahead) >= 0.5
			var beat := fmod(t + phase, 1.45)
			var cue := ""
			if beat < 0.38:
				cue = "windup"
			elif beat < 0.51:
				cue = "strike"
			elif beat < 0.78:
				cue = "recover"
			elif trial % 4 == 0:
				cue = "guard"
			var report := {"point": p, "pose": cue} if visible else {}
			var own := {"health": 0.15 if trial % 11 == 0 and t > 1.7 else 1.0,
				"stamina": 0.1 if trial % 5 == 0 and t >= tired else 0.9,
				"mounted": rider, "shield": trial % 7 != 0,
				"blocked": guard and visible and p.distance_to(bot) < 2.1 and cue == "strike"}
			var left := a.step(dt, bot, ahead, own, report)
			var altered := report.duplicate()
			altered["inputs"] = trial + i
			altered["target_hp"] = 100 - (i % 100)
			altered["intended_position"] = -p
			if not visible:
				altered["pose"] = "strike"
			var right := b.step(dt, bot, ahead, own, altered)
			decisions += 1
			if left != right:
				mismatches += 1
			guard = left.guard
			counts[left.action] = counts.get(left.action, 0) + 1
			if not left.velocity.is_finite() or not left.facing.is_finite() or left.velocity.length() > 6.501:
				invalid += 1
			if left.attack:
				var reach := Brain.HORSE_REACH if rider else Brain.FOOT_REACH
				if guard or not a.memory.visible or bot.distance_to(a.memory.point) > reach + 0.00001:
					invalid += 1
				if t - last_swing + 0.00001 < (1.15 if rider else 0.92):
					invalid += 1
				last_swing = t
			ahead = Steer.turn(ahead, left.facing, dt * (2.15 if rider else 5.6))
			bot += left.velocity * dt
	return {"pairs": n, "steps": decisions, "mismatches": mismatches,
		"invalid": invalid, "actions": counts}
