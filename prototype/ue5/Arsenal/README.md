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

`preview/akm.blend` və `preview/rpk.blend` rəngli həndəsə baxışıdır. Armaturda Action Editor ilə `Reload`, `idle`, `walk`, `run` və `switch` seçilir. Əl təması sınağı daraq dəyişməsinin 0–96 tam kadrlarında əlcək üçbucaqlarını gövdə və aktiv daraqla tutuşdurur. Aralıq vaxtlar və UE animasiya qarışdırması yoxlamaya daxil deyil. `cache` mövcuddursa oyun variantı işlənir. Yüksək detallı həndəsə üçün HIGH=1 seçilə bilər.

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
- `game/Content/Scene/` QGM, QAN1 başlıqlı animasiya və səs fayllarını saxlayır. `game/Tools/SourceArt/` daxilində oyun üçün 2048 px atlaslar, 1024 px dəri və əlcəyin kiçik materialları hazırlanır. Bu qovluq yalnız generatordan çıxan faylları ehtiva edir. Quraşdırma üçün ayrıca tam Baku Drive v4 paketindən istifadə et.
- `roundtrip.py` hər ixracı boş Blender səhnəsinə qaytarır, klipləri, UV-ləri və GLB-dəki şəkillərin oyun nüsxəsi ilə eyniliyini yoxlayır. FBX-də ORM avtomatik qurulmaya bilər. UE-də Tools/Prepare.py tərəfindən yaradılan material nümunələrindən istifadə et.

Mənbələr [Poly Haven CC0](https://polyhaven.com/license) saytındakı dark_wood, lacquered_cherry_wood, rosewood_veneer1 və [ambientCG CC0](https://docs.ambientcg.com/license/) kolleksiyasındakı Metal046B, Metal055A, Leather026, Leather030 fayllarıdır. Wood051 giriş nəzarətində oxunur, son səthdə istifadə edilmir. Alınan fayllar inputs.json-da qeyd edilib. Studiya mühiti Blender ilə paylanan Greg Zaal-ın courtyard.exr faylıdır, CC0. Səs effektləri layihənin foley/foley.py kodu ilə sintez edilir.

## Baku Drive və yoxlama

[Material və rakurs təhlili](Art.md) ilk V3 modeli ilə fərqləri göstərir. Oyun üçün Qala_BakuDrive_UE58_v4.zip mənbə paketindən istifadə et. BakuDrive alt qovluğu həmin paketdəki baxış rejiminin dəyişən başlıqlarını, material yeniləyicisini, mənbə və animasiya testlərini saxlayır. Müstəqil Unreal modulu deyil. Əsas layihənin Source, UE_Baki və Feth qovluqları olduğu kimi qalır.

ZIP-dən çıxarılan Qala_v4 qovluğunu şəhəri açmadan yoxlamaq olur. Aşağıdakı əmri Arsenal qovluğundan işə sal.

```sh
python BakuDrive/verify.py /path/to/Qala_v4
```

Burada 192 yerli giriş faylı və 26 paket faylı SHA-256 ilə tutuşdurulur. Ardınca QGM və QAN1 bölmələri, material indeksləri və kadr sayları oxunur. Bu, paylanan ZIP-in yoxlamasıdır. Yerli yenidən yığmada Blender fərqli FBX identifikatorları yarada bilər.

BakuDrive-10s.cmd ilə başladıqdan sonra piyada J baxış, N növbəti model, V digər kamera, R daraq hərəkəti, P isə AKM və RPK üçün əlavə pozalardır. C++ yoxlamalarında bu rejimin görünüş və hərəkət hesablama hissəsi sınaqdan keçib. UE 5.8 Editor və 19,59 GB şəhər paketləri ilə icra təsdiqlənməyib. Skeletli FBX və GLB ixracları ayrıca verilir. Bu quruluşda personaj socket-ləri və Animation Blueprint əvəzinə əvvəlki QGM baxış rejimi işləyir.
