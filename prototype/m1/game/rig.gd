extends Node3D
## Articulated temporary figures. All positions are metres, forward is -Z.
const Motion = preload("res://game/rig_motion.gd")
const Draw = preload("res://game/rig_mesh.gd")
const BRASS := Color("d9a455")
const GOLD := Color("f4d595")
const IRON := Color("435060")
const STEEL := Color("95a6af")
const DARK := Color("1c2330")
const HIDE := Color("503126")
const LEATHER := Color("814830")
const SKIN := Color("bb815f")
const COAT := Color("8f4b32")
const MANE := Color("32232a")
const WHITE := Color("fff0c6")
const O := Vector3.ZERO
const FRONT := Vector3.FORWARD
const UP := Vector3.UP
const X := Vector3.RIGHT
var g := Draw.new()
var rider_root: Node3D
var horse_root: Node3D
var torso: Node3D
var head: Node3D
var cape: Node3D
var horse_body: Node3D
var neck: Node3D
var tail: Node3D
var shield: Node3D
var sword: Node3D
var bow: Node3D
var nock: Node3D
var cords: Array[Node3D] = []
var legs: Array = []
var arms: Array = []
var hooves: Array = []
var cloth := Color("15626a")
var accent := Color("d38e34")
var clock := 0.0
var phase := 0.0
var gait := 0.0
var sprint := 0.0
var stance := Vector3.BACK
var raise_time := 0.0
var ride := 0.0
var guard := 0.0
var jump := 0.0
var draw_power := 0.0
var fall := 0.0
var bow_blend := 0.0

func joint(parent: Node3D, label: String, p := O) -> Node3D:
	var bone := Node3D.new()
	bone.position = p
	bone.name = label
	parent.add_child(bone)
	return bone

func build(kind: String) -> void:
	if kind == "enemy":
		cloth = Color("993536")
		accent = Color("daa565")
	if kind != "horse":
		_make_rider()
	if kind != "enemy":
		_make_horse()
	pose(0,0,false,false,1,false,0,0,false)

