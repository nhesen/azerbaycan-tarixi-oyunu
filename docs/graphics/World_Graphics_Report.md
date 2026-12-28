# Azərbaycan tarixi oyunu üçün 3D dünya və qrafika

**World & Graphics · Tədqiqat hesabatı · 29 dekabr 2026 · PC**

**Tövsiyə.** İlk sınaq üçün bütün Bakını modelləşdirməyə ehtiyac yoxdur. Əvvəlcə eyni küçədə iki sualı yoxlamağı təklif edirəm. Sərkərdə atlıları geniş yola göndərməklə nə qazanır? Oxçuya keçəndə ön sıranın qalxanları arasından həqiqətən atəş aça bilirmi? Əvvəlcə qapının iç üzünü, qalxanın arxasını, oxçunun əllərini və atın yerə təmasını inandırıcı göstərmək daha faydalıdır.

| İndi verilə bilən qərar | Əsaslandırma | Nə vaxt yenidən baxmalı |
|---|---|---|
| Prototipi **0 USD əlavə alış və 0 Meshy krediti** ilə planlaşdırmaq | Sadə keçidlər, açıq lisenziyalı sınaq modelləri və özümüzün hazırlayacağımız hissələr oyun suallarını yoxlamağa yetə bilər | Sınaqda konkret çatışmayan obyekt müəyyən ediləndə |
| Müasir Bakı üçün Qoşa Qala qapılarını namizəd saxlamaq | İki tağın yanaşı görünüşü tarixi baxımdan dövrə bağlıdır. Bu quruluşu bütün əsrlərə köçürmək olmaz | Məkan, hadisə və tarixi kəsik seçiləndə |
| Keçidi, silahın tutuşunu və at avadanlığını Blender-də hazırlamaq | Santimetrlərlə fərq atın keçməsinə, oxun yoluna və əlin dəstəyə çatmasına təsir edir | İlk ölçü və hərəkət sınağında |
| Əvvəl sadə işıq, real kölgə və paylaşılan materiallar sınamaq | 4 GB video yaddaşda hər əsgərə ayrıca yüksək ölçülü təsvir vermək bahadır | Yığılmış oyunda tam qarşılaşma ölçüləndə |

