# Qala qapısı · M1 ilk döyüş səhnəsi

> **M1 arxivi.** Godot əmrləri [əvvəlki versiyaya](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1) aiddir. Cari [UE 5.8 layihəsini](../../prototype/ue5/README.md) aç.

**Başlanğıc** [bd514e7](https://github.com/nhesen/azerbaycan-tarixi-oyunu/commit/bd514e793b15d78234f1decb8568af940cd80fac) · **İşçi qol** `m1-integration` · **World mənbəyi** [4a05f6a2](https://github.com/nhesen/azerbaycan-tarixi-oyunu/commit/4a05f6a2ae37da3e3c2da3300ce4916d7e8b0687) · **Döyüş bazası** [d3850f98](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/d3850f98fb0d228a4477114d01e301a765a24cba) · **Layihə** [prototype/m1](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/README.md) · **Mühərrik** Godot 4.8 Stable, GDScript, GodotPhysics3D, GL Compatibility.

Bu mərhələdə oyunçu, at və piyada qarovulçu eyni səhnədədir. `game/costume.gd` aktyorları, `game/courtyard.gd` qalanı yükləyir. Yol və adlar registrə həssasdır. `res://` prefiksi `prototype/m1/` deməkdir. [QA nəticələri](WORLD_QA.md).

## 1. Səhnənin yığılması

`project.godot` içindən `main.tscn` açılır. `QalaQapisi` adlı Node3D üzərindəki `game/duel.gd` obyektləri `_ready` vaxtı yaradır. Buna görə 3D görünüş üçün layihəni F5 ilə işə sal. Godot-un Remote paneli işləyən ağacı göstərir.

| Düyün | Modul | Məsuliyyət |
|---|---|---|
| Courtyard | `game/courtyard.gd` | İşıq, divarlar, qapı, döşəmə, meydanın sərhədi, World səhnəsinin seçimi |
| Player | `game/motor.gd` | CharacterBody3D, iki müxtəlif həcm, sürət, sükan, tullanma, minmə, kamera sorğusu |
| ParkedHorse | StaticBody3D | Sahibsiz at. Minəndə görünüş və fiziki iştirak sönür. Düşəndə at son yerdə qalır |
| Guard | CharacterBody3D | Ayaq səviyyəsində kök, radius 0,39 m, hündürlük 1,84 m |
| Hər üç bədənin vizual övladı | `game/costume.gd` | Uyğun GLB-ni seçir. Mövcud olmayan və ya natamam modelin yerinə `rig.gd` işləyir |
| Combat | `game/combat.gd` | AI sorğusu, zərbə anı, qalxan, ox, can və animasiyanın normallaşdırılmış fazası |
| ThirdPerson | Camera3D | Dünyada müstəqil kamera. Atın və döyüşçünün animasiyası kameranı idarə etmir |
| CanvasLayer | `game/hud.gd` | Azərbaycan dilində menyu, sağlamlıq, yay, vaxt, meydan, nəticə |

Düymələr və siçan hadisələri `duel.gd` tərəfindən qəbul edilir. Hər 1/60 saniyədə hərəkət, kameranın təhlükəsiz nöqtəsi, nişan şüası, döyüş kontaktları, `rules.gd` hökmü və vizual poza ardıcıllıqla yenilənir. Fasilədə döyüş saatı, atış və rəqib donur. Pəncərə fokusunu itirəndə oyun fasiləyə keçir və gərilmiş yay ləğv olunur. Yenidən başlama bütün səhnəni yenidən qurur.

## 2. Blender, koordinatlar və World faylları

Blender-də Metric, Unit Scale 1.0 seç. Ölçünü tətbiq et, kök miqyası (1, 1, 1) olsun. Blender-in Z-yuxarı koordinatlarını glTF ixracında +Y Up ilə çevir. Godot-da 1 vahid 1 metr, +Y yuxarı, −Z irəli, +X sağdır. Godot-a idxaldan sonra istiqaməti yoxla. M0 nöqtəsi (x, şimal) üçün dünyadakı nöqtə (x, 0, −şimal) olur. Hərəkət mühərrikdə hesablanır. Klipləri yerində ixrac et, kökdə irəli yerdəyişmə saxlama.

| World komandasının faylı | Tələb |
|---|---|
| `res://assets/rider.glb` | Oyunçu. Node3D kökü ayaqların ortasında, baxış −Z. Zireh və silahlar model paketində olmalıdır |
| `res://assets/enemy.glb` | Qarovulçu. Eyni insan skeleti və klip adları, qırmızı fərqləndirici geyim |
| `res://assets/horse.glb` | At. Kök dırnaqlar arasında, yəhərin mərkəzi (0, 1.60, 0), uzununa ox −Z. Eyni fayl sakit və minilmiş hallarda istifadə edilir |
| `res://world/courtyard.tscn` | Əsas döyüş həyəti. Kök Node3D, birbaşa `Collision` adlı övlad. Öz döşəməsini, statik fizikasını, qala həndəsəsini və meydan nişanını gətirməlidir |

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
| İnsan | `idle`, `walk`, `run`, `jump`, `sword`, `guard`, `bow`, `ride`, `ride_sword`, `ride_guard`, `ride_bow`, `fall`, `mount` |
| At | `idle`, `walk`, `trot`, `gallop`, `jump` |

İki insan modeli eyni 26 sümüklü skelet quruluşuna malikdir. Atın ayrıca 28 sümüklü skeleti var. Silahların görünməsi, üzəngilər və oturaq geyim qatları `Costume.dress` ilə idarə olunur. Qılınc və qalxan zamanı atın `ReinHold` nöqtəsi sol əldən, yayda isə yəhərdən hesablanır.

- Piyada pozasının kökü ayaq altında qalır. Minilmiş pozaların başlanğıcı yəhər səthidir. Adapter 1,60 m hündürlüyü və `Back` sümüyünün dəyişməsini izləyir. Minmə və düşmə eyni 0,7 saniyəlik klipin iki istiqamətidir.
- Zərbə və minmə keçidi 65 ms, digər hərəkətlərdə keçid 95 ms-dir. Qılıncın təması 44% fazasında yoxlanır. Yayın fazası gərilmədən hesablanır. Yıxılma son pozada dayanır.
- `game/rig_motion.gd` içində [Quaternius UAL 1](https://quaternius.com/packs/universalanimationlibrary.html) Standard versiyasından `Walk_Loop` və `Sprint_Loop`, [UAL 2](https://quaternius.com/packs/universalanimationlibrary2.html) Standard versiyasından `Shield_OneShot` və `Idle_Shield_Loop` hərəkətləri üçün nümunələr var. Hər iki mənbə CC0 1.0-dır. Orijinal maneken oyuna daxil edilməyib. Ayaq, çiyin, çanaq və bilək trayektoriyaları oynaqların mövqeyinə uyğunlaşdırılıb.
- Ehtiyat modelin at yerişi, tullanması, süvarinin oturuşu, qılıncı, yayı və yıxılması `game/rig.gd` tərəfindən prosedurla hesablanır. [fdoss001-in at modeli](https://blendswap.com/blend/28627) üçün yükləmə səhifəsi hesaba giriş tələb etdi. Həmin model paketə daxil deyil. Qapıdakı müvəqqəti bürünc medalyon Blender 4.3.2-də yaradılıb və `game/gate_rosette.glb` kimi ixrac olunub.

## 4. Fizika və kamera

Statik daş və döşəmə 1-ci qat, canlılar 2-ci qat, dayanmış at 4-cü maska dəyərindədir. Bunlar bit maskalarıdır, Godot inspektorunda müvafiq qat nömrələri 1, 2, 3-dür. At üstündə şaquli kapsulun radiusu 0,61 m, hündürlüyü 2,92 m-dir. Atın gövdəsinə 2,35 m uzunluqda üfüqi kapsul da əlavə olunur. Atın mərkəzinə 2,35 m-dən yaxınlaş. Düşmək üçün yerdə ol və sürəti 0,8 m/s və aşağıya endir. Keçid boyu maneə, başüstü boşluq və düşmə yeri yoxlanır.

Kamera dayağı yerdən piyada 1,55 m, atda 2,52 m yuxarıdır. Sağ çiyin ofseti 0,53 m-dir. Normal məsafələr 4,10 və 5,28 m, yay çəkiləndə 2,60 m-dir. FOV 61°-dən 46°-yə keçir. Kamera 0,18 m radiuslu kürəni dayaqdan ofset daxil olmaqla son nöqtəyə sürüşdürür və təmasdan 0,045 m qabaqda dayanır. Yaxın kəsmə müstəvisi 0,055 m-dir. Kamera bədənin içinə çox yaxınlaşanda şəxsi model müvəqqəti gizlənir. Ox nişangahın şüasına istiqamətlənir, sonra öz başlanğıcından fiziki trayektoriya ilə uçur. Maneəni kamera ilə görmək onu deşməyə imkan vermir.

## 5. M0 ilə əlaqə və qəbul

[M0 qərarları](../decisions/M0.md) qüvvədədir. 330-cu saniyədən 360-a fasiləsiz tək nəzarət qələbə verir. Son döyüşçünün ölümü dərhal nəticə yaradır, eyni addımda iki itki heç-heçədir. R02 üçün sağ qalanların ən kiçik sabit identifikatoru ilə varis seçimi ayrıca sınaqdadır. Birəbir səhnədə ehtiyat döyüşçü yoxdur. M0-ın 6-ya 6 dəstə əmrləri və Tab keçidi bu birəbir səhnəyə daxil edilməyib.

Piyada sürəti 3,45 m/s, atın adi sürəti 5,9 m/s, çapma 10,5 m/s-dir. Qılıncın baza məsafəsi 1,65 m və ya atda 2,22 m-dir. Zərbədə qarşı tərəfin bədən radiusu da nəzərə alınır. Səkkiz ox, saniyədə 18–28 m başlanğıc sürəti, 9,81 m/s² cazibə və 0,86 s yenidən hazırlıq tətbiq edilir.

**Birləşdirmə yoxlaması.** [README](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/README.md) əmrlərini təmiz idxaldan sonra işə sal. `tests/actors.gd` faktiki GLB yollarını, aktiv klipləri, yəhəri, cilovu, silahları və ehtiyat modellərin gizləndiyini yoxlayır. `tests/transitions.gd` minmə vaxtı hücumu və tullanarkən qələbəni sınayır. Vizual baxış üçün [çəkiliş əmrləri](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/world/README.md) var.

**Performans hədəfi** HP Victus, RTX 3050 Ti 4 GB, 1920×1080-də 60 FPS-dir. Windows cihazında ölçülməyib. İxracı həmin cihazda yerli ekran ayırdetməsində aç, qapı keçidi, çapma, oxatma və yaxın döyüş üçün kadr müddəti və VRAM istifadəsini ölç. 60 Hz fizika addımı, headless sınaqlar və WebGL görüntü yoxlaması FPS nəticəsi vermir.

## 6. AI inteqrasiyası və maneələr

[M1 AI](https://github.com/nhesen/azerbaycan-tarixi-oyunu/commit/f2e5e214ab29d31551be4d1374c89b3c4b79e148) modulunun yerimə və müşahidə məntiqi QA sınaqlarına uyğun yenilənib. Hər qarşılaşmada `Combat.setup` yeni `Opponent` və `GuardSteering` yaradır. Başdan başlama köhnə yaddaşı, marşrutu, oxları və blok təsdiqini təmizləyir. At minə bilən oyunçuya qarşı burada bir piyada qarovulçu oynayır.

| Mərhələ | Səhnədə icra |
|---|---|
| Görmə | `ai/sight.gd` maksimum 22 m, tam 120°, göz səviyyəsi 1,55 m. 1 və 2 maskaları ilə şüanın ilk təması oyunçunun gövdəsi olmalıdır. Döş səviyyəsi piyada 1,14 m, atlı 2,02 m-dir. Dayanmış atın üzərindən görmək mümkündür. At hərəkəti və zərbələri saxlayır. |
| Müşahidə | Hər saniyədə 30-a qədər nümunə, 0,20 s gecikmə və son müşahidədən 1,60 s yaddaş. Yalnız görünən mövqe və əvvəlki addımın pozu ötürülür. Qalxanın qoruduğu tərəf nəzərə alınır. Oyunçunun düymələri, canı və gələcək mövqeyi qərar moduluna verilmir. HUD ayrıca kameradan görünüşü yoxlayır. |
| Qərar | `game/combat.gd` hər fizika addımında bir dəfə `Opponent.tick` çağırır. `ai/duel_brain.gd` hücum, blok, əks-hücum, dövrə vurma, geriçəkilmə və axtarışı seçir. Qalxana dəyən ox və ya qılınc bir addımlıq təsdiq yaradır. Yalnız qarşı tərəfin öz qalxanı bu əks-hücumu işə sala bilər. |
| Hərəkət | `game/guard_steering.gd` yaxın döyüşdə bağlı tərəfi dəyişir. Təkrar uzun hazırlıq görəndə yana addım ata bilir. Zərbə başlayanda istiqamət sabitlənir. Rəqibin gövdəsini addımda bir dəfə `move_and_slide()` hərəkət etdirir. |
| Təmas | Qarovulçu hücuma 0,22, saxladığı zərbəyə 0,12 dözüm sərf edir. Hücumdan kənarda saniyədə 0,26, qalxanı qaldıranda 0,04 bərpa olunur. Qılıncın fazası 0,44-ü keçəndə məsafə, bucaq, hündürlük, maneə və qalxan birlikdə yoxlanır. Animasiyadan əlavə zərər tətbiq olunmur. |

### Marşrut

`game/navigation.gd` son müşahidə edilmiş nöqtəyə düz yol axtarır. Yol bağlıdırsa 0,4 m şəbəkədə səkkiz istiqamətli çəkili A* işə düşür. Hər kənar və qısaldılan yol 0,39 m radiuslu, 1,84 m hündürlüklü kapsulla yoxlanır. Səthlə kiçik kəsişmənin ilişmə yaratmaması üçün üfüqi yoxlama 2 sm yuxarıdan aparılır. Qapı, daş və sahibsiz at 1 və 4 maskalarındadır. Canlılar marşrut hesabına daxil olmur, faktiki hərəkət zamanı onlarla toqquşma qalır.

Bir addımda növbədən ən çox 48 element çıxarılır. Bir axtarışda hədd 6144 xanadır. Uğursuz cəhdin təkrarına 0,5 s fasilə verilir. Düz yol açıldıqda gözləmə dərhal bitir. Hədəf görünməyəndə göstərilən son nöqtə istifadə olunur. Yaddaş bitəndə axtarış və saxlanan yol silinir. Düz meydan üçün nəzərdə tutulub. Çox dar keçid, pilləkən və çoxmərtəbəli ərazi üçün keçid zəmanəti yoxdur.

### Oyun sınağı

Godot 4.8 Stable, Linux x86-64, GodotPhysics3D, `main.tscn`, 60 Hz. `tests/balance_test.gd` klaviatura və siçan hadisələri göndərir. Cədvəl World meydanı ilə konkret ssenarilərin oyun vaxtını göstərir. Bunlar insan oyunçuların qələbə faizi və ya FPS ölçüsü deyil.

| İdarəetmə ssenarisi | Müşahidə |
|---|---|
| Müdaxiləsiz gözləmə | 12,30 s-də məğlubiyyət. İlk zərbə xəbərdarlığından təmasa 25 fizika addımı |
| Hücuma uyğun müdafiə | 8 s-də 3 blok, 140 can qaldı |
| Eyni tərəfdə qaldırılmış qalxan | Qarovulçu atın açıq tərəfindən dolandı. İlk zərbə 8,23 s-də, 12 s sonra oyunçuda 24 can |
| Erkən və fasiləsiz qılınc | Qarovulçu blokdan əks-hücuma keçdi. Oyunçu 4,83 s-də 82 canla qalib gəldi |
| Müdafiə və cavab zərbəsi | 4,45 s-də qələbə, 111 can |
| Yay | Sabit nişanla 2 oxdan 1-i dəydi. İkinci atışda yana addımı izləyəndə 3,17 s-də qələbə |
| Atlı təqib | 3 uğurlu zərbə, rəqibin 2 bloku. 9,70 s-də qələbə, 111 can |
| Divar arxası | Ox daşa dəydi. Tərəflər zərər almadı. Bağlı qapı arxasında iki fərqli gedişin 120 addımında AI-nin mövqeyi və qərarları eyni qaldı |
| Alçaq U formalı maneə | Yalnız sınaqda səhnəyə əlavə edildi. Qarovulçu kənardan dolandı və World meydanında 576-cı addımda bir zərbə endirdi |

`tests/navigation_test.gd` müşahidə vaxtından asılı olmadan marşrutu ayrıca yoxlayır. `tests/pursuit_test.gd` isə eyni oyunda görmə, qərar, maneə və təması birlikdə sınayır. `tests/history_test.py` [QA-002](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/289dcfd8f8d05cdc3bd013bc638856f12f212f88/docs/m1/qa/M1-QA-002/README.md) üçün [piyada kartını](history/README.md) və cədvəllərin 20 kod istinadını yoxlayır.

### Windows paketini təkrarlamaq

Bu qolun bütün `prototype/m1` qovluğunu təmiz yerə köçür və [işəsalma və sınaq əmrlərini](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/README.md) yerinə yetir. Windows x86-64 üçün Godot 4.8 Stable ixrac şablonu və ayrı PCK seçilib. EXE və PCK adlarının eyni olması vacibdir. Sınaq skriptləri və Blender mənbələri icra paketinə daxil edilmir. [World](../../prototype/m1/assets/ASSET_LICENSES.md) və [Game](../../prototype/m1/game/ASSET_LICENSES.md) mənbə qeydlərini, Godot və şrift lisenziyalarını paketdə saxla.
