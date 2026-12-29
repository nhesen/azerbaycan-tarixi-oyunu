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
	var instance := subject.get_instance_id() if is_instance_valid(subject) else 0
	if instance != _subject_id:
		brain.forget_subject()
		_subject_id = instance
	var health: float = own.get("health", 1.0)
	var can_observe := is_finite(health) and health > 0.0 and is_finite(dt) and dt > 0.0
	var report := sight.sample(body, subject, pose) if can_observe and brain.memory.due() else {}
	var command := brain.step(dt, body.global_position, -body.global_basis.z, own, report)
	if not is_finite(dt) or dt <= 0.0:
		return command
	return steering.resolve(body, dt, own.get("mounted", false), command)
