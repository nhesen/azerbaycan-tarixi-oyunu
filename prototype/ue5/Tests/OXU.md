# Yoxlamanın sərhədləri

Linux mühitində C++20 ilə müstəqil sınaqlar keçib. Xam nəticə [buradadır](Results.txt). Saylar eyni məntiqin yenidən işlədilməsini əhatə etmir.

| Sınaq | Nəticə | Əhatə |
|---|---:|---|
| Duel.cpp | 38/38 | Silah, müdafiə, at, maneə, meydan, ölüm və sıfırlama. Əlavə 40 000 simulyasiya addımı |
| Mesh.cpp | 182/182 | Altı model, 31 hərəkət, xarab fayllar, ölçü, UV, rəng, oynaq çevirmələri və oturuş |
| Stage.cpp | 31/31 | Gəzinti sərhədləri, tağ, qablar, ağac, giriş kadrı, sıfırlama, ata minmə və enmə, ox |
| Tests/Foot.cpp | 45/45 | Süni səthlərdə piyada yeri, çıxış istiqaməti, bağlı yollar və R ilə ilişmədən çıxış |
| UE_Baki/test_policy.cpp | 12/12 və 1 static_assert | Şəhər üçün filtr qaydaları, müstəqil C++ sınağı |

İlk üç dəsti `prototype/ue5` qovluğunda `bash Tests/run.sh` ilə təkrarlamaq olar. Vaxt ölçüsü yalnız lokal CPU çevirməsinə aiddir. Şəkil sürəti barədə nəticə vermir. UE_Baki/verify.py yerli mənbə ilə 171 faylı yoxladı, 161 fayl dəyişməz qaldı, 10 fayla dəyişiklik tətbiq edildi və `QalaPolicy.h` əlavə olundu. Bu mərhələ şəhəri açmır.

Başlatma və material qurma addımları sınaq üçün əvəzlənmiş proqramlarla yoxlanıb. Windows batch skripti statik oxunub. Unreal C++ modulu, UHT, Editor, materialların real idxalı, oyun məntiqinin mühərrik daxilində işə düşməsi və Windows/Mac görüntüsü bu mühitdə yoxlanmayıb.

Yerli UE 5.8 mühitində Baslat.cmd --smoke və ya bash Baslat.command --smoke sınağı lazım olduqda materialları hazırlayır, sonra görüntü çıxışı olmadan səhnələri işə salır. Yalnız QALA_SMOKE_PASS və uğurlu proses çıxışı keçid sayılır. Sonra qrafikanı adi açılışda yoxla. QEYD · Bu sınaq tam Bakı xəritəsini açmır.

## Fayllar və keçid

- python3 -B Tests/Archive.py üç səhnənin eyni məzmunla bərpasını, təkrar işi, çatışmayan və korlanmış hissələrin rəddini, yerli dəyişikliyin qorunmasını yoxlayır.
- python3 -B Tests/Connected.py /yol/baku-drive əmri 58 yoxlamadan keçib. Sabitlənmiş tərtibatçı kodu ilə işləyir. Şəhər məzmunu və mühərrik şablonları kiçik sınaq faylları ilə əvəzlənir. İki modul, bir əsas giriş, ilkin səviyyə, yerli UE şablonları, mənbənin qorunması, çatışmayan fayllar və yerli brauzer rejimində fokus şərti yoxlanır. Əlavə modulun qeydiyyatı adapter dəyişikliklərindən sonra tətbiq edilir.
- Real Pixel Streaming sessiyası, U və F10 keçidləri mühərrikdə sınaq gözləyir.

Arxivin son hissəsi çatışmadıqda bərpa olunmuş ilk səhnələr də oyun qovluğunda qalmamalıdır. Mövcud səhnənin ölçüsü və SHA-256 dəyəri indekslə eyni olmalıdır.

## Şəhər və xəritə sınaqları

