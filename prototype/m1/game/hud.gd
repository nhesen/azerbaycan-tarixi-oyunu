extends Control
## HUD drawn in a 1600 x 900 logical viewport. Buttons retain real hit rectangles.
const GOLD := Color("efc27b")
const PAPER := Color("fff4da")
const MUTED := Color("d2dbcc")
const INK := Color("0d1c22ef")
const GREEN := Color("51c6b1")
const RED := Color("df6548")
var game: Node
var buttons: Array[Button]=[]
var note := ""
var note_time := 0.
var hurt := 0.
var hit := 0.
var _font: Font = preload("res://ui/NotoSans-Regular.ttf")
var _title: Font = preload("res://ui/NotoSerif-Bold.ttf")

func bind(root: Node) -> void:
	game=root
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter=Control.MOUSE_FILTER_IGNORE
	for i in 3:
		var b := Button.new()
		add_child(b)
		b.focus_mode=Control.FOCUS_NONE
		b.mouse_default_cursor_shape=Control.CURSOR_POINTING_HAND
		b.add_theme_font_override("font",_font)
		b.add_theme_font_size_override("font_size",19)
		for key in ["normal","hover","pressed"]:
			var panel:=StyleBoxFlat.new()
			panel.set_border_width_all(1)
			panel.border_color=GOLD if key=="hover" else Color("b39058")
			panel.bg_color=(GOLD if key=="normal" else PAPER) if i==0 else (INK if key=="normal" else Color("234548"))
			b.add_theme_stylebox_override(key,panel)
			b.add_theme_color_override("font_color" if key=="normal" else "font_"+key+"_color",INK if i==0 else PAPER)
		b.pressed.connect(_activate.bind(i))
		buttons.append(b)
	resized.connect(_layout)
	_layout()

func _activate(i: int) -> void:
	game.menu(i)

func _layout() -> void:
	if buttons.size()!=3: return
	var center := size*.5
	for i in 3:
		var start: bool=game.state==game.State.INTRO
		buttons[i].size=Vector2(285,51)
		buttons[i].position=Vector2(center.x-142.5,size.y-93) if start else center+Vector2(-142.5,-6+i*65)
		if game.state==game.State.OVER and i==2:
			buttons[i].position.y-=65.

func change(state: int) -> void:
	for b in buttons: b.visible=state!=game.State.PLAY
	buttons[0].text="Döyüşə başla    [Enter]"
	buttons[1].text="Yenidən başla    R"
	buttons[2].text="Oyundan çıx"
	if state==game.State.INTRO:
		buttons[1].hide()
		buttons[2].hide()
	elif state==game.State.PAUSE:
		buttons[0].text="Davam et    Esc"
	elif state==game.State.OVER:
		buttons[0].text="Yenidən başla    [Enter]"
		buttons[1].hide()
	_layout()
	queue_redraw()

func flash(success: bool) -> void:
	if success: hit=.24
	else: hurt=.4

func toast(message: String, duration:=1.35) -> void:
	note=message
	note_time=duration

func _process(dt: float) -> void:
	if game.state==game.State.PLAY:
		note_time=maxf(0.,note_time-dt)
		hit=maxf(0.,hit-dt)
		hurt=maxf(0.,hurt-dt)

func _text(s: String, p: Vector2, pts: int, color:=PAPER, center:=false) -> void:
	var face := _title if pts>=36 else _font
	if center: p.x-=face.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,pts).x*.5
	p=p.round()
	draw_string_outline(face,p,s,HORIZONTAL_ALIGNMENT_LEFT,-1,pts,4,Color("091217ad"))
	draw_string(face,p,s,HORIZONTAL_ALIGNMENT_LEFT,-1,pts,color)

func _star(p: Vector2, r: float, color: Color) -> void:
	var points:=PackedVector2Array()
	for i in 16:
		points.append(p+Vector2.UP.rotated(i*PI/8)*r*(1. if i%2==0 else .56))
	draw_colored_polygon(points,color)
	draw_circle(p,r*.35,INK)
	draw_circle(p,r*.19,GOLD)

func _trim(x: float, y: float, half: float) -> void:
	for i in [-1,1]:
		draw_line(Vector2(x+i*18,y),Vector2(x+i*half,y),GOLD,1.,true)
		draw_circle(Vector2(x+i*half,y),2.5,GOLD)
	_star(Vector2(x,y),13.,GOLD)

func _bar(x: float,y: float,label: String,value: int,maximum: int,color: Color) -> void:
	draw_rect(Rect2(x,y,324,75),INK)
	draw_line(Vector2(x,y),Vector2(x+324,y),GOLD,1.5)
	_star(Vector2(x+36,y+38),22,color)
	_text(label,Vector2(x+70,y+31),18)
	_text(str(value),Vector2(x+283,y+31),18,MUTED,true)
	draw_rect(Rect2(x+70,y+46,229,9),Color("455355"))
	if value>0: draw_rect(Rect2(x+70,y+46,229.*value/maximum,9),color)

func action_hint() -> String:
	var hint := ""
	if game._can_dismount: hint="F    Atdan düş"
	elif game._can_mount: hint="F    Ata min"
	if game.duel.player_block: hint="Qalxan qaldırılıb"
	if game.weapon==2 and game.duel.reload>.01: hint="Ox hazırlanır"
	if note_time>0: hint=note
	return hint

