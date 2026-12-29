# Bakı · Game

M1 | Game | QİSMƏN | 17cb0086df3a825b19121c2337c09f02550a6713 | Yayın buraxılması və silahın sürətli dəyişməsi | Godot 4.8, təmiz idxal, 60 Hz, 16 skript keçdi | game_baki_input 8/11 → 11/11, game_baki_journey 25/25 | Məğlubiyyətdə havada qalan ox, atın sürətinə uyğun göstəriş və K1–K5 yoxlaması açıqdır.

İlk dueldə üç səhv eyni giriş yolunda təkrarlandı. Bir fizika addımında buraxıb yenidən basanda gərilmə 0,500-dən 0,517-yə davam edirdi. Artıq həmin addımda bir ox atılır, 8-dən 7-si qalır. Qılınc üçün basılan düymə yaya qayıdanda ox sərf edirdi. Əks keçiddə artıq qılınc zərbəsi yaranırdı. İndi `duel.gd` basma anını ayrıca saxlayır və silah dəyişikliyini son seçimlə tutuşdurur. Ləğvdən sonra hər iki buraxma ardıcıllığında 8 ox qalır.

`prototype/m1` daxilində `godot --headless --path . --fixed-fps 60 --script res://tests/game_baki_journey.gd` ilə klaviatura və siçan hadisələrini təkrarla. Piyada hərəkət, minmə, tağ, təhlükəsiz eniş, blok, qılınc, yay, havadakı oxla fasilə, qələbə və ikinci başlanğıc eyni səhnə axınındadır. Sürətli keçidlər üçün `game_baki_input.gd` işlət. Bunlar fizika sınaqlarıdır. Cihaz performansı ölçülməyib.