| Əmr | Nəticə | Sərhəd |
|---|---:|---|
| python3 -B Tests/Preflight.py | 11/11 | Yerli blok, tekstura və şablon xətaları, köçürmədən öncə dayanma, süni şəhər və mənbə ilə birləşmə |
| python3 -B Tests/Packs.py | 18/18 | Süni hissələr, ötürmənin bərpası, arxiv və SHA-256 xətaları |
| python3 -B Tests/Readiness.py | 57/57 | Süni küçə qrafı, beş girişin radiusu, avtobus modeli olmadan quraşdırma, metro və əlavə məlumatlar |
| python3 -B Tests/Installed.py /yol/baku-drive | 33/33 | 171 mənbə, süni səhnə və UE şablonları ilə yerli hazırlıq |
| python3 -B UE_Baki/test_bus_selection.py /yol/baku-drive | keçdi | 41 model adı, dayanacaq, digər küçə obyektləri, boş və təkrar model. Yaradılan C++ filtrinin müstəqil sınağı |
| python3 -B Tests/NativeProject.py /yol/baku-drive | 7/7 | İki modullu mənbə layihəsi, təzə quraşdırma və yerli yeniləmə |
| python3 -B Tests/SeparateDisk.py /yol/baku-drive | 5/5 | Ayrıca diskdə süni quraşdırma, yoxlama və yeniləmə |
| python3 -B Tests/RuntimeUpgrade.py /yol/baku-drive /yol/kohne-ixrac | 2/2 | Köhnə iki modullu ixracdan yerli yeniləmə, şəhər məzmununun qorunması |
| python3 -B Tests/CityEngineVersion.py | 2/2 | Seçilmiş mühərrikdə `Engine/Build/Build.version` varsa, səhv və ya oxunmayan versiya işə salınmadan əvvəl rədd edilir |
| python3 -B Tests/CityStartup.py | 7/7 | Boş jurnalla sıfır çıxış kodu, yaddaş qovluğu, hazırlıq qeydi, əsas material və son instansiya |
| python3 -B Tests/CityEvidence.py | 11/11 | Süni jurnal, qarışıq sessiya, W hədləri, boş küçələr, metro, tekstura və səhnə bütövlüyü, bir girişin uğursuzluğu |
| python3 -B Tests/CityRun.py --test | 1153/1153 | Üç yanlış giriş nömrəsi, iki quraşdırma xətası, beş girişin süni jurnalları, LogInit, Display və Log sətirlərində yanlış və təkrar giriş seçimi, W ilə irəliləyiş, U, W, F10 və duel keçidlərində eyni kadr və millisaniyə, metro stansiyasının indeksi, yanlış mövqe, hadisə sırası, vaxt ardıcıllığı, gecəyarısı keçidi, sıfır çıxış kodu ilə kritik xəta və uğursuz `ensure` qeydləri, qayıdış, sıfır avtomobil sayına zidd toqquşma və qəza qeydləri |
| python3 -B Tests/AtlasKeyboard.py | keçdi | 1280×760 və 390×844 ekranlarda siçansız ölçmə, fokus, təkrar Enter və Esc |
| python3 -B Tests/AtlasBrowser.py | keçdi | Chromium-da 5 məkan, axtarış, ölçü, sürüşdürmə, böyütmə, telefon ölçüsü və oflayn rejim |
| python3 -B Tests/Gateways.py | keçdi | 37 keçidin oxu və yan divarları, bağlı yol, eyni binada üç keçid, Tolstoy küçəsində gediş və dönüş |
| python3 -B Tests/StreetEntry.py | keçdi | 1 315 adlı küçədə giriş, 3 küçədə ağaclarla 3D gediş |
| python3 -B Tests/City3D.py | keçdi | WebGL 2, 5 giriş, piyada, sahil, divarlar, su, baxış hündürlüyü, İstiqlaliyyət, plana qayıdış və WebGL olmayanda xəritə |

`g++ -std=c++20 Tests/Foot.cpp -o /tmp/qala-foot && /tmp/qala-foot` əmri adapterin istifadə etdiyi QalaFoot.inl faylını sınaq səthləri ilə işlədir. Canlı sınaq üçün yeni Runtime hazırlanıb yığılmalıdır. Əvvəlki yığımlarda W ilə gediş barədə jurnal yoxdur.

### Şəhərə giriş və qayıdış