**Oxuma yolu** · [Bakı və tarixi bərpa](#baki) · [İnsan və at](#personaj) · [Alətlər və lisenziyalar](#lisenziya) · [PBR və işıq](#material) · [RTX 3050 Ti](#rtx) · [3D modellərin siyahısı](#siyahi) · [Qala qapısı planı](#plan)

### Reponun vəziyyəti və hesabatın sərhədi

İlk addım kimi [nhesen/azerbaycan-tarixi-oyunu](https://github.com/nhesen/azerbaycan-tarixi-oyunu) reposunun məlumatları və `main` qolundakı [README.md](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/main/README.md) oxundu. Repo açıqdır. Yoxlamada README faylının Git obyekt identifikatoru `0ef46438348bb8cdbfaf9d34fc12d7de163cf0d3` idi. Bu identifikator yalnız həmin faylın versiyasına aiddir. Layihə README-yə görə konsepsiya mərhələsindədir. Mühərrik və ilk səhnə seçilməyib. Araşdırma World & Graphics üçün verilmiş layihə təsvirinə və README-yə əsaslanır.

Buradakı **faktlar** mənbə keçidləri ilə, **hesablamalar** fərziyyələri ilə, **sınaq təklifləri** isə qəbul meyarları ilə verilib. Qiymət nümunələrinə əmək, elektrik, mövcud kompüter, nəqliyyat və ayrıca icazələrin xərci daxil edilməyib. Bu araşdırmada xəritə çıxarışı və ya model endirilməyib. Yerində ölçü, Meshy hesabının yoxlanması, oyun və cihaz sınağı aparılmayıb. GitHub-a yazılmayıb. Heç bir sifariş verilməyib.

<a id="baki"></a>

## 1. Bakı xəritəsindən oynanılan 3D məkana

**Ərazi seçimi.** Qoşa Qala qapıları seçilərsə, əvvəlcə qapıdan meydana iki istiqamətdə gedib qayıtmağa yetən bir hissə hazırlansın. Oyunun ölkə xəritəsində Bakı ilə başqa şəhər arasındakı yol qısaldıla bilər. Atın tağdan keçməsini, piyadanın çiyninin divardan məsafəsini və oxçunun görmə xəttini isə yerli ölçülər müəyyən etməlidir.

İlkin iş sahəsi üçün təklif qapını mərkəzə alan **300 × 300 m** hissə və ətrafında hər istiqamətdə **100 m** fon zolağıdır. Beləliklə, ətraf tikililərlə birlikdə 500 × 500 m öyrənilər, yaxın detal ilk növbədə iki marşruta ayrılar. Bunlar sınaq üçün təxmini sərhədlərdir. Meydanın ölçüsü hələ dəqiqləşdirilməyib. Sərhəd süvarinin sürət yığması, geri çəkilməsi və kamera dönüşündə görülən məsafəyə əsasən dəyişməlidir.

### Məlumatı necə hazırlamaq olar?

1. **Mənbəni sabitləşdirmək.** [Geofabrik-in Azərbaycan çıxarışından](https://download.geofabrik.de/asia/azerbaijan/index.html) yığcam `.osm.pbf` faylı və ya ilkin baxış üçün hazır GeoPackage seçilsin. PBF xəritənin obyekt və əlaqələrini daşıyır. GeoPackage bir neçə coğrafi qatı bir faylda saxlayır. Buraxılış tarixi, mənbə, kəsilən sərhəd, obyekt identifikatorları və istifadə şərtləri qeyd olunsun. Ərazinin kənarında yarımçıq qalan binalar üçün ehtiyat sahə saxlamaq lazımdır.
2. **Qatları ayırmaq.** Pulsuz [QGIS](https://qgis.org/) xəritə məlumatını müqayisə etməyə, [GDAL](https://gdal.org/en/stable/drivers/vector/osm.html) isə onu işlək formata çevirməyə imkan verir. Divarlar, qapılar, binalar, yollar, piyada sahələri, pillələr, körpülər və yaşıllıq ayrılıqda saxlanılsın. Açıq kontur, üst-üstə düşən bina, bağlanmış həyət və eyni səviyyəyə düşən körpü aşkar ediləndə düzəliş ayrıca qeyd olunsun.
3. **Metrə keçmək.** Bakı üçün [WGS 84 / UTM 39N, EPSG:32639](https://epsg.io/32639) uyğun başlanğıcdır. Dərəcə ilə yazılmış koordinatlar bu sistemə çevrilsin. Qapının seçilmiş sabit nöqtəsini başlanğıc götürsək, yerli koordinatlar `x = E − E₀`, `y = N − N₀`, `z = H − H₀` olar. E şərq, N şimal məsafəsi, H ortaq istinad səviyyəsinə görə hündürlükdür. Qlobal başlanğıc saxlanılsın ki, növbəti küçə düzgün birləşsin. Mühərrik seçiləndə oxların istiqaməti və metr çevirməsi məlum uzunluqlu nümunə ilə yoxlanmalıdır.
4. **İlkin həcmləri qurmaq.** [BlenderGIS](https://github.com/domlysz/BlenderGIS) vasitəsilə kiçik sınaq sahəsində Shapefile, GeoTIFF və ya OSM XML ötürülməsi sınaqdan keçirilə bilər. Quraşdırılacaq Blender versiyası ilə uyğunluq ayrıca yoxlanmalıdır. [Shapefile idxalı barədə qeyddə](https://github.com/domlysz/BlenderGIS/wiki/Shapefile-import) daxili boşluqlu çoxbucaqlılar üçün məhdudiyyət göstərilir. Həyət dolursa, onu bölünmüş səthlə yenidən qurmaq lazımdır.
5. **Fiziki sərhədi tutuşdurmaq.** Görünən xarici səth, hərəkəti saxlayan sadə maneələr və bölüklərin yol tapa bildiyi sahə ayrı yoxlanmalıdır. Atlı üçün tağın mərkəzi və çiyin səviyyəsində kənar boşluq, piyada üçün pillə, kamera üçün divara yaxın dönmə, ox üçün buraxılış nöqtəsindən hədəfə xətt ölçülsün.

**İdxalın yoxlanması.** Tutaq ki, mənbədə divarın şərq ucunun koordinatı başlanğıcdan 20 m şərqdə, 5 m şimalda və 0,4 m yuxarıdadır. Blender-də həmin hissə yerli sistemdə (20, 5, 0,4) m olmalıdır. Mühərrikin şaquli oxu dəyişsə belə, başlanğıcdan üfüqi məsafə təxminən 20,62 m qalmalıdır. İkinci nümunədə şimal istiqamətini yoxlamaq güzgü kimi çevrilmiş xəritəni üzə çıxarar. Sonra giriş və çıxışın səviyyə fərqi ayrıca ölçülür.

**Bakı tanınırmı?** Üç xüsusiyyəti prioritet saxlayardım. Küçələrin birləşmə bucağı oyunçuya dönəcəyi yeri xatırladır. Fasadın yol kənarından məsafəsi meydanın ilk göründüyü anı dəyişir. Bürclərin, tağların və dam xəttinin bir-birinə nisbəti istiqaməti geri dönüşdə də göstərir. Gələcək sınaqda yer adını gizlədib həm Bakını tanıyan, həm də ilk dəfə görən oyunçudan meydana gedən və qayıdan yolu tapması istənilsin.

## 2. OpenStreetMap və digər coğrafi mənbələr

| Mənbə | Oyuna verdiyi məlumat | Çatışmazlıq və istifadə şərti |
|---|---|---|
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | Yol şəbəkəsi, binaların yer planı, keçidlər və obyekt adları | Məlumat pulsuzdur, ODbL 1.0 tətbiq olunur. Bakı üzrə tamlıq və ölçü dəqiqliyi bu işdə sahədə yoxlanmayıb. |
| [Overture Buildings](https://docs.overturemaps.org/guides/buildings/) | Bina konturlarını tutuşdurmaq, bəzi [bina hissələrinin](https://docs.overturemaps.org/schema/reference/buildings/building_part/) hündürlüyünü axtarmaq | [Buildings mövzusu ODbL-dir](https://docs.overturemaps.org/attribution/). Faktiki təchizatçıların qeydləri saxlanmalıdır. OSM də mənbələr sırasındadır, üst-üstə düşmə həmişə müstəqil təsdiq sayılmır. |
| [UNESCO-nun Bakı üzrə materialları](https://whc.unesco.org/en/list/958/) və [İçərişəhər Qoruğu](https://icherisheher.gov.az/monuments/show/qala-divarlari) | Tikilinin dövrü, müdafiə quruluşu və bərpa tarixçəsi | Saytdakı foto və planı oyunun teksturası kimi yaymaq hüququ ayrıca aydınlaşdırılmalıdır. |
| Komandanın icazəli ölçü və çəkilişləri | Tağın sərbəst eni, hündürlük fərqi, fasad dərinliyi, aşağıdan görünüş | Ölçmə üsulu, tarix, səhv payı və istifadə hüququ saxlanmalıdır. Səfər, çəkiliş və mütəxəssis işi ayrıca xərc yarada bilər. |

[OSM-in bina təsvir qaydasına](https://wiki.openstreetmap.org/wiki/S3DB) əsasən `height` tam hündürlüyü göstərir. Ona `roof:height` ikinci dəfə əlavə edilməməlidir. `min_height` aşağı sərhədi bildirir. `building:part` olan yerdə bütöv bina ilə hissələri birlikdə doldurmaq keçidi bağlaya bilər. Yalnız `building:levels` varsa, ətrafdakı ölçülmüş eyni tipli tikililərdən mərtəbə hündürlüyü təxmin edilsin. Məlumat çatışmırsa, bu bina müvəqqəti həcm kimi işarələnsin.

Yol xəttinin eni avtomatik məlum olmur. `width`, `lanes`, `surface`, `sidewalk`, `bridge`, `tunnel`, `layer` və giriş nişanları yoxlanılsın. `layer` obyektlərin üst-alt münasibətini anlamağa kömək edir. Ondan metrlə yüksəklik hesablamaq olmaz. Hər iki marşrut üzrə **ölçülmüş / mənbədən götürülmüş / təxmin edilmiş / naməlum** bölgüsü ayrıca verilsin. Aşağı və yuxarı en təxminlərində yan-yana keçən at sayı dəyişirsə, həmin yer ölçülmədən taktiki balans sabitləşdirilməsin.

### Açıq repoda xəritə məlumatı

- [OSMF-in oyunlar üzrə qaydası](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines#Computer_games_and_simulations) menyu və ya titrlərdə istinada imkan verir. Nümunə mətn — “© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright”. Ətraflı məlumat oflayn buraxılışda da əlçatan saxlanılsın.
- [ODbL §§4.3–4.7](https://opendatacommons.org/licenses/odbl/1-0/) üzrə vizual məhsulla törəmə məlumat bazasını fərqləndirmək lazımdır. Törəmə bazanın və ya ondan hazırlanmış məhsulun ictimai istifadəsi zamanı həmin bazanı və ya fərqləri tam bərpa edən dəyişiklikləri və üsulu, əlavələrlə birlikdə maşınla oxuna bilən formada təklif etmək tələb olunur. İnternet üzərindən bu çıxış pulsuz olmalıdır. Bu öhdəlik avtomatik olaraq oyun kodunu, müstəqil personajları və animasiyaları əhatə etmir.
- OSM əsasında dəyişdirilən coğrafi qatı, öz modellərimizi və paylaşımı məhdud müqaviləli məlumatı ayrı saxlamaq məqsədəuyğundur. Faylları ayırmaq özlüyündə hüquqi müstəqilliyə zəmanət vermir. Oyun paketindən coğrafi məlumat təkrar çıxarıla bilirsə, yayım forması ayrıca yoxlanmalıdır.
- [Standart OSM xəritə serverindən](https://operations.osmfoundation.org/policies/tiles/) kütləvi şəkil endirmək əvəzinə yerli məlumat çıxarışından istifadə edilsin. [Google Maps Platform şərtləri](https://cloud.google.com/maps-platform/terms) peyk xəritəsindən yol və bina konturlarını köçürməyi, müəyyən təsvirlərdən 3D bina və Elevation API-dən relyef düzəltməyi qadağan edən konkret nümunələr verir. Bu mənbələr oflayn model istehsalı planına daxil edilməsin.

## 3. Relyef, peyk məlumatı və küçə səviyyəsində dəqiqlik

| Məhsul | Məkan ayırdetməsi və təyinat | Xərc və məhdudiyyət |
|---|---|---|
| [Copernicus DEM GLO-30](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) | Təxminən 30 m. Bakı ətrafındakı iri yamaclar və uzaq görünüş. Bina və bitki hündürlüyünü də əks etdirən səth modelidir. | Azərbaycan 2023_1 buraxılışında açıq əhatəyə daxil edilib. Lisenziya pulsuzdur. [Baxış xidməti üçün qeydiyyat və şərtlərin qəbulu](https://dataspace.copernicus.eu/news/2026-7-17-copernicus-dem-30m-view-service-license-acceptance) nəzərə alınmalıdır. |
| [USGS SRTM 1 Arc-Second](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-digital-elevation-shuttle-radar-topography-mission-srtm-1) | Təxminən 30 m. 2000-ci il radar məlumatı ilə iri yüksəklik fərqlərinin müqayisəsi | Açıq alternativdir. Copernicus-un bəzi boşluqları SRTM ilə tamamlanıb, buna görə [mənbə qatına](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM.html) baxmaq faydalıdır. |
| [Sentinel-2 L2A](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/S2L2A.html) | Görünən qırmızı, yaşıl və mavi kanallar 10 m, başqa kanallar 20 və 60 m. İri yaşıllıq sahələri, sahil və ümumi rəng münasibətləri | Pulsuzdur. Bulud və kölgə maskası, çəkiliş mövsümü və [Sentinel mənbə qeydi](https://ewds.climate.copernicus.eu/licences/ec-sentinel) nəzərə alınmalıdır. |
| [Azərkosmos](https://azercosmos.az/az/earth-observation/imagery) | Arxiv, stereo və üç fərqli baxışdan təsvir. Dam və şəhər həcmlərinin dəqiqləşdirilməsi üçün mümkün seçim | Konkret sahənin əhatəsi, tarix, minimum sifariş sahəsi, qiymət və törəmə modeli kommersiya oyununda yaymaq hüququ təsdiqlənməyib. İlk sınaq üçün alış tələb edilmir. |

**Daş pillənin hündürlüyünü peyk məlumatından götürmək olmaz.** Nümunə üçün 300 metrlik sahənin bir tərəfi 30 metrlik şəbəkədə təxminən 10 addıma, 10 metrlik kanalda 30 pikselə uyğun gəlir. Daha sıx şəbəkəyə çevirmək yeni ölçü yaratmır. Qala dibində yol yüksəkliklərini, səki kənarını, maili keçidi və pillələri yerli ölçülərlə qurmaq lazımdır.

Relyef üçün əvvəl su, boş xana, doldurma və hündürlük xətası qatları yoxlanılsın. Damların yerində yaranan süni təpələr küçə xəttinə uyğunlaşdırılsın. GLO-30 hündürlükləri EGM2008, SRTM isə EGM96 səviyyəsinə bağlıdır. Bu iki hündürlük sistemini uyğunlaşdırmadan fərqi relyef dəyişikliyi kimi yozmaq olmaz. Mənfi dəyərlər saxlanılsın. Mühərrik yalnız müsbət ədədlər qəbul edirsə, ortaq baza səviyyəsi çıxarılsın və həmin qiymət geriyə çevirmə üçün yazılsın.

**Yayım qeydi.** [GLO-30 lisenziyasının 6-cı maddəsində](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf#page=2) dəyişdirilmiş və orijinal məlumat üçün ayrı mətnlər, məsuliyyət barədə bildiriş və sonrakı istifadəçiyə ötürülən şərtlər verilir. Yayıma uyğun mətn birbaşa həmin sənəddən götürülsün. Dəyişdirilmiş Sentinel təsvirində “Contains modified Copernicus Sentinel data [Year]” yazılmalı, il faktiki məlumatın ili ilə əvəz edilməlidir. Bu iki məhsulun mənbə qeydləri fərqlidir.

## 4. İçərişəhər və Qoşa Qala qapıları

**Tarix baxımından əsas fərq ikiqat qala divarı ilə bir divarda yanaşı duran iki tağ arasındadır.** [UNESCO](https://whc.unesco.org/en/list/958/) İçərişəhərin XII əsr müdafiə divarlarının böyük hissəsini saxladığını qeyd edir. İndiki yanaşı girişlərin yaşını bundan çıxarmaq olmaz.

| Dəlil | Model üçün nəticə |
|---|---|
| [Qoruğun qala divarları haqqında arayışı](https://icherisheher.gov.az/monuments/show/qala-divarlari) Şamaxı və Səlyan girişlərində körpülərdən, quru istiqamətində iki müdafiə xəttindən və xarici qapının sonradan daxili divara keçirilməsindən bəhs edir. | Tarixi ssenaridə körpü, xəndək, daxili və xarici divar ayrıca araşdırılmalıdır. Burada göstərilən 8–10 m hündürlük və 3–3,5 m en daxili divara aiddir. Bu ölçülər tağın keçid eni deyil. |
| [Qoruğun elmi toplusunda, s. 129–130](https://icherisheher.gov.az/uploads/literature/pdf/icerisehertarixde_tarix-iceriseherde1544605536.pdf#page=130) Zülfüqar xan darvazasının Şamaxı darvazası yanında yerləşdirilməsi barədə 1886-cı il qərarı və 1887-ci ildə istifadəyə verilməsi qeyd olunur. Ümumi arayış hadisəni XIX əsrin ortalarına aid edir. | Yanaşı iki tağ müasir Bakı səhnəsi üçün güclü tanınma əlamətidir. Orta əsr səhnəsində bu düzülüşün təkrarı əsaslandırılmır. Dəqiq tarix ssenariyə təsir edərsə, şəhər dumasının sənədləri ilə tutuşdurulsun. |
| [Qoruğun bərpa qeydi](https://icherisheher.gov.az/activity/restorations/parnye-vorota) 2019-cu ilin ortasında başlayan layihənin iç və çöl fasadlarını, iki bürcü əhatə etdiyini göstərir. [2020-ci il rəsmi məlumatı](https://president.az/az/articles/view/39361) qapılar və Əziz Əliyev küçəsinə bitişik divar üzrə 2018–2019-cu illəri göstərir, tağ hörgüsü, pillələr və divarüstü yol barədə əlavə məlumat verir. | Müasir variant üçün çəkilişin tarixi qeyd edilsin. Təzə tikişlər, möhkəmləndirmələr və pillələrin görünüşü daha erkən dövrə avtomatik daşınmasın. |

**Yaxın planda nəyi qorumaq lazımdır?** Qoruğun təsvir etdiyi iki şir və aralarındakı öküz başı relyefi müasir görünüşün üst hissəsində yoxlanacaq əlamətlərdəndir. Onu ordulardan birinin bayrağına avtomatik keçirmək olmaz. Çöl görünüşündə hər tağın eni və dayağı, içəridə tavanın dərinliyi və qapı kənarları, geriyə baxışda bürclərin fasada qoşulduğu xətt ayrıca qeyd edilsin. Beləcə, bərpa yalnız bir foto bucağından asılı qalmaz.

**Namizəd marşrut.** Əziz Əliyev küçəsinə bitişik divar hissəsi çöl tərəfdən yaxınlaşma üçün araşdırılsın. İç tərəfdə [Yeraltı hamamın](https://icherisheher.gov.az/monuments/show/hammam-near-the-double-gates-shamakhi-underground-hammam) mövqeyi ətraf quruluşu anlamağa kömək edə bilər. Bu iki istinad geniş süvari yolunun, dar piyada keçidinin və bayraq meydanının real məkanda istədiyimiz formada mövcudluğunu təsdiqləmir. Uyğunsuzluq olarsa, əvvəl oynanılan hissənin sərhədi dəyişdirilsin. Yolu bədii şəkildə genişləndirmək ayrıca qərar kimi göstərilsin.

## 5. Müasir Bakı binalarının modelləşdirilməsi

Yaxın küçədə bütün pəncərələri eyni ölçüdə təkrarlamaq əvəzinə əvvəl mərtəbə xətti, girişlərin dərinliyi, eyvanların çıxıntısı və dam silueti müəyyənləşdirilsin. Müasir səhnədə gündəlik nəqliyyat və piyada axını göstərilməsə də, səki, asfalt tikişi, giriş pillələri və məhəccərlər yerin bugünkü xarakterini saxlaya bilər.

| Görünüş | Blender-də hazırlıq | Qəbul yoxlaması |
|---|---|---|
| Qapıdan dərhal görünən künc binası | Həqiqi kontur, yan fasad, tağlı və ya düz giriş, pəncərə oyuğu, eyvan altı, məhəccər | Atlı ilə küncü dönəndə görünüşün nə vaxt açıldığı və oxçunun aşağıdan nə gördüyü |
| Eyni küçənin təkrar hissələri | Bir neçə pəncərə, divar, karniz və eyvan modulu. [Blender instansiyaları](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/instances/instance_on_points.html) eyni hissəni bir neçə yerdə işlətməyə imkan verir. | Ritm, parlaq şüşənin hədəfi örtməməsi, mühərrikə ötürüləndə təkrar hissələrin yaddaş xərci |
| Uzaqdakı məhəllələr | Birləşdirilmiş iri həcmlər, sadə dam silueti və az material | Giriş kadrı və geri dönüşdə boş fon, qəfil itən bina və ya istiqamət qarışıqlığı olmaması |

Bağlı girişdə qapı qanadı və ya əsaslandırılmış maneə görünsün. Açıq keçiddə kamera və atlı üçün yer qalsın. Müasir tikilinin dəqiq surəti, foto və reklam nişanlarının kommersiya istifadəsi ayrıca qiymətləndirilsin. Müəlliflik hüququ ilə bağlı şərtlər 12-ci bölmədə verilib.

## 6. Tarixi qalaların rəqəmsal bərpası

[London Xartiyasının 4-cü prinsipinə](https://londoncharter.org/fileadmin/templates/main/docs/london_charter_2_1_en.pdf#page=8) uyğun olaraq hər detalın nə üçün belə göründüyünü sonradan yoxlamaq mümkün olmalıdır. Tarixi görünüş üçün əvvəl hadisənin ili və müdafiə xətti müəyyənləşsin.

1. **Planı yerinə oturtmaq.** [QGIS Georeferencer](https://docs.qgis.org/3.44/en/docs/user_manual/working_with_raster/georeferencer.html) vasitəsilə köhnə plan dəyişmədiyi əsaslandırılan, sahəyə səpələnmiş dayaq nöqtələrinə bağlansın. Uyğunlaşdırmada iştirak etməyən ayrıca nöqtələrdə xətalar metrlə yazılsın. Sonradan açılan qapı qədim plan üçün dayaq götürülməsin.
2. **Bugünkü səthi ölçmək.** İcazəli, üst-üstə düşən fotolardan [COLMAP](https://colmap.github.io/tutorial) ilə müxtəlif baxışlarda eyni nöqtələri tapmaq və üçölçülü səth çıxarmaq olar. Bu üsul fotoqrammetriya adlanır. Miqyas bir məlum uzunluqla qurulub digəri ilə yoxlanmalıdır. Tağın altı, yan səth, hər iki fasad və bürclə birləşmə çəkilsin. Təkrarlanan daş hörgü səhv uyğunlaşma yarada bilər.
3. **Dəlilə görə hissələrə ayırmaq.** Divarın yeri sənədlə təsdiqlənə, qapı qanadının quruluşu analoqdan götürülə, görünməyən arxa armatur bədii tamamlana bilər. Hər hissənin yanında mənbə, tarix, əsaslandırma və etibarlılıq qeyd edilsin. Mübahisəli hissə qalan modeli dəyişmədən əvəz oluna bilsin.
4. **Oyun üçün yenidən qurmaq.** Skan yalnız istinad kimi saxlanılsın. Tağ, divar, bürc, açılan qanad varsa menteşəsi, yer səthi və fiziki sərhədlər ayrıca qurulsun. Günəş və kölgə fotodan daş rənginə daimi həkk edilməsin. Qapının içindən keçərkən arxa üz və tağaltı boşluqlar yoxlanılsın.
5. **İki dövrü müqayisə etmək.** Eyni başlanğıc və baxış istiqaməti ilə iki gediş tutuşdurulsun. Ortaq hissə, dövrə görə itən yol və bədii dəyişiklik ayrıca göstərilsin. Müasir yolla tarixi divar kəsişərsə, divarı səssizcə köçürmək əvəzinə marşrutu dəyişməyin döyüşə təsiri qiymətləndirilsin.

**Yerli hüquqlar üzrə konkret yoxlama.** [Nazirlər Kabinetinin 368 nömrəli qərarı, 1.4, 2.2 və 3-cü bəndlər](https://frameworks.e-qanun.az/33/c_f_33810.html) milli mədəni irs nümunələrinin istifadəsi üzrə razılıq qaydasını, ictimai varidat və fiziki şəxslərin qeyri-kommersiya istifadəsi ilə bağlı istisnaları göstərir. Konkret rəqəmsal surətə tətbiqi obyektə və məqsədə görə aydınlaşdırılmalıdır. [İçərişəhər Qoruğu İdarəsinə](https://www.icherisheher.gov.az/contacts) gələcək müraciətdə çəkiliş, kommersiya oyununda istifadə və açıq repoda mənbə faylının yayılması ayrılıqda göstərilsin. Bu araşdırma heç bir icazənin alındığını təsdiqləmir.

<a id="personaj"></a>

## 7. Realistik insan modelləri

**Əsas sınaq oyunçunun seçdiyi oxçuya keçiddir.** Bir an əvvəl uzaqda görünən əsgərin az sonra barmaqları və biləyi ekranın ortasında olacaq. Yalnız iki sərkərdəni yüksək keyfiyyətlə hazırlasaq, bu keçid uğursuz alınar. Eyni skeletdən istifadə edən, üz və avadanlıq hissələri dəyişən bir insan bazası qurmağı təklif edirəm. Hər idarə oluna bilən rolda yaxından baxış üçün ayrıca detal səviyyəsi olmalıdır.

### 7.1. İnsan bazasının seçimi

| Yol | İstifadə sahəsi | Xərc və məhdudiyyət |
|---|---|---|
| [MakeHuman və Blender üçün MPFB](https://static.makehumancommunity.org/about/license.html) | Yetkin insan bədəninin nisbətlərini, başı və dəri örtüyünü qurmaq. Oyun üçün sadələşdirmə və geyim Blender-də tamamlanır. | Əsas resurslar CC0 ilə ödənişsizdir. CC0 müəllifə istinadı şərt qoymadan istifadə və dəyişiklik imkanı verir. Proqramın koduna başqa lisenziyalar aiddir. [Kənardan əlavə edilmiş saç, geyim və dərinin şərtləri](https://static.makehumancommunity.org/mpfb/faq/use_in_closed_source.html) ayrıca yoxlanır. |
| [Quaternius Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html) | İlk hərəkət, əlin silahla uyğunluğu və kamera sınağı. Pulsuz hissədə uyğun yetkin fiqur varsa, onu seçmək olar. | CC0. Paketin bir hissəsi pulsuzdur. Bütün modellər və redaktə edilən mənbə faylları həmin hissəyə daxil sayılmır. |
| Blender-də fərdi işləmə | Yaxın plandakı sərkərdənin üzü, oxçunun əlləri, dəbilqə ilə saçın uyğunluğu, dövrə aid geyim | Öz işimiz üçün əlavə model alışına ehtiyac yoxdur. Əsas xərc rəssamın vaxtı və düzəlişlərdir. İstinadların istifadə hüququ ayrıca qeyd edilir. |

Ən etibarlı ilkin seçim MPFB bazası və Blender-də əl ilə işlənmiş geyimdir. Süni intellektlə birləşik əsgər modeli yaratmaq sonradan hər bir qayışı bədəndən ayırmaq, silahı əldən çıxarmaq və dirsəyi yenidən qurmaq tələb edə bilər. Bu işin vaxtına qənaət edəcəyi hələ məlum deyil.

### 7.2. Eyni skeletdən fərqli insanlar

1. **Bədən və üz.** Başlanğıc üçün bir yetkin bədən, üç ayrı baş forması, iki saqqal forması və saqqalsız variant təklif olunur. Qaş, burun, çənə, saç xətti və dəri çalarlarında təbii fərqlər olsun. Məsafə dəyişəndə eyni əsgərin üzü, saçı və geyim rəngi dəyişməsin. Adlı personajın görünüş variantı onun daimi identifikatoru ilə saxlanılsın.
2. **Səth.** Alnın, yanağın və dodağın işığı necə qaytardığını ayrı tənzimləmək, gözün səthində zəif əks saxlamaq və saç üçün tekstura çəkilmiş az sayda nazik səth sınamaq mümkündür. Yaxın işıqda üz mum kimi görünürsə, əvvəl rəngə, parlaqlığa və kölgəyə baxılmalıdır.
3. **Hərəkət.** Bədən səthinin hansı sümüyə nə qədər tabe olduğunu müəyyən edən çəkilər ilkin olaraq avtomatik hesablana bilər. [Blender təlimatı](https://docs.blender.org/manual/en/5.2/animation/armatures/skinning/parenting.html) mürəkkəb hissələrdə əl ilə düzəliş ehtimalını izah edir. Qolu yuxarı qaldırma, yay gərmə və yəhərdə oturma zamanı çiyin, barmaqlar, dirsək, bud və diz yoxlanmalıdır.
4. **Geyim.** Köynək və üst geyimi bədənlə birlikdə əyilir. Dəbilqə, qın, ox qabı və qalxanın bərk hissələri öz formasını saxlayır. Yalnız bütün duruşlarda örtülü qalan bədən səthlərini gizlətmək olar. Əks halda qol qalxanda boşluq görünəcək.

**Qəbul meyarı.** Uzaqda əsgərin rolu, orta məsafədə müdafiə və ya hücum istiqaməti, yaxında isə əlin silahla təması görünür. Eyni səhnə günəşdə, tağın kölgəsində və arxadan işıq düşəndə təkrar izlənir. Tərəflər rəngsiz görüntüdə qarışırsa, dövrə uyğun fərqlər araşdırılır. Kifayət etməzsə, interfeysdə forması fərqli nişan sınanır.

## 8. Azərbaycan tarixində döyüşçü, silah və zireh

**Birinci bədii səhnə üçün də vahid dövr seçmək lazımdır.** Aşağıdakı dörd nümunə ayrı tədqiqat istiqamətləridir. Hamısını bir nəfərin üzərinə yığmaq əsassız görünüş yaradar. AI & History hər konkret qarşılaşmada ili, məkanı, tərəfi, döyüşçünün vəzifəsini və maddi imkanını dəqiqləşdirdikdən sonra həmin qrupa uyğun əşyalar seçilməlidir.

| İstinad | Model üçün faydalı məlumat | Dəlilin sərhədi |
|---|---|---|
| [Metropolitan Muzeyi, 04.3.211](https://www.metmuseum.org/art/collection/search/21977) | Ağqoyunlu Sultan Yaqubun adı yazılmış çalma formalı dəbilqə, 1478 – təqribən 1490. Hündürlüyü 28,3 sm, eni 22,9 sm, dərinliyi 22,2 sm. Müxtəlif bucaqlardan görünüşlər ölçü və siluetə kömək edir. | Muzey mənşəyi iki ehtimalla göstərir. Hökmdarın adının yazılması bütün piyada dəstəsinin belə dəbilqə daşıdığını sübut etmir. |
| [Milli Azərbaycan Tarixi Muzeyi, s. 70, inv. 3082](https://www.azhistorymuseum.gov.az/uploads/books/files/2021/03/azhistorymuseum.gov.az_863_Azrbaycanin_mudafi_silahlari_Defence_w.pdf#page=70) | XVI əsrə aid 40 sm uzunluqda ayaqlıq. Polad hissələrin halqalarla birləşməsi, dizdən topuğa daralan forma və gümüş işləmə görünür. | Konkret nümunənin bərk hissələrini modelləşdirmək olar. Nə vaxt və hansı orduda taxıldığını ayrıca əsaslandırmaq lazımdır. |
| [Həmin kataloq, s. 71, inv. 371](https://www.azhistorymuseum.gov.az/uploads/books/files/2021/03/azhistorymuseum.gov.az_863_Azrbaycanin_mudafi_silahlari_Defence_w.pdf#page=71) | XVI–XVII əsrlərə aid uzunqol, sinədən açılan halqalı dəmir zireh. Qol və yaxa quruluşu üçün nümunədir. | Azərbaycan dilində uzunluq 70 sm, ingiliscə 80 sm göstərilir. Ölçü dəqiqləşənədək bu zirehi miqyas etalonu götürməmək lazımdır. |
| [Şah Təhmasibin “Şahnamə”si, 745v vərəqi](https://www.metmuseum.org/art/collection/search/452185) | Təbriz, təqribən 1530–1535. At zirehinin örtük bölgüsü, atlıların bir-birinə nəzərən görünüşü və naxışların yeri üçün bədii istinad. | Əsər daha qədim hekayəni təsvir edir. Miniatürün çəkildiyi tarixlə səhnənin zamanı fərqlidir. Bütün Səfəvi atlılarının avadanlığını buradan çıxarmaq olmaz. |

**Təsvir hüququ.** Hər iki Met səhifəsində şəkillər ictimai mülkiyyət kimi işarələnib. Muzey [Open Access qaydasında](https://www.metmuseum.org/hubs/open-access) bu kateqoriyalı təsvirləri CC0 ilə təqdim edir. Azərbaycan muzeyinin kataloqu üçün oxşar açıq icazəni təsdiqləməmişik. Onu ölçü və müqayisə üçün oxumaq, şəkilləri oyun teksturasına çevirməzdən və ya kənar generasiya xidmətinə göndərməzdən əvvəl hüquqları aydınlaşdırmaq lazımdır.

### 8.1. Rol üzrə geyim və silahların qurulması

- **Piyada.** Əvvəl qalxanın arxa tutacağı, qolun keçdiyi boşluq, kənar qalınlığı və qılınc dəstəsinin ovuca oturması yoxlansın. Zərbə zamanı qalxanın kənarı düşmənin hərəkətini tam örtməsin.
- **Oxçu.** Yay gövdəsi, əyilən qollar, kiriş, ox və ox qabı ayrıca idarə olunsun. Ox qabının bərkidildiyi tərəf və barmaqların kirişi tutma üsulu seçilmiş dövrə görə araşdırılsın.
- **Süvari və sərkərdə.** Geyimin alt hissəsi yəhərdə iki yana açıla bilməlidir. Qın, uzun silah və qalxan atın boynu ilə kəsişməməlidir. Sərkərdəni seçdirmək üçün təsdiqsiz tarixi nişan və həddən artıq iri başlıq əlavə edilməsin.
- **Sonrakı dövrlər.** XX əsr bölmələri üçün ayrıca mənbələr, fərqli geyim qəlibləri, avadanlıq bərkitmələri və hərəkət dəsti tələb olunur. Orta əsr skeletinin yenidən istifadəsi mümkün olsa belə, silah tutuşu və yükün bədənə təsiri yenidən yoxlanmalıdır.

Halqalı zirehin hər halqasını hər əsgərdə həcmli qurmaq əvəzinə, yaxın modeldə silueti dəyişən hissələri saxlamaq, qalan halqa relyefini səth xəritəsinə köçürmək məqsədəuyğundur. Hərəkətdə xırda naxışlar titrəyirsə, uzaq görünüşdə naxışın kontrastını azaltmaq sınaqdan keçirilsin.

## 9. Qarabağ atının modelləşdirilməsi

### 9.1. Ölçü və görünüş üçün dəlillər

[Kənd Təsərrüfatı Nazirliyi](https://agro.gov.az/az/heyvandarliq/atciliq/qarabag-ati) müxtəlif tarixi tipləri ayırır və 144–150 sm cidov hündürlüyü qeyd edir. Cidov boyunla belin birləşdiyi, kürək sümükləri arasındakı yüksək hissədir. Ayaqdan başın ucunadək ölçü götürmək atı yanlış miqyasda qurmağa səbəb olar.

[FAO-nun cins təsvirində](https://www.fao.org/4/ah759e/ah759e13.htm) göstərilən orta ölçülər başlanğıc nisbətlərini müqayisə etməyə imkan verir.

| Ölçü | Ayğır | Madyan |
|---|---:|---:|
| Cidov hündürlüyü | 150 sm | 146 sm |
| Gövdənin çəp uzunluğu | 147 sm | 145 sm |
| Döş qəfəsinin çevrəsi | 169 sm | 164 sm |

Döş qəfəsinin çevrəsi döşün enindən fərqli ölçüdür. Bu rəqəmlər mənbədə təsvir edilən heyvanların ortalamasıdır. Onları bütün əsrlərdə, bütün atlar üçün dəyişməz standart saymaq olmaz. Ssenaridə hansı atların bu cinsə aid olduğu ayrıca araşdırılmalıdır.

### 9.2. Hazırlama üsulu

1. **İlkin sınaq.** [Quaternius Horse](https://poly.pizza/m/qvTrSG9pZF) CC0 ilə təqdim edilən sadə, animasiyalı FBX/glTF namizədidir. Müvəqqəti olaraq atın tutduğu sahə, kamera və keçid ölçüləri üçün yararlılığı yoxlanıla bilər. Fayl bu araşdırmada endirilməyib. Bu resurs Qarabağ atının etibarlı təsviri sayılmır.
2. **Əsas model.** Mənşəyi məlum bir neçə atın ön, yan, arxa və çəp görünüşlərini müqayisə edib hər fərdin ölçülərini ayrı saxlamalıyıq. Blender-də əvvəl kiçik baş, düz profil, dik tutulan boyun, dərin döş, əzələli sağrı və ayaq nisbətləri qurulsun. Sonra boyun əyildikdə və ayaq qalxdıqda bədən həcminə baxılsın.
3. **Tük və rəng.** FAO təsvirində kürən və qızılı çalarlı kəhər rənglər göstərilir. İşıqda dəyişən parıltını tükün istiqamətinə uyğun hazırlamaq lazımdır. Metal kimi parlayan sarı səth bu effekti pozar. Yal, quyruq və alın nişanı fərdləri ayırmağa kömək edir.
4. **At ləvazimatı.** Yəhər, altlıq, qarınaltı qayış, üzəngilər, başlıq, ağızlıq və cilov ayrılıqda hazırlanır. Müasir atçılıq mərkəzinin fotosu bədən üçün yararlı ola bilər. Tarixi yəhər və bəzəklər üçün dövrə uyğun mənbə tələb olunur.

**Tövsiyə.** Bir əsas at skeletini paylaşan fərqli xarici görünüşlər yaradılsın. 14 atın hamısına fərqli model sifariş etmək lazım gəlmir. Yalnız rənglə fərqləndirmə kifayət etməsə, baş, boyun və gövdə variantlarının yəhərlə uyğunluğu ayrıca sınansın.

## 10. At və insan animasiyaları

### 10.1. Ödənişsiz başlanğıc və mənbə fayllarının qorunması

[Quaternius Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) insan hərəkətləri üçün CC0 variantları təklif edir. Kataloqdakı 120-dən çox animasiya tam paketə aiddir. Pulsuz hissədə tələb olunan hərəkətlərin siyahısı ayrıca yoxlanmalıdır. [Adobe Mixamo](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) uyğun Adobe hesabı ilə kommersiya oyunlarında ödənişsiz istifadə imkanı verir. Avtomatik skelet qurucusu yalnız ikiayaqlı insana bənzər personajlar üçündür. [Adobe icmasındakı paylaşma izahına](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400) əsasən xam animasiya və personaj fayllarını açıq GitHub reposuna qoymamaq lazımdır. Açıq mənbə paketində öz hərəkətlərimizə və lisenziyası yoxlanmış CC0 kliplərə üstünlük verək.

Blender-in [Rigify sənədlərində](https://docs.blender.org/manual/en/5.3/addons/rigify/basics.html) insan və at üçün başlanğıc skeletləri var. Bu skeletlərin oynaqları konkret bədənə uyğunlaşdırılır. Mühərrikə ötürməzdən əvvəl idarəetmə mexanizmlərinin nəticəsi sümük hərəkətləri kimi yazılır və ixracdan sonra yenidən müqayisə edilir.

### 10.2. Hərəkətin oyunla uyğunlaşdırılması

| Sınaq | Hazırlanacaq hərəkət | Yoxlama |
|---|---|---|
| Piyada | Dayanma, irəliləmə, geri və yana addım, dönüş, qaçışdan dayanma | Ayaq yerə basdığı anda sürüşməsin. Bədən hərəkətini eyni vaxtda həm animasiya, həm də oyun kodu iki dəfə tətbiq etməsin. |
| Zərbə | Hazırlıq, təmas və bərpa. Boşa çıxma, blok və uğurlu zərbə üçün fərqli sonluq | İlk görünən təmasın kadrı, oyun hadisəsi, səs və rəqib reaksiyası eyni zaman xəttində tutuşdurulsun. |
| Oxçu | Oxu götürmə, kirişə taxma, gərmə, saxlama, buraxma və yarımçıq saxlama | Ox eyni anda həm əldə, həm havada görünməsin. İdarə keçəndə personajın vəziyyəti və ehtiyatı qorunsun. |
| Süvari | Yəhərdə oturuş, ətrafa baxış, əmr, zərbə, sağ və sol dönüş | Çanaq yəhərdə, ayaqlar üzəngidə qalsın. Əmri verən qol cilovu dartmasın. Atın boynu ilə silahın kəsişməsi hər iki tərəfdən yoxlansın. |

**Yerişlərin ritmi.** [Addım](https://horses.extension.org/horse-walk/) dörd ayrı təmasdan, [yortma](https://horses.extension.org/horse-trot/) diaqonal ayaq cütlərinin iki vuruşundan ibarətdir. [Yüngül çapışda](https://horses.extension.org/horse-canter/) üç, [tam çapışda](https://horses.extension.org/horse-gallop/) dörd vuruş var. Eyni klipin sürətini artırmaq ayaqların bu ardıcıllığını yaratmır. Sağ və sol dönüşlər üçün aparıcı ayağın uyğunluğu da yoxlanmalıdır.

**Sürüşməni ölçmək üçün** bir tam yeriş dövründə qət edilən məsafəni həmin dövrün müddətinə bölüb oyundakı sürətlə müqayisə etmək olar. Məsələn, sınaq klipində 0,8 saniyəyə 2,4 m irəliləyiş varsa, uyğun orta sürət 3 m/s-dir. Bu, hesab nümunəsidir. Sonra hər dırnağın yerə basdığı və yerdən ayrıldığı anlar arasında üfüqi yerdəyişməni ölçmək lazımdır. Düz yolda alınan nəticə yoxuşda və dar dönüşdə təkrar yoxlanmalıdır.

**Kamera keçidi.** Sərkərdədən oxçuya keçidi yay yarıya qədər gəriləndə və ox buraxılan anda sınamaq lazımdır. Geri qayıdışda sərkərdənin cari duruşu, atın yeriş mərhələsi və əmrlər davam etməlidir. Game Developer yarımçıq hərəkətin qaydasını müəyyənləşdirir. World & Graphics keçid anında əşyanın yox olmasını, hərəkətin sıfırdan başlamasını və qəfil duruş dəyişməsini yoxlayır. Critic & QA eyni gedişi normal sürətdə və kadr-kadr müqayisə edir.

<a id="lisenziya"></a>

## 11. Blender, Meshy AI, alternativlər və mümkün xərclər

**İlk səhnə üçün tövsiyə olunan əlavə proqram və model büdcəsi 0 AZN-dir.** Bir atlının qapının hansı hissəsindən keçə bildiyini, piyadanın nə gördüyünü və oxçunun nə vaxt nişan ala bildiyini ucuz, ölçülə bilən formalarla yoxlamaq mümkündür. Ölçü səhvinin oyunun nəticəsini dəyişdirdiyi yerləri Blender-də qurmaq lazımdır. Generativ alətə yalnız ikinci dərəcəli əşyanı əl ilə hazırlamaqdan daha tez işlək nəticə alacağımız halda üstünlük verərdim.

### 11.1. Hansı işi hansı alətə vermək olar?

| Alət | Layihədə ən uyğun iş | Qiymət və məhdudiyyət |
|---|---|---|
| [Blender](https://docs.blender.org/manual/en/4.5/getting_started/about/license.html) | Tağ, yol, pillə, darvaza qanadı, qalxan tutacağı, yəhər, insan və at üçün hərəkət skeleti. Kənardan gələn modelin ölçüsünü, səthini və fırlanma nöqtəsini də burada düzəltmək olar. | 0 USD. GPL proqramı əhatə edir. Özümüzün hazırladığımız bədii materiala ayrıca lisenziya seçə bilərik. İdxal olunan materialın əvvəlki şərtləri qalır. |
| [RealityScan](https://www.realityscan.com/license?lang=en-US) | İcazəli, bir-birini örtən fotolardan daş səthin, aşınmış kənarın və ya relyef ornamentinin formasını çıxarmaq. Ölçü üçün kadrda uzunluğu məlum istinad və ayrıca nəzarət ölçüsü lazımdır. | Son 12 ayda ümumi gəliri 1 milyon USD-dən az olan fərdlər və kiçik müəssisələr, eləcə də tələbələr üçün pulsuzdur. Həddi keçənlər üçün elan edilən qiymət ildə 1 250 USD/iş yeridir. Çəkiliş hüququ ayrıdır. |
| [Meshy](https://www.meshy.ai/pricing) | Büzüşmüş yük kisəsi, sadə bağlama və ya qeyri-müntəzəm daş qırığının ilkin forması. Oyunda toxunulan səthlər və görünməyən arxa hissə sonradan yoxlanır. | Plan və kreditlər aşağıdadır. Mənbəsiz heraldika, at anatomiyası və qapının keçid ölçüləri üçün əsas götürülməsin. |
| [Tripo Studio](https://www.tripo3d.ai/help/billing/tripo-plan-pricing-and-billing-comparison) | Eyni icazəli fotodan ikinci dekor variantını müqayisə etmək. Prototip üçün iki generativ xidmətə paralel abunə lazım görünmür. | Free 0 USD, Pro siyahıda 20 USD/ay. API ayrıca hesablanır. [13 noyabr 2026 şərtlərinin 5.2.1-ci bəndi](https://www.tripo3d.ai/terms) pulsuz nəticələri ictimai istifadəyə açır, kommersiya istifadəsinə də yol verir. [Məhsul sənədi](https://www.tripo3d.ai/product-doc/studio/getting-started/pricing-credits) isə istinad tələb edir. Konkret iş üçün tətbiq edilən şərtlər dəqiqləşənədək pulsuz nəticəni satış paketindən kənarda saxlamaq məqsədəuyğundur. |
| [TripoSR](https://github.com/VAST-AI-Research/TripoSR) | Bir şəkildən lokal həcm eskizi. Buluda göndərilməyən icazəli material üçün gələcək seçimdir. | Kod və öyrədilmiş model MIT lisenziyalıdır. Standart emal bir şəkil üçün təxminən 6 GB video yaddaşı istəyir. 4 GB kartda standart rejimə arxalanmaq olmaz. Bu rəqəm modelin yaradılmasına aiddir. |

**Vaxt müqayisəsi.** Məsələn, bir yük kisəsinin həm əllə, həm generativ üsulla hazırlanması sınağı gələcəkdə təsdiqlənsə, müqayisə üçün vaxtı mühərrikdə eyni keyfiyyət alınana qədər saymaq lazımdır. İstinadın hazırlanması, gözləmə, uğursuz variantlar, səthin sadələşdirilməsi, teksturanın səthə oturdulması, materialın düzəldilməsi və yoxlama bu hesaba daxildir. Eyni ölçüdə sadə sandıq, nizə sapı və ya daş bordür üçün bu hazırlıq çox vaxt ilkin həndəsənin özündən daha böyük iş yarada bilər.

### 11.2. Meshy üzrə kredit, endirmə və hüquqlar

Cədvəl [açıq qiymət siyahısına](https://www.meshy.ai/pricing), [Free planının izahına](https://help.meshy.ai/en/articles/15696428-what-is-included-on-the-free-plan) və [fərdi planlara](https://help.meshy.ai/en/articles/12062933-which-meshy-plan-is-right-for-you-free-vs-pro-vs-premium-vs-ultra) əsaslanır. Məbləğlər endirimsiz aylıq müqayisə üçündür. Manat qarşılığı üçün [Mərkəzi Bankın 28.12.2026 üzrə cədvəlindəki](https://www.cbar.az/currency/rates) 1 USD = 1,70 AZN nisbəti götürülüb. Kartın çevirmə fərqi, vergi və komissiya daxil edilməyib.

| Plan | USD / ay | Təqribi AZN / ay | Aylıq kredit | Endirmə və istifadə |
|---|---:|---:|---:|---|
| Free | 0 | 0 | 100 | Yalnız teksturasız Meshy 6 Lite üçün ayda ən çox 10 endirmə. CC BY 4.0. API bağlıdır. |
| [Starter](https://help.meshy.ai/en/articles/12927561-what-is-the-starter-plan-available-in-some-developing-countries) | 10 | 17 | 250 | Bəzi ölkələrdə aylıq 20 model endirməsi. API bağlıdır. Azərbaycandakı hesaba təklif edildiyi təsdiqlənməyib. |
| Pro | 20 | 34 | 1 000 | Limitsiz endirmə, öz işini məxfi saxlamaq imkanı, API. |
| Premium | 40 | 68 | 3 000 | Daha çox istehsal həcmi üçün. |
| Ultra | 100 | 170 | 8 000 | Yüksək həcm üçün. İlk sınaqda belə həcmə əsas yoxdur. |
| [Studio](https://help.meshy.ai/en/articles/14317306-understanding-the-meshy-studio-plan) | 70-dən | 119-dan | 5 500-dən | Baza paketinə bir istifadəçi daxildir. Əlavə istifadəçi 10 USD/aydır. Dörd işçi çatın olması dörd ödənişli hesab tələb etmir. |

Aylıq müqayisədə müvəqqəti kampaniya, illik müqavilə və vergi güzəşti fərz edilməyib. Əsas fərdi planların abunə kreditləri növbəti aya keçmir. Buna görə az sayda dekor üçün əvvəlcədən çoxaylıq abunə götürmək məqsədəuyğun görünmür.

**Hesab üzrə məhdudiyyət.** Əvvəlki hesab müşahidəsi cari imkanı göstərmir. Cədvəldəki Free limiti yalnız uyğun Lite nəticələrinin nəzəri aylıq həddidir. Hesabın cari kvotası yoxlanmayıb və xərc icazəsi verilməyib. Free planında tekstura əlavə edilmiş Lite, adi Meshy 6/7 və 3D Agent nəticələri endirilmir. [Kredit paketi](https://help.meshy.ai/en/articles/9992062-how-do-i-purchase-credits) almaq planı yüksəltmir. [Meshy API](https://docs.meshy.ai/en/api/pricing) Pro və daha yuxarı planın kreditlərini işlədir. Bu qaydalar qoşulmuş hər interfeysin eyni imkanları verəcəyini təsdiqləmir.

**Xərc nümunələri** [veb tətbiqin cədvəli](https://docs.meshy.ai/en/webapp/pricing) və [əməliyyat tarifləri](https://help.meshy.ai/en/articles/10000507-how-many-credits-does-each-generation-task-cost) əsasında hesablanıb.

| Gələcək seçim | Hesab | Nəticə və risk |
|---|---|---|
| İlk oynanılan sınaq | Blender və CC0 materiallar. 0 kredit, 0 AZN. | Komandanın hazırlıq vaxtı, avadanlıq və mümkün çəkiliş icazələri ayrıca qiymətləndirilir. |
| Üç dekor eskizi, hərəsinə iki müstəqil Lite cəhdi | 3 × 2 × 10 = 60 kredit | Uyğun Free kvotası varsa 0 AZN. Hər əşyadan yalnız seçilən teksturasız variantı endirmək üçün üç endirmə yeri lazımdır. Material Blender-də hazırlanır. |
| Dörd fərqli dekor, hərəsinə üç standart Meshy 6 cəhdi, yalnız seçilən dördünə 2K tekstura | 4 × 3 × 20 + 4 × 10 = 280 kredit | Pro üzrə bir aylıq siyahı qiyməti 34 AZN-dir. Bu hesabda hər cəhdin kredit sərf etdiyi fərz olunub. Dörd işlək model əldə ediləcəyinə təminat yoxdur. |

Meshy 7.5 və 7.1 üçün bəzi ödənişli planlarda ilkin seçim olan Ultra 2K həndəsəsi 25 kreditdir. Son nümunədə bunu seçsək, nəticə 340 kredit olar. İki rəsmi mənbədə skelet qurulması və animasiya qiymətləri fərqlənir. Veb cədvəli hər ikisini 0, yardım məqaləsi isə avtomatik skeleti 5, hər hərəkəti 3 kredit göstərir. Bu xərclər nümunələrə daxil edilməyib. Gələcək sifarişdən əvvəl konkret əməliyyatın göstərilən qiyməti, endirmə hüququ və təsdiqlənmiş xərc həddi tutuşdurulmalıdır. Gecikən sorğunu təkrarlamadan əvvəl onun nömrəsi ilə vəziyyətini yoxlamaq lazımdır.

### 11.3. Model və animasiya hüquqlarını ayırmaq

[Meshy-nin kommersiya izahına](https://help.meshy.ai/en/articles/16102098-can-i-use-meshy-assets-commercially) görə Free nəticəsi üçün Meshy-yə istinad lazımdır. Ödənişli planda yaradılıb məxfi saxlanan, qanuni istinadlardan yaradılmış model üçün bu tələb yoxdur. İctimai qalereyada paylaşma seçimi və ilkin foto hüquqları ayrıca yoxlanmalıdır. Tarixi kitabdakı təsvirin araşdırmaya yararlı olması onun generativ xidmətə yüklənməsi üçün kifayət etmir.

[Meshy animasiya şərtləri](https://help.meshy.ai/en/articles/900000394-animation-library-motion-and-ai-identifiers-what-your-license-covers) hazır kitabxana hərəkətlərini və Meshy skeletlərini Meshy-də yaradılmış personajlarla məhdudlaşdırır. Onları ayrıca paylamaq olmaz. Blender-də qurulan əsgər üçün hazır Meshy klipinə arxalanmaq risklidir. Öz sorğusundan yaranan Motion Swift hərəkətinə fərqli şərtlər tətbiq olunur. Motion Prime üçün Avropa İttifaqı, Böyük Britaniya və Cənubi Koreyada buraxılış məhdudiyyəti göstərilir. Geniş satış ehtimalına görə ilkin hərəkətləri Blender-də hazırlamaq daha çevik seçimdir.

## 12. Pulsuz resurslar, kommersiya istifadəsi və açıq GitHub reposu

### 12.1. İlk sınaq üçün konkret namizədlər

Aşağıdakı keçidlər mənbə səhifələrinə aparır. Fayllar endirilməyib və oyunda yoxlanmayıb.

| Resurs | Harada sınamaq olar | Qəbuldan əvvəl baxılacaq detal |
|---|---|---|
| [Asphalt 01](https://polyhaven.com/a/asphalt_01) | Enli yol | Dənəciklərin ayaq və dırnaqla müqayisədə ölçüsü, təkrar ləkələr |
| [Paving Stones 036](https://ambientcg.com/a/PavingStones036) | Döşəmə sınağı | Daş düzülüşünün real meydanla uyğunluğu və sahənin sərhədi |
| [Stone Block Wall](https://polyhaven.com/a/stone_block_wall) | Tağın kölgədə necə göründüyünü yoxlamaq | Rəng, tikiş və daş ölçüsü yerli istinadla tutuşdurulmalıdır. Bu nümunə qala daşının tarixi sübutu sayılmır. |
| [Medieval Wood](https://polyhaven.com/a/medieval_wood) | Darvazanın taxta səthinin ilkin sınağı | Hazır pərçimlər ayrıca metal modellə üst-üstə düşməsin |
| [Wooden Barrels 01](https://polyhaven.com/a/wooden_barrels_01) | Ssenariyə uyğun olarsa anbarın arxa planı | Çəllək forması dövrə uyğun gəlməlidir. Açıq keçidi daraltmamalıdır. |
| [Kloppenheim 03 — Pure Sky](https://polyhaven.com/a/kloppenheim_03_puresky) | İşığı müqayisə etmək üçün geniş parlaqlıq diapazonlu səma təsviri | Bakı panoraması və ya hadisənin tarixi havası kimi təqdim edilməsin |

### 12.2. Paylama qərarı

| Mənbə və hüquq | Kommersiya oyununda | Açıq repoda ilkin model və ya tekstura |
|---|---|---|
| [Poly Haven](https://polyhaven.com/license) və [ambientCG](https://docs.ambientcg.com/license/) resursları, CC0 | Redaktə və kommersiya istifadəsi mümkündür. | Bəli. Mənbəni göstərmək faydalıdır. Saytın loqosu və səhifə dizaynı üçün eyni hüququ fərz etmirik. |
| [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Müəllif, mənbə, lisenziya keçidi və dəyişiklik qeydi ilə mümkündür. | Bəli, eyni bildirişlərlə. Reponun ümumi lisenziyası həmin resursun hüquqlarını məhdudlaşdırmamalıdır. |
| [Adobe Mixamo](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) | Hazır personaj və hərəkət oyun daxilində kommersiya məqsədilə pulsuz istifadə oluna bilər. | [İlkin faylların yayılması üzrə izaha](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400) əsasən açıq FBX və animasiya paketi paylaşılmasın. |
| [Fab Standard](https://www.fab.com/eula?lang=en) | Oyuna inteqrasiya olunmuş halda mümkündür. Hər məhsulun qiyməti və lisenziyası ayrıca yoxlanır. | Sərbəst endirilən mənbə faylı paylaşılmasın. Layihədə çalışan tərəfdaşlara məhdud giriş verilə bilər. Reference-Only variantı redaktə edilən mənbə vermir. |
| [CC BY-SA, NC və ND](https://creativecommons.org/cc-licenses/) | SA uyğunlaşdırılmış materialın eyni və ya uyğun lisenziyada paylaşılmasını tələb edir. NC kommersiya istifadəsini, ND isə dəyişdirilmiş variantın yayılmasını məhdudlaşdırır. | İlk paketdə bu şərtlər ayrıca qiymətləndirilməyibsə CC0 və öz istehsalımız üstün tutulsun. |

**Bakı üçün xüsusi məsələ.** Azərbaycanın [“Müəlliflik hüququ və əlaqəli hüquqlar haqqında” Qanununun 20-ci maddəsi](https://frameworks.e-qanun.az/4/c_f_4167.html) açıq məkandakı qorunan memarlıq və təsviri sənət əsərləri üçün sərbəst istifadədən istisnalar müəyyən edir. Bunlara əsərin təsvirin əsas obyekti olması və surətin kommersiya məqsədilə istifadəsi daxildir. Özümüz çəkdiyimiz foto da qorunan müasir fasadın dəqiq kommersiya surətinə avtomatik icazə vermir. Satışdan əvvəl konkret bina, heykəl, yeni bərpa elementi və foto üzrə mühafizə vəziyyəti, icazə və mümkün hüquqi rəy ayrıca qiymətləndirilsin. Mübahisəli obyektlər ilkin sınaqda ümumi həcmdə, fərdi bəzəksiz göstərilə bilər.

**İstinad nümunəsi.** Gələcəkdə Free planından uyğun statik model istifadə edilərsə, oyun titrlərində və resurs qeydində “Obyektin adı — Meshy ilə yaradılıb · obyektin mənbə keçidi · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · Dəyişikliklər — ölçü, material, səth sadələşdirməsi” formasından istifadə etmək olar. Mənbə yerinə faktiki obyektin keçidi, dəyişiklik hissəsinə həqiqi düzəlişlər yazılır.

**İzlənə bilən təhvil.** Hər resurs üçün ad, versiya, müəllif, mənbə URL-i, əldəetmə tarixi, həmin günün lisenziyası, dəyişiklik, giriş materialının hüququ, kommersiya istifadəsi, açıq paylaşma icazəsi, tələb olunan istinad və faktiki xərc qeyd olunsun. Məhdud material üçün açıq repoda sadə əvəzedici obyekt və əldəetmə təlimatı saxlanıla bilər. Yoxlama meyarı odur ki, kənar proqramçı repodan icazəsiz material götürmədən sınaq səhnəsini aça bilsin.

<a id="material"></a>

## 13. PBR materialları və teksturalar

PBR (Physically Based Rendering) işığın materiala fiziki cəhətdən inandırıcı reaksiyasını modelləşdirən üsuldur. Yaxın planda qalxanın ağac, metal və dəri hissələrini işıqda ayrıca seçmək, uzaqda isə onların eyni əşyanın hissələri kimi görünməsi əsas meyardır. Eyni işıqda daşla metal eyni dərəcədə parıldayırsa, teksturanın ölçüsünü böyütmək problemi həll etmir.

### 13.1. Materialın mühərrikə daşınması

| Təsvir və ya parametr | Oyunda rolu | İxrac zamanı yoxlama |
|---|---|---|
| Baza rəngi, Base Color | İşıq düşməzdən əvvəl görünən rəng | sRGB rəng kodlaması. Fotoşəkildəki günəş kölgəsi və parlaq ləkəni səthə həkk etmə |
| Normal | Xırda relyef işığın istiqamətini necə dəyişir | Rəng çevirməsi olmadan oxu. glTF-də +Y, başqa alətdə yaşıl kanalın istiqamətini sına. Qabarıq mismar çökək görünməsin |
| Roughness | Əksin yayılması, matlıq | Məlumat kanalıdır. Cilalanmış kənar, tutqun parça və kobud daş eyni qiymətdən başlamasın |
| Metallic | Bərk metal səth ilə dielektriki ayırır | Çılpaq metal üçün 1, parça, dəri, daş və örtücü pas üçün 0 başlanğıcı. Qarışıq sərhədləri maska ilə qur |
| AO | Oyuqlarda ətraf işığın zəifləməsi | Günəş kölgəsini ikinci dəfə vurma. Personajın üzündə və tağın altında həddən artıq qaralmanı yoxla |
| Hündürlük, Height | Dərin oyuq və ya çıxıntı üçün əlavə məlumat | Divarı uzaqda sadə saxla. Səki kənarı, tağın konturu, pillə və tutacaq real həndəsə tələb edir |

**Birgə tekstura.** glTF nümunəsində eyni təsvirin R kanalına AO, G kanalına matlıq, B kanalına metallıq yerləşdirmək olar. AO bağlantısını ayrıca göstərmək lazımdır. Digər mühərrikdə kanal düzülüşü fərqlənərsə, idxal zamanı çevir. UV xəritəsi təsvirin modelə necə sarıldığını göstərir. Yoxlama üçün nömrələnmiş kvadratlar tağın altı, qılınc dəstəyi və qalxanın iç üzündə dartılmadan görünməlidir. İşığın əvvəlcədən hesablanması üçün ikinci, üst-üstə düşməyən UV tələb oluna bilər. [Khronos glTF 2.0, materiallar](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#materials) · [Blender glTF ixracı](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html)

### 13.2. Bakı üçün konkret material namizədləri

Aşağıdakılar [Poly Haven-in CC0 şərtlərinə](https://polyhaven.com/license) aid resurs səhifələridir. Fayllar götürülməyib. Hər səth yerli rəng və ölçü istinadı ilə uyğunlaşdırılmalıdır. Xarici daş nümunəsi İçərişəhərin daş növünü sübut etmir.

| Səth | Hazır namizəd | Lokal işləmə və görüntü testi |
|---|---|---|
| Divar, tağ | [Medieval Blocks 05](https://polyhaven.com/a/medieval_blocks_05), [Stone Brick Wall 001](https://polyhaven.com/a/stone_brick_wall_001) | Birləşmə xəttini real hörgü sırasına sal. Tağın dilimləri mərkəzə yönəlsin. Eyni iri ləkə hər iki metrdə təkrarlanmasın |
| Meydan | [Cobblestone Pavement](https://polyhaven.com/a/cobblestone_pavement) | Ayaq və dırnaqla ölçünü müqayisə et. Nəzarət sərhədində döşəmə istiqaməti aydın dəyişsin |
| Küçə | [Clean Asphalt](https://polyhaven.com/a/clean_asphalt), [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Təmiz baza üstündə yamaq və aşınmanı ayrıca lokallaşdır. Səkinin yüksəkliyini xəritə ilə saxtalaşdırma |
| Cilov, yəhər, qayış | [Brown Leather](https://polyhaven.com/a/brown_leather) | Qatlanan yerdə qırış, əldə sürtülən yerdə fərqli parıltı. Metal tokaya eyni səthi vermə |
| Bayraq və libas sınağı | [Rough Linen](https://polyhaven.com/a/rough_linen) | Toxunma sıxlığını yaxın planda yoxla. Naxış və lifin miqyası uzaqda titrəmə yaratmasın |
| Kobud kisə | [Hessian 230](https://polyhaven.com/a/hessian_230) | Fon üçün uyğundur. Zireh altındakı geyimə tətbiq etmə |

**Detal bölgüsü.** İlk sınaqda fasad üçün 256 piksel/m, yaxın divar üçün 512 piksel/m, əl və tutacaq üçün 1024 piksel/m sınamaq olar. Bunlar ilkin müqayisə dəyərləridir. Məsələn, eni 4 m olan divar sahəsinə bir dəfə yayılan 2048 piksellik xəritə 512 piksel/m verir. Uzun küçə boyu eyni sıxlığı saxlamaq üçün təkrarlanan daş səthini iri rəng fərqləri və ayrıca künc zolaqları ilə birləşdir. Kameranın görməyəcəyi arxa məhəlləyə həmin sıxlığı sərf etmə.

## 14. İşıq, kölgə və döyüşdə görünüş

**İlk işıq sınağı üçün təklif.** Vaxtı sabit saxla. Bir istiqamətli günəş, səmanı təmsil edən yayılmış işıq, tikililərə əvvəlcədən hesablanmış dolayı işıq və hərəkətli əsgərlərə real vaxt kölgəsi ilə başla. Səhnənin müxtəlif nöqtələrində saxlanan işıq nümunələri əsgərin açıq küçədən tağa keçəndə ətrafdan nə qədər işıq aldığını dəyişir. Darvaza hərəkət edəcəksə, bağlı vəziyyətin kölgəsini açıq vəziyyət üçün yerə həkk etmə. [Godot LightmapGI](https://docs.godotengine.org/en/stable/classes/class_lightmapgi.html) · [İşıq və kölgə məsafələri](https://docs.godotengine.org/en/latest/tutorials/3d/lights_and_shadows.html)

| Baxış | Gözlənən nəticə | Problem olarsa ilk dəyişiklik |
|---|---|---|
| Küçədən günəşli meydana | İlk baxışda keçid, bayraq və yaxın təhlükə seçilir | Şüşədəki əksi, fonun parlaqlığını və günəş bucağını ayrıca müqayisə et |
| Kölgədəki oxçudan çölə | Kiriş, yaxın maneə və uzaq hədəf eyni anda görünür | Sabit ekspozisiyanı, yəni görüntünün işıqlılığını əsas götür. Sonra avtomatik uyğunlaşmanı dar intervalda sına |
| Yandan addımlayan at | Dırnaq yerə basdığı anda kölgə onunla birləşir | Əvvəl ayağın faktiki hündürlüyünü, sonra kölgənin səthdən sürüşməsini yoxla |
| Divarın dibində qalxan | Hücumun istiqaməti və təmas itmir | Yaxın kölgə ayırdetməsini artırmazdan əvvəl kölgə məsafəsini qısalt |
| Tam dəstə və toz | Piyada sırası və meydanın kənarı seçilir | Hər at üçün ayrıca sıx bulud əvəzinə örtülən ekran sahəsini və hissəcik ömrünü azalt |

İki kölgə kaskadı, yəni yaxın və uzaq sahələr üçün iki ayrı kölgə xəritəsi ilkin müqayisəyə uyğundur. Kadrdakı böyük obyekt bir neçə sahədə yenidən çəkilə bilər. Tağda ləkə göründükdə kölgə hesabının səthdən kiçik məsafə sürüşməsini tənzimlə. Həddindən artıq sürüşmə ayağı yerdən ayırır. Ekspozisiyanın qəfil sıçrayışını sərkərdə və oxçu arasında həm gedişdə, həm dönüşdə çəkilmiş ardıcıl kadrlarla yoxla. [Epic, avtomatik ekspozisiya](https://dev.epicgames.com/documentation/en-us/unreal-engine/auto-exposure-in-unreal-engine)

İşığı müqayisə etmək üçün [Kloofendal Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) kimi geniş parlaqlıq diapazonlu səma təsviri istifadə oluna bilər. Bu, Bakı havasının tarixi sübutu deyil. Görüntüdəki günəşlə səhnə günəşindən iki ayrı istiqamətdə kölgə yaranmasına yol vermə. Səhnə vaxtı məlum olduqda tarixi dəlil üstün tutulur.

## 15. Məsafəyə görə detal və qrafik yük

**LOD (Level of Detail)** eyni obyektin ekrandakı ölçüsünə görə sadələşdirilməsidir. Ölçünü ekrandakı hündürlük payı ilə hesablamaq fərqli baxış bucaqlarında təkcə metrə bağlanmaqdan daha faydalıdır. Aşağıdakı rəqəmlər sınanacaq başlanğıc aralıqlarıdır. Üçbucaq sayına personajın üstündəki geyim daxildir, ayrıca silah və at ayrıca ölçülür.

| Variant | Nümunə şərt | İnsan / at üçün min üçbucaq | Görünüşdə qorunmalı əlamət |
|---|---|---|---|
| Yaxın | İdarə olunan və ya ekran hündürlüyünün 35%-dən çoxu | 25–40 / 22–35 | Əllər, ağız, kiriş, tutulma nöqtəsi, dırnaq |
| Orta | 12–35% | 10–18 / 9–16 | Qalxanın forması, silahın istiqaməti, ayaq təması |
| Uzaq | 4–12% | 3–7 / 3–6 | Yay, dəbilqə, at və süvari konturu, hərəkət |
| Ən uzaq | 4%-dən aşağı | 0,8–2 / 1–2 | Bölüyün növü, istiqaməti, bayraq və tanıtma forması |

Prototipdə yalnız iki məsafə variantı kifayət edərsə, digər ikisini yaratmağa tələsmə. Oyunçuya hücum edən əsgər ekrandakı ölçüsü kiçik olsa da təmas anında üstünlük alsın. Həddin ətrafında gedib-gələndə modelin tez-tez dəyişməməsi üçün geri keçid həddini fərqli götür. Məsələn, 12%-də daha detallı görünüşə keçən model 10%-ə enənə qədər saxlanıla bilər.

### Səhnədə ən çox qənaət ehtimalı olan yerlər

1. **Bina qrupları.** Uzaq məhəlləni tək sadə konturla əvəz etmək HLOD adlanır. Pəncərə, balkon və karnizləri bir qrupda birləşdirmək olar. Qapının açıq boşluğu və oxçunun baxdığı dar dəhliz bu birləşmədə bağlanmamalıdır. [Godot, görünüş məsafələri](https://docs.godotengine.org/en/stable/tutorials/3d/visibility_ranges.html)
2. **Görünməyən obyektlər.** Kameradan kənar və divarın tam arxasında qalan obyektləri çəkmə. Tağı örtən bütöv düzbucaqlı görünməz sədd kimi işləsə, qapıdan görünən düşmən itər. Örtücü səthləri yanlara və tağın üstünə böl. Döyüş hesabı davam etsin. [Godot, 3D optimizasiya](https://docs.godotengine.org/en/stable/tutorials/performance/optimizing_3d_performance.html)
3. **Təkrarlanan hissələr.** Eyni pəncərə, məhəccər və daş blokun çox nüsxəsini birgə çəkməyi sına. Bütün şəhəri bir nəhəng qrupda saxlama. Qrupları küçə hissələrinə ayır. Eyni geyim materialında rəng və aşınmanı kiçik parametrlərlə dəyiş. Hərəkətli skeletlərin qiymətini ayrıca ölç.
4. **Hərəkət.** Uzaq əsgərin barmaq hərəkətini və parça hesabını seyrəltmək olar. Zərbə, blok, ox buraxılışı və nəzarət vaxtı dəyişməməlidir. [Epic, animasiya vaxtının bölüşdürülməsi](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-budget-allocator-in-unreal-engine)
5. **Qəfil keçid.** Seçim işarəsi oxçunun üstünə gəldikdə onun yaxın plan üçün teksturalarını və silahını yaddaşa gətirməyi sına. Sərkərdənin məlumatını dərhal boşaltma. Keçid qəfil olarsa, hazır orta variant eyni duruşu göstərsin. Hazırlıq müddətini oyunçunun əmrini gecikdirməklə gizlətmə. [Epic, teksturaların tədricən yüklənməsi](https://dev.epicgames.com/documentation/unreal-engine/texture-streaming-overview-for-unreal-engine)

**Hesab nümunəsi.** 2 yaxın, 10 orta, 24 uzaq və 12 ən uzaq insanı müvafiq olaraq 32, 14, 5 və 1,5 min üçbucaqla çəksək, 342 min alınır. 1 yaxın, 4 orta, 7 uzaq, 2 ən uzaq at üçün 30, 12, 4 və 1,5 min götürsək, əlavə 109 min alınır. Cəmi 451 min üçbucaq yalnız bu hipotetik kamerada canlıların əsas həndəsəsidir. Kölgələr, silah, binalar, şəffaf saç, material keçidləri və görüntünün ikinci dəfə çəkilməsi daxil deyil. Bu hesabdan FPS çıxarmaq olmaz.

<a id="rtx"></a>

## 16. RTX 3050 Ti Laptop 4 GB üçün qrafika strategiyası

[NVIDIA-nın noutbuk cədvəli](https://www.nvidia.com/en-my/geforce/laptops/30-series/) RTX 3050 Ti üçün 4 GB GDDR6 və 35–80 W qrafik güc aralığı göstərir. Konkret HP Victus-da güc limiti, soyutma, sürücü, prosessor və ekranın hansı qrafik çipə bağlı olması ölçülməyib. 32 GB sistem yaddaşı olsa belə, videokartın yerli 4 GB həddi qalır. [Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/hardware-and-software-specifications-for-unreal-engine) Unreal Engine ilə işləmək üçün 8 GB və yuxarı qrafik yaddaş tövsiyə edir. Bu, gələcək oyunun minimum tələbi deyil. Redaktorun və ayrıca yığılmış oyunun nəticələrini ayırmaq lazımdır.

### 16.1. Sınaq profilləri

İlk müqayisə üçün çıxış 1920 × 1080 olsun. Daxili ölçü 3D səhnənin hesablandığı ölçüdür. Menyunu və Azərbaycan dilindəki mətnləri tam çıxış ölçüsündə saxlamaq lazımdır.

| Parametr | Yüngül sınaq | Əsas namizəd | Keyfiyyət müqayisəsi |
|---|---|---|---|
| 3D səhnənin daxili ölçüsü | 1280 × 720 | 1600 × 900 | 1920 × 1080 |
| 1080p ilə müqayisədə piksel sayı | 44,4% | 69,4% | 100% |
| Kölgə üçün ilkin məsafə | 20 m, 2 kaskad | 35 m, 2 kaskad | 50 m, 4 kaskadı ayrıca sına |
| Tekstura | Əsasən 512–1024, seçilmiş yaxın səth 2048 | Paylaşılan 1024, qəhrəman hissələr 2048 | Yalnız seçilmiş səthdə 4096 ilə fərqi ölç |
| Saç, parça, toz | Sadə saç lövhələri, az toz, sümük animasiyası | Seçilmiş yaxın parça və az örtüşən toz | Yaxın effektləri bir-bir artır |
| Dolayı işıq və əks | Əvvəlcədən hesablanmış işıq, yerli əks nümunəsi | Eyni quruluş, daha sıx işıq nümunələri | Əlavə əks üsulunu ayrıca ölç |

Hər üç profildə ilkin olaraq aparatla şüa izləmə, fasiləsiz ağır səhnə əksi, bütün atlarda tük simulyasiyası və sıx həcmli duman söndürülsün. Ekran bulanıqlığı ilə tutulmaları gizlətməyək. Mühərrik dəstəkləyərsə, aşağı daxili görüntünü böyüdən üsulu eyni səhnədə seç. Yay kirişi yoxa çıxırsa, oxun arxasında iz qalırsa və ya dam xətti titrəyirsə, daha yüksək daxili ölçü ilə müqayisə et. Piksel sayının azalması eyni nisbətdə sürət artımı vəd etmir.

### 16.2. Niyə 48 unikal 4K komplektdən uzaq durmaq lazımdır?

[Microsoft-un sıxılma cədvəlində](https://learn.microsoft.com/en-us/windows/win32/direct3d11/texture-block-compression-in-direct3d-11) BC7 və BC5 formatları hər 4 × 4 piksel blokuna 16 bayt ayırır. Nümunədə rəng üçün BC7, normal üçün BC5, üç məlumat kanalı üçün BC7 götürülür. Mip səviyyələri uzaq görüntü üçün tədricən kiçilən nüsxələrdir. Tam zəncir əsas səthin yaddaşını təxminən 4/3-ə vurur. Düstur üç təsvir üçün təxminən **en × hündürlük × 3 × 4/3 bayt** verir. 1 MiB = 1 048 576 bayt.

| Bir dəstin hər təsviri | Bir tam dəst | 48 ayrı dəst | 6 ümumi dəst |
|---|---:|---:|---:|
| 1024 × 1024 | 4 MiB | 192 MiB | 24 MiB |
| 2048 × 2048 | 16 MiB | 768 MiB | 96 MiB |
| 4096 × 4096 | 64 MiB | 3072 MiB | 384 MiB |

Bu modeldə 48 unikal 4K dəst yalnız geyim üçün təxminən **3 GiB** tutar. Eyni 2K dəsti altı qrupa paylaşdırmaq 48 ayrı 2K dəstə nisbətən təxminən 672 MiB qənaət edə bilər. Bütün səviyyələrin yaddaşda olduğu fərz edilir. Faylın diskdəki PNG və ya GLB həcmi, əsl format, əlavə xəritələr, sərhəd blokları, yüklənmiş mip səviyyələri və sürücü xərci nəticəni dəyişir.

**Başlanğıc yaddaş bölgüsü** yalnız təcrübə üçün yuxarı istiqamət verir. Yerli video yaddaşa faktiki çıxış dinamikdir. [Windows DXGI](https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_4/ns-dxgi1_4-dxgi_query_video_memory_info) cari istifadənin sistemin ayırdığı büdcəni aşması zamanı tutulma riski göstərir.

| İzlənəcək xərc | İlkin pay |
|---|---:|
| Küçə, bina, qala və yer teksturaları | 550 MiB |
| İnsan, at və avadanlıq teksturaları | 500 MiB |
| Həndəsə, skelet və animasiya buferləri | 350 MiB |
| Kölgələr, əvvəlcədən hesablanmış işıq, əkslər | 400 MiB |
| Rəng, dərinlik, əvvəlki kadr və digər görüntü buferləri | 450 MiB |
| Effektlər, interfeys, mühərrikin digər ayırmaları və müvəqqəti yükləmə | 550 MiB |
| **Nəzarət cəmi** | **2800 MiB** |

Bu rəqəmlər detal planlamaq üçündür. Bütün materialları əvvəlcədən yaddaşa yükləmək üçün göstəriş deyil. Sınaqda prosesin ümumi yerli istifadəsi üçün **2800 MiB ilə həmin an sistemin verdiyi büdcənin 85%-indən daha aşağı olan həddi** ilk xəbərdarlıq kimi götürmək olar. Məsələn, sistem 3000 MiB verirsə, ilkin hədd 2550 MiB olar. Mühərrik statistikası eyni teksturanı iki sayğacda göstərə bilər. Cəmi ayrıca proses göstəricisi ilə tutuşdur.

### 16.3. Nəticəni necə ölçmək lazımdır?

1. **Mühit.** Noutbuk elektrikə qoşulu olsun. Eyni güc rejimi, temperatur şəraiti, sürücü, ekran ölçüsü, şaquli sinxronizasiya və kadr limiti qeyd edilsin. İnteqrə olunmuş çip əvəzinə hansı adapterin istifadə edildiyini yoxla. Mühərrikin performans ölçmə aləti ilə yanaşı [PresentMon](https://github.com/GameTechDev/PresentMon) Windows-da kadr vaxtlarını tutuşdurmağa kömək edir.
2. **Səhnələr.** Eyni kameradan boş küçə, 12 nəfərlik qrup, 48 nəfər hərəkətsiz və 48 nəfər döyüşdə müqayisə edilsin. Hər sınaqda görünən at sayı ayrıca yazılsın. Sıxlıq dəyişərkən süni intellekt və fizikanın yükünü də qeyd et.
3. **Marşrut.** 60 saniyəlik təkrar gedişin ilk 15 saniyəsi geniş yolda, növbəti 15 saniyəsi tağın yanında, sonra 15 saniyə oxçunun çiyni üzərində, son 15 saniyəsi sərkərdəyə dönüş və sıx meydanda keçsin. Təzə açılışdakı ilk keçid ayrıca, isinmiş vəziyyətdə eyni gediş üç dəfə ölçülsün. Ardınca tam 360 saniyə və yenidən başlama zamanı yaddaşın geri qayıtmasına baxılsın.
4. **Rəqəmlər.** Orta FPS saniyədə göstərilən kadr sayıdır. p95 və p99 kadr vaxtı müvafiq olaraq kadrların 95 və 99 faizinin aşmadığı müddətdir. Hər gedişdə bunları, ən gec kadrı, 50 ms-dən uzun kadr sayını, keçiddən əvvəl və sonra bir saniyəni, CPU/GPU vaxtını və pik yaddaşı yaz. Üç gedişin medianını və ən pisini göstər.
5. **İlkin qəbul təklifi.** 30 FPS üçün nəzəri kadr vaxtı 33,33 ms, 60 FPS üçün 16,67 ms-dir. Əvvəl əsas profildə p95 ≤ 33,33 ms, p99 ≤ 50 ms və isinmiş keçidlərin heç birində 50 ms-dən uzun kadr olmamasını sına. İlk keçiddə yaranan sıçrayışı ayrıca qüsur kimi saxla. Daha axıcı profil yalnız 16,67 ms həddi ölçüləndə qiymətləndirilsin. Bunlar mühərrik seçimi və ya ölçülmüş FPS deyil.

| Müşahidə | Növbəti müqayisə | Qorunacaq keyfiyyət |
|---|---|---|
| Ölçü azaldıqda GPU vaxtı xeyli düşür | Şəffaf toz, əks və ekran effektlərini tək-tək azalt | Kiriş, nazik ox və bayraq konturu |
| Ölçü azaldıqda nəticə dəyişmir, CPU vaxtı böyükdür | Animasiya yenilənməsi, çəkiliş əmrləri, süni intellekt və fizikanı ayır | Təmas və oyun hadisələrinin vaxtı |
| Yalnız ilk keçid tutulur | Tekstura yükləməsi, disk oxunuşu və qrafik proqramların ilk hazırlanmasını ayrıca izlə | Personajın davam edən duruşu |
| Təkrar döyüşlərdə yaddaş pillə-pillə artır | Eyni səhnə bağlananda hansı obyektlərin qaldığını yoxla | Yaddaşda ilişib qalan resursun səbəbini tap |

**Mühərrik seçiminə təsir.** Godot seçilərsə LightmapGI və görünüş məsafələri, Unreal seçilərsə tekstura axını və animasiya vaxtının idarəsi kimi yuxarıdakı üsullar yoxlanıla bilər. Unity seçilərsə [kölgə məsafəsi](https://docs.unity3d.com/6000.0/Documentation/Manual/shadow-distance.html) və [LOD Group](https://docs.unity3d.com/6000.0/Documentation/Manual/class-LODGroup.html) eyni səhnədə sınansın. Eyni ixrac, kamera, işıq məqsədi və adam sayı ilə müqayisə əsasdır. Üç mühərrikdə paralel oyun qurmaq tələb olunmur.

<a id="siyahi"></a>

## 17. 3D modellərin siyahısı və əldəetmə üsulu

Bu siyahıda **bir sətir bir iş qrupudur**. Məsələn, yəhər və üzəngi ayrı fayllar ola bilər, bir divar modulu isə onlarla dəfə görünə bilər. Say sütunu ilk lazım olacaq fərqli hissə və ya variant sayını təklif edir. Ssenariyə bağlı saylar seçimdən sonra dəqiqləşəcək. Fərqli istehsal yollarında göstərilən eyni obyektləri iki dəfə sifariş etmək lazım deyil.

- **Sınaq** — hərəkət, miqyas və keçid üçün ən sadə işlək forma.
- **Yaxın** — marşrut təsdiqlənəndən sonra kameranın yaxınlaşdığı hissə.
- **Fon** — oynanılan hissədə boşluq qalarsa və performans imkan verərsə.
- **Sonra** — konkret tarixi fəsil, bölgə və ya rejim seçilərsə.

### 17.1. Pulsuz əldə etmək və uyğunlaşdırmaq

Aşağıdakı konkret modellər üçün ilkin alış büdcəsi **0 AZN**-dir. Hər faylın versiyası, lisenziya qeydi və paketdəki teksturalar əldəetmə günündə ayrıca yoxlanmalıdır. Sxematik insan, at və silahların məqsədi sınağı tez başlatmaqdır.

| ID | Obyekt, mənbə | Say və mərhələ | Nəyi saxlayırıq, nəyi dəyişirik |
|---|---|---|---|
| F01 | [MPFB insan bazası](https://static.makehumancommunity.org/about/license.html) | 1 baza · Sınaq | Yetkin bədən, əl və üz. Skeleti, geyimi və oyun üçün səth sıxlığını uyğunlaşdır |
| F02 | [Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html) | 1 alternativ · Sınaq | F01 gecikərsə pulsuz hissədə uyğun insanı yoxla. Hər ikisini paralel istehsala salma |
| F03 | [Quaternius Horse](https://poly.pizza/m/qvTrSG9pZF) | 1 baza · Sınaq | Minik, en və kamera. Real cins modeli üçün B35–B41-ə keç |
| F04 | [Modular Weapons Pack](https://quaternius.com/packs/medievalweapons.html) | 1 dəst · Sınaq | Qılınc, qalxan və yay mövqeyi. Tarixi forma və arxa tutacaq ayrıca hazırlanır |
| F05 | [Wooden Barrels 01](https://polyhaven.com/a/wooden_barrels_01) | 1 dəst · Fon | Anbar üçün şərti. Müasir meydanda avtomatik yerləşdirmə |
| F06 | [Wooden Crate 01](https://polyhaven.com/a/wooden_crate_01) | 1 · Fon | Sandıq menteşəsi və kəndirinin dövrə uyğunluğunu yoxla |
| F07 | [Water Manhole Cover](https://polyhaven.com/a/water_manhole_cover) | 1 · Fon | Müasir yol üçün. Üstündəki “WATER” yazısını və naxışı yerli nümunə ilə tutuşdur, lazım gələrsə əvəz et |
| F08 | [Grass Medium 02](https://polyhaven.com/a/grass_medium_02) | 1–2 dəstə · Fon | Yalnız istinadda görünən yerdə. Uzaqda yarpağın şəffaflıq xərcini azalt |
| F09 | [Ultimate Nature Pack](https://quaternius.com/packs/ultimatenature.html) | 1 kiçik seçim · Sonra | Dağ və düzənlik üçün ilkin ağac, kol və daş həcmləri. Növ və üslubu yerli görünüşə uyğunlaşdır |

F01–F09 siyahısına əlavə olaraq [pulsuz hərəkət nümunələri](https://quaternius.com/packs/universalanimationlibrary.html) 10-cu bölmədə, daş, ağac, asfalt, dəri və səma mənbələri 12–14-cü bölmələrdə göstərilib. Hərəkət və materiallar ayrıca 3D model kimi sayılmır.

### 17.2. Blender-də qurmaq və ya dəqiq işləmək

Bu işlərdə əlavə proqram haqqı 0 AZN kimi planlana bilər. Əmək həcmi üçün ilk qəbul edilmiş modulun faktiki vaxtı ölçülməlidir. **Sınaq** işləri əvvəl sadə həcmdə qurulur. Bəzi obyektlərdə F seriyasından istifadə olunarsa ilk həndəsə işi azalır.

#### Məkan, qala və müasir Bakı

| ID | Model və hissələr | Say və mərhələ | Niyə dəqiq qurulur |
|---|---|---|---|
| B01 | Küçə relyefi, giriş səviyyəsi | 1 hissə · Sınaq | Ortaq hündürlük və meyil |
| B02 | Geniş asfalt yol, düz və döngə | 2 · Sınaq | Sürət yığma və geri dönüş sahəsi |
| B03 | Dar daş keçid, divarla birləşmə | 1–2 · Sınaq | Sıra eni, piyadanın çiyni, kamera boşluğu |
| B04 | Meydan döşəməsi və kənar zolaq | 1+1 · Sınaq | Oyunun hesabladığı sərhəd |
| B05 | Səki, bordür, alçaq keçid | 3 · Sınaq | At və ayaq təması |
| B06 | Pillə və maili çıxış | 2 · Sınaq | Şaquli sərhədin görünüşü |
| B07 | Qapının əsas tağı və daxili tavanı | 1 · Sınaq | Mərkəzdə və kənarda sərbəst boşluq |
| B08 | İkinci tağ və aralıq dayaq | 1+1 · Şərti sınaq | Müasir qoşa görünüş seçilərsə. Birinci tağın eyni ölçüdə olması fərz edilmir |
| B09 | Düz, dönən və bitən qala divarı | 3 · Sınaq | Oxun dəyəcəyi səth və görünüşün açıldığı bucaq |
| B10 | Sağ və sol bürc | 1–2 · Sınaq | Küncdən görünən kontur. Eynilik sübut olunarsa paylaş |
| B11 | Bayraq dirəyi, altlıq, parça | 3 hissə · Sınaq | Hədəfin yeri. Parçanın görünüşü nəzarətin hesabından ayrı saxlanır |
| B12 | Künc binası, arxa və yan fasad | 1 · Sınaq | İlk görünüş nöqtəsi və geri dönüş |
| B13 | Qapının daş haşiyəsi və tağ dilimləri | 1 dəst · Yaxın | Daş sıraları, düzgün miqyas |
| B14 | Darvaza qanadı, dəmir üzlük | 1–2 · Şərti yaxın | Mövcuddursa arxa səth, açılırsa ayrıca fırlanma oxu |
| B15 | Menteşə, sürgü, halqa, pərçim | 4 növ · Şərti yaxın | Qanadın hərəkəti və ölçüsü təsdiqləndikdə |
| B16 | Daş relyef və kitabə paneli | 1–2 · Yaxın | Təsdiqlənmiş simvol və yazı. Oxunmayan mətn uydurulmur |
| B17 | Divarüstü yol, dişlər, parapet | 3 modul · Yaxın | Siluet və aşağıdan görünüş |
| B18 | Pəncərə oyuğu, çərçivə, şüşə | 2–3 variant · Yaxın | Günəş əksi və fasad dərinliyi |
| B19 | Eyvan döşəməsi, məhəccər və alt dayaq | 2 variant · Yaxın | Oxçunun aşağıdan baxışı |
| B20 | Həyət girişi, bağlı qapı, giriş pilləsi | 2 variant · Yaxın | Açıq, bağlı və oynanılan keçidlər |
| B21 | Karniz, dam kənarı və yağış borusu | 3 modul · Fon | Uzaq kontur və kölgə |
| B22 | Fənər, dirək, yol nişanı, küçə lövhəsi | 4 növ · Fon | Yalnız real mövqedə. Azərbaycan qrafikası və yazılar |
| B23 | Dayanacaq dirəyi, oturacaq, dibçək | 1–3 növ · Fon | Arayışda varsa. Görünməz maneə yaratmasın |
| B24 | Məhəllə konturu, uzaq damlar | 2–4 qrup · Fon | Kamera dönərkən boşluq buraxmamaq |

#### İnsan, silah və minik

| ID | Model və hissələr | Say və mərhələ | Qəbulun əsas şərti |
|---|---|---|---|
| B25 | İnsan skeleti, geyim bazası və ayrılan baş | 1 sistem · Sınaq | Dörd rolda eyni oynaq və əşya bağlama nöqtələri |
| B26 | Piyada, oxçu, süvari, sərkərdə görünüşü | 4 yığım · Sınaq | İki tərəf üçün təkrar istifadə, rolun uzaqdan tanınması |
| B27 | Qalxan gövdəsi, kənarı, arxa tutacaq | 1 dəst · Sınaq | Əl və dirsək təması. Müdafiə zamanı silahın dayanması |
| B28 | Qılınc, dəstək və qın | 1 dəst · Sınaq | Qında və əldə eyni anda iki nüsxə görünməsin |
| B29 | Yay qolları, tutacaq və kiriş | 1 dəst · Sınaq | Gərilmə, barmaqla təmas və buraxılış |
| B30 | Ox, ox qabı, asqı və ehtiyatın görünüşü | 1 dəst · Sınaq | Buraxılış nöqtəsi və cari ehtiyatla uyğunluq |
| B31 | Əllər, üz, göz, saç, saqqal | 3 baş, 2 saqqal + saqqalsız · Yaxın | Oxçuya keçiddə kimlik və materiallar qorunsun |
| B32 | Köynək, üst geyimi, şalvar, çəkmə, kəmər | 1 modul dəst · Yaxın | Çiyin, diz və yəhərdə oturuş |
| B33 | Dəbilqə, zireh, qolçaq, ayaqlıq | Hərəsindən 0–2 · Yaxın | Konkret rol və dövr təsdiqlənərsə. Hər əsgərə bütöv dəst tələb olunmur |
| B34 | Nizə, əlavə silah və daşıma hissəsi | 0–1 dəst · Sonra | Ssenari və döyüş sistemi seçərsə |
| B35 | Atın əsas bədəni, başı, oynaqları, dırnaqları | 1 baza · Sınaq | F03 ilə başlamaq olar. Yaxın modeldə Qarabağ atı nisbətləri ayrıca yoxlanır |
| B36 | Yəhər, yəhəraltı, qarınaltı qayış | 1 dəst · Sınaq | Atın beli və süvarinin oturuşu |
| B37 | Üzəngi və qayışları | 1 cüt · Sınaq | Ayaqlar sağ və sol dönüşdə yerində qalsın |
| B38 | Başlıq, ağızlıq və cilov | 1 dəst · Sınaq | Baş dönəndə cilovun əllə əlaqəsi |
| B39 | Yal, quyruq, alın tükü | 2 variant · Yaxın | Hərəkətdə kəsişmə və uzaqda titrəmə olmasın |
| B40 | At örtüyü və tarixi bəzək | 0–2 variant · Yaxın | Ssenariyə və süvari statusuna dair dəlil varsa |
| B41 | Bədən və baş nisbəti variantları | 1–2 əlavə · Sonra | Fərqli rəng eyni skeletlə kifayət etmədikdə |

#### Kampaniya və digər bölgələr üçün saxlanan işlər

| ID | Gələcək model ailəsi | Hazırlama üsulu və asılılıq |
|---|---|---|
| B42 | Xarici divar, ayrı giriş, xəndək, körpü | Tarixi planla əl işi. Dövr və səviyyələr seçiləndə |
| B43 | Evlər, həyətlər, bazar, karvansara, hamam | Bölgələr üzrə ayrıca modul dəstlər. Yalnız daxil olunan hissənin interyeri |
| B44 | Dağ, düzənlik, çay yatağı, sahil, qaya | Coğrafi məlumatdan baza, yollar və su keçidləri əl ilə |
| B45 | Körpü, yol döngəsi, keçid, səfər dayanacağı | Səfər xəritəsi ilə döyüş xəritəsinin ayrıldığı nöqtələr |
| B46 | Karvan yükü, araba, yük heyvanı və qoşqu | Tarixi daşıma üsulu və hərəkət sistemi təsdiqlənsə |
| B47 | Çadır, ocaq yeri, məişət qabları, xalça | Dövrə və bölgəyə görə dəst. Naxışların hüququ ayrıca |
| B48 | Elçi, bayraqdar, mühafizəçi, həkim | B25 bazası uyğun olduqda rol üzrə fərqli geyim və avadanlıq |
| B49 | Tarixi hökmdarın şəxsi üzü, libası və atributu | Portretin tarixini və məqsədini qeyd etməklə ayrıca fərdi iş |
| B50 | Mülki insanlar və şahid məkanları | Həssas fəsillər üzrə ayrıca rejissorluq, hüquq və dəlil yoxlaması |
| B51 | XX əsr şəhər elementləri, dövrün nəqliyyatı, geyim və avadanlıq | 1995 həddinədək seçilmiş il üzrə müstəqil istinadlar. Müasir küçənin boşluğu hər fəslə tətbiq edilmir |
| B52 | Bölgə xəritəsində qala, şəhər və yolun sadə konturları | Fəth nəticəsi və İmperiya davamlılığı üçün ayrıca miqyas. 3D xəritə seçilərsə |

### 17.3. Meshy AI üçün ehtiyat siyahısı

**İlk prototip üçün sifariş sayı sıfırdır.** Aşağıdakı namizədlər yalnız hazır, icazəli əvəzedici tapılmadıqda, obyekt kamerada kifayət qədər yer tutduqda və əl əməyinə qənaət sınaqla əsaslandırıldıqda mənalıdır.

| ID | Mümkün obyekt | Generasiyanın faydası | Blender-də görüləcək iş və imtina səbəbi |
|---|---|---|---|
| M01 | Bükülmüş yük kisəsi | Qeyri-bərabər qırışların ilkin həcmi | Bağlama ağzını, dibin yerə oturmasını düzəlt. Sadə parça simulyasiyası daha tezdirsə onu seç |
| M02 | Kəndirlə sarınmış örtüklü bağlama | Mürəkkəb xarici konturun eskizi | Kəndiri ayrıca əyri ilə qur. Yüklə atın hərəkətinə bağlıdırsa əl ilə ölç |
| M03 | Qeyri-müntəzəm qaya qırığı | Fon üçün bir neçə siluet ideyası | Yerli materialı yenidən ver. Tarixi divarın itmiş fraqmenti kimi təqdim etmə |
| M04 | Bükülmüş çadır örtüyü | Arxa planda parça həcmi | Səth səhvlərini təmizlə. Açılıb-yığılan obyekt üçün uyğun deyil |
| M05 | Aşınmış kötük və kök | Təbii, qeyri-simmetrik forma | Yerli bitki növü və ölçü ilə tutuşdur. CC0 alternativi varsa onu üstün tut |
| M06 | Qırıq dulusçuluq yığını | Uzaqdan seçilən nizamsız kütlə | Orijinal naxış yaratma. Muzey eksponatı, yazılı və ya əldə tutulan qab üçün uyğun deyil |

**Sifariş qərarı üçün nümunə.** M01 seçilərsə, gələcək icazədə məqsəd, giriş fotosunun hüququ, hansı interfeysdən istifadə ediləcəyi, maksimum cəhd və kredit sayı, faylı endirmək imkanı və təkrar sorğu qaydası göstərilsin. Sınaqdan sonra bir modelin real dəyəri bütün uğursuz cəhdlər və təmizləmə vaxtı ilə birlikdə hesablanır. Önizləmə, endirilmiş model, texniki cəhətdən uyğunlaşdırılmış model və mühərrikdə qəbul olunmuş model ayrı statuslardır.

### 17.4. İstehsalın həcmini necə hesablamaq olar?

İlk döyüş üçün iki tərəfin hərəsində 1 sərkərdə, 11 piyada, 6 oxçu və 6 süvari var. Nümunə olaraq hər piyadaya bir qalxan, hər oxçuya bir yay dəsti verilsə, 22 qalxan və 12 yay **nüsxəsi** alınır. Dizayn sayını dövr, tərəf və kamera müəyyən edəcək. 12 süvari və 2 atlı sərkərdə üçün 14 yəhər nüsxəsi bir əsas yəhərdən yarana bilər. Bayraq meydanının hədəf dirəyi ayrıca obyektdir, əlavə bayraqdar avtomatik 49-cu döyüşçü sayılmır.

Gələcək büdcədə hər iş qrupu üçün **faktiki əmək saatı × razılaşdırılmış saatlıq tarif + alış və icazələr + faktiki xidmət xərci** hesablansın. F01–F09-dan pulsuz namizəd seçmək uyğunlaşdırma saatlarını sıfırlamır. Əvvəl B07, B27 və B36 kimi fərqli çətinlikli üç hissəni ölçüb həmin sinfin qalanına ehtiyatla tətbiq etmək olar. Saatlıq tarif və istehsal sürəti məlum olmadığından ümumi kommersiya smetası çıxarılmayıb.

<a id="plan"></a>

## 18. “Qala qapısı” üçün ayrıca vizual hazırlıq planı

**Ssenari statusu.** Bu ssenari bədii qarşılaşma üçün təklifdir. İki orta əsr ordusu müasir Bakı mənzərəsindədir. Qoşa Qala qapıları məkan namizədidir. Real tarixi döyüş, tarixi qalib, konkret sərkərdə, iki ordunun gerbi və mühərrik seçilmir. Sadə sınaq həcmlərini yüksək keyfiyyətli yekun görünüşlə qarışdırmamaq üçün hər görüntünün mərhələsi yazılmalıdır.

### 18.1. İlk üç oyun anı

| An | Oyunçu nə görməlidir? | Bu an nəyi sübut etməlidir? |
|---|---|---|
| A · Atlı sərkərdə geniş yolun başlanğıcındadır | Divarın dönüşü, açılan yol, bayrağın üstü, dar keçidin yeri. Uzaqdakı bina baxışı hədəfdən yayındırmır | Oyunçu süvarinin dönə biləcəyi yerlə piyadanın saxlayacağı yeri ayırır |
| B · İdarə mövcud oxçuya keçir | Aşağıdan da həmin divarın küncünə görə istiqaməti tapmaq olur. Ön sıranın qalxanı və ya daş künc atışa mane ola bilər. Yana keçəndə hədəfə həqiqi xətt açılır | Kamera hədəfi görə bilsə də oxun niyə maneəyə dəydiyi anlaşılır |
| C · Sərkərdəyə qayıdış | Sərkərdə indi olduğu yerdədir. Bölüyün istiqaməti, meydanın sahibi və oxçunun əvvəlki mövqeyi yenidən tanınır | Dünya davam edib. İdarə keçidi mövcud əsgəri, əmri, ehtiyatı və atın yeriş mərhələsini yenidən yaratmayıb |

### 18.2. İlk sınaq üçün minimum dəst

- **Məkan.** Bir yer səthi, iki yanaşma, bir görünən nəzarət sahəsi, qapı ilə ona bitişik qısa divarlar, mənzərəni açıb-bağlayan bir künc həcmi. B01–B12-dən yalnız həmin yolu formalaşdıran hissələr götürülür. Tarixi forma və açılan qanad bu mərhələdə məcburi deyil.
- **İnsan və at.** Bir insan bazası, dörd rolun seçilən konturu, bir at, sadə yəhər və üzəngi. Əvvəl bir atlı, bir oxçu və qarşısında bir piyada ilə miqyası yoxla. Sonra iki tərəfin heyətini artır. F01 və ya F02, F03, F04 və B25–B30, B35–B38 üçün əvəzedicilər kifayət edə bilər.
- **İşarələr.** Bir hədəf dirəyi, iki tərəf üçün forma ilə də seçilən sınaq nişanları, bölük seçimi və əmrə reaksiya. Təsdiqlənməmiş gerb geyimə həkk olunmur. Nəzarət sərhədini yoxlamaq üçün yalnız sınaq zamanı görünən ikinci xətt nəzərdə tutulur.
- **Yaxın detal nümunəsi.** Marşrut qəbul edildikdən sonra bir tağ kənarı, bir daş döşəmə, bir metal–ağac qalxan və dəri qayış, bir yay, bir yəhər üzərində real keyfiyyət səviyyəsi müqayisə edilir. Bu mərhələdə bütöv küçəyə yaymaq məcburi deyil.
- **Kənarda saxlanan işlər.** Bütün şəhər, bina interyerlərinin hamısı, məşhur hökmdar portreti, ağır hava simulyasiyası, dağıntı sistemi, onlayn infrastruktur və Meshy sifarişi bu sınağın nəticəsini almaq üçün lazım deyil.

### 18.3. Ardıcıllıq və qəbul şərtləri

| Addım | Görüləcək iş və məsul tərəf | Sonrakı mərhələyə keçid üçün dəlil |
|---|---|---|
| 0 · Ssenari | Layihə rəhbəri bədii sınağı seçərsə, AI & History müasir məkanla qoşunların təxmini dövrünü ayrı təsvir edir | Hansı hissənin real yerə, hansının oyun üçün uyğunlaşdırmaya əsaslandığı məlumdur |
| 1 · Ölçü | World & Graphics və Game Developer metr vahidini, personajın tutduğu yeri, atın dönmə davranışını, kamera və oxun başlanğıcını tutuşdurur | Məlum 1 m uzunluq və sadə fiqurlar idxaldan sonra doğru ölçüdədir. Atın cidovu ilə atlı başının hündürlüyü ayrı ölçülüb |
| 2 · Sadə həcm | İki yol, açıq meydan, tağ, divar və fasad həndəsi həcmlərlə qurulur. Süni intellektin seçdiyi cığırlar görünən yolla müqayisə edilir | Piyada, atlı və sıx sıra hər iki istiqamətdə yoxlanır. Keçməyən hissənin səbəbi görünür |
| 3 · Baxışlar | Giriş kadrının son vəziyyəti, A–B–C gedişi, divar küncü və oxun başlanğıcı | Adi girişdə və ötürmə tətbiq olunarsa o halda kamera sıçramır. Qalxan və divar həqiqi maneə olduqda oyunçu səbəbi seçir |
| 4 · Yaxın keyfiyyət | Səth nümunələri, kölgə və hərəkətlər bir küçə hissəsində yoxlanır | Qalxanın arxası, tağaltı və cilov hər iki istiqamətdən bütövdür. Metal, daş, dəri və parça eyni işıqda seçilir |
| 5 · Tam qarşılaşma | 24 + 24 iştirakçı, şərtdən asılı 14 at, əmr, keçid, toz və nəticə ekranı | Dəstələr rəngsiz görünüşdə də seçilir. Sayğac və xəritə oyun nüvəsinin verdiyi nəticəyə uyğundur |
| 6 · Müstəqil sınaq | Critic & QA eyni versiyada başlanğıc yerlərini, marşrutu və §16 profillərini təkrarlayır | Video, ölçmə qeydi və təkrar addımlar təqdim edilib. Düzəlişdən sonra geri dönüş də keçib |

**Miqyasın qəbul nümunəsi.** Keçidin ən dar sərbəst enini W, bir hərəkətçinin tutduğu eni B, yan-yana iki hərəkətçi arasındakı ehtiyatı G, divarlarla hər tərəfdə saxlanılan ehtiyatı K adlandıraq. Düz, eyni hündürlükdə keçiddə yan-yana gedən n nəfər üçün ilkin yoxlama **n × B + (n − 1) × G + 2 × K ≤ W** şəklindədir. Şərti W = 3,2 m, B = 0,8 m, G = 0,2 m və K = 0,15 m götürsək, üç piyada üçün 3,1 m yetir, dördü üçün 4,1 m tələb olunur. Bunlar həqiqi darvaza ölçüləri deyil. Atlıda eyni yoxlamanı dırnaq, üzəngi, çiyin və baş səviyyəsində təkrarlamaq, sonra döngədə atın bütün gövdəsinin keçdiyi sahəni izləmək lazımdır.

### 18.4. Təkrarlana bilən səhnə yoxlamaları

| Yoxlama | Quraşdırma və gözlənilən nəticə | Dəlil |
|---|---|---|
| Bakı tanınırmı? | Adı və istiqamət oxunu gizlət. Yeri tanıyan və ilk dəfə görən oyunçu keçidi göstərsin, geri yolu tapsın. Uğursuz döngəni ayrıca qeyd et | Hər iki istiqamətdən görüntü və müşahidə qeydi |
| Arxa səthlər | Qapıdan keç, tağın altına bax, dön və geri çıx. Divar arxası, tağın səthi və künc binası yoxa çıxmır | Video və görünən maneələrin üstündə fiziki sərhəd görüntüsü |
| Qapıdan çıxış | Eyni yola piyada, yavaş atlı, sürətli atlı və sıx dəstə ilə yaxınlaş. Həqiqi darlıq, kameranın ilişməsi və yol seçimi ayrı təsnif edilsin | Oynanılan versiya və personajın faktiki yolu |
| Oxun yolu | Kamera hədəfi görsün, yayın çıxışı divara yaxın olsun. Əvvəl maneəyə təmas, sonra yana addımdan sonra açıq xətt görünsün | Kameradan və yandan eyni zamanlı kadr, atış hadisəsi |
| Hərəkət ardıcıllığı | Qılıncın boşa çıxması, bloka düşməsi və dəyməsi müqayisə edilsin. Qan azaldılanda da nəticə seçilsin | Adi və yavaş video, hesablanan təmas vaxtı |
| At və süvari | Asfalt, yamac, dönüş, yavaşlama və dayanma. Dırnaq sürüşməsin, yəhər beldən və ayaq üzəngidən ayrılmasın | Yandan və oyun kamerasından video, təmas izləri |
| Yenidən idarə | Yarımçıq gərmə və buraxılış zamanı keç, sonra geri qayıt. Əsgər kimliyi və ox ehtiyatı saxlanılsın | İki personajın vəziyyət qeydi və video |
| Meydanın sərhədi | Daş kənarı, pillə, səki və atlı üçün içəri və çölə keç. Vizual xətt oyun sahəsi ilə üst-üstə düşsün | Hər iki istiqamət, oyun nüvəsindəki sərhəd və vaxt |
| Dil və oxunaqlılıq | Əə, Ğğ, Iı, İi, Öö, Şş, Üü, Çç və “Mövqeyi saxla” yazısı dar sahədə və açıq fonda yoxlanılsın. Mətn silahı örtməsin | 720p və 1080p ekran görüntüsü |
| Tam yük | Eyni giriş, boş səhnə, az sayda əsgər və tam döyüş. İlk və təkrar keçidi ayır | Kadr vaxtı və yaddaş qeydi. Tək ekran şəkli kifayət etmir |

### 18.5. Bayraq meydanı və nəticə xəritəsi

Təklif olunan qaydada bir tərəf **30 saniyə fasiləsiz tək** qalmalıdır. Ekran ayrıca vaxt hesablamasın. Game Developer-in verdiyi vəziyyət, müddət və nəticə göstərilsin. Forma, mətn və zaman rəngdən asılı olmadan başa düşülməlidir.

| Döyüş anı | Gözlənilən görünüş |
|---|---|
| 100-cü saniyə | Yalnız oyunçu nəzarət edir. Göstərici 0/30-dan başlayır |
| 129-cu saniyə | Rəqib sərhədi keçir. 29 saniyəlik irəliləyiş itir, “Meydan uğrunda mübarizə gedir” görünür |
| 135-ci saniyə | Rəqib çıxır, oyunçu qalır. Yeni 0/30 başlayır |
| 165-ci saniyə | Dəyişiklik olmayıbsa 30/30 tamamlanır. Yalnız müvafiq bölgə yeni sahibin rəngi, konturu və mətni ilə seçilir |
| Ayrı sınaqda 360-cı saniyə | Qalib yoxdursa əvvəlki sahib və rəng saxlanır. “Bölgənin sahibi dəyişmədi” göstərilir |

**Açıq hallar.** Atlı üçün hansı nöqtənin, hansı sağlamlıq vəziyyətinin və hansı rolların sayılması, sahibsiz at, hər iki tərəfin meydanı boşaltması, sərkərdənin yıxılması, tam məğlubiyyət, fasilə və 30/360 saniyə uyğunluğu hələ qərar tələb edir. Meydan tam boşalanda müddəti sıfırlamaq fasiləsiz nəzarətlə uyğun təklifdir. Təsdiqdən əvvəl interfeys bu hallarda özbaşına qalib seçməməlidir. Bədii səhnədə yekun ekran sınağın məqsədini göstərir. Tarixi qalib uydurulmur.

### 18.6. Təhvil və açıq qərarlar

**Game Developer üçün** gələcək model qeydində obyekt və versiya, faktiki fayl və format, metrə çevirmə, ön istiqamət, yer səviyyəsi, fırlanma mərkəzi, asqılar, ayrıca hissələr, materiallar, skelet, təmas anı, fiziki sərhədlər və ölçülmüş yük göstərilsin. GLB seçilərsə materiallar və skelet yenidən idxalla, FBX seçilərsə ayrıca [sabit](https://dev.epicgames.com/documentation/en-us/unreal-engine/fbx-static-mesh-pipeline-in-unreal-engine) və [skeletli](https://dev.epicgames.com/documentation/en-us/unreal-engine/fbx-skeletal-mesh-pipeline-in-unreal-engine) obyekt sınağı ilə tutuşdurulsun. Mühərrik hələ seçilməyib.

**AI & History üçün** ən dəyərli iki cavab seçilən il üçün qapı quruluşunun dəlili və hər iki ordunun eyni dövrdə daşıya biləcəyi avadanlıqdır. Mənbədəki ölçü, foto əsasında ehtimal və bədii seçim ayrı göstərilməlidir.

**Critic & QA üçün** versiya, cihaz, giriş nöqtəsi, baxış istiqaməti, idarə olunan personaj, addımlar, gözlənilən və faktiki görünüş, problemin vaxtı və düzəlişdən sonra eyni bucaq saxlanılsın. Müstəqil yoxlama olmadan “oyunda təsdiqlənib” yazılmır.

**İlk qərar** müasir Bakıdakı bədii sınaqla sənədləşdirilmiş tarixi hadisə arasındadır. Bədii sınaq seçilərsə, əvvəlcə qapıdan keçmək üçün lazım olan boşluq və sərkərdədən oxçuya keçid sınanmalıdır. Tarixi hadisə seçilərsə, onun öz coğrafiyası və tarixli mənbələri birinci gəlir. Hər iki halda ilk model alışını və ya Meshy sifarişini əsaslandıran konkret çatışmazlıq hələ müəyyən edilməyib.
