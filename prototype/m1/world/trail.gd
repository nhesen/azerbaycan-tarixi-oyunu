extends Node3D
## Per mount pool. Emitted dust stays in world space when the horse steers.
var dust: Array[MeshInstance3D] = []
var active_dust: Array[float] = []
var last_foot := -1
var mount: Node3D


func setup(steed: Node3D) -> void:
	mount = steed
	top_level = true
	global_transform = Transform3D.IDENTITY
	var fade := Gradient.new()
	fade.offsets = PackedFloat32Array([0, 0.33, 0.68, 1])
	fade.colors = PackedColorArray(
		[Color(1, 1, 1, 1), Color(1, 1, 1, .66), Color(1, 1, 1, .13), Color(1, 1, 1, 0)]
	)
	var spot := GradientTexture2D.new()
	spot.width = 64
	spot.height = 64
	spot.fill = GradientTexture2D.FILL_RADIAL
	spot.fill_from = Vector2(.5, .5)
	spot.fill_to = Vector2(.99, .5)
	spot.gradient = fade
	var quad := QuadMesh.new()
	quad.size = Vector2.ONE
	var dust_mat := StandardMaterial3D.new()
	dust_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	dust_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	dust_mat.albedo_texture = spot
	dust_mat.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	dust_mat.billboard_keep_scale = true
	for i in 12:
		var grain := MeshInstance3D.new()
		grain.mesh = quad
		grain.material_override = dust_mat.duplicate()
		grain.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		grain.visible = false
		add_child(grain)
		dust.append(grain)
		active_dust.append(0.0)
	var contact := MeshInstance3D.new()
	var floor_mesh := PlaneMesh.new()
	floor_mesh.size = Vector2(1.32, 2.42)
	var ground_mat := dust_mat.duplicate() as StandardMaterial3D
	ground_mat.billboard_mode = BaseMaterial3D.BILLBOARD_DISABLED
	ground_mat.albedo_color = Color(.09, .045, .025, .45)
	contact.mesh = floor_mesh
	contact.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	contact.material_override = ground_mat
	contact.position.y = .016
	mount.add_child(contact)


func update_dust(dt: float, speed: float, step: float) -> void:
	var foot := floori(fposmod(step * 4.0 - .568, 4.0))
	if foot >= 0 and foot != last_foot and speed > 0:
		last_foot = foot
		for j in 3:
			var id := (foot * 3 + j) % 12
			var side := -1.0 if foot % 4 in [1, 2] else 1.0
			var p := Vector3(side * .18, .044, -.09 if foot % 2 == 0 else 1.16)
			dust[id].position = mount.to_global(p) + Vector3(.049 * j, 0, .028 * j)
			active_dust[id] = 1.0
	for i in dust.size():
		var life := maxf(0, active_dust[i] - dt * (1.14 + .14 * (i % 3)))
		active_dust[i] = life
		var grain := dust[i]
		grain.visible = life > 0
		if life > 0:
			grain.position += dt * Vector3(.20 + .19 * sin(i), .14 + .05 * (i % 3), .11 * cos(i))
			grain.scale = Vector3.ONE * (.17 + .72 * (1.0 - life))
			(grain.material_override as StandardMaterial3D).albedo_color = Color(
				.81, .63, .39, .25 * life * life
			)
