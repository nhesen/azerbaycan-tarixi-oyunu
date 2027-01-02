# Qala Qapısı · AKM və RPK · 06

## Tutuş və qol

Hər iki modeldə on barmağın hərəsinin öz hərəkət vaxtı var. Əsas oynaqdan sonra orta və uc hissələr bir qədər gec bükülür. Baş barmağa ayrıca fırlanma və əks istiqamət verilib. Dəri sıxılarkən iki əlavə deformasiya kanalı dolğunu yastılaşdırır və tikişləri də özü ilə aparır. Deformasiya əvvəlcədən hazırlanıb. Oyun zamanı istənilən başqa əşyanın formasına uyğunlaşan fizika simulyasiyası yoxdur.

Qolun forması biləkdən dirsəyə doğru enli, dirsəyin iç tərəfində büzüşmüş parçalıdır. Bilək dönəndə ön qol burulmanın bir hissəsini götürür. Dirsək hərəkət edəndə qolun yuxarı hissəsi daha az dönür. Hər iki qol kamera üçün modellənib. Çiyinlər tam bədən skeletinə bağlanmayıb.

Blender mənbəsində Action Editor-dan `grip` seç. 0–96 arası sol əl və sağ əl növbə ilə boşalıb sıxılır. Hər barmağın öz idarə nöqtələri var. Qala oyun formatında sümük matrisi obyektə nəzərən yazılır, buna görə Blender-də sümüklər eyni kökə bağlıdır. İyerarxik IK və ya canlı fizika sistemi tələb olunmur. `Reload` daraq dəyişikliyini və əl hərəkətini saxlayır. `idle`, `walk`, `run` və `switch` ümumi hərəkət klipləridir. V5 materialları, silah gövdələri və səs saxlanıb.

## Təkrar yoxlama

- `contact_qa.py` proqramını ayrı-ayrı `TAKE=reload` və `TAKE=grip` ilə işə sal. `STEPS=4` hər kadrı dörd hissəyə bölür. 97 tam və 288 aralıq nümunədə əlcək və qol səthi gövdə və görünən daraqla müqayisə olunur. Blender faktiki deformasiyanı hesablayır. QAN sınağı paketlənmiş çəkiləri və matrislərarası xətti keçidi hesablayır.
- `qa6/digits.py` bir əl üzərində barmaq cütlərini yoxlayır. Yalnız hər iki üçbucağın mərkəzi barmaqların ovuca girdiyi kök zonasında olduqda həmin cüt nəzərə alınmır.
- `pressure_qa.py` seçilən barmağın iki dəri kanalını eyni pozada neytrallaşdırır. Ən böyük səth fərqini millimetrlə göstərir. Bu, barmağın ümumi hərəkətini və ya fiziki qüvvəni ölçmür.
- `meshcheck.py` əlcəyin torunu, UV sahəsini və tangentləri, `roundtrip.py` isə ixracdan sonra faylların yenidən açılmasını yoxlayır.
- Səth sınaqları nümunələnmiş mövqelərə aiddir. Hər bucaq, bütün animasiyalararası keçidlər, canlı Unreal kadrları və hədəf kompüterdə sürət ayrıca yoxlanmalıdır.

## Arxiv qeydləri · V5

## V4-dən V5-ə

Bu mərhələdə yalnız AKM və RPK üzərində işlədik. V4-dəki gövdələrin siluetini və 11 sümüklü quruluşu saxladıq. Barmaq uclarına yastıq, baş barmağın dibinə yumşaq keçid, biləyə tikiş və qatlar əlavə etdik. Parça qolu dirsəkdən bədənə doğru əydik. AKM üçün əlcək və qollar 46 268, RPK üçün 46 348 üçbucaqdır. Hər iki tərəfdə barmaqların hər falanqası ayrıca hərəkət etmir. Sağ əl tutuşu sabitdir. Soldakı barmaqlar öz dibindən hərəkət edir.

Dəri, zamşa və parça ayrı materiallardır. İstifadə olunan sahələrdə dərinin rəngi və işığı qaytarması dəyişir. Qolun toxunuşu biləyin ətrafına sarılır. Gövdədə metalın yanları ilə hamar səth eyni cür işıqlanmır. Laklı ağacın liflərini, kiçik ləkələri və kənar aşınmasını yenidən hesabladıq. Güclü işıqda nazik tikişlər və bəzi metal kənarlar hələ həddindən artıq parlaq görünə bilir.

