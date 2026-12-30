# Yoxlamanın sərhədləri

Linux mühitində C++20 ilə müstəqil sınaqlar keçib. Xam nəticə [buradadır](Results.txt). Saylar eyni məntiqin yenidən işlədilməsini əhatə etmir.

| Sınaq | Nəticə | Əhatə |
|---|---:|---|
| Duel.cpp | 38/38 | Silah, müdafiə, at, maneə, meydan, ölüm və sıfırlama. Əlavə 40 000 simulyasiya addımı |
| Mesh.cpp | 182/182 | Altı model, 31 hərəkət, xarab fayllar, ölçü, UV, rəng, oynaq çevirmələri və oturuş |
| Stage.cpp | 31/31 | Gəzinti sərhədləri, tağ, qablar, ağac, giriş kadrı, sıfırlama, ata minmə və enmə, ox |
| Tests/Foot.cpp | 35/35 | Süni səthlərdə piyada yeri, çıxış istiqaməti, bağlı yollar və R ilə ilişmədən çıxış |
| UE_Baki/test_policy.cpp | 10/10 | Şəhər üçün filtr qaydaları, müstəqil C++ sınağı |

İlk üç dəsti layihənin kökündə bash Tests/run.sh ilə təkrarlamaq olar. Vaxt ölçüsü yalnız lokal CPU çevirməsinə aiddir. Şəkil sürəti barədə nəticə vermir. UE_Baki/verify.py yerli mənbə ilə 171 faylı yoxladı, 164-ü eyni qaldı, 7 fayla piyada və nəqliyyat dəyişiklikləri tətbiq edildi. Bu mərhələ şəhəri açmır.

Başlatma və material qurma addımları sınaq üçün əvəzlənmiş proqramlarla yoxlanıb. Windows batch skripti statik oxunub. Unreal C++ modulu, UHT, Editor, materialların real idxalı, oyun məntiqinin mühərrik daxilində işə düşməsi və Windows/Mac görüntüsü bu mühitdə yoxlanmayıb.

Yerli UE 5.8 mühitində Baslat.cmd --smoke və ya bash Baslat.command --smoke sınağı əvvəl materialları hazırlayır, sonra görüntü çıxışı olmadan səhnələri işə salır. Yalnız QALA_SMOKE_PASS və uğurlu proses çıxışı keçid sayılır. Sonra qrafikanı adi açılışda yoxla. QEYD · Bu sınaq tam Bakı xəritəsini açmır.

## Fayllar və keçid

- python3 -B Tests/Archive.py üç səhnənin eyni məzmunla bərpasını, təkrar işi, çatışmayan və korlanmış hissələrin rəddini, yerli dəyişikliyin qorunmasını yoxlayır.
- python3 -B Tests/Connected.py /yol/baku-drive əmri 44 yoxlamadan keçib. Tərtibatçı kodu və xəritə əvəzinə müvəqqəti sınaq faylları ilə işləyir. İki modul, bir əsas giriş, ilkin səviyyə, yerli UE şablonları, mənbənin qorunması, çatışmayan fayllar və yerli brauzer rejimində fokus şərti yoxlanır. Əlavə modulun qeydiyyatı adapter dəyişikliklərindən sonra tətbiq edilir.
- Real Pixel Streaming sessiyası, U və F10 keçidləri mühərrikdə sınaq gözləyir.

## Şəhər və xəritə sınaqları

