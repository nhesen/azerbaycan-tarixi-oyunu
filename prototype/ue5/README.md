# Qala qapısı · UE 5.8

[Başlamaq](OXU.txt) · [Quraşdırma və yığma](BASLAT.md) · [Brauzer sınağı](Brauzer.md) · [Sınaqlar](Tests/OXU.md)

Bu, [47bd9f6e](https://github.com/nhesen/azerbaycan-tarixi-oyunu/commit/47bd9f6e1567e399852f646c510cd51d39cc7c18) bazasının və son yerli M2 versiyasının ayrı Unreal Engine layihəsidir. UE 5.8 daxilində yığma və işəsalma hələ təsdiqlənməyib. Əvvəlki [Godot layihəsi arxivdədir](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1). [Mənbə modelləri](../m1/README.md) UE sınaqları üçün saxlanılıb.

## Bakı uğrunda döyüş

[Fəth · 6-ya 6 brauzer nüsxəsi](Feth/README.md) Baku Drive modellərini, şəhər məlumatlarını, M1 animasiyalarını və M0 döyüş qaydalarını birləşdirir. Qoşa qala qapısını, Qız qalasını və Şirvanşahlar sarayını seçmək olur. Bu nüsxə WebGL 2 ilə işləyir. Aşağıdakı idarəetmə Unreal layihəsinə aiddir.

## İcra

QalaQapisi.uproject, Source və Config C++ layihəsini təşkil edir. Oyun boş Entry xəritəsində öz səhnələrini proqramla yaradır. Baslat ilk dəfə Unreal Editor-un öz Python plaqini ilə 52 tekstura faylı, üç neytral tekstura və 56 material variantı hazırlayır. Oyun zamanı Godot və Python prosesləri işləmir.

- **Enter** qala həyəti, süvari, qarovulçu və at üçün döyüşü açır. Məqsəd rəqibi məğlub etmək və ya meydanı 30 saniyə qorumaqdır. Əsas döyüş saatı saniyədə 60 addım işləyir. 1 və 2 ilə silah dəyişir. C++ variantında rəqib qərarları, zərbə və toqquşma hesablamaları sadələşdirilib. Oxun yolu cazibə ilə hesablanır. Nişan 12 metrə görə təxminidir.
- **B** əvvəlki məhəlləni, **V** OldCity sınaq küçəsini açır. Tikililər, obyektlər və çökmüş təkər izləri əvvəlki yerli mənbədən çevrilib. Bu iki səhnədə piyada gəzilir.
- **K** [Bakı xəritəsini](Atlas/ODbL.md) açır. Chrome-da Atlas/Baki.html açıb **Bakını 3D gəz** seçmək də olar. Xəritədə **F** piyada rejiminə keçir, **M** plana qaytarır. Bu görünüş WebGL 2-də işləyir. **1–5** şəhər üçün giriş məntəqəsini seçir.
- **Baki-Qos.cmd** Windows-da rəsmi tərtibatçı paketlərini razılıqla endirib hazırlayır. İnternet trafiki təxminən 19,6 GB, boş yer tələbi S seçdikdə təxminən 35 GB, Y seçdikdə 53 GB-dır. Şeyderlər və böyük şablonlar üçün əlavə ehtiyat saxla. S yeni arxiv hissələrini oxunduqca silir. [Addımlar](UE_Baki/OXU.md).
- **U** birləşdirilmiş tərtibatçı nüsxəsində şəhəri eyni oyun pəncərəsində açır. **F10** menyuya qaytarır. [Xəritənin qoşulması](UE_Baki/OXU.md) üçün ayrıca, istifadəsinə hüququn olan Baku.umap, Ground səviyyələri və asılılıqları lazımdır. Tam şəhər və onun daxilində döyüş bu buraxılışa daxil deyil.

İlk hazırlıqda Tools/Scenes.py üç səhnəni Tools/Worlds hissələrindən itkisiz açır və SHA-256 ilə yoxlayır. Mövcud fərqli səhnə faylının üzərinə yazmır. Brauzer sınağı yalnız yerli kompüter üçündür. Hazır ictimai oyun linki yoxdur.

## Modellər və hərəkət

Content/Scene qovluğundakı QGM1 fayllarında santimetrlə koordinatlar, səth istiqaməti, UV, rəng, üçbucaqlar və personajların sümük çəkiləri saxlanır. QAN1 faylları at və iki insan üçün 31 animasiya klipini ehtiva edir. QalaMesh.h oynaq çevirmələrini hesablayır. QalaStage.h atın belindəki nöqtə ilə süvarinin mövqeyini əlaqələndirir. QalaVisual.h həndəsəni UProceduralMeshComponent vasitəsilə göstərir. Hazırkı versiya animasiyanı CPU-da hesablayır. Kompüterdə sürət və video yaddaş ölçülməyib.

Qrafika ilkin keçiddir. Səhnəyə səmadan gələn işıq, günəş, yumşaq duman və dinamik kölgələr qoşulub. Lumen, Nanite, hazır redaktor səviyyəsi və standart SkeletalMesh resursları bu buraxılışa daxil deyil. Godot-a məxsus xüsusi material effektləri tam təkrarlanmır.

## Mənbələr

Baku Drive by orzazade, https://github.com/orzazade/baku-drive

Küçə və məhəllə üçün [əvvəlki uyğunlaşdırma](Notices/Bazar.md), [OldCity](Notices/OldCity.md), [MIT mətni](Notices/BakuDrive-MIT.txt), [Qız qalası](Notices/Qiz-MENBE.md) və [saray](Notices/Saray-MENBE.md) qeydləri saxlanıb. İstinad edilən modellər və teksturalar üçün [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) tətbiq olunur. Bu keçiddə səhnə vahidləri, koordinat oxları, material və hərəkət məlumatlarının formatı dəyişib. Müəlliflər bu variantı təsdiqləməyiblər. Notices qovluğunun qalan faylları ilkin oyunun müəlliflərini, o cümlədən CC0 mənbələrini göstərir. Oradakı köhnə Godot düymə izahları ilkin versiyaya aiddir.

<details>
<summary>Arxivdəki səhnələrdən resursların yenidən yaradılması</summary>

Yalnız resursları yenidən yaratmaq üçün əvvəlki Qala_Baki_Menbe arxivindəki prototype/m1, Godot 4.8, Python 3 və NumPy lazımdır. İdxaldan sonra layihənin kökündə aşağıdakı nümunədə SRC və TMP ayrıca tam yollar olmalıdır. TMP boş iş qovluğudur. Mövcud çevrilmiş faylları əvəz etməzdən əvvəl surətini saxla.

```sh
godot --headless --path "$SRC" --import
godot --headless --path "$SRC" --script "$PWD/Tools/Snapshot.gd" -- "$TMP"
python3 Tools/Convert.py "$TMP" "$SRC/assets"
python3 Tools/Anim.py "$SRC/assets" Content/Scene
python3 -B -c 'from Tools.Scenes import pack, DEST; pack(DEST)'
```

</details>

Normal işəsalma üçün bu əmrlər lazım deyil. Yeni material xəritələri əlavə etmisənsə başlatma skriptində --prepare seç. [Epic Games Windows tərtibat mühiti](https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-visual-studio-development-environment-for-cplusplus-projects-in-unreal-engine).
