# Qala qapısı · M1 üzrə ikinci QA rəyi

**Qəbul verilmədi.** Son Game mənbəyində və AI paketində qarovulçu sınağı keçdi. PM qoluna həmin düzəliş hələ çatmayıb. Qala oyunda işləyir. Atın və süvarinin nümayişi ilə döyüş səhnəsi hələ fərqli modellərdən istifadə edir. Gözəl model kadrı hazır döyüşün necə görünəcəyini göstərmir.

[Qəbul meyarları](../README.md) · [Vizual sübut və müqayisə](ART.md) · [Skriptlər və işəsalma](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/tests/QA_R02.md) · [Paketlərin SHA-256 siyahısı](SHA256SUMS.txt)

| Yeni tapıntılar | Say | Növbəti iş |
|---|---:|---|
| P0 | 0 | Yoxlanmış əhatədə rast gəlinmədi. Windows açılışı barədə hökm yoxdur. |
| P1 | 4 | 003–004 modellər və rəqib inteqrasiyası, 005 nal sürüşməsi, 006 oxun ləğvi |
| P2 | 5 | 007 tağdan keçən ox, 008 kamera, 009 yamac, [010–011 yaxın plan və quyruq](ART.md) |
| P3 | 3 | [012 qala və bitki təkrarı](ART.md), 013 ölü rəqibin müşahidələri, 014 resurs qeydiyyatı |

Əvvəlki 001 və 002 bu saya daxil edilməyib. 003 və 004 əvvəlcədən bildirilmiş natamam işlərdir. Qəbul üçün vacib olduqlarından onları ayrıca izləyirəm. Qalan qeydlərdə müşahidə, rəssam rəyi və lokal düzəliş təcrübəsi ayrılıb.

## Sınaq sərhədi və nəticələr

29 dekabr 2026 · Linux x86-64 · Godot 4.8.stable.official.6b1d9928d · GDScript. Aşağıdakı qısaltmalar bütün kartlara aiddir. Qolları dəyişmədən SHA üzrə ayrılmış nüsxələrdə işlədim.

| Mənbə | Dəqiq commit | Müstəqil nəticə |
|---|---|---|
| Game | [38275cc3c1425c6ad3ee126e98fed5f5f99f2bca](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/38275cc3c1425c6ad3ee126e98fed5f5f99f2bca/prototype/m1) | Təmiz idxal, [hərəkət 27/27, döyüş 33/33, səhnə 54/54, skelet 2295 yoxlamada 0 xəta](stock.txt). İki əlavə sınaq qaldı. |
| World | [ed54ec75464ad88689f40675c22dcfc45bf3dc66](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/ed54ec75464ad88689f40675c22dcfc45bf3dc66/prototype/m1) | Təmiz idxal, [17/17](stock.txt). Yəhərin bağlanma nöqtəsi izlənir. Dönmə sınağı qaldı. |
| AI | [f2e5e214ab29d31551be4d1374c89b3c4b79e148](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/f2e5e214ab29d31551be4d1374c89b3c4b79e148/prototype/m1/ai) | [76/76](ai.txt) həm GodotPhysics3D, həm Jolt Physics. Toxum 1478, 1024 cüt, 214 920 addım cütündə gizli məlumat dəyişəndə fərq 0. Ayrı modulda əlavə iki sınaq hər iki mühərrikdə qaldı. |
| PM | [fc7010e30968d653f442efc81607f8ede25157f9](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/fc7010e30968d653f442efc81607f8ede25157f9/prototype/m1) | `eeaafef00e1a533925f4355405af9e9c8ff7d54c` üzərinə 91 fayl. Bayt müqayisəsi Game 47, World 21, AI 14, əvvəlki QA 9. Təmiz idxal keçdi. Əlavə iki inteqrasiya sınağı qaldı. |
| Game 2 | [d3850f98fb0d228a4477114d01e301a765a24cba](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/d3850f98fb0d228a4477114d01e301a765a24cba/prototype/m1) | Yoxlama zamanı gəldi. Təmiz idxal və [dəyişmiş dəstlər 147/147](game2.txt). Döyüş 38, səhnə 54, marşrut 12, təqib 16, balans 27. Eyni AI dəsti təkrar sayılmadı. |

