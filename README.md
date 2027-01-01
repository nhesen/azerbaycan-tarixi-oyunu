# Azərbaycan tarixi oyunu

Azərbaycan tarixindən ilham alan PC oyunu layihəsi. Oyunçu eyni döyüşdə həm sərkərdə kimi orduya əmr verə, həm də öz ordusundakı bir əsgərin idarəsini götürə biləcək.

## Qala qapısı · Unreal Engine 5.8

**[Oyunu işə sal](prototype/ue5/BASLAT.md)** · [İdarəetmə](prototype/ue5/README.md) · [Bakı xəritəsini qoş](prototype/ue5/UE_Baki/OXU.md) · [Sınaqlar](prototype/ue5/Tests/OXU.md)

Aktiv layihə [QalaQapisi.uproject](prototype/ue5/QalaQapisi.uproject) faylıdır. C++ kodu [Source/QalaQapisi](prototype/ue5/Source/QalaQapisi) qovluğundadır. Qala döyüşü, məhəllə və OldCity küçəsi üçün Godot quraşdırmağa ehtiyac yoxdur.

| Məqsəd | Haradan başlamaq olar |
|---|---|
| Bakıda 6-ya 6 döyüş | [Fəth · brauzer nüsxəsi](prototype/ue5/Feth/README.md). Baku Drive modelləri ilə üç məkanda sərkərdə və oxçu kimi döyüş. |
| Tam 3D Bakı | Windows-da [Baki-Qos.cmd](prototype/ue5/Baki-Qos.cmd) vasitəsilə 11 hissəni endir. Endirmə təxminən 19,6 GB-dır. Quraşdırma üçün [disk tələblərini](prototype/ue5/UE_Baki/OXU.md) yoxla. |
| Xəritəyə oflayn baxış | [Atlas](prototype/ue5/Atlas) qovluğunu bütöv saxla və `Baki.html` faylını Chrome-da aç. [Xəritə mənbələri](prototype/ue5/Atlas/ODbL.md) |
| Modellər və animasiya | [Blender görüntüsü](prototype/ue5/Tests/Blender/Qala_Baki_UE_Data_Blender.jpg) · [Mənbə modelləri](prototype/m1/README.md) |
| Lokal brauzer yayımı | [Pixel Streaming təlimatı](prototype/ue5/Brauzer.md) |

Tam Bakı səhnəsinin UE 5.8-də açılması və brauzer yayımı hələ canlı sınaq gözləyir.

## Əvvəlki mərhələlər

- **M1** · [Godot 4.8 prototipinin arxivi](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1) · [Sınaq qeydləri](docs/m1/STATUS.md) · [Tarixi mənbələr](docs/m1/history/README.md)
- **M0** · [6-ya 6 brauzer prototipi](prototype/m0/README.md) · [Oflayn HTML](prototype/m0/Qala_Qapisi_M0.html) · [Sınaqlar](prototype/m0/DAVAM.md)
- [Layihə sənədləri](docs/README.md) · [Təsdiqlənmiş oyun qaydaları](docs/decisions/M0.md) · [İlk döyüşün ssenariləri](docs/game-design/M0_Game_Developer_v1.md)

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
