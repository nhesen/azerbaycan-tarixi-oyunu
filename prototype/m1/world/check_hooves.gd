extends SceneTree
## Measure each forged sole, starting a new origin after every lift.
## Model-space floor at Y=0. Use the separate QA world script to inspect terrain.
const Costume = preload("res://game/costume.gd")


func _initialize():
	call_deferred("run")


func run():
	var stage = load("res://world/mounted_review.tscn").instantiate()
	root.add_child(stage)
	stage.set_process(false)
	var rig: Skeleton3D = stage.bones
	var horse: MeshInstance3D = rig.get_node("Qizili_Skin")
	var feet: Dictionary = {}
	for s in horse.mesh.get_surface_count():
		if not horse.mesh.surface_get_material(s).resource_name.begins_with("Forged"):
			continue
		var a = horse.mesh.surface_get_arrays(s)
		for bind in horse.skin.get_bind_count():
			var name = horse.skin.get_bind_name(bind)
			if not name.ends_with("Hoof"):
				continue
			var bone = rig.find_bone(name)
			var sole := Vector3.ZERO
			var count := 0
			for i in a[Mesh.ARRAY_VERTEX].size():
				if a[Mesh.ARRAY_BONES][4 * i] != bind or a[Mesh.ARRAY_WEIGHTS][4 * i] < .999:
					continue
				var v: Vector3 = a[Mesh.ARRAY_VERTEX][i]
				if v.y < -.004:
					sole += v
					count += 1
			assert(count > 0)
			feet[bone] = horse.skin.get_bind_pose(bind) * (sole / count)
	assert(feet.size() == 4)
	var fails = 0
	for hz in [30.0, 60.0, 120.0]:
		var dt: float = 1. / hz
		for type in [
			"pivot",
			"reverse",
			"pivotfast",
			"forward",
			"curve",
			"trot",
			"gallop",
			"start",
			"release",
			"pivot_start",
			"sprint"
		]:
			var freq: float = 1.1
			var transition: bool = type in ["start", "release", "pivot_start", "sprint"]
			var turn: bool = type == "pivot_start"
			var v_max := 10.5 if type == "sprint" else (5.9 if type != "release" else 1.35)
			var phase := 0.
			var driver := Costume.Sampler.new()
			driver.bind(stage.gait, rig)
			var speed := 0.
			var stride := 0.
			var clip := "idle"
			match type:
				"pivotfast":
					freq = 2.15
				"forward", "curve":
					clip = "walk"
					speed = 1.35
					stride = 1.44
					if type == "forward":
						freq = 0.
				"trot":
					clip = "trot"
					speed = 5.9
					stride = 3.54
					freq = 0.
				"gallop":
					clip = "gallop"
					speed = 10.5
					stride = 5.25
					freq = 0.
			stage.turn_ik.reset()
			stage.mount.position = Vector3.ZERO
			stage.mount.rotation = Vector3(0, 1.23, 0)
			var player: AnimationPlayer = stage.gait
			player.play(clip)
			player.pause()
			var length := player.get_animation(clip).length
			var origin: Dictionary = {}
			var locks := 0
			var slip := 0.
			var height := 0.
			var low := 1.
			for i in range(int(4 * hz) + 1):
				var time := dt * i
				var omega := freq
				if type == "reverse":
					omega *= (1. if int(time * 2) % 2 == 0 else -1.)
				if transition:
					omega = 2.15 if turn and time < .83 else 0.
					var target := v_max if time >= .83 and time < 3.1 else 0.
					speed = move_toward(speed, target, (5.0 if target > 0 else 9.5) * dt)
				if i > 0:
					stage.mount.rotation.y += omega * dt
					stage.mount.position -= stage.mount.basis.z * speed * dt
				if transition:
					clip = (
						"idle"
						if speed <= .055
						else ("walk" if speed <= 2.75 else ("trot" if speed <= 6.2 else "gallop"))
					)
					if speed > .055:
						stride = Costume.STRIDES[clip]
						phase = fposmod(phase + dt * speed / stride, 1.)
					driver.sample(clip, dt, phase if speed > .055 else -1.0, .095)
				else:
					var clock := time * speed * length / stride if stride > 0 else time
					player.seek(fposmod(clock, length), true)
				stage.turn_ik.apply(dt, speed, true)
				for b in feet:
					var p: Vector3 = rig.global_transform * rig.get_bone_global_pose(b) * feet[b]
					height = maxf(height, p.y)
					low = minf(low, p.y)
					if p.y > .010:
						origin.erase(b)
						continue
					if not origin.has(b):
						origin[b] = p
						locks += 1
					else:
						var dr: Vector3 = p - origin[b]
						dr.y = 0.
						slip = maxf(slip, dr.length())
			print(
				(
					"%d %s %d contacts maximum %.3f cm height %.2f..%.2f cm"
					% [hz, type, locks, slip * 100, low * 100, height * 100]
				)
			)
			if slip > .03 or locks < 8 or height < .045 or low < -.020:
				fails += 1
	stage.free()
	print("Failures = ", fails)
	quit(1 if fails != 0 else 0)
