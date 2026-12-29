extends SceneTree
## godot --headless --path . --script res://tests/rig_test.gd
const Motion = preload("res://game/rig_motion.gd")
const Rig = preload("res://game/rig.gd")
var errors := 0
var checks := 0

func check(ok: bool, why: String) -> void:
	checks += 1
	if not ok:
		printerr(why)
		errors += 1

func finite(node: Node3D) -> bool:
	if not node.transform.is_finite() or node.basis.determinant()<=0:
		return false
	for child in node.get_children():
		if not finite(child):
			return false
	return true

func _initialize() -> void:
	call_deferred("exercise")

func sole(ankle: Node3D) -> float:
	# Measure the sole under the heel and toe. A rolling toe keeps ground
	# contact even when the ankle rises well above standing height.
	var heel := ankle.global_transform*Vector3(0,-.086,.070)
	var toe := ankle.global_transform*Vector3(0,-.086,-.192)
	return minf(heel.y,toe.y)

func exercise() -> void:
	for clip in [Motion.WALK, Motion.SPRINT, Motion.IDLE]:
		check(Motion.sample(clip,0,0)==Motion.sample(clip,0,1),"loop seam")
		check(Motion.sample(clip,1,.9999).distance_to(Motion.sample(clip,1,.0001))<.007,"loop discontinuity")
	check(Motion.sample(Motion.RAISE,1,.20).y>Motion.sample(Motion.RAISE,1,0).y+.35,"shield raise curve")
	for kind in ["player","enemy","horse"]:
		var rig := Rig.new()
		root.add_child(rig)
		rig.build(kind)
		check(is_instance_valid(rig.rider_root)==(kind!="horse"),"rider visibility")
		check(is_instance_valid(rig.horse_root)==(kind!="enemy"),"steed ownership")
		if kind=="player":
			check(not rig.horse_root.visible,"foot soldier accidentally shows mount")
		var renderers := rig.find_children("*","MeshInstance3D",true,false).size()
		check(renderers>10 and renderers<=48,"unexpected render count "+str(renderers))
		for frame in 360:
			var mounted: bool = kind=="player" and frame>=174 and frame<285
			var armed: bool = frame>=72 and frame<162
			var draw := clampf((frame-83)/60.0,0,1) if armed else 0.0
			var swing := ((frame-22)/50.0) if frame>=22 and frame<72 else 0.0
			var speed := 0.0 if kind=="horse" else (9.2 if mounted else 3.45)
			rig.pose(1.0/60,speed,mounted,frame in range(210,244),2 if armed else 1,frame<18,draw,swing,frame>=300)
			check(finite(rig),kind+" has invalid bone transform")
			if kind=="horse":
				check(rig.horse_root.visible,"missing parked horse")
				continue
			if kind=="player":
				check(rig.horse_root.visible==mounted,"player shows wrong mount state")
				if frame==200:
					check(rig.rider_root.position.y>1.52,"saddle not reached")
			if frame==15:
				check(rig.guard>.95,"defense transition")
			if frame==44:
				var blade := -rig.sword.global_basis.y.z
				check(blade>.85,"blade not facing target at 44 percent contact")
			if frame==148:
				check(rig.bow.visible and not rig.sword.visible and rig.nock.visible,"bow switching")
				for cord in rig.cords:
					check((cord.global_transform*Vector3.UP).distance_to(rig.nock.global_position)<.001,"bowstring length")
			if frame==170:
				check(rig.sword.visible and not rig.bow.visible and not rig.nock.visible,"stale nock")
		check(rig.find_children("*","MeshInstance3D",true,false).size()==renderers,"pose added meshes")
		if kind!="horse":
			check(rig.rider_root.position.y<.18,"fall unfinished")
		if kind == "player":
			# During ground contact the foot should travel toward +Z in the
			# rig frame, cancelling a character moving along -Z.
			rig.fall = 0
			rig.gait = 1
			rig.phase = -.10
			for mounted in [false,true]:
				rig.ride = float(mounted)
				rig.phase = -.10
				rig.pose(0,4,mounted,false,1,false,0,0,false)
				var ankle: Node3D = rig.hooves[0][2] if mounted else rig.legs[0][2]
				var start := ankle.global_position
				rig.pose(1.0/60,4,mounted,false,1,false,0,0,false)
				check(ankle.global_position.z>start.z,"stance reversed")
				if mounted:
					check(absf(ankle.global_position.y-.096)<.005,"hoof above ground")
				else:
					check(absf(sole(ankle))<.012,"sole above ground")
			rig.ride = 0
			rig.stance = Vector3.BACK
			for speed in [1.6,3.45,5.6]:
				rig.sprint = smoothstep(1.85,5.2,speed)
				var contacts := [0,0]
				for i in 64:
					rig.phase = TAU*float(i)/64.0
					rig.pose(0,speed,false,false,1,false,0,0,false)
					for j in 2:
						var height := sole(rig.legs[j][2])
						check(height >= -.005,"buried sole")
						if height<.013:
							contacts[j] += 1
				for n in contacts:
					check(n>6 and n<56,"missing swing or contact")
			var low := INF
			var high := -INF
			for frame in 90:
				rig.pose(1.0/60,0,false,false,1,true,0,0,false)
				if frame>28:
					var grip := rig.shield.global_position
					check(grip.y>1.20 and grip.z<-.40 and absf(grip.x)<.10,"guard failed to cover chest")
					low = minf(low,grip.y)
					high = maxf(high,grip.y)
			check(high-low>.02,"guard breathing loop absent")
			for direction in [Vector3.RIGHT,Vector3.LEFT,Vector3.BACK,Vector3.FORWARD]:
				for frame in 60:
					rig.pose(1.0/60,3.45,false,false,1,false,0,0,false,direction*3.45)
				check(rig.stance.dot(-direction)>.98 and finite(rig),"reverse or strafe gait")

		print(kind," tested, meshes ",renderers)
		rig.free()
	print("rig checks ",checks,", failures ",errors)
	quit(1 if errors else 0)
