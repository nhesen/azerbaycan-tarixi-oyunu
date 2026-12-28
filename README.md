# Azərbaycan tarixi oyunu

Azərbaycan tarixindən ilham alan PC oyunu layihəsi. Oyunçu eyni döyüşdə həm sərkərdə kimi orduya əmr verə, həm də öz ordusundakı bir əsgərin idarəsini götürə biləcək.

**[Qala qapısı · İlk sınağı aç](prototype/m0/README.md)** · [Oflayn HTML](prototype/m0/Qala_Qapisi_M0.html) · [Sınaqlar və məlum çatışmazlıqlar](prototype/m0/DAVAM.md)

**Hazırkı mərhələ** — ilk 6-ya 6 döyüşün yazılı qaydaları yoxlanıb. [QA qərarına](docs/qa/M0_QA_Decision_v1.md) əsasən ilk texniki sınaq qurulub. Bu qolda yuxarıdan görünən, klaviatura və siçanla idarə olunan brauzer prototipi var. Tam 3D PC versiyasının qəbulu açıqdır. Reponun adı işçi addır.

[Layihə sənədləri](docs/README.md) · [Təsdiqlənmiş oyun qaydaları](docs/decisions/M0.md) · [İlk döyüşün ssenariləri](docs/game-design/M0_Game_Developer_v1.md)

## Oyun ideyası

- **Fəth** rejimində iki ordu bir bölgə uğrunda qarşılaşır.
- **İmperiya** rejimində yürüşlərin və diplomatik qərarların nəticələri sonrakı hadisələrə təsir edir.
- Eyni hadisəni öz dövrünün mühitində və ya müasir Azərbaycan mənzərəsində oynamaq nəzərdə tutulur. Ordular və avadanlıq hadisənin dövrünə uyğun qalır.
- Oyunçunun nəticəsi ilə sənədləşdirilmiş tarixi nəticə ayrıca göstəriləcək.

## İlk sınaq üçün təklif

“Qala qapısı” müasir Bakıda iki orta əsr ordusunun qarşılaşdığı bədii ssenaridir. Sınaqda oyunçu sərkərdədən oxçuya keçəndə bölüklərin son əmri yerinə yetirməyə davam edib-etmədiyi yoxlanacaq.

M0 üçün iki yol, bir meydan, 12 döyüşçü və 4 at nəzərdə tutulur. Mühərrik seçimi və cihazda performans sınaqları hələ açıqdır.

## İş bölgüsü

| İstiqamət | Məsuliyyət |
| --- | --- |
| Game Developer | Döyüş, idarəetmə, kamera və sistemlərin birləşdirilməsi |
| World & Graphics | Məkanlar, 3D modellər, animasiya və qrafika |
| AI & History | Ordu davranışı, tarixi mənbələr və ensiklopediya |
| Critic & QA | Müstəqil yoxlama, xətaların təkrarlanması və düzəlişlərin təsdiqi |
