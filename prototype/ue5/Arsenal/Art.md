# Qala Qapısı · AKM və RPK · 04

## Nə dəyişdi

Əvvəlki V3 siluetini və əl animasiyasını başlanğıc nöqtəsi kimi götürdük. Qapaqla gövdənin birləşdiyi yerdə kontur, ştamplanmış relyef, qundağın incəlməsi, taxtanın metal ilə qovuşması və xırda metal elementlərin kənarları yenidən quruldu. AKM-in əyri darağının üzündəki çıxıntılar və RPK-nın dairəvi darağının istiqaməti, yan relyefi və işıq tutan kənarları ayrı işlənib. Oyun obyektləri yalnız xarici görünüş üçündür.

| Model | V3 | V4 yüksək detal | LOD0 | LOD1 | LOD2 |
|---|---:|---:|---:|---:|---:|
| AKM | 83 522 | 107 556 | 66 880 | 35 070 | 17 454 |
| RPK | 93 818 | 121 692 | 75 394 | 39 454 | 19 802 |

Rəqəmlər gövdə və taxılı bir darağın üçbucaqlarıdır. Skeletli faylda əlavə əlcəklər və ikinci daraq var. Əldə görünən versiyada əsas model LOD0-dır. LOD1 və LOD2 ayrıca statik GLB kimi verilir. Cari baxış rejimi onlara avtomatik keçmir.

## Materialların yoxlanması

- Hər silah üçün ayrıca 4K UV atlası var. Yüksək detallı həndəsədən səth normalı aşağı detallı modelə köçürülüb. Ətraf kölgələnmə hər hissədə ayrıca hesablanıb. Çıxarılan darağın kölgəsi gövdənin üstünə daimi həkk olunmur.
- Metalda çökəkliklərlə qabarıq kənarların aşınması fərqlidir. İşığın yayıldığı sahələrdə cızıq, toz, tutqun örtük və yağ izlərinin təsiri dəyişir. Ağacın rəngini, lifini və lakın işıq əksini eyni naxışla idarə etmirik. Dəri üçün iki səth qatından istifadə edilib.
- Blender mənbəyi və PNG masterləri 4096×4096 px-dir. Oyun və GLB 2048×2048 px, yeni dəri xəritəsi 1024×1024 px-dir. Mənbə ağac şəkilləri 4K, metal və dəri 1K-dır. Yekun 4K atlasda modelə uyğun kölgə, kənar və normal məlumatı ayrıca hesablanıb. 8K variant yaradılmayıb.
- İlk UV keçidində xırda üçbucaqlar bir nöqtəyə yığılırdı. Yalnız UV açılışı zamanı müvəqqəti miqyas düzəlişi etdik. Növbəti keçiddə gövdə və daraqlarda sıfır sahəli UV üçbucağı qalmadı. Uzaq görünüşlərdə sadələşdirmədən sonra yaranan ikiüzlü yastı qalıqlar da silindi.
- Mikrodetallar kəskin yan işıqda aydın görünür. Geniş, yumşaq işıqda gövdənin yuxarı hissələri və qundağın parıltısı hələ nisbətən bərabərdir. Dərinin qırışlarını və ovcun təzyiq altında dəyişməsini daha yaxşı işləmək olar. Şəxsi barmaq izi şəkilləri istifadə edilməyib.

## Vizual müqayisə

| Baxılan iş | Yoxlanan meyar | AKM və RPK üzrə qərar |
|---|---|---|
| [Battlefield 1](https://www.artstation.com/artwork/WYRxJ) | Yaşlanmış ağacla metalın oxunaqlılığı | AKM-də qundaqla metal arasında rəng və nahamarlıq sərhədi yaxşı görünür. RPK-nın ağacında uzun liflər oxunur, lak daha az bərabər ola bilər. |
| [DICE · Battlefield V](https://ea_dice.artstation.com/projects/Vd9JYb) və [animasiya işi](https://ea_dice.artstation.com/blog/jMao/animating-weapons-for-battlefield-v) | Əl təması və obyektin ağırlığı | İki modeldə tutuş və hərəkətin sürəti ayrılıb. Barmaqların dərisi tam deformasiya olunmur. |
| [Battlefield 2042 · Art Blast](https://magazine.artstation.com/2021/11/battlefield-2042-art-blast/) | Səth keçidlərində idarə edilən parıltı | AKM-in üst qapağındakı və RPK-nın barabanındakı kənarlar kölgədə də seçilir. Bəzi nazik kənarlarda açıq xətt hələ güclüdür. |
| [Call of Duty · RYZIN ART](https://ryzinart.artstation.com/projects/qe8Xl2) və [RPK · Mykola Myhalenko](https://grinder.artstation.com/projects/2qZBEx) | Birinci şəxs kamerasına yaxın hissələr | AKM-in ştampları və RPK-nın dairəvi relyefi yaxın görünüşdə qalır. Bilək hissəsinin bükülməsi və arxa plandakı qolun silueti daha çox fərdiləşdirilə bilər. |

Bu, açıq portfolio materialları əsasında keyfiyyət təhlilidir. Eyni mühərrikdə ölçülən rəqabətli sınaq aparılmayıb. Referans oyunlardan fayl köçürülməyib.

## Dövr və mənbələr

1990–1995 üçün sovet dövründən gələn iki model seçilib. [Artilleriya Muzeyinin kolleksiyası](https://museum-artillery.ru/en/main-exposition/kalashnikov-a-man-a-weapon-a-legend.html) dövrü ayırmağa kömək edir. [Armémuseum fotosu](https://commons.wikimedia.org/wiki/File:AKM_automatkarbin,_Ryssland_-_7,62x39mm_-_Arm%C3%A9museum.jpg) və [RPK fotoqrafiyası](https://bronbojowa.pl/wp-content/uploads/2021/02/IMG_1422-copy.jpg) forma yoxlaması üçündür. Konkret Azərbaycan bölməsində məhz bu qundaq və daraq kombinasiyalarının işlədildiyi arxiv sənədi ilə təsdiqlənməyib.

[Met kolleksiyasındakı şəmşir](https://www.metmuseum.org/art/collection/search/31049) tarixi səhnələr üçün ayrıca müqayisə mənbəyidir. Poly Haven qılınclarını müasir səhnəyə daxil etmədik. Onların üslubu və tarixi XV əsr Şirvanına avtomatik aid edilə bilməz.

Materiallar [Poly Haven](https://polyhaven.com/license) və [ambientCG](https://docs.ambientcg.com/license/) CC0 mənbələrindən gəlir. Model, əlcək və hərəkətlər Qala Qapısı layihəsində hazırlanıb. Fon Blender ilə paylanan Greg Zaal-ın CC0 courtyard.exr mühiti və layihənin sınaq dekorudur. Kamera kadrları Bakı xəritəsində çəkilməyib.
