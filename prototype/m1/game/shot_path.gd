extends RefCounted
## Keep the playable boundary solid. Only bow rays see through the old north
## limit to the rendered district. The camera body and sight masks never change.
const FACADE := 1 << 5
var _limit: StaticBody3D


func bind(arena: Node3D) -> void:
	var town := arena.get_node_or_null("BakuGate/Mahalla") as Node3D
	var collision := arena.get_node_or_null("BakuGate/Collision") as StaticBody3D
	if not town or not collision or not town.is_visible_in_tree():
		return
	# Only split the known invisible north box. Keep unknown or replacement
	# colliders intact and fall back to the regular shot query.
	var north: CollisionShape3D
	for child in collision.get_children():
		if child is CollisionShape3D and child.shape is BoxShape3D and not child.disabled:
			var box := child.shape as BoxShape3D
			if child.position.is_equal_approx(Vector3(0,1.86,-18.5)) and box.size.is_equal_approx(Vector3(28,3.72,1)):
				north = child
				break
	if not north:
		return

	var faces := StaticBody3D.new()
	faces.name = "ArrowSurfaces"
	faces.collision_layer = FACADE
	faces.collision_mask = 0
	arena.add_child(faces)
	# Build once per scene from the imported meshes, including the gaps between
	# posts and the open space under the awning. Never build a hull per shot.
	for part in town.find_children("*","MeshInstance3D",true,false):
		if not part.is_visible_in_tree() or part.mesh == null:
			continue
		var bounds: AABB = part.global_transform * part.get_aabb()
		if bounds.position.z >= -18.:
			continue
		var triangles: ConcavePolygonShape3D = part.mesh.create_trimesh_shape()
		if not triangles:
			continue
		triangles.backface_collision = true
		var surface := CollisionShape3D.new()
		surface.shape = triangles
		surface.transform = faces.global_transform.affine_inverse() * part.global_transform
		faces.add_child(surface)
	if not faces.get_child_count():
		faces.free()
		return
	_limit = StaticBody3D.new()
	_limit.name = "NorthMovementLimit"
	_limit.collision_layer = collision.collision_layer
	_limit.collision_mask = collision.collision_mask
	arena.add_child(_limit)
	_limit.global_transform = collision.global_transform
	north.reparent(_limit, true)


func cast(owner: CharacterBody3D, start: Vector3, end: Vector3, mask: int, inside := true) -> Dictionary:
	var skip: Array[RID] = [owner.get_rid()]
	if is_instance_valid(_limit):
		skip.append(_limit.get_rid())
		mask |= FACADE
	var query := PhysicsRayQueryParameters3D.create(start,end,mask,skip)
	query.hit_from_inside = inside
	return owner.get_world_3d().direct_space_state.intersect_ray(query)
