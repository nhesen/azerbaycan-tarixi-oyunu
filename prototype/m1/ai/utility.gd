extends RefCounted
## GDScript port of M0 Commander.choose. Array order breaks ties.
## Metrics are integer thousandths. Missing or malformed choices cannot win.

const WEIGHTS := [45, 30, 15, 10]
const SWITCH_MARGIN := 5000


static func choose(plans: Array, options: Dictionary, current: String = "") -> Dictionary:
	var scores := {}
	var best := ""
	var high := -1
	for plan in plans:
		var metrics: Variant = options.get(plan)
		if not (metrics is Array) or metrics.size() != WEIGHTS.size():
			continue
		var score := 0
		for i in WEIGHTS.size():
			var value: Variant = metrics[i]
			if not (value is int) or value < 0 or value > 1000:
				score = -1
				break
			score += value * WEIGHTS[i]
		if score < 0:
			continue
		scores[plan] = score
		if score > high:
			high = score
			best = plan
	if scores.has(current) and high - scores[current] <= SWITCH_MARGIN:
		best = current
	return {"plan": best, "scores": scores}
