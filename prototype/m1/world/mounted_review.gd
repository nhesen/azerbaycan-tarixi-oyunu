extends Node3D
## The clock is measured in metres of stride. Controls work without a project InputMap.
const STRIDE := 1.44
const WALK := 1.35
const IDLE := &"Qizili_Idle"
const CLIP := &"Qizili_Walk"
@onready var mount: Node3D = $Mount
@onready var actor: Node3D = $Mount/Rider
@onready var bones: Skeleton3D = $Mount/Horse/Qizili/Skeleton3D
@onready var gait: AnimationPlayer = $Mount/Horse/AnimationPlayer
@onready var cam: Camera3D = $Camera
@onready var head: Node3D = $Mount/Rider/Head_helm
@onready var sword: Node3D = $Mount/Rider/Sword_arm
var back: int
var length: float
var rest_frames: Array[Array] = []
var skull: Transform3D
var wrist: Transform3D
var travel := 0.13
var speed := 0.0
var time := 0.0
var paused := false
var view := 1
var yaw := 0.0
var pitch := 0.0
var radius := 5.6
var demo := false
var elapsed := 0.0
var capture_dir := ""
var movie := false
var tick := 0
var dust: Array[MeshInstance3D] = []
var active_dust: Array[float] = []
var last_foot := 0
var motion := preload("res://world/horse_motion.gd").new()


func _ready() -> void:
	back = bones.find_bone("Back")
	assert(back >= 0 and gait.has_animation(CLIP))
	length = gait.get_animation(CLIP).length
	skull = head.transform
	wrist = sword.transform
	var skin_mesh: MeshInstance3D = bones.get_node("Qizili_Skin")
	for i in skin_mesh.mesh.get_surface_count():
		var mat := skin_mesh.mesh.surface_get_material(i) as StandardMaterial3D
		if mat and mat.resource_name.begins_with("Copper bay"):
			var bay := mat.duplicate() as StandardMaterial3D
			bay.albedo_color = Color(.82, .94, .92)
			bay.roughness = .72
			skin_mesh.set_surface_override_material(i, bay)
	# Cache a small loop of the breathing action once. Full-speed travel only samples Walk.
	var standing := gait.get_animation(IDLE)
	gait.play(IDLE)
	gait.pause()
	for sample in 60:
		gait.seek(standing.length * float(sample) / 60.0, true)
		var pose := []
		for i in bones.get_bone_count():
			pose.append(bones.get_bone_pose(i))
		rest_frames.append(pose)
	bones.reset_bone_poses()
	gait.play(CLIP)
	gait.pause()
	motion.setup(bones)
	preload("res://world/daylight_detail.gd").apply($Gate, $Land)
	prepare_trail()
	for root in [$Land, $Gate]:
		for node in root.find_children("*", "MeshInstance3D", true, false):
			var part := node as MeshInstance3D
			for surface in part.mesh.get_surface_count():
				var surface_mat := part.mesh.surface_get_material(surface) as StandardMaterial3D
				if surface_mat:
					surface_mat.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	for option in OS.get_cmdline_user_args():
		if option.begins_with("--stills="):
			capture_dir = option.split("=", true, 1)[1]
		if option.begins_with("--sequence="):
			capture_dir = option.split("=", true, 1)[1]
			movie = true
			begin_demo()
	if capture_dir != "":
		DirAccess.make_dir_recursive_absolute(capture_dir)
		RenderingServer.frame_post_draw.connect(save_capture)
		get_viewport().disable_3d = false
	animate_mount()
	set_camera()


func animate_mount() -> void:
	# Apply the imported bone's delta, independent of the glTF rest-axis convention.
	var phase := fposmod(travel / STRIDE, 1.0)
	gait.seek(phase * length, true)
	var amount := 1.0 if demo or capture_dir != "" else smoothstep(.01, WALK * .86, speed)
	if amount < 1.0:
		var frame := fposmod(time * 15.0, 60.0)
		var a := floori(frame)
		for i in bones.get_bone_count():
			var first: Transform3D = rest_frames[a][i]
			var still := first.interpolate_with(rest_frames[(a + 1) % 60][i], frame - a)
			bones.set_bone_pose(i, still.interpolate_with(bones.get_bone_pose(i), amount))
	var skin := bones.get_bone_global_pose(back) * bones.get_bone_global_rest(back).affine_inverse()
	var xf := mount.global_transform.affine_inverse() * bones.global_transform
	actor.transform = xf * skin * xf.affine_inverse() * Transform3D(Basis.IDENTITY, Vector3(0, 1.60, 0))
	var sway := sin(TAU * phase) * amount
	head.transform = skull
	head.rotate_object_local(Vector3.UP, 0.12 * sin(1.27 * time) + 0.025 * sway)
	head.rotate_object_local(Vector3.RIGHT, -0.018 * sin(time * 2.2) + 0.024 * cos(2 * TAU * phase))
	sword.transform = wrist
	sword.rotate_object_local(Vector3.RIGHT, 0.025 * sin(time * 1.82) + 0.061 * sway)


func prepare_trail() -> void:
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
	for i in 24:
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


func trail(dt: float) -> void:
	var foot := floori(travel / STRIDE * 4.0 - .568)
	if foot >= 0 and foot != last_foot and speed > 0:
		last_foot = foot
		for j in 3:
			var id := (foot * 3 + j) % 24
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
				.81, .63, .39, .23 * life * life
			)


func begin_demo() -> void:
	demo = true
	elapsed = 0
	time = 0.0
	last_foot = 0
	active_dust.fill(0)
	speed = WALK
	travel = .22
	mount.rotation.y = 0
	paused = false


