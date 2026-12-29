extends RefCounted
## Create once per opponent. tick() returns requests, never applies movement or damage.
const Brain = preload("duel_brain.gd")
const Sight = preload("sight.gd")
const Steering = preload("steering.gd")
var brain: Brain
var sight := Sight.new()
var steering := Steering.new()
var _subject_id := 0


func _init(reaction_seconds: float = 0.25) -> void:
	brain = Brain.new(reaction_seconds)


func tick(dt: float, body: CharacterBody3D, subject: PhysicsBody3D,
		pose: Callable, own: Dictionary) -> Dictionary:
	# Do not inspect the subject while this brain cannot advance its sight clock.
	var hp: float = own.get("health", 1.0)
	var stamina: float = own.get("stamina", 1.0)
	# A defeated observer must not deliver sightings after that body is reused.
	# Keep the brain object: the game's steering adapter shares this reference.
	if is_finite(hp) and hp <= 0.0 and _subject_id != 0:
		brain.forget_subject()
		_subject_id = 0
	if not is_finite(hp) or hp <= 0.0 or not is_finite(stamina) or not is_finite(dt) or dt <= 0.0:
		var idle := brain.step(dt, body.global_position, -body.global_basis.z, own, {})
		idle.obstructed = false
		return idle
	var instance := subject.get_instance_id() if is_instance_valid(subject) else 0
	if instance != _subject_id:
		brain.forget_subject()
		_subject_id = instance
	var report := sight.sample(body, subject, pose) if brain.memory.due() else {}
	var command := brain.step(dt, body.global_position, -body.global_basis.z, own, report)
	return steering.resolve(body, dt, own.get("mounted", false), command)
