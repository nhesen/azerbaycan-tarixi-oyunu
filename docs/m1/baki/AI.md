# Bakı · AI və tarix

M1 | AI | HAZIR | 4870bc392900f08d804d0e91efa84c49135ac3c0 | Məğlub qarovulçunun müşahidələri silinir | GodotPhysics3D 81/81, Jolt 81/81, əsas səhnə 11/11, tarix 20/20 | [Modul](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/ai/tests/run.gd) · [Səhnə](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/ai/tests/scene_memory.gd) | Ortaq M1 üzrə [Game](GAME.md) minik göstərişini hələ açıq saxlayır. [World](WORLD.md) K1–K5 bazasını təqdim edib.

## Yaddaş və görünmə

**Təkrar.** Hədəf 1,5 m qabaqda ikən 60 Hz-də 12 addım gözlə. Qarovulçunun canını sıfırla, hədəfi gizlət, eyni obyektləri yenidən işlət. Hər iki mühərrikdə əvvəl altı gecikmiş müşahidə qalırdı. Növbəti ilk əmr `attack` idi. Beş yeni yoxlamanın üçü pozulurdu. İndi [Opponent.tick](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/ai/opponent.gd) müşahidəni məğlubiyyət anında bir dəfə silir. 24 gizli addımda hücum yoxdur. Görünən hazırlığa 12 addımdan sonra qalxanla cavab verir. Hədəfi dəyişəndə əvvəlki zərbənin daşınmaması da yoxlanır.

**Oyundakı sərhəd.** Eyni obyekti təkrar işlətmək modul sınağıdır. [Combat.tick](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/game/combat.gd) məğlubiyyətdən sonra dayanır. [Duel.menu](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/game/duel.gd) nəticə ekranında Enter ilə səhnəni yenidən yükləyir. Adi yenidən başlamada köhnə məlumat sızması müşahidə edilmədi. Hərəkət, zərər, nəticə və balans dəyişməyib.

**Real iz.** `Combat.setup` piyada qarovulçu üçün 22 m, 120° görmə sahəsi, 0,20 s gecikmə və `GuardSteering` seçir. Modulun standartları 24 m və 0,25 s-dir. `_visible_pose` yalnız şüa oyunçuya çatanda çağırılır. 60 addımda canlı görünən hədəf üçün 30, örtük və ölü müşahidəçi üçün 0 oxuma. Sahibsiz at baxışı bağlamır. Hərəkət və silah üçün maneədir.

| Əsas səhnə, sıfırdan sayılan addım | Qarovulçunun aldığı məlumat | Qərar |
|---|---|---|
| 0–35, divarın arxasında qalxan və ya qaçış | Hədəf məlum deyil | Hər iki gedişdə gözləyir |
| 36–47, divar götürülür | Yeni siqnal hələ yoldadır | İlk 48 addımın qərarı, mövqeyi və dönüşü eynidir |
| 48, qalxan | 0,200 s əvvəlki `guard`, hədəfə 15,956 m | Yaxınlaşır, müdafiə müşahidəsini saxlayır |
| 48, məğlubiyyətdən və Enter-dən sonrakı qaçış | 0,200 s əvvəlki açıq mövqe, 13,106 m | Yeni nöqtəyə yaxınlaşır, əvvəlki qalxanı xatırlamır |

Məsafə addımın sonunda qarovulçudan son çatdırılmış nöqtəyədək ölçülüb. Əlavə nəzarət sınağında (`qa_guard_gate`) 90-cı addımda keçid açıldı, 102-də yaxınlaşma, 429-da ilk zərər oldu. Bu üç anı eyniləşdirməyin.

## Təkrar yoxlama

`prototype/m1` daxilində Godot 4.8 stable ilə təmiz idxaldan sonra işlədin.

```sh
godot --headless --path . --import
python3 tests/history_test.py
python3 ai/tests/run.py --scene
godot --headless --path . --fixed-fps 60 --script res://tests/game_baki_journey.gd
```

- Eyni 81 modul yoxlaması iki mühərrikdə keçdi. 1 024 cüt qərar ssenarisində 214 920 addım cütü, 0 fərq, 0 qayda pozuntusu. Əsas səhnədəki 11 yoxlama ayrıca bir dəfə GodotPhysics3D ilə aparılır.
- `qa_pose_rate`, `qa_guard_gate`, `qa_slope` və `qa_slope -- --host`, `guard_ground` keçdi. Düz yol, +5° və −5° üzrə hücum addımları 162, 164, 161 oldu. Divara və uçuruma doğru yol rədd edildi. `pursuit_test` 16/16, `navigation_test` 12/12, `balance_test` 27/27.
- `scene_test` 54/54, `actors` 363/363, `game_baki_input` 11/11, `game_baki_result` 8/8, `game_baki_journey` 25/25. Keçid 148, enmə 213, blok 413, ox 553, qələbə 619-cu addımda, can 82/0. Bu ölçülər sabit fizika addımlarıdır. Cihazın FPS göstəricisi ölçülməyib.

## Aktiv tarix və kadr sübutu

