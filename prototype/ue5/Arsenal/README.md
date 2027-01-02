# Qala Qapısı · 1990–1995 · AKM və RPK

Bu qovluqda oyun üçün xarici 3D modellər yaradılır. Əvvəlki Blender v3 işindəki obyekt adları və bağlama nöqtələri saxlanılıb. Yeni qapaq, qundaq, metal ştamplar, daraq və RPK-nın barabanı yenidən işlənib. Qollar və müasir modellər orta əsr döyüşlərinə avtomatik qoşulmur.

## Blender mənbələri

Blender 4.3.2 ilə bu qovluqda işlət. Açıq Blender sessiyasını dəyişməmək üçün komandanı ayrıca prosesdə başlat.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P late/late.py
blender -b late/late.blend --disable-autoexec --python-exit-code 1 -P late/check.py
```

Yüksək detallı model `late/late.blend` faylında yaranır. AKM-in gövdəsi və bir darağı 107 556, RPK-nın gövdəsi və bir darağı 121 692 üçbucaqdan ibarətdir. Gövdə və daraq ayrı obyektlərdir. Hər biri bir-birinə toxunan qapalı səthlərdən ibarətdir. `late/check.py` kənarları, sıfır sahəli üzləri və səthlərin təmasını yoxlayır. Nəticə hərəkət zamanı əl təmasını və ya UE performansını təsdiqləmir.

Modeli Qala Qapısı üçün Blender-də yaratmışıq. [Armémuseum fotosu](https://commons.wikimedia.org/wiki/File:AKM_automatkarbin,_Ryssland_-_7,62x39mm_-_Arm%C3%A9museum.jpg) və [RPK fotosu](https://bronbojowa.pl/wp-content/uploads/2021/02/IMG_1422-copy.jpg) yalnız xarici görünüşün yoxlanmasında işlənib. Oyunlardan model, tekstura və ya animasiya çıxarılmayıb.

## Əlcəklər və hərəkətlər

Eyni qovluqda bu iki əmrlə şəhər paketindən asılı olmadan hərəkətləri yoxla.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P preview.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P contact_qa.py
```

`preview/akm.blend` və `preview/rpk.blend` rəngli həndəsə baxışıdır. Armaturda Action Editor ilə `Reload`, `idle`, `walk`, `run` və `switch` seçilir. Əl təması sınağı daraq dəyişməsinin 0–96 tam kadrlarında əlcək üçbucaqlarını gövdə və aktiv daraqla tutuşdurur. STEPS=4 EXACT=1 ilə hər kadr intervalında 3 əlavə mövqe həm Blender, həm də QAN matrisləri üzrə yoxlanır. Bir modeldə 97 + 288 + 288 = 673 nümunə alınır. Bütün zaman nöqtələrinə və ya ayrıca UE animasiya qarışdırmasına zəmanət verilmir. `cache` mövcuddursa oyun variantı işlənir. Yüksək detallı həndəsə üçün HIGH=1 seçilə bilər.

## 4K materiallar və ixrac