func _make_rider() -> void:
	rider_root = joint(self,"Rider")
	torso = joint(rider_root,"Chest")
	head = joint(torso,"Head",Vector3(0,.655,-.02))
	cape = joint(torso,"Mantle",Vector3(0,.51,.116))
	# Split tunic, belt, overlapping iron scales and brass lacing.
	g.loft(cloth,O,[[-.21,.235,.18],[.046,.155,.137],[.35,.21,.14],[.51,.245,.114],[.57,.095,.09]])
	g.band(accent,-.202,.238,.182,.02)
	g.band(HIDE,-.153,.221,.173,.014)
	for n in 7:
		var y := .108+n*.056
		var w := .168+n*.011
		g.loft(IRON.lightened(.022*(n%2)),O,[[y,w+.012,.153],[y+.057,w,.139]],Basis.IDENTITY,16)
		for side in [-1,1]:
			g.rod(BRASS,Vector3(side*.045,y,-.151),Vector3(side*.045,y+.038,-.147),.004)
	g.band(HIDE,.021,.181,.152,.083)
	g.band(BRASS,.03,.183,.154,.009)
	g.band(BRASS,.089,.183,.154,.008)
	g.oval(BRASS,Vector3(0,.066,-.155),Vector3(.055,.042,.015))
	g.rod(LEATHER,Vector3(-.175,.092,-.087),Vector3(.184,.51,-.099),.03)
	g.rod(HIDE,Vector3(.102,.04,.112),Vector3(-.192,.52,.119),.029)
	g.rod(HIDE,UP*.51,UP*.683,.077)
	g.band(cloth,.512,.145,.14,.06)
	g.band(BRASS,.565,.142,.14,.013)
	# Leather quiver behind the right shoulder.
	var q := Vector3(.24,.56,.145)
	g.rod(HIDE,Vector3(-.12,.02,.175),q,.06,.078)
	g.rod(BRASS,q,q+Vector3(.012,.022,0),.08)
	for n in 5:
		var tip := q+Vector3(.06+.015*n,.19+.025*sin(n*3.7),.018*(n-2))
		g.rod(LEATHER,q+Vector3(0,0,.018*(n-2)),tip,.006)
		g.rod(WHITE,tip,tip+Vector3(.038,.055,0),.013,.009,4)
	g.flush(torso)
	# Embroidered mantle on one shoulder leaves the quiver clear.
	g.loft(cloth,O,[[-.76,.175,.028,.114],[-.55,.21,.031,.075],[-.1,.20,.027,.037],[.028,.175,.024]],Basis.IDENTITY,8)
	g.rod(accent,Vector3(-.165,-.72,.135),Vector3(.165,-.72,.135),.009)
	for side in [-1,1]:
		g.rod(BRASS,Vector3(side*.157,-.708,.139),Vector3(0,-.57,.128),.006)
		g.rod(BRASS,Vector3(side*.091,-.66,.141),Vector3(0,-.434,.128),.006)
		g.rod(accent,Vector3(side*.159,-.695,.137),Vector3(side*.191,-.515,.087),.008)
		g.rod(accent,Vector3(side*.191,-.515,.087),Vector3(side*.18,-.097,.052),.008)
		g.rod(BRASS,Vector3(0,-.426,.117),Vector3(side*.078,-.309,.098),.009)
		g.rod(BRASS,Vector3(side*.078,-.309,.098),Vector3(0,-.191,.087),.009)
	g.oval(BRASS,Vector3(0,-.309,.102),Vector3(.022,.042,.01))
	g.flush(cape)
	# Conical helmet, mail curtain and nasal bar.
	g.oval(SKIN,Vector3(0,-.007,-.012),Vector3(.094,.132,.112))
	g.oval(MANE,Vector3(0,-.076,-.027),Vector3(.093,.078,.093))
	g.oval(SKIN,Vector3(0,-.026,-.119),Vector3(.018,.027,.021))
	for side in [-1,1]:
		g.oval(DARK,Vector3(side*.041,.002,-.114),Vector3(.02,.006,.006))
		g.rod(MANE,Vector3(side*.013,.016,-.116),Vector3(side*.071,.027,-.095),.009)
		g.oval(IRON,Vector3(side*.091,-.032,.027),Vector3(.028,.11,.084))
	g.oval(IRON,Vector3(0,-.047,.08),Vector3(.117,.115,.065))
	g.loft(STEEL,O,[[.034,.14,.144],[.106,.114,.127],[.169,.063,.069],[.225,.015,.018]],Basis.IDENTITY,16)
	g.band(BRASS,.026,.141,.15,.037)
	g.band(DARK,.041,.142,.151,.008)
	g.rod(BRASS,Vector3(0,-.042,-.14),Vector3(0,.105,-.127),.011)
	g.rod(BRASS,UP*.193,UP*.259,.036,.002)
	for n in 8:
		var axis := FRONT.rotated(UP,n*PI/4)
		g.rod(IRON,axis*.14+UP*.055,axis*.128+UP*.105,.005)
		g.rod(IRON,axis*.128+UP*.105,axis*.067+UP*.168,.005)
	g.flush(head)
	for s in [-1,1]:
		var suffix := "L" if s<0 else "R"
		var thigh := joint(rider_root,"Thigh"+suffix,Vector3(s*.102,0,0))
		var shin := joint(rider_root,"Shin"+suffix)
		var boot := joint(rider_root,"Boot"+suffix)
		g.loft(cloth,O,[[-.452,.073,.071],[-.32,.094,.097],[-.11,.109,.122],[.027,.093,.102]])
		g.flush(thigh)
		g.loft(HIDE,O,[[-.448,.045,.052],[-.33,.055,.065],[-.119,.08,.082],[-.032,.078,.078]])
		g.band(LEATHER,-.09,.086,.087,.055)
		g.oval(IRON,Vector3(0,-.008,-.037),Vector3(.078,.091,.069))
		g.flush(shin)
		g.oval(HIDE,Vector3(0,-.019,-.055),Vector3(.071,.072,.137))
		g.oval(DARK,Vector3(0,-.071,-.055),Vector3(.074,.018,.143))
		g.flush(boot)
		legs.append([thigh,shin,boot])
		var arm := joint(torso,"Shoulder"+suffix,Vector3(s*.232,.478,0))
		var elbow := joint(torso,"Elbow"+suffix)
		var glove := joint(torso,"Hand"+suffix)
		g.rod(cloth,O,-UP*.312,.089,.066)
		g.oval(IRON,O,Vector3(.105,.091,.115))
		for i in 3:
			g.band(STEEL.darkened(.3),-.042-.033*i,.104-.006*i,.107-.006*i,.031)
		g.band(BRASS,-.116,.096,.097,.012)
		g.flush(arm)
		g.oval(cloth,O,Vector3(.065,.071,.066))
		g.rod(LEATHER,O,-UP*.275,.072,.048)
		g.band(BRASS,-.255,.056,.06,.027)
		g.band(BRASS,-.07,.075,.076,.018)
		g.flush(elbow)
		g.oval(HIDE,O,Vector3(.055,.064,.059))
		g.flush(glove)
		arms.append([arm,elbow,glove])
	_make_weapons()