- **UE 5.8** menyusunda K ayrıca brauzer xəritəsini açır. 1–5 ilə giriş seç, U ilə şəhərə keç. Piyada rejimi avtomatik başlayır. W ilə irəlilə, F10 ilə menyuya qayıt və Enter ilə döyüşə başla. Döyüşdə F ata minib-düşmək üçündür.
- **Oflayn HTML** ilk açılışda 3D şəhəri göstərir. Oyun menyusunda K planı, U isə 3D xəritəni açır. 1–5 ilə məkan seç, F ilə piyada rejiminə keç. F10 və ya «Oyun menyusu» səni menyuya qaytarır. Döyüş üçün Enter bas. Shift+F10 xəritəni bağlamamalıdır.

Windows-da layihəni yığdıqdan sonra oyunu bağla. İlkin layihədə `prototype/ue5` qovluğundan `python -B Tests/CityRun.py` işlət. Yalnız bir girişi sınamaq üçün `--site 3` kimi bir nömrə ver. `--site` təkrar qəbul edilmir. Mühərrik başqa diskdədirsə, məsələn, `--engine "D:\UE_5.8"` əlavə et. Ayrıca disk üçün proqram `QALA_STORAGE` dəyərindən istifadə edir. `--storage "E:\QalaCity"` yazsan, həmin yol üstün tutulur. Proqram `Runtime` qovluğunu özü əlavə edir. “Yerli şəhər tapılmadı” xətasında seçdiyin yolu yoxla. İlk quraşdırma üçün `UE_Baki/Baki-Tam.cmd` aç. `--prepare` şəhəri quraşdırmır. Mənbəni yenilədikdən sonra əvvəlcə həmin diskdəki `Runtime` qovluğunda `Baslat.cmd` ilə yenidən yığ. Hazırlıq qeydi, material, tekstura və ya səhnə çatışmırsa, həmin qovluqda `.\Baslat.cmd --prepare` işlət. Hazırlıq əmri `lane.qgm`, `quarter.qgm` və `yard.qgm` səhnələrini arxivdən bərpa edir, teksturaları və materialları hazırlayır. Dəyişdirdiyin səhnəni əmrdən əvvəl `Runtime` xaricinə köçür. At, atlı və rəqib faylları çatışmırsa, onları ilkin layihədən bərpa et. Açılan oyunu bağla və əvvəlki CityRun əmrini təkrarla.

Hər girişə ayrıca jurnal və ən çox 600 saniyə ayrılır. UE jurnalında tarix və vaxt açıq olmalıdır. `Engine Version` yazılıbsa, mühərrik 5.8.x olmalıdır. Giriş nömrəsinin defislə və defissiz təkrarı rədd edilir. Başlatma əmri vaxt möhürü ilə yazılıbsa, giriş seçimi ondan əvvəl ola bilməz. Bu halda 600 saniyə həmin əmrdən hesablanır. Yer səthi, nəqliyyat və metro qeydləri U sorğusu ilə F10 arasına düşməlidir. Arada yeni sessiya başlayarsa və ya jurnalda Error yaxud Fatal qeydi varsa, sınaq keçmir. F10 menyuya qaytarır. Avtomatik sınaq Enter ilə dueli başladır və F ilə ata minir. Eyni giriş nömrəsi üçün `QALA_CITY_F10 N`, `QALA_DUEL_MOUNTED N`, `QALA_CITY_RETURN_OK N` bu ardıcıllıqla gəlməlidir. Son iki qeyddə kadr sayğacı görünürsə, eyni və ya ardıcıl olmalıdır. 999-dan 0-a keçid qəbul olunur. Köhnə yığımın tək qayıdış qeydi kifayət etmir. Tam keçid üçün eyni icrada çıxış kodu 0 və ayrıca `QALA_CITY_SMOKE_PASS 5/5` sətri tələb olunur. `QALA_SITE_PASS 5` yalnız beşinci girişin nəticəsidir. `--site 4` yalnız dördüncü girişi yoxlayır. `--test` mühərriki açmır.

