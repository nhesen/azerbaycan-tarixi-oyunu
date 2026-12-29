extends RefCounted
## M0 R01a/R01b. Integer ticks avoid drift at 330, 360 and the 30 s threshold.
const HZ := 60
const LIMIT := 360 * HZ
const HOLD := 30 * HZ
const COURT := Rect2(-5, 5, 10, 8) # M0 x,north. North is -Z.
var elapsed := 0
var control := 0
var owner := 0
var result := ""
var contested := false

static func inside(p: Vector3) -> bool:
	return p.y < 1.1 and absf(p.x) <= 5.0 and p.z >= -13.0 and p.z <= -5.0

# R02. A duel has no reserve troops, but leader loss alone is not elimination.
static func commander(living_ids: Array) -> String:
	return "" if living_ids.is_empty() else living_ids.min()

func advance(a_alive: bool, b_alive: bool, a_in: bool, b_in: bool) -> void:
	if result != "":
		return
	elapsed += 1
	if not a_alive or not b_alive:
		result = "draw" if a_alive == b_alive else ("win" if a_alive else "loss")
		return
	contested = a_in and b_in
	var side := int(a_in) - int(b_in)
	control = (control + 1 if owner == side else 1) if side != 0 else 0
	owner = side
	if control >= HOLD:
		result = "capture" if owner == 1 else "lost_court"
	elif elapsed >= LIMIT:
		result = "time"
