extends RefCounted
## World boundary. Query in a physics tick. Pose callback is evaluated ONLY
## after a real ray hits the subject. Never send the brain a PhysicsBody or RID.

var radius := 24.0
var field_degrees := 120.0
var mask := 0xffffffff
var eye_height := 1.55
var target_height := 1.10


func sample(observer: CharacterBody3D, target: PhysicsBody3D, pose: Callable) -> Dictionary:
	if not is_instance_valid(target) or not target.is_inside_tree() or target == observer:
		return {}
	if not target.is_visible_in_tree() or observer.get_world_3d() != target.get_world_3d():
		return {}
	var origin := observer.global_position + Vector3.UP * eye_height
	var point := target.global_position + Vector3.UP * target_height
	var offset := point - origin
	if not offset.is_finite() or offset.length_squared() > radius * radius:
		return {}
	if -observer.global_basis.z.normalized().dot(offset.normalized()) < cos(deg_to_rad(field_degrees * 0.5)):
		return {}
	var ray := PhysicsRayQueryParameters3D.create(origin, point, mask, [observer.get_rid()])
	ray.hit_from_inside = true
	var hit := observer.get_world_3d().direct_space_state.intersect_ray(ray)
	if hit.get("collider") != target:
		return {}
	var cue: Variant = pose.call() if pose.is_valid() else ""
	return {"point": target.global_position, "pose": cue if cue is String else ""}