`People` qeydində `nobody there` və sıfır piyada marşrutu gözlənilir. Yüklənmiş model sayı yalnız oyunçu üçün nəzərdə tutulmuş yerli modellərlə tutuşdurulur. `QALA_METRO_CROWD_OFF` yalnız küçədə mülki insan sayı sıfır olduqda və metro sərnişinləri sistemi yaranmadıqda yazılır. Köhnə `QALA_PEOPLE_INITIAL` qeydi olan jurnal sınaqdan keçmir. `python3 -B Tests/CityCrowd.py` bu şərtləri süni məlumatlarla yoxlayır. Oyunçunun piyada hərəkəti ayrıca yoxlanır.

Standart sınaqda zolaq və döngə sayları `traffic.bin` başlığı ilə, stansiya və cədvəldəki qatar sayları isə `metro.json` ilə tutuşdurulur. Başlanğıc nəqliyyat qeydində avtomobil növlərinin və yoldakı nəqliyyat vasitələrinin sayı sıfır olmalıdır. Bunlar küçədə müşahidəni əvəz etmir. Sınaq səsi söndürür. Adi açılışda səsi və hərəkəti də yoxla.

Metro jurnalında stansiya indeksi sıfırdan başlayır. Məsələn, dörd stansiya yüklənibsə, yalnız 0–3 indeksləri mümkündür. Qatarın nömrəsi hər xidmət üçün sıfırdan başlayır. Görünən qatarın nömrəsi və xidmət adı yerli cədvələ uyğun olmalıdır. Küçədən qatar görünməyə bilər. `python3 -B Tests/CityMetroEvidence.py` təkrar görünməni, səhv nömrə və xidmətləri, uğursuz metro yoxlamalarını sınayır.

Standart jurnalda kadr nömrəsi 0–999 arasındadır. Mövqe vergüldən sonra iki, bucaq üç rəqəmlə yazılır. CityRun əvvəlcə başlanğıc mövqeyi və baxış bucağını, sonra W ilə gedişin son mövqeyini tələb edir. Geri, yana və həddən artıq uzağa hərəkət uğursuz sayılır. CityRun eyni sınaqda uğurlu sətrin əvvəlində və ya ardınca gələn ziddiyyətli məlumatı da rədd edir. Nümunələrə sıfır qatar, yolda avtobus, çatışmayan zolaq məlumatı, oxunmayan metro məlumatı və çatışmayan metro hissəsi daxildir. Metro hissələrinin sayı və ayrıca stansiyanın yüklənməsi barədə qeydlər səhv sayılmır. Natamam və ziddiyyətli nəqliyyat sayğacları rədd edilir. Canlı oyunda metronun girişlərini, qatarın hərəkətini, oyunçunun vaqona minib düşməsini və şəhərdə avtobusların, minik avtomobillərinin və mülki insanların olmadığını yoxla.

Brauzer sınaqları üçün Playwright və Chromium lazımdır. QALA_CHROMIUM ilə mövcud brauzerin yolunu, QALA_ATLAS ilə təkfayllı nüsxəni seçmək olar. Qala mənbəyi və təkfayllı nüsxə ayrıca yoxlanıb. Tests/CityRun.py əmrini --test olmadan işlətmək üçün qurulmuş UE 5.8 və yığılmış [yerli şəhər](../UE_Baki/OXU.md) lazımdır. Mühərrikdə işləyən sınaq bu mühitdə aparılmayıb.

## Model önbaxışı

Blender qovluğundakı sınaq proqramı həqiqi QGM1, QAN1 və material fayllarını oxuyur. F əmri ilə minmədən 42 simulyasiya addımı sonrakı kadrı Cycles ilə çəkir. Giriş kamerasının mövqeyi və bucağı həmin kompozisiyaya uyğundur. İşıq və kölgə hesablamaları mühərrikdən asılı olaraq fərqlənir. Eyni önbaxışı Linux-da Blender 4.3.2 ilə almaq üçün layihənin kökündən işə sal.

```sh
(cd Tests/Blender && bash Rebuild.sh "$(cd ../.. && pwd)")
```

## Oflayn şəhər və döyüş

`python3 -B Tests/Readiness.py` üçün əlavə mənfi nümunələr qısa stansiya və tunel massivlərini, qüsurlu girişləri, natamam və qeyri-ədədi nümunələri, kəsr qatar sayını, məntiqi istiqaməti, geriyə gedən məsafələri və təkrarlanan xətt adını əhatə edir. Yoxlama sintetikdir. Həqiqi paketdə bütün sahələrin etibarlılığına zəmanət vermir.

