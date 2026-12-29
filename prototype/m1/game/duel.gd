extends Node3D
## One physics clock for control, visible intent, contacts and final judgement.
const Arena = preload("res://game/courtyard.gd")
const Motor = preload("res://game/motor.gd")
const Costume = preload("res://game/costume.gd")
const Combat = preload("res://game/combat.gd")
const Rules = preload("res://game/rules.gd")
const Hud = preload("res://game/hud.gd")
enum State { INTRO, PLAY, PAUSE, OVER }
var state := State.INTRO
var rules := Rules.new()
var hero := Motor.new()
var horse := StaticBody3D.new()
var foe := CharacterBody3D.new()
var duel := Combat.new()
var camera := Camera3D.new()
var own := Costume.new()
var opponent := Costume.new()
var parked := Costume.new()
var hud := Hud.new()
var yaw := 0.
var pitch := -.052
var weapon := 1
var _next_weapon := 1
var _attack := false
var _latched := false
var _block := false
var _jump := false
var _mount := false
var _zoom := 0.
var _camera_reach := INF
var _last_yaw := 0.
var _look_delay := 0.
var _capture_pending := false
var _end_time := 0.
var _can_mount := false
var _can_dismount := false
var _visible_foe := false

func _ready() -> void:
	if OS.get_name()=="Windows":
		DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN)
	var arena := Arena.new()
	arena.name="Courtyard"
	add_child(arena)
	arena.build()
	hero.name="Player"
	hero.position=Vector3(-.47,.012,7)
	add_child(hero)
	horse.name="ParkedHorse"
	horse.position=Vector3(-2.27,0,6.53)
	add_child(horse)
	hero.bind_horse(horse)
	foe.name="Guard"
	foe.position=Vector3(.03,.014,-9)
	foe.rotation.y=PI
	foe.collision_layer=2
	foe.collision_mask=7
	var body := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius=.39
	capsule.height=1.84
	body.position.y=.92
	body.shape=capsule
	foe.add_child(body)
	add_child(foe)
	hero.add_child(own)
	own.build("player")
	foe.add_child(opponent)
	opponent.build("enemy")
	horse.add_child(parked)
	parked.build("horse")
	duel.name="Combat"
	add_child(duel)
	duel.setup(hero,foe)
	duel.feedback.connect(_feedback)
	camera.name="ThirdPerson"
	camera.near=.055
	camera.far=160
	camera.current=true
	add_child(camera)
	var canvas:=CanvasLayer.new()
	canvas.add_child(hud)
	add_child(canvas)
	hud.bind(self)
	_set_state(State.INTRO)
	_update_camera(0.)

func _clear_controls() -> void:
	_attack=false
	_latched=false
	_block=false
	_mount=false
	_jump=false
	duel.cancel()

func _set_state(next: int) -> void:
	state=next
	_capture_pending=state==State.PLAY
	_clear_controls()
	Input.mouse_mode=Input.MOUSE_MODE_CAPTURED if state==State.PLAY else Input.MOUSE_MODE_VISIBLE
	hud.change(state)

func _notification(what: int) -> void:
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and state==State.PLAY:
		_set_state(State.PAUSE)

func menu(index: int) -> void:
	if index==2:
		get_tree().quit()
	elif index==1 or state==State.OVER:
		get_tree().reload_current_scene()
	else:
		_set_state(State.PLAY)

