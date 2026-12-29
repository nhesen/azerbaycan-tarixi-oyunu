# Azərbaycan tarixi oyunu

Azərbaycan tarixindən ilham alan PC oyunu layihəsi. Oyunçu eyni döyüşdə həm sərkərdə kimi orduya əmr verə, həm də öz ordusundakı bir əsgərin idarəsini götürə biləcək.

## Qala qapısı · Unreal Engine 5.8

[Layihə və idarəetmə](prototype/ue5/README.md) · [İşəsalma](prototype/ue5/BASLAT.md) · [Bakı xəritəsi](prototype/ue5/UE_Baki/OXU.md) · [Yerli brauzer sınağı](prototype/ue5/Brauzer.md) · [Yoxlamalar](prototype/ue5/Tests/OXU.md)

C++ prototipinin mənbəyində qala döyüşü, məhəllə və OldCity küçəsi var. [Oflayn Bakı xəritəsi](prototype/ue5/Atlas/ODbL.md) üçün Atlas/Baki.html faylını Chrome-da aç. Windows-da 3D şəhəri hazırlamaq üçün [Baki-Qos.cmd](prototype/ue5/Baki-Qos.cmd) rəsmi tərtibatçı mənbələrini və təxminən 19,6 GB əlavə məlumatı ala bilir. UE 5.8-də real şəhərin açılması və brauzer yayımı hələ sınaq gözləyir.

[Modellərin Blender-də önbaxışı](prototype/ue5/Tests/Blender/Qala_Baki_UE_Data_Blender.jpg)

## Qala qapısı · M1

[3D döyüşü işə salmaq və idarə etmək](prototype/m1/README.md) · [İnteqrasiya və yoxlamalar](docs/m1/STATUS.md) · [Model mənbələri](prototype/m1/assets/ASSET_LICENSES.md)

![Bakı qalasından ilhamlanan tək tağlı qapı qarşısında döyüş](prototype/m1/world/proof/preview.jpg)

Bu sınaqda bir oyunçu, bir at və bir qarovulçu var. Godot 4.8 stable ilə `prototype/m1/project.godot` faylını idxal et. **F5** ilə aç, **Enter** ilə başla. **F** ata minir, **WASD** hərəkət etdirir, **1** qılıncı, **2** yayı seçir. Sol düymə ilə hücum et, sağ düymə ilə müdafiə olun.

İlk səhnənin vizual təsdiqi açıqdır. Geniş xəritə və kampaniya bu nüsxəyə daxil deyil.

## M0 · Brauzer prototipi

[6-ya 6 döyüş](prototype/m0/README.md) · [Oflayn HTML](prototype/m0/Qala_Qapisi_M0.html) · [Sınaqlar və məlum çatışmazlıqlar](prototype/m0/DAVAM.md)

[Layihə sənədləri](docs/README.md) · [Təsdiqlənmiş oyun qaydaları](docs/decisions/M0.md) · [İlk döyüşün ssenariləri](docs/game-design/M0_Game_Developer_v1.md)

## Oyun ideyası

- **Fəth** rejimində iki ordu bir bölgə uğrunda qarşılaşır.
- **İmperiya** rejimində yürüşlərin və diplomatik qərarların nəticələri sonrakı hadisələrə təsir edir.
- Eyni hadisəni öz dövrünün mühitində və ya müasir Azərbaycan mənzərəsində oynamaq nəzərdə tutulur. Ordular və avadanlıq hadisənin dövrünə uyğun qalır.
- Oyunçunun nəticəsi ilə sənədləşdirilmiş tarixi nəticə ayrıca göstəriləcək.

## M0 üçün ilkin ssenari

“Qala qapısı” müasir Bakıda iki orta əsr ordusunun qarşılaşdığı bədii ssenaridir. Sınaqda oyunçu sərkərdədən oxçuya keçəndə bölüklərin son əmri yerinə yetirməyə davam edib-etmədiyi yoxlanacaq.

M0 üçün iki yol, bir meydan, 12 döyüşçü və 4 at nəzərdə tutulub. M1-də sınağın miqyası birəbir döyüşlə məhdudlaşıb.

## İş bölgüsü

| İstiqamət | Məsuliyyət |
| --- | --- |
| Game Developer | Döyüş, idarəetmə, kamera və sistemlərin birləşdirilməsi |
| World & Graphics | Məkanlar, 3D modellər, animasiya və qrafika |
| AI & History | Ordu davranışı, tarixi mənbələr və ensiklopediya |
| Critic & QA | Müstəqil yoxlama, xətaların təkrarlanması və düzəlişlərin təsdiqi |
