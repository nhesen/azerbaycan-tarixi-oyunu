extends SceneTree
## Boot the shipped scene, drive its actual inputs and inspect the resulting duel.
const Rules=preload("res://game/rules.gd")
const Scene=preload("res://main.tscn")
var g
var checks:=0
var fails:=0

func _initialize() -> void:
	_run.call_deferred()

func check(ok: bool, label: String) -> void:
	checks+=1
	if not ok:
		fails+=1
		printerr("FAIL ",label)

func key(k: Key, down:=true) -> void:
	var e:=InputEventKey.new()
	e.keycode=k
	e.physical_keycode=k
	e.pressed=down
	Input.parse_input_event(e)
	Input.flush_buffered_events()

func tap(k: Key) -> void:
	key(k)
	key(k,false)

func mouse_button(button: MouseButton, down: bool) -> void:
	var e:=InputEventMouseButton.new()
	e.button_index=button
	e.pressed=down
	Input.parse_input_event(e)
	Input.flush_buffered_events()

func track(shoulder := false) -> void:
	var delta: Vector3 = g.foe.position - g.hero.position
	var mouse := InputEventMouseMotion.new()
	var heading := atan2(-delta.x, -delta.z)
	if shoulder:
		heading += asin(0.53 / maxf(0.53, Vector2(delta.x, delta.z).length()))
	mouse.screen_relative.x = wrapf(g.yaw - heading,-PI,PI) / .0024
	g._input(mouse)

func frames(ticks: int) -> void:
	for i in ticks: await physics_frame

func fresh() -> void:
	if is_instance_valid(g):
		g.free()
	g=Scene.instantiate()
	root.add_child(g)
	current_scene=g
	await frames(3)
	check(g.state==g.State.INTRO and g.rules.elapsed==0,"ready scene")
	tap(KEY_ENTER)
	await frames(5)
	check(g.state==g.State.PLAY and g.hero.is_on_floor(),"Enter starts physics")