func _input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		var k: Key=event.physical_keycode if event.physical_keycode else event.keycode
		if k==KEY_ESCAPE:
			if state==State.PLAY:
				_set_state(State.PAUSE)
			elif state==State.PAUSE:
				_set_state(State.PLAY)
			return
		if state!=State.PLAY:
			if k==KEY_ENTER or k==KEY_KP_ENTER or k==KEY_SPACE:
				menu(0)
			elif k==KEY_R and state!=State.INTRO:
				menu(1)
			return
		match k:
			KEY_SPACE: _jump=true
			KEY_F: _mount=true
			KEY_1,KEY_2:
				# During a swing the equipped weapon can lag behind the selected one.
				var requested := 1 if k==KEY_1 else 2
				if requested!=_next_weapon:
					_next_weapon=requested
					duel.cancel()
					_attack=false
					_latched=false
	if state!=State.PLAY: return
	if event is InputEventMouseMotion:
		# Some backends report the cursor warp to window centre as player aim.
		# Keep a normal first movement, and every movement thereafter.
		if event.screen_relative.is_zero_approx():
			return
		if _capture_pending:
			_capture_pending=false
			var window_size := Vector2(get_window().size)
			if event.screen_relative.length()>=window_size.length()*.40:
				return
		yaw=wrapf(yaw-event.screen_relative.x*.0024,-PI,PI)
		pitch=clampf(pitch-event.screen_relative.y*.0021,-1.04,.77)
		_look_delay=1.25
	if event is InputEventMouseButton:
		if event.button_index==MOUSE_BUTTON_LEFT:
			# A blocked bow needs a new press, whichever button is released first.
			var pressed: bool = event.pressed and not (_block and _next_weapon==2)
			_latched=_latched or (pressed and not _attack)
			_attack=pressed
		elif event.button_index==MOUSE_BUTTON_RIGHT:
			_block=event.pressed
			if _block:
				duel.cancel()
				_latched=false
				if _next_weapon==2:
					_attack=false

func _feedback(kind: String, _p: Vector3) -> void:
	match kind:
		"player_hit": hud.flash(false)
		"enemy_hit": hud.flash(true)
		"block": hud.toast("Zərbə dəf edildi",.52)
		"arrow":
			if duel.ammo==0: hud.toast("Ox bitdi   ·   1   Qılınc",2.0)
		"stone": hud.toast("Ox maneəyə dəydi",.55)

func _update_camera(dt: float) -> void:
	var target_zoom := 1. if weapon==2 and (_attack or duel.draw>0.) and not _block else 0.
	_zoom=lerpf(_zoom,target_zoom,1.-exp(-dt*9.))
	camera.fov=lerpf(61.,46.,_zoom)
	var distance := lerpf(5.28 if hero.mounted else 4.10,2.6,_zoom)
	# Match the first playable frame. Only the initial setup precedes physics sync.
	if state==State.INTRO and dt==0.:
		camera.rotation=Vector3(pitch,yaw,0)
		camera.global_position=hero.pivot()+camera.global_basis*Vector3(.53,0.,distance)
		return
	# Retract immediately. Recover distance only along the currently swept ray.
	var anchor := hero.pivot()
	var safe := hero.camera_position(yaw,pitch,distance,.53) - anchor
	_camera_reach=minf(safe.length(),_camera_reach+9.0*dt)
	camera.global_position=anchor+safe.limit_length(_camera_reach)
	camera.rotation=Vector3(pitch,yaw,0)
	var clearance := camera.global_position.distance_to(hero.pivot())
	own.visible=clearance>(1.24 if hero.mounted else .68)

func _aim_point() -> Vector3:
	var pos := camera.global_position
	var far := pos-camera.global_basis.z*60.
	var query := PhysicsRayQueryParameters3D.create(pos,far,7,[hero.get_rid()])
	var hit := get_world_3d().direct_space_state.intersect_ray(query)
	return hit.get("position",far)

func _animate(dt: float, resting: bool) -> void:
	var a := hero.velocity if not resting else Vector3.ZERO
	var b := foe.velocity if not resting else Vector3.ZERO
	own.pose(dt,Vector2(a.x,a.z).length(),hero.mounted,not hero.is_on_floor() and state!=State.INTRO,weapon,duel.player_block and not resting,0. if resting else duel.draw,0. if resting else duel.player_swing,duel.player_hp<=0,hero.global_basis.inverse()*a)
	opponent.pose(dt,Vector2(b.x,b.z).length(),false,false,1,duel.enemy_block and not resting,0.,0. if resting else duel.enemy_swing,duel.enemy_hp<=0,foe.global_basis.inverse()*b)
	parked.visible=not hero.mounted
	if parked.visible: parked.pose(dt,0.,false,false,1,false,0.,0.,false)