func _make_weapons() -> void:
	shield = joint(arms[0][2],"Shield",Vector3(0,0,-.078))
	var face := Basis(X,-PI/2)
	g.loft(cloth,O,[[-.019,.298,.298],[.019,.298,.298],[.07,.144,.144]],face,32)
	for r in [.31,.274,.137]:
		var z := .024 if r>.2 else .077
		for i in 24:
			g.rod(BRASS,FRONT*z+UP.rotated(FRONT,TAU*i/24)*r,FRONT*z+UP.rotated(FRONT,TAU*(i+1)/24)*r,.011 if r>.3 else .005,.006,5)
	for i in 8:
		var axis := UP.rotated(FRONT,TAU*i/8)
		var point := axis*.244+FRONT*.047
		var base := FRONT*.081+axis*.11
		var edge := axis.rotated(FRONT,PI/2)*.048
		g.triangle(point,base,base-edge,GOLD)
		g.triangle(point,base+edge,base,BRASS)
	g.oval(BRASS,FRONT*.074,Vector3(.107,.107,.056))
	g.oval(IRON,FRONT*.111,Vector3(.077,.077,.044))
	g.flush(shield)
	sword = joint(arms[1][2],"Sword")
	g.rod(HIDE,-UP*.111,UP*.11,.018)
	g.rod(BRASS,-X*.119+UP*.093,X*.119+UP*.093,.016)
	g.oval(BRASS,-UP*.117,Vector3(.027,.031,.026))
	g.loft(Color("dbecf1"),O,[[.102,.029,.013],[.41,.026,.012,.013],[.68,.026,.011,.055],[.846,.017,.009,.115],[.926,.001,.001,.172]],Basis.IDENTITY,4)
	g.flush(sword)
	bow = joint(arms[0][2],"Bow")
	nock = joint(torso,"Arrow")
	g.rod(WHITE,O,FRONT*.718,.006)
	g.rod(STEEL,FRONT*.718,FRONT*.765,.017,.001,4)
	g.flush(nock)
	for side in [-1,1]:
		var last := O
		for p in [Vector3(0,.18*side,-.039),Vector3(0,.39*side,.01),Vector3(0,.547*side,.137),Vector3(0,.612*side,.111)]:
			g.rod(LEATHER,last,p,.016,.013)
			last = p
		g.rod(BRASS,last,last-UP*side*.035,.018)
	g.flush(bow)
	for side in [-1,1]:
		var cord := joint(bow,"CordL" if side<0 else "CordR",Vector3(0,.612*side,.111))
		g.rod(WHITE,O,UP,.0028,-1,4)
		g.flush(cord)
		cords.append(cord)