func _run() -> void:
	for second in [329,330,331]:
		var r:=Rules.new()
		r.elapsed=second*60
		for i in 1900: r.advance(true,true,true,false)
		check(r.result==("capture" if second<=330 else "time"),"R01a "+str(second))
		check(r.elapsed==mini(360,second+30)*60,"frozen timer")
	var t:=Rules.new()
	for i in 1799: t.advance(true,true,true,false)
	t.advance(true,true,true,true)
	check(t.contested and t.control==0 and t.result=="","interrupted capture")
	t.advance(false,false,false,false)
	check(t.result=="draw","R01b")
	check(Rules.commander(["A06","A03"])=="A03" and Rules.commander([])=="","R02")
	check(Rules.inside(Vector3(5,0,-13)) and not Rules.inside(Vector3(5.02,0,-13)),"court edge")
	await fresh()
	var spawn:Vector3=g.hero.position
	g.hero.position=Vector3(0,0,16)
	var camera_point:Vector3=g.hero.camera_position(0,-.80,4.,0.)
	check(camera_point.z<18.0,"camera intersects a merlon at y=3.6")
	g.hero.position=spawn
	var bounds:Vector2=g.hud.size
	for button in g.hud.buttons:
		if button.visible: check(Rect2(Vector2.ZERO,bounds).encloses(button.get_rect()),"button in frame")
	for ch in "ƏəÜüİıŞşÖöÇçĞğ":
		check(g.hud._font.has_char(ch.unicode_at(0)),"AZ font "+ch)
	check(g.hero.can_mount(),"clear spawn and reach")
	var m:=InputEventMouseMotion.new()
	m.screen_relative=Vector2(get_root().size)*Vector2(.5,-.5)
	g._input(m)
	check(is_zero_approx(g.yaw) and is_equal_approx(g.pitch,-.052),"capture warp ignored")
	m.screen_relative=Vector2(45,-15)
	g._input(m)
	check(g.yaw<-.1 and g.pitch>-.05,"mouse orientation")
	tap(KEY_F)
	await frames(2)
	check(g.hero.mounted and not g.parked.visible,"mount")
	key(KEY_W)
	key(KEY_SHIFT)
	await frames(56)
	check(g.hero.velocity.length()>4.0 and g.hero.position.z<5.,"gallop acceleration")
	tap(KEY_F)
	await frames(2)
	check(g.hero.mounted,"unsafe dismount rejected")
	key(KEY_W,false)
	key(KEY_SHIFT,false)
	await frames(56)
	tap(KEY_F)
	await frames(2)
	check(not g.hero.mounted and g.parked.visible,"dismount")
	tap(KEY_SPACE)
	await frames(8)
	check(g.hero.position.y>.25,"jump")
	await fresh()
	tap(KEY_2)
	mouse_button(MOUSE_BUTTON_LEFT,true)
	await frames(36)
	check(g.duel.draw>.45 and g.weapon==2,"drawing bow")
	tap(KEY_ESCAPE)
	var stamp:int=g.rules.elapsed
	var p:Vector3=g.foe.position
	mouse_button(MOUSE_BUTTON_LEFT,false)
	await frames(35)
	check(g.rules.elapsed==stamp and g.foe.position==p and g.duel.draw==0,"menu freezes duel")
	tap(KEY_ESCAPE)
	await frames(5)
	check(g.duel.ammo==8 and g.state==g.State.PLAY,"no shot after pause")
	mouse_button(MOUSE_BUTTON_LEFT,true)
	# The guard saw the cancelled draw. Track the sidestep before releasing.
	for frame in 60:
		track(true)
		await physics_frame
	mouse_button(MOUSE_BUTTON_LEFT,false)
	await frames(49)
	check(g.duel.ammo==7 and g.duel.enemy_hp<94,"real camera bow hit")
	mouse_button(MOUSE_BUTTON_LEFT,true)
	await frames(30)
	mouse_button(MOUSE_BUTTON_RIGHT,true)
	await frames(4)
	check(g.duel.draw==0 and g.duel.player_block,"guard cancels draw")
	mouse_button(MOUSE_BUTTON_LEFT,false)
	mouse_button(MOUSE_BUTTON_RIGHT,false)
	tap(KEY_1)
	await frames(4)
	check(g.duel.ammo==7 and g.weapon==1,"cancel consumed no arrow")
	g._notification(NOTIFICATION_APPLICATION_FOCUS_OUT)
	check(g.state==g.State.PAUSE,"focus loss")
	await fresh()
	mouse_button(MOUSE_BUTTON_RIGHT,true)
	# Turn with the circling opponent. An unattended shield exposes the flank.
	for frame in 500:
		track()
		await physics_frame
	check(g.duel.player_hp==140 and g.hero.position.distance_to(g.foe.position)<2.0,"enemy came through gate, shield held")
	mouse_button(MOUSE_BUTTON_RIGHT,false)
	mouse_button(MOUSE_BUTTON_LEFT,true)
	for frame in 660:
		if g.state==g.State.OVER: break
		track()
		key(KEY_W,g.hero.position.distance_to(g.foe.position)>1.6)
		await physics_frame
	key(KEY_W,false)
	mouse_button(MOUSE_BUTTON_LEFT,false)
	print("Melee ",g.rules.result," ",g.duel.player_hp," / ",g.duel.enemy_hp)
	check(g.state==g.State.OVER and g.rules.result=="win","sword win possible")
	await fresh()
	await frames(990)
	check(g.rules.result=="loss" and g.duel.player_hp==0,"idle loses")
	var done:int=g.rules.elapsed
	await frames(61)
	check(g.rules.elapsed==done,"result freezes clock")
	tap(KEY_ENTER)
	await frames(6)
	g=current_scene
	check(is_instance_valid(g) and g.rules.elapsed==0 and g.duel.ammo==8 and g.duel.player_hp==140,"real scene reset")
	tap(KEY_ENTER)
	tap(KEY_F)
	await frames(2)
	check(g.hero.mounted,"mount command in first tick")
	print("M1 scene ",checks-fails,"/",checks)
	quit(1 if fails else 0)