Blender 4.3.2, Python 3, NumPy, SciPy, Pillow, xatlas 0.0.11, C++17 və OpenMP ilə hazırlanıb. Linux-da təmiz Arsenal qovluğunda tam ardıcıllıq aşağıdadır.

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install numpy Pillow scipy xatlas==0.0.11
python build.py --fetch --build
```

`--fetch` yalnız inputs.json cədvəlindəki 24 CC0 giriş faylını endirir. Hər birinin SHA-256 izi yoxlanır. `--build` olmadan yalnız giriş yoxlaması işləyir. `--base` təyin edilmədikdə bir üst qovluqdakı QalaQapisi layihəsinin mövcud 56 materialından istifadə edilir. Skript mənbə layihəsinə yazmır. Mövcud game qovluğu tapılsa dayanır. Çıxışlar ayrılmış iş qovluğunda yenidən yaradıla bilər.

- `Masters/` daxilində hər modelə bir 4096×4096 rəng, normal və ORM dəsti düşür. R kölgələnmə, G nahamarlıq, B metallıq kanalıdır. Hər model üçün eyni darağın iki nüsxəsi atlası paylaşır.
- `animated/Blender/` daxilində kamera, səs və beş hərəkətlə işlək səhnələr yaranır. `animated/GLB/` və `animated/FBX/` skeletli versiyaları, `animated/Static/` üç ayrıca GLB detal səviyyəsini saxlayır. Statik FBX game/Extras/Arsenal qovluğuna yazılır. GLB-də normal xəritələri OpenGL istiqamətlidir.
- `game/Content/Scene/` QGM, QAN1 başlıqlı animasiya və səs fayllarını saxlayır. `game/Tools/SourceArt/` daxilində oyun üçün 2048 px atlaslar, 1024 px dəri, zamşa, parça və əlcəyin kiçik materialları hazırlanır. Bu qovluq yalnız generatordan çıxan faylları ehtiva edir. Quraşdırma üçün ayrıca tam Baku Drive v5 paketindən istifadə et.
- `roundtrip.py` hər ixracı boş Blender səhnəsinə qaytarır, klipləri, UV-ləri və GLB-dəki şəkillərin oyun nüsxəsi ilə eyniliyini yoxlayır. FBX-də ORM avtomatik qurulmaya bilər. UE-də Tools/Prepare.py tərəfindən yaradılan material nümunələrindən istifadə et.

Mənbələr [Poly Haven CC0](https://polyhaven.com/license) saytındakı dark_wood, lacquered_cherry_wood, rosewood_veneer1 və [ambientCG CC0](https://docs.ambientcg.com/license/) kolleksiyasındakı Metal046B, Metal055A, Leather026, Leather030 fayllarıdır. Wood051 giriş nəzarətində oxunur, son səthdə istifadə edilmir. Alınan fayllar inputs.json-da qeyd edilib. Studiya mühiti Blender ilə paylanan Greg Zaal-ın courtyard.exr faylıdır, CC0. Səs effektləri layihənin foley/foley.py kodu ilə sintez edilir.

## Baku Drive və yoxlama

[Material və rakurs təhlili](Art.md) V4 və daha əvvəlki V3 modeli ilə fərqləri göstərir. Oyun üçün Qala_BakuDrive_UE58_v5.zip mənbə paketindən istifadə et. BakuDrive alt qovluğu həmin paketdəki baxış rejiminin dəyişən başlıqlarını, material yeniləyicisini, mənbə və animasiya testlərini saxlayır. Müstəqil Unreal modulu deyil. Əsas layihənin Source, UE_Baki və Feth qovluqları olduğu kimi qalır.

ZIP-dən çıxarılan Qala_v5 qovluğunu şəhəri açmadan yoxlamaq olur. Aşağıdakı əmri Arsenal qovluğundan işə sal.

```sh
python BakuDrive/verify.py /path/to/Qala_v5
```

Burada 192 yerli giriş faylı və 32 paket faylı SHA-256 ilə tutuşdurulur. Ardınca QGM və QAN1 bölmələri, material indeksləri və kadr sayları oxunur. Bu, paylanan ZIP-in yoxlamasıdır. Yerli yenidən yığmada Blender fərqli FBX identifikatorları yarada bilər.

BakuDrive-10s.cmd ilə başladıqdan sonra piyada J baxış, N növbəti model, V digər kamera, R daraq hərəkəti, P isə AKM və RPK üçün əlavə pozalardır. C++ yoxlamalarında bu rejimin görünüş və hərəkət hesablama hissəsi sınaqdan keçib. UE 5.8 Editor və 19,59 GB şəhər paketləri ilə icra təsdiqlənməyib. Skeletli FBX və GLB ixracları ayrıca verilir. Bu quruluşda personaj socket-ləri və Animation Blueprint əvəzinə əvvəlki QGM baxış rejimi işləyir.

## V5 · ayrıca baxış

V5 yalnız AKM və RPK üçün barmaq yastıqlarını, dərinin qatlarını, parça qolunu, materialları və hərəkətləri dəyişir. Darağın hərəkəti eyni görünən obyektlə bütövdür. İkinci eyni obyekt əvvəlki skelet quruluşunu qorumaq üçün gizlədilib. Ayrı əşya inventarı və atış sistemi yoxdur.

Tam yığmadan sonra aşağıdakı əmrləri Arsenal daxilində çalışdır. Bunlar 3D modeli ayrıca göstərir. Cihazdan asılı olaraq render vaxtı dəyişir.

```sh
STEPS=4 EXACT=1 blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P contact_qa.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P look.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P extract_high.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P hdr.py
python -m pip install moderngl glcontext
python cinema.py
WIDTH=1312 SM=1280 python sequence.py akm
WIDTH=1312 SM=1280 python sequence.py rpk
```

look.py hər bir .blend səhnəsindən Cycles ilə bir yan görünüş çıxarır. extract_high.py yalnız iki modelin yüksək detallı səthlərini ayırır. cinema.py EGL və OpenGL 3.3 ilə QGM və QAN1 fayllarından şəkillər çəkir. sequence.py üçün əlavə olaraq FFmpeg, libx264, drawtext və Linux DejaVu Sans şriftləri lazımdır. İki səssiz video və onlara uyğun WAV faylları yaranır. Montajda piyada hərəkətlərinə yumşaq giriş və çıxış əlavə edilib. Daraq hərəkətinin vaxtı saxlanılıb.

Oflayn HTML üçün Three.js r160 kitabxanasının MIT lisenziyalı three.min.js və THREE-LICENSE.txt fayllarını viewer-lib altına qoy. hdr.py mühiti yaratdıqdan sonra python show.py əmri iki GLB, onların teksturaları, səs və işıq məlumatlarından tək HTML yaradır. python qaweb.py yerli brauzerdə həmin nəticəni sınaqdan keçirir. Bunun üçün Playwright, Chromium və lazım olduqda CHROMIUM mühit dəyişəni tələb olunur. HTML-də modeli dəyişmək üçün N, kameranı dəyişmək üçün V, hərəkətlərə keçmək üçün P, daraq üçün R istifadə edilir.

BakuDrive qovluğundakı yeniləyicinin yoxlamaları fayl səviyyəsində aparılıb. Əl modelində bədən və tam dirsək skeleti yoxdur. Kamera sərbəst çevriləndə qolların sonu görünə bilər.
