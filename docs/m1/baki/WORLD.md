# Bakı · World & Graphics

M1 | World | HAZIR | giriş `17cb0086df3a825b19121c2337c09f02550a6713` | əsas səhnənin giriş, keçid, enmə, piyada döyüş və təkrar başlanğıc sınağı | 0 xəta | [K1–K5](../../../prototype/m1/world/proof/entry_17cb.jpg) | bədii qiymət layihə sahibinə aiddir.

## M1 · İlkin görünüş

Godot 4.8 Stable, GodotPhysics3D, GL Compatibility, Linux Mesa llvmpipe. Təmiz idxaldan sonra `prototype/m1` daxilində aşağıdakı əmri işlət. Şəkil lazım deyilsə `--headless` əlavə et və `--` işarəsindən sonrakı çıxış yolunu işarə ilə birlikdə sil. Qovluqdan sonra `clean` yazıldıqda HUD gizlənir.

```sh
godot --path . --fixed-fps 60 --resolution 1920x1080 --script world/check_entry.gd -- /tmp/entry
```

- Cüt kadrların sırası K1 piyada başlanğıc, K2 profil, K3 tağa yaxınlaşma, K4 keçid, enmə və K5 piyada duelidir. Kameranı oyun idarə edir. Montaj üçün kadrlar kiçildilib. Əlavə olaraq `tests/capture_battle.gd` ilə minikdə döyüş marşrutu yoxlanıb.
- Enter, piyada addım, F, D, W və Shift ilə keçid 251-ci addımda baş tutdu. At saxlanıldı, süvari düşdü. Qarovulçu ilə piyada döyüş 483-cü addımda 53/0 nəticəsi ilə bitdi. Enter yeni səhnə açdı. Can, sursat və tək görünən at bərpa olundu. Müvəqqəti nüsxədə Gate gizlədiləndə, toqquşma və qələbə işləsə də, altı görünüş xətası tapıldı. Başlanğıc nüsxədə xəta sayı 0 idi.
- 12 əlaqəli icra keçdi. Bunlar `scene_test`, `actors`, `transitions`, `pm_route`, `pm_models`, `qa_binding`, `qa_daylight`, `pm_gate_test`, `qa_arch_arrow`, `qa_hoof_stance`, `check_mount` və `check_hooves` idi.
- K1 və K4-də eyni hündürlüklü arxa divar damların aşağısını tam örtür. K2 və K5-də yan və arxa səddin üzərində boş sarı yamac üstünlük təşkil edir. K3-də bir sırada təkrarlanan iri rozetlər daş tağın özündən güclü oxunur. Enmə zamanı kameranın yaxınlaşması zirehi kadrın böyük hissəsinə çıxarır. Kamera Game sahəsidir. Bu müşahidələrdə fiziki keçid bloklanmadı.
- Mənbə və hüquqlar [World siyahısında](../../../prototype/m1/assets/ASSET_LICENSES.md) qalır. Kadrlar bu layihənin oyundaxili çıxışıdır. Yeni üçüncü tərəf resursu yoxdur. Sabit addım FPS ölçüsü vermir.
- Ortaq `7ccee7dfa3185885ff7e8af90555c2e77e9ce3b4` üzərində giriş və nəticə yenidən yoxlandı. Həmin gedişdə keçid və son addım dəyişmədi. Game-in giriş, marşrut və nəticə sınaqları müvafiq olaraq 11/11, 25/25 və 8/8 keçdi. Oxun daşdan keçməsi aşkarlanmadı.

M2 | World | QİSMƏN | giriş `05fb0bded7099d7c8584319f96e3d7f6a34df181` | tək giriş, bürclər və qanadlar | qapı 23/23, daşdan keçən ox 0, işıq 14 daş və 2 lampa, minik marşrutu keçdi | [K3 və K4](../../../prototype/m1/world/proof/portal.jpg) | arxa divar və yol açıq qalır.

## M2 · Giriş