func _make_horse() -> void:
	horse_root = joint(self,"Steed")
	horse_body = joint(horse_root,"Barrel")
	tail = joint(horse_body,"Tail",Vector3(0,.125,.82))
	neck = joint(horse_body,"Neck",Vector3(0,.114,-.505))
	g.loft(COAT,O,[[-.847,.11,.164,-.01],[-.665,.253,.306,-.016],[-.44,.316,.352],[-.015,.317,.347,.044],[.32,.275,.313,.032],[.604,.307,.32],[.775,.257,.251],[.884,.104,.125]],Basis(X,PI/2),16)
	g.rod(HIDE,Vector3(0,-.332,-.304),Vector3(0,.319,-.25),.107)
	# Saddle blanket, crupper and raised saddle cantle.
	g.oval(cloth,Vector3(0,.261,.035),Vector3(.341,.056,.492))
	g.oval(HIDE,Vector3(0,.305,.027),Vector3(.286,.077,.358))
	g.oval(LEATHER,Vector3(0,.328,.332),Vector3(.292,.136,.088))
	g.oval(HIDE,Vector3(0,.359,-.263),Vector3(.21,.115,.065))
	for s in [-1,1]:
		g.oval(cloth,Vector3(s*.298,.095,.042),Vector3(.051,.229,.441))
		g.rod(BRASS,Vector3(s*.333,-.039,-.286),Vector3(s*.333,-.039,.36),.013)
		g.rod(HIDE,Vector3(s*.316,.19,-.182),Vector3(s*.309,-.162,-.227),.029)
		g.rod(HIDE,Vector3(s*.246,.224,.324),Vector3(s*.28,.069,.728),.026)
		for i in 4:
			g.oval(BRASS,Vector3(s*.344,.042,i*.095),Vector3(.014,.033,.033),Basis.IDENTITY,6)
	g.flush(horse_body)
	g.loft(COAT,O,[[-.232,.168,.221],[.044,.232,.318,-.013],[.276,.182,.283,-.162],[.546,.122,.195,-.329],[.62,.109,.095,-.341]],Basis.IDENTITY,14)
	g.loft(MANE,O,[[.085,.076,.104,.226],[.361,.094,.115,.061],[.601,.065,.104,-.147],[.698,.033,.063,-.298]])
	var poll := Vector3(0,.526,-.415)
	var scope := Basis(X,.786)
	g.loft(COAT,poll,[[-.414,.094,.106],[-.325,.116,.132],[-.178,.126,.169],[.021,.145,.186],[.127,.121,.128],[.19,.046,.041]],scope)
	g.oval(Color("51372f"),poll+scope*Vector3(0,-.386,-.022),Vector3(.112,.074,.126),scope)
	g.rod(WHITE,poll+scope*Vector3(0,.046,-.18),poll+scope*Vector3(0,-.292,-.145),.029,.013)
	g.loft(HIDE,poll,[[-.29,.128,.15],[-.242,.129,.153]],scope)
	g.loft(HIDE,poll,[[.072,.147,.168],[.109,.141,.16]],scope)
	for s in [-1,1]:
		var ear := poll+Vector3(s*.071,.116,.078)
		g.rod(COAT,ear,ear+Vector3(s*.058,.173,-.069),.051,.005)
		g.rod(MANE,ear+Vector3(0,.03,-.039),ear+Vector3(s*.057,.16,-.073),.023,.004)
		var eye := poll+scope*Vector3(.119*s,.018,-.089)
		g.oval(MANE,eye,Vector3(.027,.025,.031))
		g.oval(WHITE,eye+Vector3(.018*s,.007,-.019),Vector3.ONE*.006,Basis.IDENTITY,6)
		g.oval(DARK,poll+scope*Vector3(s*.082,-.387,-.096),Vector3(.022,.019,.024))
		var bit := poll+scope*Vector3(s*.124,-.264,.018)
		g.rod(HIDE,bit,poll+scope*Vector3(s*.14,.114,.018),.017)
		g.oval(BRASS,bit,Vector3.ONE*.033)
		var loose := Vector3(s*.238,.173,-.297)
		g.rod(HIDE,bit,loose,.009)
		g.rod(HIDE,loose,Vector3(s*.139,.319,.198),.01)
	g.flush(neck)
	g.loft(MANE,O,[[-.94,.021,.025,.217],[-.816,.09,.078,.194],[-.622,.094,.088,.154],[-.239,.066,.063,.096],[.017,.071,.085]])
	g.flush(tail)
	for back in [false,true]:
		for s in [-1,1]:
			var label := ("Hind" if back else "Front") + ("L" if s<0 else "R")
			var upper := joint(horse_body,label+"Upper",Vector3(.177*s,0 if back else .041,.547 if back else -.541))
			var lower := joint(horse_body,label+"Lower")
			var hoof := joint(horse_body,label+"Hoof")
			if back:
				g.loft(COAT,O,[[-.563,.073,.084],[-.418,.09,.163,-.133],[-.214,.132,.205,-.117],[.049,.146,.246],[.189,.117,.161]])
			else:
				g.loft(COAT,O,[[-.563,.079,.074],[-.404,.077,.108,.029],[-.209,.117,.137,.04],[.068,.122,.177]])
			g.flush(upper)
			g.oval(COAT,O,Vector3(.078,.089,.085))
			g.rod(COAT,O,-UP*.328,.071,.048)
			g.rod(WHITE if (back and s<0) or (not back and s>0) else MANE,-UP*.317,-UP*.512,.052,.061)
			g.oval(MANE,-UP*.507,Vector3(.066,.075,.065))
			g.flush(lower)
			g.loft(Color("332d2d"),O,[[-.096,.084,.103,-.034],[-.072,.087,.104,-.035],[-.014,.064,.068,-.008],[.015,.058,.066]])
			g.flush(hoof)
			hooves.append([upper,lower,hoof])