[Kataloqdakı](../history/README.md) 20 kodun hər biri bir sətrə bağlanır. Bu say internetdə açılan mənbələrin sayı deyil. [Qoruğun divar təsviri](https://icherisheher.gov.az/monuments/show/qala-divarlari) və [UNESCO 958](https://whc.unesco.org/en/list/958/) müxtəlif dövrlərin tikililərini ayırmağa imkan verir. K3-də tək giriş uyğundur. [Met, s. 99, sağda şək. 3 və qeyd 9](https://resources.metmuseum.org/resources/metpublications/pdf/Two_Aspects_of_Islamic_Arms_and_Armor_The_Metropolitan_Museum_Journal_v_18_1983.pdf#page=3) üzrə 5911 nömrəsi İstanbul nümunəsidir. K2-də onu hökmdarla əlaqəli müqayisə kimi saxlayın. Yazının oxunuşu mübahisəlidir. [Z1](https://www.metmuseum.org/art/collection/search/22011) və [Z2](https://www.metmuseum.org/art/collection/search/24296) regional müqayisələrdir. [B1, inv. 158](https://azhistorymuseum.gov.az/uploads/books/files/2022/04/azhistorymuseum.gov.az_361_Tarix_toplu_2015.pdf#page=62) üzrə 62-ci səhifənin indekslənmiş mətnində süvari və dəyirmi qalxan təsviri var. B1-in skanını və R1–R2 vərəqlərini birbaşa aça bilmədim. Geyim rəngi bədii seçimdir. Muzey şəkilləri köçürülməyib.

[K1–K5 başlanğıc kadrları](../../../prototype/m1/world/proof/entry_17cb.jpg) ilə `world/check_entry.gd` gedişini tutuşdurdum. Keçid 251-ci, qələbə 483-cü addımda, can 53/0, xəta 0. K1 və K4-də damların aşağısını düz divar örtür. K3-də təkrarlanan rozetlər, K5-də isə arxa sədd və boş yamac seçilir. Minik döyüşü üçün mövcud `M1_Doyus_15s.mp4` (1280×720, 24 kadr/s) və [oyun kamerasının təkrarı](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/tests/capture_battle.gd) əsas götürüldü. 24 Hz `probe` gedişi 17cb0086, 7e9c4e52 və 7ccee7df üzərində eyni mövqelər və 82/0 verdi. Görüntülər layihənin əvvəlki çəkilişləridir. Bu mühitdə yeni qrafik çəkiliş və HUD-suz vizual qəbul aparılmadı.

## Bakı girişinin tarixi yoxlaması

M2 | AI | HAZIR | 8ddf727db54936842cf54f764b95cfd780a5d28a | [Kamera üzrə üç qərar və istinadlar](../history/BAKI_KADR.md) | K1, K3 və K4 üzrə beş nöqtədən 915 şüa, 20 kataloq kodu, əsas səhnə 11/11 | [Kadrlar](WORLD.md) · [marşrut](GAME.md) | Ortaq M2 açıqdır. Damların dərinliyi, eniş kamerası və HUD-suz görünüşün qəbulu qalır.

- M1-də açıq olan minik göstərişi və ikinci F sınağı 8ddf727d üzərində 13/13 keçdi. Təmiz idxalla qurulmuş iş nüsxəsi yeniləndi və yenidən idxal edildi. `game_baki_journey` 28/28, `game_baki_result` 8/8, `scene_test` 54/54, `balance_test` 27/27. `check_entry` 251-ci addımda keçid, 483-də qələbə və 0 xəta verdi. 24 Hz minik təkrarı da ilkin nəticəni saxladı.
- 374aadcc və 66231d30 dəyişikliklərindən sonra tağ sınağı 23/23, daşdan keçən ox 0, hər iki gizli hərəkət 90 addım eyni oldu. 8ddf727d üzərində təkrar da keçdi. Kamera ölçüləri 66231d30 və 8ddf727d arasında dəyişmədi. Orta sütunda bütün beş baxışa uyğun interval y = 4,3–5,2 m-dir. Bu, fiziki örtüyün sınağıdır. Modelin son kadrda neçə piksel görünməsini ölçmür.
- Əvvəl açıla bilməyən B1–B3 üçün Milli Azərbaycan Tarixi Muzeyinin nəşrini, R1 və R2 üçün 19b və 38b rəngli reproduksiyalarını bu dəfə açıb yoxladım. Yerli daş, regional əlyazma, sonrakı bərpa və bədii əlavələr [ayrı göstərilib](../history/BAKI_KADR.md). Yüklənmiş şəkil və ya kənar material repoya daxil edilməyib.
- Növbəti yoxlama üçün `world/check_entry.gd` gedişində 4, 132, 174, 231 və 251-ci addımları HUD ilə və `clean` rejimində tutuşdurun. K3-də solda, K4-də sağda daşla örtülən arxa hissələr əsas tanınma əlamətini təkbaşına daşımamalıdır. Hazırkı yol izi düz arxa səddə çatmamış itir. Şəhərin məkan dərinliyi sübut olunmadan M3-ə keçilmir.

## M2 · Məhəlləyə baxan qarovulçu

M2 | AI | QİSMƏN | 4c49302f122c7870f5fc4b7ca5f0aab9855fecf0 | [Həqiqi daş keçidin iki yanı və fərqli kamera](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/ai/tests/arch_sight.gd) | GodotPhysics3D 81/81, Jolt 81/81 eyni yoxlama, main.tscn yaddaş 11/11, tağ 18/18 | `python3 ai/tests/run.py --scene` | Qarovulçu keçdi. Küçə və arxa fasadın görünən səthlə təması açıqdır.

- Piyada x = ±4,30 m, z = 3,80 m mövqelərindən daşın arxası ilə gəldi. İlk 42 addımda qarovulçunun izi eyni oldu. Daşın arası 42-ci addımda açıldı, 54-də `idle → approach` oldu. İlk qəbul edilən nöqtə hər iki tərəfdə məhz 12 addım əvvəlki mövqe idi. Saat addımın sonunda oxunduğundan yaş 0,217 s, reaksiya 0,20 s-dir. Sağ gedişi təkrarlayıb kameranı 2,112 rad döndərdikdə 132 addımın hamısında yol, qərar, yaddaş və qarovulçunun hərəkəti eyni qaldı.
- Mənfi nəzarətdə başlanğıcı ±0,30 m etdikdə daş örtüyü yox oldu, ilk görmə 12-yə keçdi və sınaq uğursuzluq qaytardı. Dönüşün tətbiq olunmadığı nümunə də keçmədi. Canlı AI, tarazlıq və kamera dəyişdirilmədi.
- Enişdə 888f73b3 → 31ffbf07 → 4c49302f üzrə kadr xaricində baş mərkəzi 16/49 → 0/49 → 0/49 oldu. 272–320 arası 49 müşahidədə qərar, mövqe, yaddaş nöqtəsi və yaşı dəyişmədi. 273-də `recover`, bədənlər 1,47 m, son müşahidə 0,333 s əvvəl, 319-da `search`, 0,80 s. Əvvəlki kameranın aşağı istiqamətində 273-cü addımda ayrıca sınaq süpürməsi qarovulçu ilə 1,034 m, yalnız sorğudan onu çıxaranda 4,134 m verdi. Qarovulçunu oyunda görünməz etmək lazım gəlmədi.
- 4c49302f-də `game_baki_gate` üç keçiddə obyektivin maneədən keçməsini qeydə almadı. `qa_guard_gate` 90 gizli addımda eyni nəticə verdi. `qa_pose_rate` 30/0/0 oxuma, `qa_slope` hər iki rejim, `guard_ground`, `navigation_test` 12/12, `pursuit_test` 16/16, `balance_test` 27/27 və `game_baki_journey` 28/28 keçdi.

## M2 · Yeni Bakı məhəlləsinin qəbulu

M2 | AI | MANEƏ | ddaca70edfa0546a854d1c944288c38841477192 | [Kadr, tarix, ölçü və üç model qərarı](../history/MAHALLA.md) | 20 kod, 915 istiqamət, 109 sərhəd kəsiyi, 3 idarə olunan atış, AI üzrə 81/81 hər mühərrikdə, əsas səhnə 11/11 və 18/18 | [HUD-suz baxışlar](../../../prototype/m1/world/proof/passage.jpg) · [AI sınağı](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/ai/tests/arch_sight.gd) | Dərinlik və qarovulçu təsdiqləndi. Arxa fasadın təması, qablardakı kəsişmə və küçənin bitişi düzəldilib eyni kadrlarda yoxlanmalıdır. Ortaq M2 açıqdır.

- 46d5f13b və ddaca70e dəyişikliklərindən sonra üç atış və beş kamera nöqtəsi eyni nəticəni verdi. `game_baki_gate` üç keçid, `check_entry` 0/49 kadr itkisi (baş sümüyünün mərkəzi), `game_baki_journey` 28/28. Son gedişdə 42-ci addımda açılan görmə hər iki tərəfdə 54-də hərəkət yaratdı. Köhnə 4,3–5,2 m aralığını yeni damlara tətbiq etməyin.
- **World** — `assets/mahalla.glb` daxilində `Caravan court` üçün üç qabın təklif edilən mövqeləri hesabla yoxlanıb. İki cütdə 11,71 və 8,71 sm kəsişmə əvəzinə 7,21 və 5,98 sm ara alınır. Həndəsə və dayaq üzərində tətbiq, işıqlı təkrar kadr World-a qalır.
- **Game və World** — [fiziki sədd](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/world/assemble_yard.gd) 141–144, [nişan](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/game/duel.gd) 271, [ox](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/game/combat.gd) 217 və 250–256. Piştaxta üstündə 1,49 m erkən təmas, yuxarı mərtəbədə maneəsiz keçid var. [Koordinatlar, idarəetmə və aşağı daşla müqayisə](../history/MAHALLA.md#arxa-fasadda-ox-sınağı) verilib. Bu təmaslara görə qarovulçunun görməsini və ya balansını dəyişmədim.