| Əmr | Nəticə | Sərhəd |
|---|---:|---|
| python3 -B Tests/Preflight.py | 7/7 | Yerli blok, tekstura və şablon xətaları, köçürmədən öncə dayanma, süni şəhər və mənbə ilə birləşmə |
| python3 -B Tests/Packs.py | 18/18 | Süni hissələr, ötürmənin bərpası, arxiv və SHA-256 xətaları |
| python3 -B Tests/Readiness.py | 50/50 | Süni küçə qrafı, beş girişin radiusu, metro, avtobus və əlavə məlumatlar |
| python3 -B Tests/Installed.py /yol/baku-drive | 28/28 | 171 mənbə, süni səhnə və UE şablonları ilə yerli hazırlıq |
| python3 -B UE_Baki/test_bus_selection.py /yol/baku-drive | keçdi | 41 model adı, dayanacaq, digər küçə obyektləri, boş və təkrar model. Yaradılan C++ filtrinin müstəqil sınağı |
| python3 -B Tests/NativeProject.py /yol/baku-drive | 7/7 | İki modullu mənbə layihəsi, təzə quraşdırma və yerli yeniləmə |
| python3 -B Tests/SeparateDisk.py /yol/baku-drive | 5/5 | Ayrıca diskdə süni quraşdırma, yoxlama və yeniləmə |
| python3 -B Tests/CityStartup.py | 7/7 | Boş jurnalla sıfır çıxış kodu, yaddaş qovluğu, hazırlıq qeydi, əsas material və son instansiya |
| python3 -B Tests/CityRun.py --test | 510/510 | Beş girişin süni jurnalları, W ilə irəliləyiş, yanlış mövqe, hadisə sırası, vaxt ardıcıllığı, gecəyarısı keçidi, mühərrik xətaları, qayıdış və nəqliyyat |
| python3 -B Tests/AtlasKeyboard.py | keçdi | 1280×760 və 390×844 ekranlarda siçansız ölçmə, fokus, təkrar Enter və Esc |
| python3 -B Tests/AtlasBrowser.py | keçdi | Chromium-da 5 məkan, axtarış, ölçü, sürüşdürmə, böyütmə, telefon ölçüsü və oflayn rejim |
| python3 -B Tests/Gateways.py | keçdi | 37 keçidin oxu və yan divarları, bağlı yol, eyni binada üç keçid, Tolstoy küçəsində gediş və dönüş |
| python3 -B Tests/StreetEntry.py | keçdi | 1 315 adlı küçədə giriş, 3 küçədə ağaclarla 3D gediş |
| python3 -B Tests/City3D.py | keçdi | WebGL 2, 5 giriş, piyada, sahil, divarlar, su, baxış hündürlüyü, İstiqlaliyyət, plana qayıdış və WebGL olmayanda xəritə |

`g++ -std=c++20 Tests/Foot.cpp -o /tmp/qala-foot && /tmp/qala-foot` əmri adapterin istifadə etdiyi QalaFoot.inl faylını sınaq səthləri ilə işlədir. Canlı sınaq üçün yeni Runtime hazırlanıb yığılmalıdır. Əvvəlki yığımlarda W ilə gediş barədə jurnal yoxdur.

### Şəhərə giriş və qayıdış

- **UE 5.8** menyusunda 1–5 ilə giriş seç, U ilə şəhərə keç. Piyada rejimi avtomatik başlayır. W ilə irəlilə, F10 ilə menyuya qayıt və Enter ilə döyüşə başla. Döyüşdə F ata minib-düşmək üçündür.
- **Oflayn HTML** menyusunda K planı, U isə 3D xəritəni açır. 1–5 ilə məkan seç, F ilə piyada rejiminə keç. F10 və ya «Oyuna keç» səni menyuya qaytarır. Shift+F10 xəritəni bağlamamalıdır.

Windows-da layihəni yığdıqdan sonra oyunu bağla. İlkin layihə qovluğunda `python -B Tests/CityRun.py` işlət. Ayrıca disk üçün proqram `QALA_STORAGE` dəyərindən istifadə edir. `--storage "E:\QalaCity"` yazsan, həmin yol üstün tutulur. Proqram `Runtime` qovluğunu özü əlavə edir. Hazırlıq qeydi, əsas material və ya instansiya başlığı qüsurludursa, həmin `Runtime` qovluğunda `Baslat.cmd --prepare` işlət.

Hər girişə ayrıca jurnal və ən çox 600 saniyə ayrılır. UE jurnalında tarix və vaxt açıq olmalıdır. Yer səthi, nəqliyyat və metro qeydləri U sorğusu ilə F10 arasına düşməlidir. Arada yeni sessiya başlayarsa və ya jurnalda Error yaxud Fatal qeydi varsa, sınaq keçmir. Qayıdış ilk döyüş addımı ilə təsdiqlənir. `--site 4` yalnız dördüncü girişi yoxlayır. `--test` mühərriki açmır.

CityRun əvvəlcə başlanğıc mövqeyi və baxış bucağını, sonra W ilə gedişin son mövqeyini tələb edir. Geri, yana və həddən artıq uzağa hərəkət uğursuz sayılır. CityRun eyni sınaqda uğurlu sətrin əvvəlində və ya ardınca gələn ziddiyyətli məlumatı da rədd edir. Nümunələrə sıfır qatar, ikinci nəqliyyat növü, boş yol, oxunmayan metro məlumatı və çatışmayan metro hissəsi daxildir. Sadəcə metro hissələrinin sayının bildirilməsi səhv sayılmır. Kod yalnız CityBus modelini seçir. Avtobusun və qatarın hərəkətini, sərnişin kimi minməyi və küçələrdə minik avtomobillərinin olmadığını canlı oyunda ayrıca yoxla.