**Sonrakı təhvil hökmü.** Game 2-də 004 və əvvəlki 002 düzəlib, PM-in yuxarıdakı versiyasında hər ikisi açıqdır. Game 2 üçün üç P1 qalır (003, 005, 006). Qapıdakı ox, yay və kamera problemləri [AI paketinin özündə](pck.txt) də təkrarlandı. 20 tarix kodu təkrarsız həll olunur. Piyada kartında R2, Z2 və B1–B3 uyğun sətirlərə çıxır. Bu yoxlama mənbə iddialarını başdan qiymətləndirmir.

Başsız icrada oyun pəncərəsi yaranmır. PNG-lər müvafiq xam çıxışın mətn pəncərəsindən çəkilib. Onlardan ekrandakı görünüş və ya FPS barədə nəticə çıxarmıram. [Yerli nəzarətlər](controls.txt) yalnız səbəb fərziyyəsini yoxlayır. Heç biri agentin işlək düzəliş SHA-sı sayılmır. Nəticələrdə ayrıca qeyd edilmədikdə hər ssenari və nəzarət hər göstərilən mühitdə bir dəfə aparılıb.

## P1 · Nümayişə mane olan məsələlər

### M1-QA-003 · At və süvari döyüşdə əvəzlənmir

**PM · Game + World · T01, V03, V08.** [Model seçimi](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/fc7010e30968d653f442efc81607f8ede25157f9/prototype/m1/game/costume.gd#L3-L50) · [ekran](binding.png) · [jurnal](binding.txt).

1. PM layihəsini boş keşlə idxal et. `main.tscn`-də oyuna başla, F ilə min, 110 fizika addımı gözlə.
2. `Courtyard` altındakı səhnə yolunu, `Collision` düyününü və `own`, `parked`, `opponent` animasiya obyektlərini oxu.

**Fakt.** Həyət və minmə işləyir. Oyunçu, minilmiş at, boş at və keşikçi üçün dörd animasiya obyekti də `null`-dır. Ehtiyat süvari və atın görünüş bayrağı aktivdir. Yerli birləşmə ilə PM nüsxəsinin jurnalları eynidir. Game 2 PCK-da `horse.glb` və `rider.glb` resursları ümumiyyətlə yoxdur. [Paket jurnalı](pck.png). Bu, GLB idxal xətası kimi qeydə alınmır.

**Səbəb** Game `assets/characters/{player,enemy}.glb` və `assets/horse/horse.glb`, skelet, 12 insan və 4 at klipi gözləyir. World `assets/rider.glb` və `assets/horse.glb` verir. Süvari altı tordan ibarətdir, skeleti və klipləri yoxdur. Atın yalnız `Qizili_Idle` və `Qizili_Walk` klipləri var. Game yəhəri sabit 1,49 m götürür. World başlanğıcda 1,60 m və `Back` hərəkətini tətbiq edir. Aradakı 11 sm müqavilə fərqidir, müşahidə olunmuş bədən kəsişməsi deyil.

**Düzəliş və qəbul.** PM bir fayl və klip cədvəli təsdiqləsin. World hərəkətli piyada, keşikçi və minik pozalarını versin. Game oturacağı `Back` sümüyünün dəyişməsinə bağlasın. Təkcə faylın adını dəyişmək kifayət etmir. Yeni paketdə faktiki model yolları, aktiv kliplər və ehtiyat modelin sönməsi jurnalda görünməlidir. F ilə minmə, düşmə, dönüş, qılınc, yay və blokda K1–K3 real oyun kadrları, fasiləsiz hərəkət və təmas şərtləri tələb olunur.

### M1-QA-004 · Döyüşdə ayrıca AI moduluna idarə verilməyib

**PM · Game + AI · T04.** [Döyüş qərarı](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/fc7010e30968d653f442efc81607f8ede25157f9/prototype/m1/game/combat.gd#L158-L199) · [ekran](binding.png) · [jurnal](binding.txt).

1. 003-dəki eyni icrada qarovulçunun başlanğıc və son mövqeyini, `enemy_aware` və `ai/opponent.gd` resursunu oxu.
2. `duel.gd:238 → combat.gd:102 → _advance_enemy` çağırışlarını izlə.

Qarovulçu hədəfi görüb 1,208 m hərəkət edib. `opponent.gd` mövcuddur, keşdə yoxdur. Qərarı `combat.gd` verir. Keş təkbaşına sübut sayılmır. Mənbədə bunun üçün ayrıca 22 m müşahidə və 3,5 s yaddaş var. AI modulunun 120° baxışı, 250 ms standart gecikməsi və 1,6 s yaddaşı döyüşdə təsdiqlənməyib.

**Game 2 üzrə düzəliş təsdiqləndi.** [Yeni adapter](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/d3850f98fb0d228a4477114d01e301a765a24cba/prototype/m1/game/combat.gd#L181-L210) `Opponent`-i real döyüşdə çağırır. [Ekran](guard2.png) · [mənbə](guard2.txt) · [PCK](pck.txt) · [mənfi nəzarət](guard-control.txt). Yeni səhnədə qarovulçu əvvəl oyunçunu görmədən qapıya 5 × 4,4 × 0,2 m maneə qoy. A-da oyunçu x=−0,47 m, B-də x=+0,70 m və qalxan aktivdir. C-də A-nı götür və 90-cı addımda divarı sil. Üç iz ilk 90 addımda eynidir. C-də görmə və qərar 102-ci addımda, ilk zərər 429-da gəldi, 140 → 111. AI ilə oyun saatı arasında ölçülən fərq 0. Bu versiya gecikməni 200 ms seçir. Yalnız yerli nəzarətdə görmə maskasından divar silinəndə 12-ci addımda divar arxasından gördü, yoxlama dörd xəta tapdı. Bu sınaq bütün gizli məlumat hallarını əhatə etmir.

**PM üçün düzəliş və qəbul.** Hər rəqib üçün bir `Opponent` saxla, hər fizika addımında bir dəfə `tick` çağır. Game məsafəni, zərəri və vaxtı özü təsdiqləsin. Köhnə paralel qərarı söndür. Qapı arxasında iki gizli trayektoriya üçün qərar izi eyni qalmalı, açılan qapıdan sonra qanuni reaksiyanın gecikməsi görünməli, bir zərbəyə bir zərər düşməlidir. Skripti sadəcə əvvəlcədən yükləmək və ya ayrıca 76 sınağı keçirmək bu kartı bağlamır.

### M1-QA-005 · Yerində dönərkən ön nallar 28,7 sm sürüşür

**World · V03, V08.** [Dönmə](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/ed54ec75464ad88689f40675c22dcfc45bf3dc66/prototype/m1/world/mounted_review.gd#L307-L321) · [ekran](turn.png) · [jurnal](turn.txt).

1. `mounted_review.tscn` baxışında W basmadan yarım saniyə gözlə. Sonra A-nı 0,50 s, ardınca D-ni 0,50 s saxla.
2. Hər 1/120 s-də nalın alt səthindən seçilmiş nöqtəni yolun üçbucaq toruna görə ölç. Dönmə ±0,55 rad-dır.

Hər iki ön nal hər istiqamətdə yola −3,0…−2,2 mm yaxınlıqda qalır, üfüqi sürüşmə 28,7 sm-dir. Dörd halın hamısı 3 sm həddini aşır. Girişsiz 0 sm. Arxa nallar tam intervalda təmasda sayılmadı. Bu ölçü ayrıca nümayişə aiddir. Ssenarinin videoya düşdüyü iddia edilmir.

**Düzəliş və qəbul.** Sürət sıfır olanda dayanma pozası saxlanır, kök yenə dönür. Dönmə addımında dayaq nalını yerə bağla, yalnız qaldırılan ayağı yeni istiqamətə köçür. Dönməni bağlayan yerli nəzarətdə sürüşmə 0 oldu. Bu üsul sükanı itirdiyi üçün qəbul edilmir. A/D işləyərkən hər dayaq fazasında ≤3 sm, dayanma və irəliləmə arasında fasiləsiz keçid və yandan video tələb olunur.

### M1-QA-006 · Sağ düymə ilə ləğv edilmiş ox atılır

**Game · T03.** [Giriş](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/38275cc3c1425c6ad3ee126e98fed5f5f99f2bca/prototype/m1/game/duel.gd#L152-L160) · [ekran](qa_bow_cancel.png) · [jurnal](qa_bow_cancel.txt).

1. Enter, 2, beş addım gözlə. Sol düyməni 30 addım saxla. Sol basılı ikən sağı da dörd addım saxla.
2. Əvvəl sağı, altı addım sonra solu burax. 60 Hz-də ox hadisəsini və ehtiyatı oxu.

`README.md` və paketdəki `OXU.txt` ləğv zamanı oxun sərf olunmamasını bildirir. Həm ilkin Game, həm də Game 2 və ikinci PCK üçün gərilmə 0,5 → 0 → 0,1 olur. Bir atış, 8 → 7 ox. Əvvəl sol buraxılanda 8 → 8, atış yoxdur. Hər iki halda sonrakı yeni klik işləyir.

**Düzəliş və qəbul.** Sağ klik `_latched`-i silir, `_attack` qalır. `combat.gd:87–101` yenidən yayı çəkir. Yay ləğvində aktiv sol düymə niyyətini də sil, təzə basma gələnədək təkrar başlatma. Yerli nüsxədə hər iki sıra 8 → 8, təzə klik 8 → 7 verdi. Yeni SHA-da eyni nəticə və qılınc blokunun saxlanması tələb olunur.

## P2 · Konkret vəziyyətdə təkrarlanan xətalar

### M1-QA-007 · Ox tağın daş hissəsindən keçir

**World + Game · PM və Game 2 PCK · T02, T03.** [Daşın toqquşma səthi](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/fc7010e30968d653f442efc81607f8ede25157f9/prototype/m1/world/assemble_yard.gd#L90-L101) · [ekran](arrow.png) · [ölçü](gate.txt) · [atış](arrow.txt) · [PCK](pck.txt).

1. Passiv həyəti və `combat.gd`-ni yüklə. Görünən qapı torunun surətini oyunun sorğusuna daxil olmayan 8-ci maska dəyərində saxla. X oxunda 1 sm addımla, z=+2,5-dən −2,5 m-ə qədər torla fizikanın sərhədlərini tutuşdur.
2. Ayaqüstü tam gərilmiş yayı (x, 0, 7) mövqeyindən (x, 3,55, 0) nöqtəsinə yönəlt. X üçün 0, 1,8, 1,4 və −1,4 m götür. `_shoot` və `_fly` ilə hər 1/60 s-də faktiki ox addımını üçbucaqlarla tutuşdur. Bu, birbaşa ballistika sınağıdır, siçanla nişanalma yoxlaması deyil.

Mərkəzdə ox keçir, x=1,8-də divar saxlayır. ±1,4-də ox təxminən 3,29 m hündürlükdə daş torunu kəsir, `stone` gəlmir, z<−2 m olur. 3,5 m hündürlükdə mərkəzdən görünən daşa ilk toxunuş 1,07 m, toqquşma qutusuna 1,61 m-dir. Düzbucaqlı boşluq tağı izləmir. Yuxarı yan hissələrdə təkrarlanır. Oyunçunun divardan keçdiyi barədə nəticə çıxarmıram.

**Düzəliş və qəbul.** Hər tərəfə tağın aşağı kənarına uyğun sadələşdirilmiş qabarıq forma əlavə et. Yerli nəzarətdə iki forma ilə səhv keçid 2 → 0 oldu. Mərkəz açıq, divar bağlı qaldı. Yeni ixracda hər iki yan atış daşa dəyməli, qapı mərkəzi piyada və at üçün açıq qalmalı, nişan və kamera da eyni sərhədi görməlidir.

### M1-QA-008 · Kamera qarovulçunun toqquşma həcminə girir

**Game və Game 2 · V08, T02.** [Kamera](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/d3850f98fb0d228a4477114d01e301a765a24cba/prototype/m1/game/motor.gd#L179-L196) · [ilkin ekran](qa_camera_guard.png) · [yeni ekran](camera2.png) · [ilkin jurnal](qa_camera_guard.txt) · [yeni jurnal](camera2.txt).

1. Oyuna gir, yerindən tərpənmə. Siçanla kamera meylini 0-a, üfüqi bucağını 2,9808 rad-a gətir. Skriptdə on dəfə −124,2 piksel üfüqi giriş verilir.
2. 338 fizika addımında kamera mərkəzinin qarovulçunun kapsulunda olub-olmadığını ölç. Üfüqi bucaq 0 ilə nəzarət et.

İlkin Game-də 14/338, ən yaxın üfüqi məsafə 2,9 sm. Game 2 və onun PCK-sında 15/338, 242-ci addımda 0,9 sm. Nəzarətdə hər dəfə 0/338. Bu, fiziki kəsişmədir. Ekranda üzün nə qədər kəsildiyi açıqdır.

**Düzəliş və qəbul.** Kamera sorğusu 1 və 4 maskalarını yoxlayır. Oyunçunu istisna saxlayıb 2-ni də əlavə et. İlkin Game-in yerli nəzarətində hər iki bucaqda 0/338 alındı. Yeni SHA-da eyni iki bucaq, arxa divar, minik, yaxın döyüş və kameranın geri açılması zamanı kəsişmə və qəfil sıçrayış olmamalıdır.

### M1-QA-009 · Keçilə bilən 5° yamac rəqibi dayandırır

**AI + Game 2 · T02, T04.** [Yerli yayınma](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/f2e5e214ab29d31551be4d1374c89b3c4b79e148/prototype/m1/ai/steering.gd#L8-L25) · [AI ekranı](slope.png) · [AI jurnalı](slope.txt) · [Game adapteri](host-slope.png) · [jurnal](host-slope.txt).

1. Qutu gövdəli botu z=2 m, hədəfi z=−6 m qoy. z=0-dan 5° qalxan səth qur. 60 Hz-də 300 addım ver.
2. Düz səthdə AI, yamacda 3,1 m/s sabit irəli sürət və yamacda AI seçimi ilə yoxla.

Düz səthdə 162-ci, sürət nəzarətində 117-ci addımda hücum istəyi gəlir. AI qolunda hər iki fizika mühərrikində yamacda 285 görünən addım, 269 yayınma, sıfır hücum. Game 2-nin `GuardSteering` adapterini qoşan ayrıca GodotPhysics3D sınağında 285 yayınma, son z=2 m, sıfır hücum. Bu, sintetik yamacdır. Hazır düzləşdirilmiş həyətin özündə ilişmə hökmü vermir.

**Düzəliş və qəbul.** `test_move` təmasında normalı `up_direction` və `floor_max_angle` ilə tutuşdur, yerişə uyğun qalıq hərəkəti səthə proyeksiya et. Divar və uçurum üçün ayrıca yoxlamanı saxla. Tək AI-nin yerli nüsxəsində bu üsulla 164-cü addımda hücum istəyi gəldi. Game-də marşrut seçicisi də yoxlanmalıdır. Yeni SHA-da düz səth və ±5° yamac 300 addım içində keçilməli, bağlı divar və kənar nəzarətləri pozulmamalıdır.

[010 və 011 üçün rəssam qeydləri, 012 üçün mühit qiymətləndirməsi](ART.md)

## P3 · Məhdud təsirli qeydlər

### M1-QA-013 · Canı sıfır olan ayrıca rəqib hədəfi yenidən oxuyur

**AI · T04.** [Müşahidə sırası](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/f2e5e214ab29d31551be4d1374c89b3c4b79e148/prototype/m1/ai/opponent.gd#L16-L26) · [ekran](pose_rate.png) · [jurnal](pose_rate.txt).

1. Hər hal üçün təzə rəqib yarat, hədəfi 5 m qarşıya qoy, poza funksiyasına sayğac qoş.
2. 60 Hz-də 60 dəfə `tick` çağır. Görünən, gizli və müşahidəçinin əvvəldən canı 0 olan halları müqayisə et.

Hər iki fizika mühərrikində 30, 0, 60 çağırış. Can yoxlaması müşahidədən sonra işləyir. Yaddaş saatı irəliləmədikdə `due()` açıq qalır. Game 2 `combat.gd:86` ölümü əvvəl yoxladığından bu yol adi döyüşdə bağlanır. Gizli məlumat sızıntısı və ölçülmüş FPS itkisi aşkar edilməyib.

**Düzəliş və qəbul.** Canı olmayan müşahidəçi üçün nümunə götürmə. Yerli nəzarət 30/0/0 verdi. Skript 30 həddinin aşılmasını rədd edir. Bağlamaq üçün ölü halda dəqiq 0 da tələb olunur.

### M1-QA-014 · Game resurs siyahısı ayrıca verilməyib

**Game · T06.** [Ekran](licenses.png) · [fayllar](licenses.txt) · [Game qeydi](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/38275cc3c1425c6ad3ee126e98fed5f5f99f2bca/docs/m1/INTEGRATION.md#L55-L61).

1. Game nüsxəsində `git ls-files '*ASSET_LICENSES.md'` və `git ls-files prototype/m1/game prototype/m1/ui` nəticələrini tutuşdur.
2. `INTEGRATION.md` ilə ZIP-dəki `Notices` siyahısına bax.

Hərəkət nümunələri və şriftlər sənədləşdirilib. Game resursları üçün ortaq qaydanın tələb etdiyi ayrıca siyahı yoxdur. World siyahısı həmin animasiya mənbələrini əhatə etmir. Bu, izlənmə çatışmazlığıdır. Hüquq pozuntusu sübutu tapılmayıb.

**Düzəliş və qəbul.** `game/ASSET_LICENSES.md` altında müvəqqəti fiqurları, `rig_motion.gd` kliplərini, şriftləri və varsa digər daxil edilmiş materialları yol, müəllif, versiya, dəyişiklik, açıq yayım və paket şərtləri ilə bağla. Hər paket resursunun sətir və lisenziya qarşılığı olmalıdır.

## Paket, hüquqlar və performans

- Hər iki Windows ZIP-i `unzip -t` yoxlamasından keçdi. Hər iki EXE PE32+ x86-64-dür. `OXU.txt` ilkin Game və Game 2 SHA-larına, ikinci paket əlavə olaraq World-a yönəldir. Bu, tam yığımın bayt səviyyəsində təkrarlandığını təsdiqləmir.
- Hər iki arxivdə Godot, üçüncü tərəflər, Noto OFL və Quaternius bildirişləri var. Birinci paketdəki OFL faylı Game-dəki ilə, ikincidə World qeydi həmin World SHA-sı ilə bayt-bayt eynidir. [Poly Haven](https://polyhaven.com/license) resursları, [MakeHuman C və D](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md#c-the-license-for-the-bundled-assets) daxil edilmiş model məlumatları və [Quaternius UAL 1](https://quaternius.com/packs/universalanimationlibrary.html) və [UAL 2](https://quaternius.com/packs/universalanimationlibrary2.html) üçün göstərilən CC0 şərtləri mənbələrlə uyğun gəlir. [Godot](https://godotengine.org/license/) və [OFL](https://openfontlicense.org/open-font-license-official-text/) bildirişlərini saxla. Bu yoxlama hər torun müəllifliyini və bütün ilkin teksturaların mənşəyini ayrıca təsdiqləmir.
- World arxivində 21 fayl SHA-dakı qarşılığı ilə eynidir, `project.godot` üçün `world/project.godot.example` götürüldü. Manifestdə 24 giriş var. `sky.hdr` həşi uyğun gəldi. Çevrilmiş bütün teksturalar üçün ilkin mənbədən yenidən yığım aparılmayıb.
- Hər iki PCK Linux Godot 4.8 başsız rejimində 15 addımdan sonra kod 0 ilə bağlandı. İlk paket üçün `timeout 20 godot`, ikinci üçün `timeout 30 godot` prosesləri üçün `RUSAGE_CHILDREN.ru_maxrss` ölçüldü. İlk PCK 100 844 KiB, AI PCK 196 980 KiB. Bunlar qısa açılış zamanı Linux prosesinin pik rezident yaddaşıdır. İkinci paketdə həm mühit, həm məntiq dəyişib. Fərqi AI-yə aid etmək olmaz.
- **Açıq** · Windows EXE-nin real açılışı, fokus, təkrar start, V1080/V900 FPS, frame time p95/p99, CPU/GPU vaxtı, Windows işçi dəsti, VRAM büdcəsi, davamlı yük, K1–K3 və kamera hərəkətinin ekrandakı nəticəsi. X serveri ekran aça bilmədi. Fiziki RTX 3050 Ti 4 GB və Windows yoxdur. Nümayiş videosunun 24 kadr/s yazılması, 60 Hz simulyasiya və başsız sınaqlar performans ölçüsü vermir.