func ride_demo(dt: float) -> void:
	var t := elapsed
	var distance := t * WALK
	# Arc length keeps the hoof speed continuous at the straight section.
	var bend := 2.16
	var arc := minf(distance / bend, PI / 2)
	mount.position = Vector3(
		bend * (sin(arc) - 1.0), 0, 9.66 + bend * cos(arc) - maxf(0, distance - bend * PI / 2)
	)
	mount.rotation.y = arc - PI / 2
	travel = .22 + distance
	if t < 5.0:
		cinematic(Vector3(3.07 - 1.13 * t, .97 + .206 * t, 6.14), Vector3(0, 1.42, 0), 36.2)
	elif t < 9.0:
		var a := (t - 5) * .31
		cinematic(Vector3(2.64 - .98 * a, 0.96 + .13 * sin(a), -2.91 - a * .97), Vector3(0, 2.18, -.39), 32.9)
	else:
		var f := (t - 9) / 6
		cinematic(
			Vector3(-4.7 + 6.52 * f, 1.22 + 2.07 * f, 4.89 + 2.14 * f),
			Vector3(0, 1.28 + f * .70, -.6),
			40.0 + f * 8.0
		)
	elapsed += dt
	if elapsed >= 15.0 and not movie:
		demo = false
		speed = 0
		view = 2


func cinematic(offset: Vector3, focus: Vector3, angle: float) -> void:
	cam.global_position = mount.global_position + offset
	cam.look_at(mount.global_position + focus)
	cam.fov = angle


func set_camera() -> void:
	match view:
		1:
			cinematic(Vector3(3.34, 1.17, 5.68), Vector3(.10, 1.59, -.12), 32.0)
		2:
			cinematic(
				mount.basis * Vector3(-.83, 2.69, 5.18),
				Vector3(0, 1.38, 0) + mount.basis * Vector3(0, 0, -1.12),
				46
			)
		3:
			cinematic(
				mount.basis * Vector3(1.92, 1.79, -3.24),
				Vector3(0, 2.1, 0) + mount.basis * Vector3(0, 0, -.43),
				33.5
			)
		4:
			cinematic(Vector3(-2.82, 1.14, 7.76), Vector3(0, 2.97, -.55), 46)
		5:
			cinematic(
				Vector3(sin(yaw) * radius, 1.56 + sin(pitch) * radius, cos(yaw) * radius),
				Vector3(0, 1.5, 0),
				37
			)

	# In the portal keep the camera on the approach side of both stone jambs.
	if mount.position.z < -6.85:
		var follow_z := maxf(mount.position.z + 5.7, -7.68)
		cinematic(
			Vector3(-mount.position.x * .5, 2.45, follow_z - mount.position.z), Vector3(0, 1.43, -.38), 44.0
		)
	elif cam.position.z < -7.6:
		cam.position.z = -7.6
		cam.look_at(mount.global_position + Vector3.UP * 1.51)


func _unhandled_input(event: InputEvent) -> void:
	if capture_dir != "":
		return
	if event is InputEventKey and event.pressed and not event.echo:
		match event.keycode:
			KEY_1, KEY_2, KEY_3, KEY_4:
				demo = false
				view = event.keycode - KEY_0
				if view == 2 and mount.position.length() < .01 and speed == 0.0:
					mount.rotation.y = 0
			KEY_SPACE:
				paused = not paused
			KEY_R:
				get_tree().reload_current_scene()
			KEY_F:
				begin_demo()
			KEY_ESCAPE:
				get_tree().quit()
	if event is InputEventMouseMotion and Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT):
		demo = false
		view = 5
		yaw -= event.relative.x * .008
		pitch = clampf(pitch + event.relative.y * .006, -.18, .92)
	if (
		event is InputEventMouseButton
		and event.pressed
		and event.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]
	):
		demo = false
		view = 5
		radius = clampf(radius + (-.44 if event.button_index == MOUSE_BUTTON_WHEEL_UP else .44), 2.2, 8.4)


func _process(delta: float) -> void:
	var dt := minf(delta, .08)
	if capture_dir != "":
		dt = 1.0 / 24.0 if movie else 0.0
		if not movie:
			view = clampi(tick - 2, 1, 4)
			time = .8
			if view == 2:
				mount.rotation.y = 0.0
			else:
				mount.rotation.y = -1.82
			travel = .13 if view != 4 else .43
	if paused:
		return
	time += dt
	if demo:
		ride_demo(dt)
	else:
		var turn := float(Input.is_key_pressed(KEY_A)) - float(Input.is_key_pressed(KEY_D))
		var walking := float(Input.is_key_pressed(KEY_W))
		speed = move_toward(speed, walking * WALK, dt * 3.1)
		mount.rotation.y += turn * dt * 1.1
		var proposal := mount.position - mount.basis.z * speed * dt
		var lateral_limit := 1.25 if proposal.z < -6.88 else 2.48
		if absf(proposal.x) < lateral_limit and proposal.z > -13.42 and proposal.z < 14.3:
			mount.position = proposal
			travel += speed * dt
		else:
			speed = 0
		set_camera()
	animate_mount()
	motion.step(dt, speed)
	trail(dt)


func save_capture() -> void:
	if tick >= (360 if movie else 7):
		return
	if (movie or tick >= 3) and get_viewport().get_texture():
		var snap := get_viewport().get_texture().get_image()
		if movie:
			snap.save_jpg(capture_dir.path_join("%04d.jpg" % tick), .96)
		else:
			snap.save_png(capture_dir.path_join("view%d.png" % view))
		if tick % 24 == 0 or not movie:
			print("FRAME ", tick, " ", snap.get_size(), " seat ", actor.position)
	tick += 1
	if tick >= (360 if movie else 7):
		get_tree().quit()
