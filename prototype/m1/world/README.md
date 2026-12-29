# Qala qapısı · M1 süvari səhnəsi

**Giriş faylı** [mounted_review.tscn](mounted_review.tscn) · **Mühərrik** Godot 4.8 stable, GL Compatibility · **Mənbələr** Blender 4.3.2 · **Ölçü** 1 vahid = 1 metr.

![Godot kamera 1, oyundan kiçildilmiş kadr](proof/preview.jpg)

## Açılış

Hazır World paketini tam çıxarın. Godot 4.8-də kökdəki `project.godot` faylını idxal edin. İlk idxal bitəndə **F5** ilə səhnəni, **F** ilə 15 saniyəlik gedişi başladın. Kamera əvvəlcə atın dönməsini, sonra süvarini yaxından və sonda qapıya yaxınlaşmanı göstərir. Əl ilə keçidi tamamlamaq üçün **W** basın.

Təkcə `m1-world` qolunu götürmüsünüzsə, oyun layihəsinin kökü digər komandaya məxsusdur. Aşağıdakı əmrlər bu qolun ayrıca nüsxəsində, repozitoriyanın kökündən işləyir. Hazır `project.godot` olduqda onu saxlayın.

```sh
cd prototype/m1
test -e project.godot || cp world/project.godot.example project.godot
godot --headless --path . --import
godot --path . res://world/mounted_review.tscn
```

Windows-da ayrıca nüsxədə `world/project.godot.example` faylını `prototype/m1/project.godot` adı ilə köçürmək də kifayətdir. Oyunla inteqrasiya edilmiş layihədə birbaşa `world/mounted_review.tscn` açıb **F6** basın. Blender oyun üçün lazım deyil.

| İdarəetmə | Nəticə |
|---|---|
| F | Eyni 15 saniyəlik gedişi yenidən başlat |
| 1 / 2 / 3 / 4 | Süvari / arxa kamera / portret / qala panoramı |
| R, sonra 2 | Süvarini başlanğıca qaytar və qapıya yönəlt |
| W, A və D | Addımla irəli get, sola və sağa dön |
| Siçanın sağ düyməsini çək, təkəri fırlat | Süvarinin ətrafına bax, məsafəni dəyiş |
| Space, R, Esc | Fasilə, sıfırlama, baxışdan çıxış |

## Modellər və bağlama nöqtələri

| GLB | Üçbucaq | Blender mənbəyi | Funksiya |
|---|---:|---|---|
| [horse.glb](../assets/horse.glb) | 77 480 | [horse.blend](../assets/source/horse.blend) | Qızılı, 25 sümüklü at. Dəri yəhər, metal bağlar, cilov və həndəsi naxışlı saçaqlı örtük |
| [rider.glb](../assets/rider.glb) | 57 382 | [rider.blend](../assets/source/rider.blend) | Altı tor. Üz, zireh, dəbilqə, geyim, qılınc, qalxan, çəkmə və üzəngi |
| [gate.glb](../assets/gate.glb) | 44 992 | [gate.blend](../assets/source/gate.blend) | Tək keçidli oxvari tağ, iki bürc, rozetlər, asmalar, darvaza, fənərlər və şəhər fonu |
| [landscape.glb](../assets/landscape.glb) | 92 604 | [landscape.blend](../assets/source/landscape.blend) | Yol, çınqıl, yamaclar, söyüd, kol və çöl bitkiləri |

Blender-də +Z yuxarı, +Y irəlidir. glTF 2.0 ixracından sonra +Y yuxarı, −Z irəli, +X sağdır. İkinci dəfə çevirməyin. GLB-lərdə xarici şəkil asılılığı yoxdur. `assets/source/.gdignore` mənbə fayllarının mühərrikə yenidən idxalına mane olur.

- `Mount/Horse/Qizili/Skeleton3D` altında `Back` sümüyünün ilkin vəziyyətdən dəyişməsi yəhərə tətbiq olunur. `Mount/Rider` kökü yəhərin yerli oturacaq nöqtəsidir, başlanğıcda (0, 1.60, 0) m. İnsan kökünü ayrıca yerə endirməyin.
- `Head_helm` başı, `Sword_arm` sağ əli və qılıncı, `Rein_arm` sol əli, `Shield` arxadakı qalxanı, `Saddle_coat` geyimin aşağı hissəsini daşıyır. Sol əldəki cilov tutacağı oturacaqdan təxminən (−0.185, 0.31, −0.49) m məsafədədir. Əl və qılınc eyni torun hissələridir.
- `Qizili_Idle` 4 saniyəlik dayanma, `Qizili_Walk` isə 30 kadr/s ilə 0–32 aralığında yerində addım dövrüdür. 1,44 m addım dövrü 1,35 m/s sürətə uyğunlaşdırılıb. Sürət azaldıqda ayaqlar dayanma pozasına keçir. Toz dırnaq fazasında yaranır.
- Geyim, qapı və at bədii şərhdir. Bu səhnədə insan oturaq pozadadır. Başın və qılınclı qolun hərəkətini Godot hesablayır. Piyada, çapma, tullanma, zərbə və blok klipləri, ayrıca rəqib modeli bu paketə daxil deyil.

## Oyun qoluna qoşulma

