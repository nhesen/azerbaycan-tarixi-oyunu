# Qala qapısı · M1 ilk döyüş səhnəsi

**Başlanğıc** [bd514e7](https://github.com/nhesen/azerbaycan-tarixi-oyunu/commit/bd514e793b15d78234f1decb8568af940cd80fac) · **Oyun qolu** `m1-game` · **Layihə** [prototype/m1](../../prototype/m1/README.md) · **Mühərrik** Godot 4.8 Stable, GDScript, GodotPhysics3D, GL Compatibility.

Bu mərhələdə bir oyunçu, bir at və bir rəqib var. Modellər müvəqqətidir. World komandasının model paketi olmadan səhnə açılır. Təklif edilən müqaviləni hazırda `game/costume.gd` və `game/courtyard.gd` icra edir. Yol və adlar registrə həssasdır. `res://` prefiksi `prototype/m1/` deməkdir.

## 1. Səhnənin yığılması

`project.godot` içindən `main.tscn` açılır. `QalaQapisi` adlı Node3D üzərindəki `game/duel.gd` obyektləri `_ready` vaxtı yaradır. Buna görə 3D görünüş üçün layihəni F5 ilə işə sal. Godot-un Remote paneli işləyən ağacı göstərir.

| Düyün | Modul | Məsuliyyət |
|---|---|---|
| Courtyard | `game/courtyard.gd` | İşıq, divarlar, qapı, döşəmə, meydanın sərhədi, World səhnəsinin seçimi |
| Player | `game/motor.gd` | CharacterBody3D, iki müxtəlif həcm, sürət, sükan, tullanma, minmə, kamera sorğusu |
| ParkedHorse | StaticBody3D | Sahibsiz at. Minəndə görünüş və fiziki iştirak sönür. Düşəndə at son yerdə qalır |
| Guard | CharacterBody3D | Ayaq səviyyəsində kök, radius 0,39 m, hündürlük 1,84 m |
| Hər üç bədənin vizual övladı | `game/costume.gd` | Uyğun GLB-ni seçir. Mövcud olmayan və ya natamam modelin yerinə `rig.gd` işləyir |
| Combat | `game/combat.gd` | Qarovulçunun qərarı, zərbə anı, qalxan, ox, can və animasiyanın normallaşdırılmış fazası |
| ThirdPerson | Camera3D | Dünyada müstəqil kamera. Atın və döyüşçünün animasiyası kameranı idarə etmir |
| CanvasLayer | `game/hud.gd` | Azərbaycan dilində menyu, sağlamlıq, yay, vaxt, meydan, nəticə |

Düymələr və siçan hadisələri `duel.gd` tərəfindən qəbul edilir. Hər 1/60 saniyədə hərəkət, kameranın təhlükəsiz nöqtəsi, nişan şüası, döyüş kontaktları, `rules.gd` hökmü və vizual poza ardıcıllıqla yenilənir. Fasilədə döyüş saatı, atış və rəqib donur. Pəncərə fokusunu itirəndə oyun fasiləyə keçir və gərilmiş yay ləğv olunur. Yenidən başlama bütün səhnəni yenidən qurur.

## 2. Blender, koordinatlar və World faylları

Blender-də Metric, Unit Scale 1.0 seç. Ölçünü tətbiq et, kök miqyası (1, 1, 1) olsun. Blender-in Z-yuxarı koordinatlarını glTF ixracında +Y Up ilə çevir. Godot-da 1 vahid 1 metr, +Y yuxarı, −Z irəli, +X sağdır. Godot-a idxaldan sonra istiqaməti yoxla. M0 nöqtəsi (x, şimal) üçün dünyadakı nöqtə (x, 0, −şimal) olur. Hərəkət mühərrikdə hesablanır. Klipləri yerində ixrac et, kökdə irəli yerdəyişmə saxlama.

| World komandasının faylı | Tələb |
|---|---|
| `res://assets/characters/player.glb` | Oyunçu. Node3D kökü ayaqların ortasında, baxış −Z. Zireh və silahlar model paketində olmalıdır |
| `res://assets/characters/enemy.glb` | Qarovulçu. Eyni insan skeleti və klip adları, qırmızı fərqləndirici geyim |
| `res://assets/horse/horse.glb` | At. Kök dırnaqlar arasında, yəhərin mərkəzi (0, 1.49, 0), uzununa ox −Z. Eyni fayl sakit və minilmiş hallarda istifadə edilir |
| `res://world/courtyard.tscn` | İstəyə bağlı World səhnəsi. Kök Node3D, birbaşa `Collision` adlı övlad. Öz döşəməsini, statik fizikasını, qala həndəsəsini və meydan nişanını gətirməlidir |

World səhnəsi seçiləndə müvəqqəti qala qurulmur. İşıq və WorldEnvironment artıq oyun tərəfindən yaradılıb. İkinci kamera, günəş və ya idarəetmə skripti əlavə etmə. Hər iki fayl qrupu bir-birindən müstəqildir. Model GLB-lərinin daxilində CollisionObject3D yerləşdirmə. Bədən fizikasını oyun saxlayır. Oyun qolu `assets/` və `world/` qovluqlarına yazmır.

| Nöqtə və həcm | Godot koordinatları, metr |
|---|---|
| Oyunçu, at, qarovulçu | (−0.47, 0.012, 7), (−2.27, 0, 6.53), (0.03, 0.014, −9) |
| Darvaza | z=0, mərkəz x=0, en 3,2 m. Tağın ortasında təxminən 4 m boşluq |
| Meydan | x ∈ [−5, 5], z ∈ [−13, −5]. Səthin hündürlüyü y=0 |
| Divarların daxili sərhədi | x=±14, z=±18. Qarovulçu darvazadan keçir. Keçidi dekorla bağlama |

## 3. Skelet və animasiya

Hər aktyorun GLB səhnəsində ən azı bir Skeleton3D və `AnimationPlayer` adlı övlad tələb olunur. Kliplər əsas kitabxanada, aşağıdakı dəqiq adlarla olmalıdır. İdxaldan əvvəl klipləri hədəf skeletə uyğunlaşdır. Runtime kodu istənilən sümük iyerarxiyasını avtomatik çevirmir.

| Aktyor | Kliplər |
|---|---|
| İnsan | `idle`, `walk`, `run`, `jump`, `sword`, `guard`, `bow`, `ride`, `ride_sword`, `ride_guard`, `ride_bow`, `fall` |
| At | `idle`, `trot`, `gallop`, `jump` |

Tövsiyə edilən insan skeleti Quaternius-un Unreal-Godot variantıdır. İyerarxiya `Armature → root → pelvis → spine_01 → spine_02 → spine_03 → neck_01 → Head`. Hər iki qolda `clavicle_l/r → upperarm_l/r → lowerarm_l/r → hand_l/r`, ayaqlarda `thigh_l/r → calf_l/r → foot_l/r → ball_l/r` istifadə et. Sonda `_l` və `_r` ayrı-ayrı sümüklərdir. Qılınc sağ əlin, yay və qalxan sol əlin transformunu izləməlidir. Müvafiq silahın görünüşünü klipdə idarə et. At üçün ayrıca dördayaqlı skelet və yerində bişirilmiş kliplər lazımdır. İnsan və at eyni skeleti paylaşmır.

- Piyada pozasının kökü ayaq altında qalır. Minilmiş `ride*` pozalarının lokal başlanğıcı yəhər səthidir. Adapter kökü 1,49 m qaldırır. Bu hündürlüyü klipə ikinci dəfə yazma.
- Klip keçidi 0,115 s-dir. `sword` və `ride_sword` fazasının 44 faizində təmas baş verir. Yay 0-dan 1-ə əl ilə nümunələnir. `fall` dövr etməməlidir.
- `game/rig_motion.gd` içində [Quaternius UAL 1](https://quaternius.com/packs/universalanimationlibrary.html) Standard versiyasından `Walk_Loop` və `Sprint_Loop`, [UAL 2](https://quaternius.com/packs/universalanimationlibrary2.html) Standard versiyasından `Shield_OneShot` və `Idle_Shield_Loop` hərəkətləri üçün nümunələr var. Hər iki mənbə CC0 1.0-dır. Orijinal maneken oyuna daxil edilməyib. Ayaq, çiyin, çanaq və bilək trayektoriyaları oynaqların mövqeyinə uyğunlaşdırılıb.
- Müvəqqəti modelin at yerişi, tullanması, süvarinin oturuşu, qılıncı, yayı və yıxılması `game/rig.gd` tərəfindən prosedurla hesablanır. [fdoss001-in at modeli](https://blendswap.com/blend/28627) üçün yükləmə səhifəsi hesaba giriş tələb etdi. Həmin model paketə daxil deyil. Qapıdakı müvəqqəti bürünc medalyon Blender 4.3.2-də yaradılıb və `game/gate_rosette.glb` kimi ixrac olunub.

## 4. Fizika və kamera

Statik daş və döşəmə 1-ci qat, canlılar 2-ci qat, dayanmış at 4-cü maska dəyərindədir. Bunlar bit maskalarıdır, Godot inspektorunda müvafiq qat nömrələri 1, 2, 3-dür. At üstündə şaquli kapsulun radiusu 0,61 m, hündürlüyü 2,92 m-dir. Atın gövdəsinə 2,35 m uzunluqda üfüqi kapsul da əlavə olunur. Atın mərkəzinə 2,35 m-dən yaxınlaş. Düşmək üçün yerdə ol və sürəti 0,8 m/s və aşağıya endir. Keçid boyu maneə, başüstü boşluq və düşmə yeri yoxlanır.

Kamera dayağı yerdən piyada 1,55 m, atda 2,52 m yuxarıdır. Sağ çiyin ofseti 0,53 m-dir. Normal məsafələr 4,10 və 4,65 m, yay çəkiləndə 2,60 m-dir. FOV 61°-dən 46°-yə keçir. Kamera 0,18 m radiuslu kürəni dayaqdan ofset daxil olmaqla son nöqtəyə sürüşdürür və təmasdan 0,045 m qabaqda dayanır. Yaxın kəsmə müstəvisi 0,055 m-dir. Kamera bədənin içinə çox yaxınlaşanda şəxsi model müvəqqəti gizlənir. Ox nişangahın şüasına istiqamətlənir, sonra öz başlanğıcından fiziki trayektoriya ilə uçur. Maneəni kamera ilə görmək onu deşməyə imkan vermir.

## 5. M0 ilə əlaqə və qəbul

[M0 qərarları](../decisions/M0.md) qüvvədədir. 330-cu saniyədən 360-a fasiləsiz tək nəzarət qələbə verir. Son döyüşçünün ölümü dərhal nəticə yaradır, eyni addımda iki itki heç-heçədir. R02 üçün sağ qalanların ən kiçik sabit identifikatoru ilə varis seçimi ayrıca sınaqdadır. Birəbir səhnədə ehtiyat döyüşçü yoxdur. M0-ın 6-ya 6 dəstə əmrləri və Tab keçidi bu birəbir səhnəyə daxil edilməyib.

Piyada sürəti 3,45 m/s, atın adi sürəti 5,9 m/s, çapma 10,5 m/s-dir. Qılıncın baza məsafəsi 1,65 m və ya atda 2,22 m-dir. Zərbədə qarşı tərəfin bədən radiusu da nəzərə alınır. Səkkiz ox, saniyədə 18–28 m başlanğıc sürəti, 9,81 m/s² cazibə və 0,86 s yenidən hazırlıq tətbiq edilir. Qarovulçu 22 m daxilində maneəsiz müşahidə edir və son görünən mövqeyi 3,5 s xatırlayır.

**Birləşdirmə yoxlaması.** World komandasının fayllarını ayrıca inteqrasiya nüsxəsində əlavə et. [README](../../prototype/m1/README.md) əmrlərini təmiz idxaldan sonra işə sal. Godot çıxışında `M1 model contract failed` xəbərdarlığını və Remote ağacında aktiv modeli yoxla. Oyunda yəhər, ayaq səviyyəsi, zərbə fazası, tağın altı, dar divar arxasında kamera, menyu və təkrar döyüşü sına. Hazırkı vizual adapter ayrıca sınaq nüsxəsində animasiya adları uyğunlaşdırılmış GLB ilə yeddi vəziyyətdə yoxlanıb. Bu sınaq World agentinin yekun modellərinin qəbulunu əvəz etmir.

**Performans hədəfi** HP Victus, RTX 3050 Ti 4 GB, 1920×1080-də 60 FPS-dir. Windows cihazında ölçülməyib. İxracı həmin cihazda yerli ekran ayırdetməsində aç, qapı keçidi, çapma, oxatma və yaxın döyüş üçün kadr müddəti və VRAM istifadəsini ölç. 60 Hz fizika addımı, headless sınaqlar və WebGL görüntü yoxlaması FPS nəticəsi vermir.