HTML üçün 13/13 birləşdirmə sınağı faylın üzərinə yazılmasını, səhv ixracı, natamam xəritəni, altı Atlas skriptindən hər hansı birinin buraxılmasını və ya təkrarlanmasını, çatışmayan və təkrarlanan PCK və WASM bloklarını, gzip bütövlüyünü, açılmış ölçüləri, PCK kataloqunda `project.binary` faylının mövcudluğunu, fayl yoxlama cəmlərini, WASM bölmələrinin sərhədlərini və elan edilən funksiyalarla kod gövdələrinin sayının uyğunluğunu əhatə edir. Bölmə ölçülərinin uyğunluğu mühərrikin işləyəcəyinə zəmanət vermir. Tam brauzer sınağına ayrıca şəxsi Godot 4.8 ixracı lazımdır. `Qala_Qapisi_3D_Web.html` faylının SHA-256 dəyəri `400e208d4ee69b0a84617a213dadf744a8a391bce3e35523219d94693584fdee` olmalıdır. Giriş və çıxışları repo xaricində saxla. Aşağıda `WORK` həmin ixracın olduğu qovluqdur. Çıxış adları boş olmalıdır.

```sh
python3 -B Tests/JoinWeb.py
export QALA_ATLAS="$WORK/Baki_3D_Seher.html"
python3 -B Tools/Atlas.py --local "$QALA_ATLAS"
python3 -B Tests/City3D.py
python3 -B Tests/CityPlaces.py
python3 -B Tests/Square.py --shot "$WORK/Baki_Fevvare_Chromium.jpg"
python3 -B Tools/JoinWeb.py "$WORK/Qala_Qapisi_3D_Web.html" "$QALA_ATLAS" "$WORK/Qala_Qapisi_Baki_Seher.html"
python3 -B Tests/JoinedTouch.py "$WORK/Qala_Qapisi_Baki_Seher.html"
python3 -B Tests/JoinedNotice.py "$WORK/Qala_Qapisi_Baki_Seher.html"
python3 -B Tests/WebGame.py "$WORK/Qala_Qapisi_Baki_Seher.html" --stress --districts --shots "$WORK/kadrlar"
```

- City3D keçdi. Beş məkan, piyada maneələri, İstiqlaliyyətdə yolun istiqaməti, yerli yol teksturasının mövqeyi, WebGL obyektlərinin silinməsi, məcburi kontekst itkisi, bərpa və WebGL 2 olmadan plan yoxlandı.
- CityPlaces keçdi. Kod menyudakı nişanları oxumadan model təpələrinə, məhəllədəki tikililərə, yola və hovuzlara baxır. Yeddi istinadın hamısı uyğun gəldi. Şimal və cənubu dəyişdirilən yeddi mövqe rədd edildi. Bu, geodeziya ölçüsü deyil.
- JoinedTouch 320×320, 320×364, 560×364 və 390×844 ölçülərində 44 piksel menyu sətrinin altındakı xəritəni yoxlayır. Sərhəd xəbərdarlığı açıq olanda beş məkan, hərəkət dairəsi və iki idarəetmə düyməsi əlçatan qalmalıdır.
- JoinedNotice 320×320 və 320×364 ölçülərində metro girişinin təmir qeydi, xəritənin müəllif sətri və səkkiz toxunma sahəsinin bir-birini örtmədiyini yoxlayır.
- WebGame keçdi. Chromium və SwiftShader ilə yerli fayldan iki piyada baxışı, K ilə plan, U ilə təkrar giriş, düymə və F10 ilə üç qayıdış, döyüş, pauza və davam yoxlandı. Xarici sorğu, JavaScript xətası və ya döyüş zamanı xəritəyə icazəsiz keçid qeydə alınmadı.
- WebGame ilə ayrıca `--districts` yoxlaması keçdi. Gəzintidən menyuya qayıtdıqdan sonra eyni mühərrik sessiyasında V → OLD → Esc → INTRO → B → BAKI → Esc → INTRO → Enter → PLAY → P → PAUSE → P → PLAY yoxlandı. Hər iki məhəllədə atlasın çağırılması bloklandı. Hər iki yoxlamanı birlikdə aparmaq üçün `--stress --districts` parametrlərini saxla.