[Godot 4.8 Input](https://docs.godotengine.org/en/4.8/classes/class_input.html#class-input-method-is-action-just-released) və [rəsmi platformer nümunəsi](https://github.com/godotengine/godot-demo-projects/blob/master/2d/platformer/player/player.gd) basma anını davamlı vəziyyətdən ayırmağa istinad oldu. Kod və resurs köçürülməyib.

M1 | Game | QİSMƏN | 7e9c4e525b26b5e731651abf06a0a99d951b3df8 | Nəticə müəyyənləşəndə uçuşda qalan oxlar silinir | game_baki_result 7/8 → 8/8, təsirlənən 10 skript keçdi | Son hücumda yuxarı atış, Esc ilə 100 addım fasilə, davam və məğlubiyyət | Minik göstərişi və K1–K5 üzrə görüntü yoxlaması qalır.

`game_baki_result.gd` sınağında 733-cü addımda uçan ox fasilədə eyni yerdə qalır, davam edəndə hərəkət edir. 738-ci addımdakı məğlubiyyətdən 180 addım sonra əvvəlcə görünən ox qalırdı. İndi nəticə ilə eyni addımda aktiv ox sayı sıfırdır, qalan sursat 7-dir. Təkrar başlananda 8 ox və tam can bərpa olunur. Qələbə sınağında da fasilə, həqiqi təmas və təkrar başlanğıc işləyir.

M1 | Game | HAZIR | 66231d30259aeb94653c9cdc50a4ea544b41f8d2 | Minmə və enmə zamanı ikinci F eyni keçidi geri çevirmir. Göstəriş yalnız mümkün enişdə görünür | game_baki_mount 9/13 → 13/13, game_baki_journey 25/28 → 28/28 | 23 skript, check_entry, check_approach, scene_memory və capture_battle | Windows və hədəf GPU ölçülməyib. Arxa divar, şəhərin dərinliyi və enişdə yaxın plan M2 üçün açıqdır.

İki F arasında 8 fizika addımı saxla. Əvvəl bədən 1,32 m yer dəyişdiyi halda görünən süvari yalnız 0,037 m və ya 0,068 m hərəkət edirdi. İndi keçid fazası 0,190-dan 0,214-ə davam edir, əlavə sıçrayış 0,000 m-dir. Hər addımda bir at görünür. Keçid bitəndə F yenə işləyir.

Əvvəl 8,08 m/s sürətdə eniş təklif edilirdi. İndi atın yerdə olması, 0,8 m/s həddi, eniş yeri və hərəkətin başa çatması nəzərə alınır. F basılanda yer yenidən yoxlanır. Minikdə göstəriş silah panelinin üstünə keçir. Atın arxa ayaqlarının altındakı zolaq boş qalır.

Təmiz idxaldan sonra əsas marşrutda tağdan 148-ci addımda keçildi, 213-cü addımda eniş təsdiqləndi. 413-də blok, 428-də qılınc təması, 553-də atış, 555-də ox təması, 619-da qələbə oldu. Son can 82/0, sursat 7, yeni başlanğıcda 140/94 və 8. [World marşrutu](../../../prototype/m1/world/check_entry.gd) 251-ci addımda keçid, 483-də qələbə və 0 xəta verdi. [AI səhnəsi](../../../prototype/m1/ai/tests/scene_memory.gd) 11/11 keçdi.

[K1–K5 bazası](../../../prototype/m1/world/proof/entry_17cb.jpg) ilə [yenilənmiş tağ](../../../prototype/m1/world/proof/portal.jpg) ayrıdır. K1-də yol aydın görünür, ancaq sədd damların altını örtür. K2-də əvvəlki mərkəzi qeyd dırnaqların üstünə düşür. K3–K4-də yaxın daş və tağ seçilir. Enəndə kamera zirehə çox yaxınlaşır. K5-də süvari ilə qarovulçunun silahları bəzi bucaqlarda üst-üstə düşür. Standart 24 Hz döyüş təkrarında mövqe, zərbələr və nəticə ilkin gedişlə eynidir. Bu, texniki M1 yoxlamasıdır. Bədii qəbul açıqdır.

K2-də eyni bucaqdan əvvəl və sonra çəkiliş üçün `374aadcc` nüsxəsinin tağı, eyni 24 Hz girişləri və 1280×720 WebGL görüntüsü işlədildi. `capture_battle.gd` gedişinin 7-ci kadrında kamera (−0,962, 2,917, 11,219) m-dir. Yalnız ilkin menyu gözləməsi qısaldıldı. Mərkəzi yazı əvvəllər həm atın arxa ayaqlarını, həm də çəkmələri örtürdü. Yeni sağ və sol ayaq sahəsi açıqdır. Yeni yol səthindən sonra fizika və səhnə yoxlamaları təkrar keçdi. Şəkillər masaüstü videokart ölçüsü deyil.

M2 | Game | QİSMƏN | ba8a24dd7aca530454c4557ef248a5802d9a1735 | Giriş və ilk idarə olunan kadr eyni üçüncü şəxs kamerasını işlədir | game_baki_entry 6/11 → 11/11, 19 skript keçdi | Enter keçidi 4,467 m və 52,89° əvəzinə 0,012 m və 0°, hər iki tərəfdə 61° baxış sahəsi | Tağda eniş zamanı kameranın yaxınlaşması və arxa şəhərin görünüşü açıqdır.

`game/courtyard.gd` aktiv `world/courtyard.tscn` səhnəsini götürür. K1-də əvvəl yandan görünən süvari və at ekranın ortasında idi, tağ sağdan kəsilirdi. Eyni 1280×720 çəkilişdə indi at soldadır, giriş və qarovulçu ilk andan görünür. Məqsəd başlığın altına keçdiyi üçün aşağı panel çəkmələri örtmür. Qapının ekran yerdəyişməsi 0,941 ekran hündürlüyündən 0,001-ə endi. Birinci addımda idarə açılır. Yaxın daş və tağ seçilir, arxa sədd şəhərin aşağı hissəsini hələ örtür. [Giriş sınağı](../../../prototype/m1/tests/game_baki_entry.gd) siçan və irəli hərəkətin gecikmədiyini də yoxlayır.

M2 | Game | HAZIR | 888f73b3265028c2beaeb41d197d73c12767b9b1 | F zamanı baxış yəhərdən 0,40 saniyədə keçir. Aşağı mövqeyi qarovulçu və ya daş bağlayırsa yuxarı və yan mövqelər toqquşma ilə yoxlanır | Təmiz idxal, 25/25 skript, check_entry, check_baki, view_terraces və AI səhnəsi keçdi | [Tağdan üç keçid və sağ kənar](../../../prototype/m1/tests/game_baki_gate.gd) | Bədii təsdiq və Windows sınağı açıqdır.

[World-un enişi](WORLD.md#enmənin-təkrarı) ilə eyni 60 Hz gedişdə 251-ci addımda W və Shift buraxılır, 272-də F basılır. Dəbilqə sümüyünün mərkəzi əvvəl 49 ölçüdən 16-da, indi 0-da kadrdan çıxdı. Keçiddə ən böyük kamera addımı 5,291 m-dən 0,194 m-ə endi. 621 addımda obyektiv maneədən keçmədi, qəhrəman gizlənmədi. İkinci tərəfdə məsafə 1,005 m-dən 4,356 m-ə qalxdı. Qaçış, geri çıxış, yenidən giriş, qa_camera_guard və camera_clearance keçdi. Duel 483-cü addımda 53/0 hesabı ilə bitdi, təkrar başlandı. 24 Hz standart döyüş izi dəyişmədi.

K1, K3 və K4 üçün [şəhər və yan baxış](../../../prototype/m1/world/proof/passage.jpg), [tarixi izah](../history/BAKI_KADR.md) və 1920×1080 WebGL oyun kadrları tutuşduruldu. K1-də HUD-suz tək tağ və dairəvi bürclər, K3-də örtülü piştaxta və həyət qapısı, K4-də yolun döngəsi arxasında pilləli damlar ayrılır. İlk əlamətin tarixi əsası var, ticarət yeri ehtimaldır, damların yerləşməsi bədii seçimdir. Yaxın daş uzaq damlardan tez keçir. Kölgədə qılınc seçilir. WebGL-də qarovulçu ilə qarşılaşma fərqləndiyi üçün at sağda dayanır. Həmin gedişin eyni 1280×720 ölçülü 290-cı addımında əvvəl zireh ekranın solunu tuturdu, indi süvari, at və qarovulçu eyni kadrdadır. Bu ölçü bütün kamera bucaqlarına zəmanət vermir.

M3 | Game | QİSMƏN | 31ffbf07b8074d5ed88d8c5ffb6f65869fa94f55 | Eyni fizika addımında Esc fasiləni qoruyur. Sonrakı ayrıca Space yenə oyuna qaytarır | [game_baki_conflicts](../../../prototype/m1/tests/game_baki_conflicts.gd) 13/15 → 15/15, təsirlənən 10 skript keçdi | Esc əvvəl gələndə dörd addımda vaxt +4, qılınc fazası 0,121 idi. İndi hər iki sırada +0 və 0 | K2 yerişi və təmaslar açıqdır.

F, Space və hücum birgə gələndə yalnız minmə başladı. Hər addımda bir at göründü. Dörd tərəf bağlananda “Enmək üçün boş yer yoxdur” göründü. Sol tərəf açılandan sonra yeni F ilə süvari soldan endi, at yerində qaldı.
