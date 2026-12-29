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