V4-də 46 və 47-ci kadrların arasında iki eyni daraq modelinin ölçüsü eyni vaxtda kiçilirdi. V5-də bütün jest boyu bir görünən obyekt hərəkət edir. İkinci nüsxə gizli saxlanır. Kadrdan çıxan obyekt yenidən geri gəlir. Bu həll vizual animasiya üçündür. Oyunda iki ayrı darağın uçotunu aparmır. Əlin istiqamətini, aşağı nöqtədən dönüşünü, biləyin gecikməsini və sonda hərəkətin sönməsini dəyişdik.

Hər modeldə 97 tam, 288 Blender və 288 QAN aralıq mövqeyini yoxladıq. AKM V4-də altı aralıq anda səth kəsişməsi vardı. V5-də hər iki model üzrə bu nümunələrdə əlcəklə görünən obyektlər arasında kəsişmə aşkar edilmədi. Bu sınaq bütün mümkün poza və kameralara aid deyil. Qolu istənilən bucaqdan çevirdikdə onun sonu görünə bilər. Qala Qapısı üçün birinci şəxs modeli ilə tam bədən üzərində işləyən animasiya arasında fərq qalır.

Blender 4.3.2 ixracından sonra 12 FBX və GLB faylı təmiz səhnələrdə yenidən açıldı. Yerli 3D baxış AKM və RPK fayllarını internet söndürülmüş Chromium-da açdı. Yan, əldə və tək model rejimləri, işıq, böyütmə və animasiya vaxtı sınaqdan keçdi. QGM müqayisəsi və video ayrıca OpenGL 3.3 ilə hesablanıb. Bunlar Unreal Editor və ya Bakı xəritəsindən kadrlar deyil. RTX 3050 Ti üzrə ölçmə yoxdur. Battlefield ilə eyni keyfiyyət səviyyəsi təsdiqlənməyib.


## V4-də qurulmuş gövdələr

Əvvəlki V3 siluetini və əl animasiyasını başlanğıc nöqtəsi kimi götürdük. Qapaqla gövdənin birləşdiyi yerdə kontur, ştamplanmış relyef, qundağın incəlməsi, taxtanın metal ilə qovuşması və xırda metal elementlərin kənarları yenidən quruldu. AKM-in əyri darağının üzündəki çıxıntılar və RPK-nın dairəvi darağının istiqaməti, yan relyefi və işıq tutan kənarları ayrı işlənib. Oyun obyektləri yalnız xarici görünüş üçündür.

| Model | V3 | V4 yüksək detal | LOD0 | LOD1 | LOD2 |
|---|---:|---:|---:|---:|---:|
| AKM | 83 522 | 107 556 | 66 880 | 35 070 | 17 454 |
| RPK | 93 818 | 121 692 | 75 394 | 39 454 | 19 802 |

Rəqəmlər gövdə və taxılı bir darağın üçbucaqlarıdır. Skeletli faylda əlcəklər və gizli ikinci daraq da var. Əldə görünən versiyada əsas model LOD0-dır. LOD1 və LOD2 ayrıca statik GLB kimi verilir. Cari baxış rejimi onlara avtomatik keçmir.

## Materialların yoxlanması

- Hər silah üçün ayrıca 4K UV atlası var. Yüksək detallı həndəsədən səth normalı aşağı detallı modelə köçürülüb. Ətraf kölgələnmə hər hissədə ayrıca hesablanıb. Çıxarılan darağın kölgəsi gövdənin üstünə daimi həkk olunmur.
- Metalda çökəkliklərlə qabarıq kənarların aşınması fərqlidir. İşığın yayıldığı sahələrdə cızıq, toz, tutqun örtük və yağ izlərinin təsiri dəyişir. Ağacın rəngini, lifini və lakın işıq əksini eyni naxışla idarə etmirik. Dəri üçün iki səth qatından istifadə edilib.
- Blender mənbəyi və PNG masterləri 4096×4096 px-dir. Oyun və GLB 2048×2048 px, dəri, zamşa və parça xəritələri 1024×1024 px-dir. Mənbə ağac şəkilləri 4K, metal və dəri 1K-dır. Yekun 4K atlasda modelə uyğun kölgə, kənar və normal məlumatı ayrıca hesablanıb. 8K variant yaradılmayıb.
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