Brauzer sınaqları üçün Playwright və Chromium lazımdır. QALA_CHROMIUM ilə mövcud brauzerin yolunu, QALA_ATLAS ilə təkfayllı nüsxəni seçmək olar. Qala mənbəyi və təkfayllı nüsxə ayrıca yoxlanıb. Tests/CityRun.py əmrini --test olmadan işlətmək üçün qurulmuş UE 5.8 və yığılmış [yerli şəhər](../UE_Baki/OXU.md) lazımdır. Mühərrikdə işləyən sınaq bu mühitdə aparılmayıb.

## Model önbaxışı

Blender qovluğundakı sınaq proqramı həqiqi QGM1, QAN1 və material fayllarını oxuyur. F əmri ilə minmədən 42 simulyasiya addımı sonrakı kadrı Cycles ilə çəkir. Giriş kamerasının mövqeyi və bucağı həmin kompozisiyaya uyğundur. İşıq və kölgə hesablamaları mühərrikdən asılı olaraq fərqlənir. Eyni önbaxışı Linux-da Blender 4.3.2 ilə almaq üçün layihənin kökündən işə sal.

```sh
(cd Tests/Blender && bash Rebuild.sh "$(cd ../.. && pwd)")
```

## Oflayn şəhər və döyüş

`python3 -B Tests/Readiness.py` üçün əlavə mənfi nümunələr qısa stansiya və tunel massivlərini, qüsurlu girişləri, natamam və qeyri-ədədi nümunələri, kəsr qatar sayını, məntiqi istiqaməti, geriyə gedən məsafələri və təkrarlanan xətt adını əhatə edir. Yoxlama sintetikdir. Həqiqi paketdə bütün sahələrin etibarlılığına zəmanət vermir.

HTML üçün 7/7 birləşdirmə sınağı faylın üzərinə yazılmasını, səhv ixracı, natamam xəritəni, çatışmayan və təkrarlanan PCK və WASM bloklarını, sıxılmış məlumatın bütövlüyünü əhatə edir. Tam brauzer sınağına ayrıca şəxsi Godot 4.8 ixracı lazımdır. `Qala_Qapisi_3D_Web.html` faylının SHA-256 dəyəri `400e208d4ee69b0a84617a213dadf744a8a391bce3e35523219d94693584fdee` olmalıdır. Giriş və çıxışları repo xaricində saxla. Aşağıda `WORK` həmin ixracın olduğu qovluqdur. Çıxış adları boş olmalıdır.

```sh
python3 -B Tests/JoinWeb.py
export QALA_ATLAS="$WORK/Baki_3D_Seher.html"
python3 -B Tools/Atlas.py --local "$QALA_ATLAS"
python3 -B Tests/City3D.py
python3 -B Tests/CityPlaces.py
python3 -B Tests/Square.py --shot "$WORK/Baki_Fevvare_Chromium.jpg"
python3 -B Tools/JoinWeb.py "$WORK/Qala_Qapisi_3D_Web.html" "$QALA_ATLAS" "$WORK/Qala_Qapisi_Baki_Seher.html"
python3 -B Tests/WebGame.py "$WORK/Qala_Qapisi_Baki_Seher.html" --stress --districts --shots "$WORK/kadrlar"
```

- City3D keçdi. Beş məkan, piyada maneələri, İstiqlaliyyətdə yolun istiqaməti, yerli yol teksturasının mövqeyi, WebGL obyektlərinin silinməsi, məcburi kontekst itkisi, bərpa və WebGL 2 olmadan plan yoxlandı.
- CityPlaces keçdi. Kod menyudakı nişanları oxumadan model təpələrinə, məhəllədəki tikililərə, yola və hovuzlara baxır. Yeddi istinadın hamısı uyğun gəldi. Şimal və cənubu dəyişdirilən yeddi mövqe rədd edildi. Bu, geodeziya ölçüsü deyil.
- WebGame keçdi. Chromium və SwiftShader ilə yerli fayldan iki piyada baxışı, K ilə plan, U ilə təkrar giriş, düymə və F10 ilə üç qayıdış, döyüş, pauza və davam yoxlandı. Xarici sorğu, JavaScript xətası və ya döyüş zamanı xəritəyə icazəsiz keçid qeydə alınmadı.
- WebGame ilə ayrıca `--districts` yoxlaması keçdi. Gəzintidən menyuya qayıtdıqdan sonra eyni mühərrik sessiyasında V → OLD → Esc → INTRO → B → BAKI → Esc → INTRO → Enter → PLAY → P → PAUSE → P → PLAY yoxlandı. Hər iki məhəllədə atlasın çağırılması bloklandı. Təkrar üçün yuxarıdakı əmrdə `--stress` yerinə `--districts` və ayrı kadr qovluğu seç.