- StreetEntry üçün `QALA_ATLAS` dəyişənində yeni xəritəni göstər və `python3 -B Tests/StreetEntry.py --shots "$WORK/piyada"` işlət. Əsas konturlarda giriş seçilən nöqtədən ən çoxu 12 m uzaqda olmalıdır. İlk 5 m 12,5 sm aralı nümunələrlə ölçülür. Bu yoxlama yaradılan ağacları nəzərə almır. Əvvəl maneə olan 4-cü Kiçik Qala döngəsi, Rəsulzadə küç. və Xutorun 9-cu döngəsində 3D ağaclar və klaviatura ilə gediş ayrıca yoxlanır.
- City3D beş məkanda F ilə iki keçiddən sonra yerin və baxışın eyniliyini, M ilə planı açıb qayıtmağı, planı sürüşdürəndə əvvəlki yerin bərpa edilməməsini və qrafik kontekst itəndən sonra piyada görünüşünün bərpasını yoxlayır.

Məkanlar üçün açıq istinadlar — [Qız qalası](https://en.wikipedia.org/wiki/Maiden_Tower_%28Baku%29), [Şirvanşahlar sarayı](https://en.wikipedia.org/wiki/Palace_of_the_Shirvanshahs), [Fəvvarələr meydanı](https://en.wikipedia.org/wiki/Fountains_Square%2C_Baku), [Filarmoniya](https://www.wikidata.org/wiki/Q58823), [stadion](https://mapcarta.com/W357033239), [İstiqlaliyyət](https://en.wikipedia.org/wiki/Istiglaliyyat_Street) və [İçərişəhər](https://whc.unesco.org/document/164043). İstinadlar yalnız sınaq üçündür. Xəritədəki bəzi məlumatlarla eyni ilkin mənbədən gələ bilərlər.

- `python3 -B Tests/Gateways.py --game /yol/Qala_Qapisi_Baki_Kecid.html --shots /yol/kadrlar` birləşdirilmiş faylda F10 ilə geri dönüşü və Enter ilə döyüşə girişi də yoxlayır. Sınaq zamanı Chromium şəbəkədən istifadə etmir. Keçidlərin koordinatları OSM xəritəsindəndir. Tağın formasını və ölçülərini yerində ölçməmişik.

- `python3 -B Tests/Tower.py /yol/Qala_Qapisi_Baki_QizQalasi.html --shot /yol/Qala.jpg` birləşdirilmiş HTML-də 1 və F ilə Qız qalasını açır. OSM 299418016 planı, sürüşdürülmüş mənfi nümunə, kamera, giriş pillələrinin ön və yan sərhədləri yoxlanır.

- `python3 -B Tests/Philharmonic.py /yol/Qala_Qapisi_Baki_Filarmoniya.html --shot /yol/Filarmoniya.jpg` Chromium-da 4 və F ilə piyada görünüşünü açır. Yeddi şüa həndəsənin özündən şüşə ilə divar arasındakı məsafəni ölçür. Hər iki qüllənin kadra düşməsi, alt təpələrin toqquşma sərhədində qalması və W ilə hərəkət ayrıca yoxlanır.

- `python3 -B Tests/Palace.py /yol/Qala_Qapisi_Baki_Saray.html --shot /yol/Saray.jpg` oyunda 2 və F düymələri ilə sarayın həyətini açır. Siçanla dönüb W, D, A, S vasitəsilə hovuzun ətrafından keçir, yeddi pilləni qalxır, bağlı qapıda dayanır və geri enir. OSM planının altı nöqtəsi və 10 m sürüşdürülmüş nümunə də yoxlanır.
- `QALA_ATLAS` dəyişənində oflayn xəritəni göstər və `python3 -B Tests/AtlasMemory.py` işlət. Sınaq bufer ölçüsünü və hovuz rəngini WebGL-dən oxuyur. Yanlış ölçülü bufer sorğusu və yol teksturasının süni yükləmə xətası zamanı plana qayıdışı, resursun buraxılmasını və yenidən açılışı yoxlayır. Kompüterin bütün yaddaşını doldurmur.