func _draw() -> void:
	if not game: return
	var c:=size*.5
	var x:=size.x
	var y:=size.y
	if game.state==game.State.INTRO:
		draw_rect(Rect2(0,0,x,119),Color("0b1a21d6"))
		_trim(c.x,28,173.)
		_text("QALA  QAPISI",Vector2(c.x,86),43,PAPER,true)
		draw_rect(Rect2(0,y-210,x,210),Color("0b1a21ee"))
		_text("Qarovulçunu məğlub et və ya qızılı sərhədin içində meydanı 30 saniyə tək saxla.",Vector2(c.x,y-163),23,PAPER,true)
		_text("WASD   Hərəkət      Shift   Sürət      Space   Tullan      F   At      1 / 2   Silah      Sol   Zərbə / yayı gər      Sağ   Qalxan      Esc   Menyu",Vector2(c.x,y-124),18,MUTED,true)
		_text("M1    /    SINAQ SƏHNƏSİ",Vector2(36,y-39),15,GOLD)
		_text("Bakı qalası  ·  XV əsr",Vector2(x-220,y-39),16,MUTED)
		return
	if game.state==game.State.PLAY:
		if hurt>0: draw_rect(Rect2(Vector2.ZERO,size),Color(.82,.08,.035,hurt*.54))
		_bar(38,32,"SƏRKƏRDƏ",game.duel.player_hp,140,GREEN)
		if game._visible_foe: _bar(x-362,32,"QAROVULÇU",game.duel.enemy_hp,94,RED)
		var left:int=ceili((game.rules.LIMIT-game.rules.elapsed)/60.)
		draw_rect(Rect2(c.x-115,0,230,81),INK)
		_text("%02d:%02d" % [floori(left/60.),left%60],Vector2(c.x,37),26,PAPER,true)
		var side:int=game.rules.owner
		var status: String="Meydan boşdur" if not game.rules.contested else "Meydan mübahisəlidir"
		if side!=0:
			status=("Sən" if side==1 else "Rəqib")+"   %02d / 30 s"%floori(game.rules.control/60.)
		_text(status,Vector2(c.x,64),16,GOLD,true)
		if side!=0: draw_rect(Rect2(c.x-115,79,230.*game.rules.control/game.rules.HOLD,4),GREEN if side>0 else RED)
		if game.weapon==2:
			var length:float=15.-7.*game.duel.draw
			for k in 4:
				var dir:=Vector2.RIGHT.rotated(k*PI*.5)
				draw_line(c+dir*length,c+dir*(length+9),INK,4.)
				draw_line(c+dir*length,c+dir*(length+9),PAPER,2.)
			if game.duel.draw>0:draw_arc(c,31,-PI*.5,TAU*game.duel.draw-PI*.5,48,GOLD,3.,true)
		draw_circle(c,3.,INK)
		draw_circle(c,1.9,GOLD if hit<=0 else RED)
		if hit>0:
			for k in 4:
				var d:=Vector2.RIGHT.rotated(k*PI*.5+.785)
				draw_line(c+d*9,c+d*18,GOLD,3.,true)
		draw_rect(Rect2(38,y-92,344,57),INK)
		_text("1    Qılınc",Vector2(63,y-57),20,GOLD if game.weapon==1 else MUTED)
		_text("2    Yay     × %d"%game.duel.ammo,Vector2(206,y-57),20,GOLD if game.weapon==2 else MUTED)
		draw_rect(Rect2(51 if game.weapon==1 else 198,y-38,132,3),GOLD)
		var hint := action_hint()
		if not hint.is_empty():
			# Keep the path under the horse clear, including on narrow windows.
			var hint_at := Vector2(210,y-129) if game.hero.mounted else Vector2(c.x,y-78)
			draw_rect(Rect2(hint_at-Vector2(172,26),Vector2(344,52)),INK)
			_text(hint,hint_at+Vector2(0,7),20,PAPER,true)
		_text("Esc    Menyu",Vector2(x-164,y-52),18,PAPER)
		return
	var title:="Fasilə"
	var detail:="Sol düymə ilə yayı gər, buraxanda ox at. Sağ düymə atışı ləğv edir."
	if game.state==game.State.OVER:
		var outcome: String=game.rules.result
		title="Qələbə" if outcome in ["win","capture"] else ("Məğlubiyyət" if outcome in ["lost_court","loss"] else "Heç-heçə")
		detail={"win":"Qarovulçu məğlub oldu.","loss":"Döyüşdə məğlub oldun.","capture":"Meydan 30 saniyə sənin nəzarətində qaldı.","lost_court":"Qarovulçu meydanı 30 saniyə saxladı.","time":"Döyüş vaxtı bitdi.","draw":"Hər iki döyüşçü eyni anda sıradan çıxdı."}[outcome]
	draw_rect(Rect2(Vector2.ZERO,size),Color("030d1378"))
	draw_rect(Rect2(c-Vector2(421,234),Vector2(842,468)),INK)
	_trim(c.x,c.y-171,195.)
	_text(title,c-Vector2(0,95),45,PAPER,true)
	_text(detail,c-Vector2(0,54),19,MUTED,true)