- StreetEntry üçün `QALA_ATLAS` dəyişənində yeni xəritəni göstər və `python3 -B Tests/StreetEntry.py --shots "$WORK/piyada"` işlət. Əsas konturlarda giriş seçilən nöqtədən ən çoxu 12 m uzaqda olmalıdır. İlk 5 m 12,5 sm aralı nümunələrlə ölçülür. Bu yoxlama yaradılan ağacları nəzərə almır. Əvvəl maneə olan 4-cü Kiçik Qala döngəsi, Rəsulzadə küç. və Xutorun 9-cu döngəsində 3D ağaclar və klaviatura ilə gediş ayrıca yoxlanır.
- City3D beş məkanda F ilə iki keçiddən sonra yerin və baxışın eyniliyini, M ilə planı açıb qayıtmağı, planı sürüşdürəndə əvvəlki yerin bərpa edilməməsini və qrafik kontekst itəndən sonra piyada görünüşünün bərpasını yoxlayır.

Məkanlar üçün açıq istinadlar — [Qız qalası](https://en.wikipedia.org/wiki/Maiden_Tower_%28Baku%29), [Şirvanşahlar sarayı](https://en.wikipedia.org/wiki/Palace_of_the_Shirvanshahs), [Fəvvarələr meydanı](https://en.wikipedia.org/wiki/Fountains_Square%2C_Baku), [Filarmoniya](https://www.wikidata.org/wiki/Q58823), [stadion](https://mapcarta.com/W357033239), [İstiqlaliyyət](https://en.wikipedia.org/wiki/Istiglaliyyat_Street) və [İçərişəhər](https://whc.unesco.org/document/164043). İstinadlar yalnız sınaq üçündür. Xəritədəki bəzi məlumatlarla eyni ilkin mənbədən gələ bilərlər.

- `python3 -B Tests/Gateways.py --game /yol/Qala_Qapisi_Baki_Kecid.html --shots /yol/kadrlar` birləşdirilmiş faylda F10 ilə geri dönüşü və Enter ilə döyüşə girişi də yoxlayır. Sınaq zamanı Chromium şəbəkədən istifadə etmir. Keçidlərin koordinatları OSM xəritəsindəndir. Tağın formasını və ölçülərini yerində ölçməmişik.

- `python3 -B Tests/Tower.py /yol/Qala_Qapisi_Baki_QizQalasi.html --shot /yol/Qala.jpg` birləşdirilmiş HTML-də 1 və F ilə Qız qalasını açır. OSM 299418016 planı, sürüşdürülmüş mənfi nümunə, kamera, giriş pillələrinin ön və yan sərhədləri yoxlanır.

- `python3 -B Tests/Philharmonic.py /yol/Qala_Qapisi_Baki_Filarmoniya.html --shot /yol/Filarmoniya.jpg` Chromium-da 4 və F ilə piyada görünüşünü açır. Yeddi şüa həndəsənin özündən şüşə ilə divar arasındakı məsafəni ölçür. Hər iki qüllənin kadra düşməsi, alt təpələrin toqquşma sərhədində qalması və W ilə hərəkət ayrıca yoxlanır.

- `python3 -B Tests/Palace.py /yol/Qala_Qapisi_Baki_Saray.html --shot /yol/Saray.jpg` oyunda 2 və F düymələri ilə sarayın həyətini açır. Siçanla dönüb W, D, A, S vasitəsilə hovuzun ətrafından keçir, yeddi pilləni qalxır, bağlı qapıda dayanır və geri enir. OSM planının altı nöqtəsi və 10 m sürüşdürülmüş nümunə də yoxlanır.
- `QALA_ATLAS` dəyişənində oflayn xəritəni göstər və `python3 -B Tests/AtlasMemory.py` işlət. Sınaq bufer ölçüsünü və hovuz rəngini WebGL-dən oxuyur. Yanlış ölçülü bufer sorğusu və yol teksturasının süni yükləmə xətası zamanı plana qayıdışı, resursun buraxılmasını və yenidən açılışı yoxlayır. Kompüterin bütün yaddaşını doldurmur.