## Analytic two-bone IK. The pole sets the anatomical bend of knees/hocks.
func _chain(parts: Array, target: Vector3, pole: Vector3, top: float, bottom: float) -> void:
	var root: Vector3 = parts[0].position
	var axis := (target-root).normalized()
	var span := clampf(root.distance_to(target),absf(top-bottom)+.002,top+bottom-.002)
	var along := (top*top-bottom*bottom+span*span)/(2.0*span)
	var joint_mid := root+axis*along+pole.slide(axis).normalized()*sqrt(maxf(0,top*top-along*along))
	var end := root+axis*span
	parts[0].basis = Basis(Quaternion(Vector3.DOWN,(joint_mid-root).normalized()))
	parts[1].position = joint_mid
	parts[1].basis = Basis(Quaternion(Vector3.DOWN,(end-joint_mid).normalized()))
	parts[2].position = end

func _horse_pose(speed: float) -> void:
	var canter := smoothstep(4.5,8.0,speed)
	var lift := gait*(.035*sin(phase*2.0)-.043)+.005*sin(clock*2.1)
	horse_body.position.y = 1.133+lift
	horse_body.rotation.x = .032*gait*cos(phase)+.083*jump
	neck.rotation.x = .037*sin(phase*2.0)*gait+.015*sin(clock*1.6)+.12*jump
	neck.rotation.y = .022*sin(phase)+.027*sin(clock*2.2)
	tail.rotation = Vector3(-.12-.58*gait,0,.126*sin(clock*2.2)+gait*.104*cos(phase))
	for i in 4:
		var hind := i>=2
		var shift := 0.0 if i==0 or i==3 else PI
		var gallop := [0.0,.94,3.37,4.31]
		var t := phase+lerp_angle(shift,float(gallop[i]),canter)
		var start: Vector3 = hooves[i][0].position
		var stride := gait*(.259+canter*.163)
		var p := start+Vector3(0,.096-horse_body.position.y-start.y+start.z*horse_body.rotation.x,stride*sin(t))
		p.y += maxf(0,-cos(t))*gait*(.192+.106*canter)
		p.y += jump*(.223 if hind else .482)
		p.z += jump*(-.08 if hind else .18)
		_chain(hooves[i],p,Vector3.BACK if hind else FRONT,.563,.518)
		hooves[i][2].rotation.x = -.46*gait*maxf(0,-cos(t))-.54*jump