[Courtyard](courtyard.tscn) həmin qalanın oyun üçün passiv variantıdır. Onu `game/courtyard.gd` avtomatik yükləyir. İşıq, kamera, giriş və oyun qaydaları ana oyunda qalır. Kökün `Collision` övladı, eni 3,2 m olan fiziki keçid, z=0 m darvaza müstəvisi, x=±14 m və z=±18 m sərhədlər, həmçinin x=±5 m, z=−13…−5 m bürünc meydan nişanı var. Burada döşəmə düzləşdirilir və arxa evlər döyüş sahəsindən kənara çəkilir.

`mounted_review.tscn` ayrıca vizual yoxlama üçün ilkin ölçüdə qalanı və təbii relyefi göstərir. Fasad z≈−9 m, darvazanın açıq hissəsi təxminən 4,5 m-dir. Sərbəst gediş cığırla məhduddur. Keçidə çatdıqda kamera avtomatik arxaya keçir. Bu baxış səhnəsini döyüş dünyasına ikinci kamera ilə birlikdə qoşmayın.

**İnteqrasiya sərhədi.** `m1-game` tam insan və at klip dəstləri tələb edir. Mövcud `assets/rider.glb` və `assets/horse.glb` buradakı süvari səhnəsində birgə işləyir. Oyun qolunun döyüş personajlarını avtomatik əvəz etmir. Onun oturacaq hündürlüyü 1,49 m-dir. Uyğunlaşdırma zamanı 0,11 m fərqi və `Back` hərəkətini nəzərə alın.

## Vizual yoxlama və performans

Rənglər sRGB, OpenGL normal, AO, kobudluq və metallıq kanalları xətti məlumatdır. Godot 4.8 təmiz idxalda 151 səthin 138-i üçün LOD, 128-i üçün ayrıca kölgə toru yaratdı. Sümüklə hərəkət edən at 23 səthində əsas torla kölgə verir. Bir istiqamətli günəşin dinamik kölgəsi 36 metrlə məhduddur. Tozun 24 təkrar istifadə olunan hissəciyi və təmas kölgəsi əlavə kölgə atmır. İlk sınaq üçün 4× MSAA aktivdir. GPU yükü yüksək olduqda 2× MSAA və 2048 kölgə xəritəsini sınamaq olar.

```sh
godot --headless --fixed-fps 60 --path . --script res://world/check_mount.gd
godot --path . --resolution 1920x1080 --fixed-fps 24 res://world/mounted_review.tscn -- --stills=/tmp/m1-stills
godot --path . --resolution 1280x720 --fixed-fps 24 res://world/mounted_review.tscn -- --sequence=/tmp/m1-frames
```

Sınaq 360 addım boyunca yəhərin koordinatını, gediş sürətini, tozu, təkrar başlanğıcı və qapının enini yoxlayır. Oyun görüntüləri Godot 4.8 GL Compatibility, Linux Mesa llvmpipe ilə pəncərənin rəng buferindən götürülüb. Videoda 360 kadr 24 kadr/s ilə göstərilir. Bu rəqəm kompüterin real vaxt performansını ölçmür. RTX 3050 Ti üzərində sınaq aparılmayıb.

Yerli inteqrasiya sınağı [m1-game 38275cc](https://github.com/nhesen/azerbaycan-tarixi-oyunu/commit/38275cc3c1425c6ad3ee126e98fed5f5f99f2bca) ilə aparılıb. Oyun qolunun öz personajları ilə 54 səhnə, 27 hərəkət, 33 döyüş və 2 295 skelet yoxlaması keçib. Əlavə sınaqda atlı oyunçu x=0 xətti üzrə qapıdan keçib. Yeni süvarinin əl və ayaq təması ayrıca vizual yoxlanıb. Dönüşlərdə dırnaqların torpağa toxunuşu, quyruğun ucları və uzaq təpələr əlavə işlənə bilər.

[Mənbə və yayım qeydləri](../assets/ASSET_LICENSES.md) · [Tekstura siyahısı](../assets/texture_manifest.json)

### Ölçmə qeydi

- 17 yerli yoxlama keçdi. Yəhər nöqtəsinin sümükdən hesablanan mövqedən maksimum sapması 0,002 mm, şaquli gedişi təxminən 3,18 sm oldu. Bu, bağlama nöqtəsinin riyazi yoxlamasıdır. Cilovu tutan barmaqların və ayaqların təmasını ayrıca ölçmür.
- Təmiz idxalın dörd PNG faylı ilk 1080p çəkilişi ilə bayt səviyyəsində eyni oldu. Canlı sınaqda `2`, `W` və `A` hadisələri arxa kameranı, sürətlənməni və dönməni işə saldı.
- 1920×1080, 4× MSAA, Mesa llvmpipe 25.0.7, paralel video çəkilişi zamanı 5 isinmə kadrından sonrakı 14 intervalın yuxarı medianı 1 760 ms idi. Ölçməyə ekran görüntüsünün diskə yazılması da düşür. Bu, proqram renderi olan sınaq mühitinə aiddir. 1080p/60 hədəfi hələ təsdiqlənməyib.
- Ayrı Blender görüntüsü Cycles ilə 48 nümunədə hesablanıb. Intel Open Image Denoise ilə render səs-küyü azaldılıb. Godot PNG-lərinə bu əməliyyat tətbiq edilməyib.