func _physics_process(dt: float) -> void:
	if state!=State.PLAY:
		if state==State.INTRO:
			_animate(dt,true)
			_update_camera(dt)
		if state==State.OVER and (_end_time < 1.15 or not hero.is_on_floor()):
			# Settle airborne bodies under the result panel without ticking the duel or rules.
			if not hero.is_on_floor():
				hero.velocity = Vector3(0., hero.velocity.y - 15. * dt, 0.)
				hero.move_and_slide()
				_update_camera(dt)
			_end_time += dt
			_animate(dt,true)
		return
	# Resolve the initial 12 mm floor gap before consuming queued F / Space.
	if rules.elapsed==0 and not hero.is_on_floor():
		hero.velocity=Vector3.DOWN
		hero.move_and_slide()
	if _next_weapon!=weapon and not duel.player_swing:
		weapon=_next_weapon
		duel.cancel()
	# Consume a repeated tap without reversing the body mid-vault or buffering another F.
	if _mount and own.boarding < 1.:
		_mount=false
	if _mount:
		if duel.player_swing or duel.draw>0.:
			hud.toast("Əvvəl hücumu bitir")
		elif not hero.toggle_mount():
			if not hero.mounted: hud.toast("Ata yaxınlaş")
			elif not hero.is_on_floor(): hud.toast("At yerə ensin",.45)
			elif not hero.stopped_for_dismount(): hud.toast("Əvvəl atı saxla",.55)
			else: hud.toast("Enmək üçün boş yer yoxdur",.8)
		else:
			_clear_controls()
			yaw=hero.rotation.y
			hud.toast("A / D   Dön   ·   S   Yavaşıt" if hero.mounted else "Piyada")
		_mount=false
	var move := Vector2(int(Input.is_physical_key_pressed(KEY_D))-int(Input.is_physical_key_pressed(KEY_A)),
			int(Input.is_physical_key_pressed(KEY_S))-int(Input.is_physical_key_pressed(KEY_W)))
	var pace := .48 if _block else (.56 if weapon==2 and (_attack or duel.draw>0.) else 1.)
	var attack := _attack or _latched
	# A new press on an existing draw means release and press arrived in one tick.
	# Fire the first arrow now. The held button can draw again after reload.
	if _latched and duel.draw>0.:
		attack=false
	if weapon==2 and _latched and duel.ammo<=0: hud.toast("Ox bitdi   ·   1   Qılınc")
	var aiming := attack or _block or weapon==2 or duel.player_swing>0.
	var face := _last_yaw if duel.player_swing>0. else yaw
	if duel.player_swing<=0.: _last_yaw=yaw
	hero.move_tick(dt,move,yaw,Input.is_key_pressed(KEY_SHIFT),_jump,pace,aiming)
	if aiming and not hero.mounted: hero.rotation.y=face
	_look_delay=maxf(0.,_look_delay-dt)
	if hero.mounted and absf(move.x)>.05 and _look_delay==0. and weapon!=2:
		yaw=lerp_angle(yaw,hero.rotation.y,1.-exp(-dt*5.))
	_update_camera(dt)
	duel.tick(dt,attack,_block,weapon,_aim_point() if weapon==2 else Vector3.ZERO,hero.mounted)
	_latched=false
	_jump=false
	# The guard looking away must not hide its health bar. Trace from the camera.
	var chest := foe.global_position + Vector3.UP * 1.14
	_visible_foe = false
	if camera.is_position_in_frustum(chest):
		var sight := PhysicsRayQueryParameters3D.create(camera.global_position, chest, 7, [hero.get_rid()])
		sight.hit_from_inside = true
		_visible_foe = get_world_3d().direct_space_state.intersect_ray(sight).get("collider") == foe
	rules.advance(duel.player_hp>0,duel.enemy_hp>0,Rules.inside(hero.position),Rules.inside(foe.position))
	_animate(dt,false)
	# Query the physics space here, never from the HUD. F always rechecks before moving.
	var ready := own.boarding>=1. and duel.player_swing<=0. and duel.draw<=0.
	_can_mount=ready and hero.can_mount()
	_can_dismount=ready and hero.can_dismount()
	if not rules.result.is_empty():
		duel.discard_arrows()
		_set_state(State.OVER)
	hud.queue_redraw()