- [Qoruğun qala divarları təsviri](https://icherisheher.gov.az/monuments/show/qala-divarlari) sonrakı yanaşı qapını dövrümüzdən ayırmağa imkan verir. Girişin tək olması, bürc və daş hörgü istinada söykənir. Konkret ölçü, qapının quruluşu və romblar bədii seçimdir.
- K3-də yeddi iri rozet və iki parlaq asma silindi. Tağın iki haşiyəsi boyunca 26 radial daşın istiqaməti və bürclərin dabanı oxunur. K4-də daşın ortasına düşən ikinci tikiş aradan götürüldü. Qanadların taxta lifləri şaqulidir. Altı menteşə, iki halqa və alt dayaqlar əlavə edilib. Əvvəlki on xəritənin baytları saxlanıb.
- Kadrlar hər sətirdə soldan sağa əvvəl və sonranı göstərir. Eyni `check_entry.gd`, 60 Hz, 1920×1080, K3_turn və K4. Səhnənin günəşini oyun qurur. İkinci işıq yoxdur. Qüllənin kiçik daş rəng fərqləri uzaqda zəifləyir.

M2 | World | QİSMƏN | giriş `374aadcc196439667c2e0507c0e508f262a7c992` | torpaq yol, astana, dib çöküntüsü | `check_approach`, `check_entry`, `qa_daylight`, `pm_gate_test`, `qa_arch_arrow` keçdi | [K1 və K3](../../../prototype/m1/world/proof/approach.jpg) | şəhər fonu ayrıca yoxlanır.

## M2 · Yol

- Yolun mərkəzi z = 8 / 0 / −6 / −15 m-də x = −1,07 / 0 / 1,07 / 3,15 m-dən keçir. Təkər izi səddə çatmamış sönür. Araba izlərinin arası təxminən 1,50 m, dırnaq izi 12×14 sm, daban qırıntılarının radiusu 10–25 sm-dir. Bunlar hərəkətin bədii izahıdır. Canlı dırnaq tozuna müdaxilə edilməyib.
- Astana 5–12 mm vizual relyef alır. Müdaxilə edilməyən fiziki müstəvi və meydanın bürünc kənarı görünür. Sınaq nüsxəsində döşəməni gizlədəndə səth sınağı uğursuz oldu. Material, normal, tangens və sərhəd hündürlüyü bərpa edilən nüsxədə keçdi. Səthin iki dəfə yaranması aradan qaldırıldı. Yeni yol və dırnaq detalları iki əlavə səthdir, kölgə yaratmır.
- Solda giriş modeli, sağda dəyişmiş yol var. Eyni 60 Hz oyun gedişinin 4 və 132-ci addımları çəkilib. Yaxında daş kənarları seçilir, uzaqdan xırda nal izlərinin kontrastı zəifləyir.

M2 | World | HAZIR | giriş `720a02e645e61244b890eddb39556222e45d674b` | düz şimal səddinin yerində pilləli məhəllə, yolun dönməsində örtülü piştaxta və bağlı qapı | 24 fərqli skript keçdi | [K1/K3/K4](../../../prototype/m1/world/proof/terraces.jpg) · [HUD-suz keçid və yan baxış](../../../prototype/m1/world/proof/passage.jpg) | ümumi bədii qəbul və enmə zamanı kamera məsafəsi açıqdır.

## M2 · Tağın arxasındakı Bakı

[Tarix qrupunun baxış araşdırması](../history/BAKI_KADR.md) ilə giriş qərarları tutuşduruldu. Şamaxı yolu tərəfdən şəhərə yönələn baxış üçün əsas əlamətləri ortada saxladıq. Lampaların qoşa düzülüşü, divar dişlərinin profili və örtüyün görünüşü bədii seçimdir. Ölçülər sıxlaşdırılmış oyun məkanına aiddir.

Şəkillərdə solda `17cb0086`, sağda yeni məkan var. 1920×1080 oyun kadrları eyni marşrut, addım, obyektiv və günəşlə çəkilib, cütlər yalnız yanaşı baxmaq üçün kiçildilib. İkinci marşrutda HUD bağlıdır. Birinci marşrutda Game-in yenilənmiş F göstərişi də görünür. Kamera koordinatları eyni qalıb. Adi döyüşün ayrıca təkrarı `tests/capture_battle.gd` ilə aparılıb.

| Kadr və əlamət | İstinad və yozum |
| --- | --- |
| K1 · Bürclər arasında tək daş tağ, qarşıda bağlı taxta qapı | [İçərişəhər Qoruğu, Qala divarları](https://icherisheher.gov.az/monuments/show/qala-divarlari). Yanaşı ikinci qapı götürülməyib. Daş ölçüsü, dəmir bağlar və oyma bu səhnə üçün seçilib. |
| K3 · Solda alçaq ticarət kölgəliyi, ensiz aşağı pəncərələr, sağa qalxan pilləli daş kənar | [Qoruq, Buxara karvansarası](https://icherisheher.gov.az/monuments/show/buxara-karvansarasi) və [saray kompleksi](https://icherisheher.gov.az/monuments/show/sirvansahlar-sarayi-kompleksi). Həyət ətrafında çatma tağ və mərtəbələrdə fərqli açılışlar istinaddır. Ticarət yerinin bu qapıya yaxınlığı fərziyyədir. Parça, rəng, qablar və sadə naxış bədii seçimdir. |
| K4 · Alçaq damların arxasından görünən daş eyvan, səkkiztilli həcm və günbəz | [Archnet, Palace of the Shirvanshahs](https://www.archnet.org/sites/3702). Yoxuşda terraslar və tağlı yuxarı quruluş istiqamət verir. Uzaq minarə, günbəzlə arası və baxış oxu ölçülmüş tarixi mövqe kimi qəbul edilməməlidir. Dəqiq sahil xətti təsdiqlənmədiyi üçün Xəzər və Qız qalası kadra əlavə edilməyib. |

- `mahalla.glb` yeddi mesh qrupu və 34 806 üçbucaqdır. Blender 4.3.2-də altı daxili xəritə yoxlanıb. İki metrlik insan miqyasını göstərən qapı qanadının üstündə tağ var. Bir örtülü piştaxta təxminən 4,3 m enindədir, kiçik qablar 0,56–1,04 m hündürlükdədir. 1 vahid 1 m-dir. İlk sınaqdakı pəncərə-qapı kəsişməsi, çox tünd fasad və iti konus kimi oxunan ağaclar dəyişdirildi. Əsas divardakı materialın rəng, normal və ARM xəritələri evlərə uyğun UV və təmas kölgələri ilə saxlanıb. Yeni dörd ağac mövcud söyüdün torlarını paylaşır.
- Şimalda yalnız görünən sədd dəyişib. `Collision` birbaşa övladdır. x = ±14, z = ±18, mərkəzi açıqlıq 3,2 m olaraq qalıb. Köhnə fon bir dəfə uzaq yamaca yerləşdirilir. Yeni fasadların sərhəd qutuları meydandan kənardadır. Oyunçu küçəyə daxil ola bilmir. Günəş `game/courtyard.gd::_light` funksiyasından gəlir. İsti fasad, tağın sərin altı, dəbilqə və rəqibin qılıncı eyni ekspozisiyadadır. Yeni işıq, kamera və ya GLB fizikası yoxdur.
- Təmiz idxalın ardınca `world/check_baki.gd` yalnız sınaq nüsxəsində 16-cı maskadan görünən həndəsəyə şüa göndərir. Ön ev, döngə və yuxarı eyvana çatan şüaların sayı K1-də 246/75/44, K3-də 138/36/6, K4-də 127/11/5 oldu. Bunlar kadrdakı piksel sayı deyil. K3-də kamera x = −1,156 m-dən +0,184 m-ə dəyişəndə proyeksiyada tağ ekran eninin 0,1256, eyvan 0,0357 hissəsi qədər sürüşdü. Ön həyət və yuxarı eyvan müvəqqəti nüsxələrdə ayrı-ayrılıqda gizlədiləndə hər dəfə 4 xəta çıxdı, çıxış kodu 1 oldu. Bərpa ediləndə 0 xəta, kod 0.
- Kamera tağın içində olduqda yuxarı eyvanın kiçik hissəsi görünür. Tam siluet çıxışda açılır. Ən yaxın enmə anında zireh kadrın böyük hissəsini tutur. Bu görüntünün Game kamerası ilə təkrar qiymətləndirilməsi lazımdır. Bu qeyd M3 hərəkətinə və ya cihaz FPS-inə qəbul vermir.
- Son giriş kamerası ilə `game_baki_entry` 11/11 keçdi. Enter zamanı məsafə 0,0119 m, fırlanma 0°, baxış sahəsi 61° qaldı. İdarə veriləndən sonra 4, 132, 174, 231 və 251-ci addımlardakı kadrları HUD ilə və HUD-suz yoxladıq.
- M1-də göstərilən 12 sınağa əlavə olaraq `check_entry`, `check_approach`, `check_baki`, `view_terraces`, `game_baki_input`, `game_baki_journey`, `game_baki_result`, `game_baki_mount`, `game_baki_entry`, `qa_camera_guard`, `camera_clearance` və `qa_guard_gate` keçdi. Son Game göstərişindən sonra 13/13 minik, 28/28 marşrut, 8/8 nəticə, 23/23 qapı və 363/363 aktyor yoxlaması təsdiqləndi. Yeni nəzarət addımı çıxış zamanı eyni enmə yerində kameranın və silahların maneəsiz görünüşüdür.

`prototype/m1` daxilində təkrar üçün aşağıdakı əmrlərdən istifadə et.

```sh
godot --headless --path . --import
godot --headless --path . --fixed-fps 60 --script res://world/check_baki.gd
godot --headless --path . --fixed-fps 60 --script res://world/check_approach.gd
godot --path . --resolution 1920x1080 --fixed-fps 60 --script res://world/check_entry.gd -- /tmp/main_frames
godot --path . --resolution 1920x1080 --fixed-fps 60 --script res://world/view_terraces.gd -- /tmp/old_town clean
```

M2 | World | MANEƏ | giriş `5265ead874f79d4f50679c89aea3055591c02bfb` | şəhər, yol və giriş hazırdır. Tağdan dərhal sonra atdan enəndə kamera süvarini kəsir | [altı kadr](../../../prototype/m1/world/proof/dismount.jpg) | Game kamerası düzəldiləndən sonra eyni gedişi təkrarla. Ortaq M2 bağlanmayıb.

## Enmənin təkrarı

`prototype/m1` daxilində `godot --path . --resolution 1920x1080 --fixed-fps 60 --script res://world/check_entry.gd -- /tmp/exit exit` işlət. Sətirlər soldan sağa 271, 273, 281, 292, 309 və 319-cu addımları göstərir. 251-ci addımda hərəkət buraxılır. 272-ci addımda F basılır. Sınaq fizika siqnalında ölçür, görüntü həmin addımın çəkilişindən sonra yazılır.

- İdarə olunan bədənin baxış dayağına qədər kamera məsafəsi 272–273 arasında 5,307 m-dən 0,989 m-ə düşür. Həmin istiqamətdə Game-in kamera forması ilə ayrıca oxuma sınağında ilk təmas `Guard` oldu. Girişin həndəsəsini və toqquşma qatlarını dəyişmədik.
- Canlı kameranın baxış həcmində `Head_helm` sümüyünün mərkəzi 272–320 arası 49 ölçüdən 16-da kənarda qaldı. Bu ölçü dəbilqənin görünən sahəsini tam təsvir etmir. Kadrları da yoxla. 281-ci addımda ekranın sağ yuxarısını çəkmə tutur, enmə tam oxunmur.
- Eyni say həm başsız, həm qrafik təkrarda alındı. `Entry failures 0` hərəkət, nəticə, bərpa və ölçmənin baş tutmasına aiddir. Kadr qüsurunu `Dismount head outside frustum 16/49` ayrıca göstərir. `check_baki`, `check_entry`, `view_terraces` keçdi. Game düzəlişindən sonra kamera daşdan və qarovulçudan keçmədən süvarini göstərməli, `qa_camera_guard` və `camera_clearance` də keçməlidir. M3-ə keçid bu nəticədən asılıdır.