func pose(delta: float, speed: float, mounted: bool, airborne: bool, weapon: int, block: bool, draw: float, swing: float, dead: bool, local_velocity := Vector3.ZERO) -> void:
	clock += delta
	var blend := 1.0-exp(-delta*12)
	fall = move_toward(fall,1.0 if dead else 0.0,delta*1.47)
	gait = lerpf(gait,clampf(speed/(4.6 if mounted else 1.68),0,1)*(1-fall),blend)
	sprint = lerpf(sprint,smoothstep(1.85,5.2,speed),blend)
	# The world moves backwards under the planted foot. Turning the stride
	# rather than the rider keeps a stationary aim during strafing.
	var ground := Vector3(-local_velocity.x,0,-local_velocity.z)
	if ground.length_squared()>.01:
		stance = stance.lerp(ground.normalized(),1-exp(-18*delta))
	ride = move_toward(ride,1.0 if mounted else 0.0,delta*4.8)
	jump = lerpf(jump,1.0 if airborne else 0.0,blend)
	var cadence := TAU*speed/lerpf(1.33,3.70,sprint)
	phase = fmod(phase+delta*minf(speed*2.13 if mounted else cadence,16.3),TAU)
	if horse_root:
		horse_root.visible = mounted or not rider_root
		if horse_root.visible:
			_horse_pose(speed)
	if not rider_root:
		return
	guard = lerpf(guard,float(block),1.0-exp(-delta*27.0))
	draw_power = lerpf(draw_power,clampf(draw,0,1),1.0-exp(-delta*26.0))
	bow_blend = lerpf(bow_blend,1.0 if weapon == 2 else 0.0,blend)
	var wield := smoothstep(0,.28,swing)-smoothstep(.63,1.0,swing)
	var windup := smoothstep(.245,.44,swing)
	var follow := smoothstep(.44,.68,swing)
	var cut := windup+follow
	# UAL2 blends the actual raise into a held guard. Releasing the
	# shield unwinds the pose immediately, independent of hit resolution.
	raise_time = move_toward(raise_time,.34 if block else 0.0,delta)
	var braced := smoothstep(.17,.34,raise_time)
	var weight := minf(.22,raise_time*1.29)
	var brace := Motion.sample(Motion.RAISE,0,weight).lerp(Motion.sample(Motion.IDLE,0,clock/2.5),braced)
	var wrist := Motion.sample(Motion.RAISE,1,weight).lerp(Motion.sample(Motion.IDLE,1,clock/2.5),braced)
	# UAL1 walk and sprint have different lengths. Keep strikes, hips and
	# wrists phase-aligned while the motor accelerates or stops.
	var cycle := phase/TAU+.108
	var pelvis := Motion.gait(0,cycle,sprint)
	var counter := Motion.gait(3,cycle,sprint)
	var stride := gait*(1.0-ride)*(1.0-.88*jump)
	var hips := lerpf(.905+.003*sin(clock*3.0),pelvis.y-.014,stride)
	hips += (brace.y-.897)*guard
	var bob := .05*gait*sin(phase*2.0)+.012*gait*cos(phase)
	var down := smoothstep(0,1,fall)
	rider_root.position = Vector3(pelvis.x*stride+brace.x*guard,lerpf(hips,1.608+bob,ride),0)
	rider_root.position.y -= .773*down
	rider_root.position.z = .33*down
	rider_root.position.x += 1.05*down*ride
	rider_root.position.y -= .70*down*ride
	rider_root.rotation = Vector3(-1.566*down,counter.y*stride*.56,.15*down)
	var turn := (-.91+cut*.869)*wield
	torso.rotation = Vector3(-.078*gait-.07*guard-.114*ride-.146*jump-.115*wield,turn+brace.z*.69*guard-.57*draw_power+pelvis.z*stride*.75*(1.0-wield)*(1.0-guard),-.069*wield)
	head.rotation = Vector3(-torso.rotation.x*.7+.017*cos(clock*2.9),-torso.rotation.y*.76,.018*sin(clock*2))
	cape.rotation.x = -.09-.271*gait-.095*sin(clock*6.5)*gait-.23*ride
	cape.rotation.z = .057*gait*sin(phase)+.027*cos(clock*2.0)
	for i in 2:
		var s := float(i*2-1)
		var ankle := Motion.gait(1+i,cycle,sprint)
		var pitch := clampf(ankle.z,-1.18,.42)*stride*stance.z
		var sole := .088*cos(pitch)+(.077 if pitch>0.0 else -.195)*sin(pitch)
		var height := maxf(sole,lerpf(.089,ankle.x-.015,stride))
		var span := ankle.y*stride
		var foot := Vector3(s*.116-pelvis.x*stride,height-hips,lerpf(.061*s,stance.z*span,stride))
		# Limit crossover on side steps without changing motion or collision.
		foot.x += stance.x*span*.365
		foot.x = s*maxf(.08,s*foot.x)
		foot += Vector3(0,.14+.092*s,.145)*jump
		foot.y += down*.013
		foot = foot.lerp(Vector3(s*.36,-.664,-.144),ride)
		var pole := (FRONT+X*s*ride*.62).normalized()
		_chain(legs[i],foot,pole,.43,.426)
		legs[i][2].rotation = Vector3(pitch-.225*jump,-s*.079,0)

	# Blade travels from right guard, through the contact plane, into recovery.
	var right := Vector3(.369,.064,-.207+.56*counter.z*stride).lerp(Vector3(.383,.254,-.19),ride)
	var left := Vector3(-.354,.154,-.224+.39*counter.x*stride).lerp(Vector3(-.207,.24,-.366),ride)
	var hand_cut := Vector3(.468,.606,-.023).lerp(Vector3(.23+.272*ride,.393,-.559+.146*ride),windup)
	hand_cut = hand_cut.lerp(Vector3(-.168,.185,-.314),follow)
	hand_cut.y -= .25*ride*windup
	right = right.lerp(hand_cut,wield)
	# Source wrist is in character space. Offset for the round shield grip
	# and remove the animated spine rotation before solving the elbow.
	var grip := torso.basis.inverse()*(wrist+Vector3(-.12,.04,-.057))
	left = left.lerp(grip,guard)
	right = right.lerp(Vector3(.302,.341,-.338),guard)
	var arch := bow_blend*(1.0-guard)
	left = left.lerp(Vector3(-.192,.439,-.553),arch)
	right = right.lerp(Vector3(-.024,.437,-.387).lerp(Vector3(.136,.536,-.082),draw_power),arch)
	right = right.lerp(Vector3(.578,.004,-.014),down)
	left = left.lerp(Vector3(-.578,.004,-.014),down)
	_chain(arms[0],left,Vector3(-.74,-.58,.5),.308,.287)
	_chain(arms[1],right,Vector3(.83,-.60+.17*draw_power,.64+.49*draw_power),.308,.287)
	var blade := Vector3(.128,.584,-.729)
	var swing_dir := Vector3(.642,.806,.201).lerp(Vector3(-.074+.374*ride,-.046-.435*ride,-1),windup)
	swing_dir = swing_dir.lerp(Vector3(-.812,-.4,-.21),follow)
	sword.basis = Basis(Quaternion(UP,blade.lerp(swing_dir,wield).normalized()))
	shield.rotation.y = lerpf(.89,-torso.rotation.y,guard)
	sword.visible = weapon==1
	shield.visible = weapon==1 or block
	bow.visible = weapon==2 and not block
	nock.visible = bow.visible and draw>.001
	if bow.visible:
		var bow_grip: Vector3 = arms[0][2].position
		nock.position = arms[1][2].position
		nock.basis = Basis(Quaternion(FRONT,(bow_grip-nock.position).normalized()))
		for cord in cords:
			var tip := (nock.position-bow_grip) if nock.visible else Vector3(0,0,.176)
			var v := tip-cord.position
			cord.basis = Basis(Quaternion(UP,v.normalized()))*Basis.from_scale(Vector3(1,v.length(),1))
