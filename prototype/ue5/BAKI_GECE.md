# Qala qapısı · 30 dekabr 2026, Bakı

İş qolu `m1-integration`, qovluq `prototype/ue5`. Başlanğıc `c3aab963`. Paralel `400fd6e2` layihənin bu qovluğunu dəyişmədi. Sonrakı `ff1a4e9b` də bu qovluğa toxunmadı. Xəritənin sınaqları təzə başlıq üzərində yenidən keçdi. Başqa qollara yazılmadı.

## Quraşdırma və girişlər

[`bb298cd4`](https://github.com/nhesen/azerbaycan-tarixi-oyunu/commit/bb298cd485a337b3484e80c1e6aacfb04d2f2d5b) ilə Windows üçün ayrıca S rejimi əlavə edildi. Sıfırdan quraşdırmada təxmini boş yer tələbi 52,06 GB-dan 34,46 GB-a düşür. Bu hesab kiçik şablonlar üçündür. Mühərrik, şeyderlər və böyük şablonlar üçün əlavə yer lazımdır. Endirmə hər iki halda təxminən 19,6 GB-dır.

Yol məlumatı olmadıqda və ya beş girişdən birinə 400 m məsafədə uyğun yol başlanğıcı çatmadıqda yoxlama artıq uğursuz olur. Nəqliyyat və piyadalar seçilmiş nöqtəyə keçiddən sonra hazırlanır. [Sınaqlar](Tests/OXU.md) süni arxivlər, 171 sabitlənmiş mənbə və süni mühərrik jurnallarını əhatə edir.

**Tam UE şəhəri qəbul edilməyib.** Bu mühitdə UE 5.8, yerli Runtime və şəhər üçün kifayət qədər boş disk yoxdur. Həqiqi kompilyasiya, paketlər, piyada, maşınların yoxluğu, avtobus, metro, U və F10 hələ canlı təsdiq gözləyir. İcazəli yerli qurulumla əvvəl [quraşdırma qaydasını](UE_Baki/OXU.md), sonra `python -B Tests/CityRun.py` əmrini istifadə et. `--test` yalnız süni jurnalları yoxlayır.

## Oflayn Bakı

Xəritə 126 754 bina konturu, 33 685 yol hissəsi, 1 315 axtarılan küçə adı, 1 945 ağac nöqtəsi və 256 ağac sırası saxlayır. Bina konturu ünvan sayını bildirmir. Koordinatlar metr miqyasındadır. Relyef SRTM-dən hamarlanıb, fasadlar və abidələr şərtidir. [Mənbələr və yenidən yığma](Atlas/ODbL.md).

Chromium-da beş məkanın havadan və piyada görünüşü, yol girişi, su və bina maneələri, İstiqlaliyyət küçəsinin axtarışı, 2D-yə qayıdış və WebGL 2 olmadıqda xəritənin işləməsi yoxlanıldı. Sahildə əvvəl suyun hündürlüyü dəyişirdi. İndi körfəzin səviyyəsi bir nümunədən götürülür. Kameranın piyada hündürlüyü çəkilən üçbucaq səthindən 1,72 m-dir.

Təsdiqlənən ayrıca xəritə `Baki_3D_Xerite.html` faylıdır. Kitabxanadakı nüsxənin yenidən yığılan HTML ilə baytları eynidir. `Qala_Baki_5_Mekan.jpg` Chromium-dan 10 kadr göstərir.

## Bir faylda gəzinti və döyüş

`b9d19f82` üzərində hazırlanmış şəxsi təhvil **Qala_Qapisi_Baki_Seher.html** (63 107 635 bayt), ayrıca xəritə **Baki_3D_Seher.html** və Chromium kadrları **Baki_Seher_Chromium.jpg** adlanır. Əvvəlki sınaq nüsxələri saxlanılıb. Yeni oyun faylının SHA-256 dəyəri `10b42ddeabf861dc8c107a91c8f87aea865a94773bf04f610ac7db19e0053dc6`-dır.

HTML-i kompüterə endir və yerli fayl kimi Chromium-da aç. WebGL 2 tələb olunur. 1–5 məkanı seçir, F piyada rejimini dəyişir, WASD hərəkət edir, siçanı sürükləməklə baxış dəyişir. M planı açır. F10 və ya “Oyuna keç” ilə menyuya qayıt. Enter döyüşü başladır, P pauza verir və davam etdirir. Menyuda U 3D şəhəri, K planı açır. Oyun zamanı bu keçidlər bağlıdır.

Əvvəlki brauzer sınağında çökmə olmuşdu, dəqiq səbəbi bilinmir. İndi keçiddə eyni fayl ayrıca sənəd kimi açılır. Atlas açıqkən Godot başlamır. M ilə plana qayıtdıqda bufer, teksturalar və proqramlar silinir. Kontekst itərsə plan açılır və bərpadan sonra 3D-yə yenidən girmək olur. Daxili 3D pəncərənin F10-u udması düzəldildi. Oflayn Chromium sınağında iki 3D gəzinti və bir plan baxışından sonra menyuya üç keçid, ardınca PLAY → PAUSE → PLAY keçdi.

İstiqlaliyyətdə piyada əvvəllər yan küçəyə baxırdı. İndi adla seçilən yolun kənarında istiqamət və ən azı 5 m boş keçid axtarılır. İstiqlaliyyət nümunəsində mərkəz xəttindən məsafə 7 m-dir. Səki eni və yeni pəncərə, qapı, daş, karniz və ağac formaları bədii seçimdir. Yaxın yol örtüyü 256 m-lik ayrıca teksturada yenilənir. [Məkanların və keçidlərin sınağı](Tests/OXU.md#oflayn-şəhər-və-döyüş).

**Məhdudiyyətlər.** Bu, WebGL xəritəsi və əvvəlki Godot 4.8 döyüşüdür. Şəhərin içində döyüş yoxdur. [2476cb0b](https://github.com/nhesen/azerbaycan-tarixi-oyunu/commit/2476cb0b5572890dd69b9597cdb3cc51572534e7) nüsxəsində eyni Godot sessiyasında əvvəl V, sonra B ilə hər iki məhəlləyə giriş, hər birindən Esc ilə menyuya qayıdış, döyüş və pauzadan davam keçdi. Əvvəlki çökmə bu mühitdə təkrarlanmadı. Aşağı yaddaşlı kompüterdə sabitlik açıq qalır. Yeni yoxlama VRAM və ya FPS göstəricisi vermir. Quraşdırma indi metro stansiyası, tunel, giriş, yol məsafələri və qatar cədvəlində bir sıra korlanmaları daha erkən rədd edir. Canlı UE sınağı, tam 1:1 qəbul və kampaniya hələ yoxdur.

## Endirmədən əvvəl yerli girişlər

`2643fb0d` üzərində quraşdırıcıda iki problem təkrarlandı. Nümunə oyun rejimi Git LFS göstəricisi olanda belə böyük paketlər tələb edilirdi. Süni arxivin son hissəsi zədələnəndə ondan əvvəl beş lazımsız ötürmə başlanırdı. İndi bu hallarda paket sorğusu sıfırdır. [Yerli yoxlama](UE_Baki/OXU.md#endirməsiz-yoxlama) bu repodakı 20 səhnə hissəsi və 55 tekstura ilə keçdi. Preflight 6/6 və Packs 18/18 keçdi. Testdə şəhər, mühərrik şablonları və xarici modulun girişləri sünidir. 171 fayllıq xarici mənbə ilə Installed dəsti bu dəyişiklikdən sonra təkrar icra edilməyib. Həqiqi UE açılışı və nəqliyyat təsdiq gözləyir.

## Piyada girişi və yerin saxlanması

[997cd6e7](https://github.com/nhesen/azerbaycan-tarixi-oyunu/commit/997cd6e70f694e2b435f8928be8b8ee316dd2f14) üzərində üç küçədə ilk 5 m məsafədə maneə tapıldı. Küçə döngəsində əks istiqamət də yoxlanır. İndi 1 315 adlı küçədə baza konturları üzrə ilk 5 m sınağı keçir. 4-cü Kiçik Qala döngəsi, Rəsulzadə küç. və Xutorun 9-cu döngəsində ağaclar yüklənəndən sonra Chromium-da klaviatura ilə müvafiq olaraq 5,08 m, 4,75 m və 5,14 m irəlilədik. Bütün küçələrin sonadək keçilə bildiyi yoxlanmayıb.

Beş girişdə F ilə yuxarıdan baxıb piyada rejiminə dönəndə baxış artıq yan küçəyə sıçramır. M ilə plana keçib yeri dəyişmədən 3D-ni açanda gəzinti eyni mövqedən davam edir. Planı hərəkət etdirsən, yeni mərkəz açılır. WebGL bərpası, şəhərdən menyuya keçid, döyüş, pauza və davam keçdi.

Son şəxsi oyun faylı **Qala_Qapisi_Baki_Piyada.html** (63 108 267 bayt, SHA-256 `ef60925ed9da441bfc8d33bdc1299914825e7dc9723ffce8ae100f16363af9b3`), ayrıca xəritə **Baki_3D_Piyada.html**, görüntülər **Baki_Piyada_Chromium.jpg**. Godot mühərriki və döyüş paketi əvvəlki ixracla bayt-bayt eynidir. UE şəhərinin real açılışı hələ yoxlanmayıb.

## Binaaltı keçidlər və quraşdırma

`984cb3e3` nüsxəsində Tolstoy küçəsinin OSM 319502485 yolunun ortasında piyada hərəkəti bağlı idi. Beş OSM çıxarışındakı 58 binaaltı yoldan 50-si düz xətt və giriş şərtlərinə uyğun gəldi. İki ucu eyni binaya bağlanan, hər iki tərəfində divar qalan 37 keçid açıldı. Qalan 21 yol barədə oyun daxilində keçid zəmanəti yoxdur. Mənbə və ölçü məhdudiyyətləri [ODbL qeydindədir](Atlas/ODbL.md).

**Qala_Qapisi_Baki_Kecid.html** (63 113 799 bayt, SHA-256 `363c53768a881e3ce5e4f4f1913bad8430e2cdfd3c7e3337c0a56b18b1e7aa8a`), **Baki_3D_Kecid.html**, **Baki_Kecid_Chromium.jpg** şəxsi Kitabxanadadır. Oyun açıldıqda M bas, “tağlı keçid” axtar, Tolstoy küçəsini seç, “Bakını 3D gəz” və F bas. Shift və W ilə keç. S ilə geri dön. F10 menyunu, Enter döyüşü açır.

Chromium-da son birləşdirilmiş faylda 37 keçidin orta xətti, iki tərəfdə divarlar və qadağan olunmuş yol yoxlandı. Tolstoy küçəsində 23,49 m gedib giriş kamerasından 0,47 m məsafəyə qayıtdıq. F10, menyu və döyüş keçdi. Şəhər faylı arxivdən çıxarılaraq ayrıca HTML ilə, mühərrik və döyüş paketi ilk Godot ixracı ilə tutuşduruldu. Son fasad düzəlişindən əvvəl StreetEntry (1 315 küçə), City3D (5 məkan), WebGame --stress (K, U, qayıdış, döyüş, pauza) da keçdi. Bu, WebGL xəritəsi və ayrı Godot döyüşüdür.

UE quraşdırıcısının əvvəl buraxdığı natamam C++ girişləri, animasiya, modul və konfiqurasiya üçün mənfi sınaqlar əlavə olundu. Qüsurlu müvəqqəti nüsxə Runtime kimi saxlanmır. Preflight 7/7 keçdi. Yerli 20 səhnə hissəsi və 55 tekstura yoxlandı. Birlikdə yığma sınağında xarici modul, şəhər və UE şablonları sünidir. Bu dəyişikliklə 171 xarici mənbəli sınaq təkrarlanmayıb. Yerli UE 5.8, şəhər paketi və disk yeri çatmır. Canlı UE girişi, nəqliyyat və tam 1:1 qəbul hələ açıqdır.

## UE şəhərində piyada yeri və hərəkət sınağı

`a992f7cf` giriş kodunu süni C++ sınağında işlətdik. Avtomobil üçün seçilən ilk yolda piyada yeri olmayanda 2 metr məsafədəki yararlı ikinci yol yoxlanmadan standart başlanğıca qayıdırdı. İndi beş məntəqə eyni piyada axtarışından istifadə edir. Yaxınlıqdakı ən çox 256 yol başlanğıcında yer, yan mövqelər, piyada kapsulu və iki istiqamətdə 2 metrlik çıxış yoxlanır. Küçədə R düyməsi 4–45 metr aralığında yeni yer axtarır. Metrodan çıxışın öz qaydası saxlanır.

Foot.cpp 18/18 süni sınaqdan keçdi. 171 giriş mənbəyi tutuşduruldu, adapter 6 faylı dəyişir. Connected 37/37, Installed 10/10 keçdi. Bu iki dəstdə şəhər və UE şablonları sünidir. CityRun artıq W ilə irəliləmə olmadan F10 keçidini uğurlu saymır. 385 süni jurnal sınağı keçdi. Yerli sınaqda idarəetmə kodunun 10 halı əvəzedici obyektlərlə yoxlandı.

Bu dəyişikliklər üçün yenidən hazırlanmış yerli Runtime və UE 5.8 yığması lazımdır. Mühərrik, tam şəhər paketi və boş disk çatmadığı üçün beş girişdə real gəzinti, avtobus, metro və F10 təsdiqlənməyib. Brauzer faylı dəyişməyib. Son oynanıla bilən şəxsi nüsxə **Qala_Qapisi_Baki_Kecid.html** olaraq qalır.

## Fəvvarələr meydanı · oflayn WebGL

`238d0f19` nüsxəsində su səthi yerin meylini təkrarlayırdı. Qərbdəki dairəvi hovuzda hündürlük fərqi 47 sm, uzun hovuzda 1,61 m idi. Meydanın 15 m torundakı dayaq nöqtələri düzləndirildi, kənarları 35 m ərzində SRTM relyefinə bağlandı. Hovuzların planı OSM məlumatındandır. Yeddi obyektin way nömrələri və sərhədləri Tests/Square.py faylındadır. Daş haşiyələr, naxışlar, fəvvarə kasaları və su şırnaqları bədii tərtibatdır. Yerində ölçülmüş bərpa deyil.

Chromium oflayn sınağında Square yeddi hovuzun WebGL buferində su səthlərini və şırnaqları yoxladı. 3, sonra F ilə oyunçu qərb hovuzuna tərəf baxır. Shift və W ilə 5,08 m gedərək haşiyədə dayandı. Kənardan 20 sm aralı nöqtə bağlı, 65 sm aralı nöqtə açıqdır. Azaldılmış hərəkət rejimində və M ilə çıxışdan sonra əlavə 3D kadr çəkilmədi. CityPlaces 7 mövqeni qəbul etdi, 7 güzgü mövqeyini rədd etdi. City3D beş giriş, piyada, kontekst itkisi və bərpa ilə keçdi. StreetEntry əsas xəritədə 1 315 küçə girişini, 3D-də əvvəl ilişmə olan üç küçəni yoxladı.

Şəxsi nüsxələr və SHA-256 dəyərləri

- Qala_Qapisi_Baki_Fevvare.html — `8cc48160246952cbdd0f182eb275acce9394b81e2b91c281755f7b759ee274e4`
- Baki_3D_Fevvare.html — `8f1b2027dacc475e966c6bee866b061ad3bd8f1e911b0eb345907d1e1b44bd26`
- Baki_Fevvare_Chromium.jpg — ayrıca xəritədə piyada görünüşü.

WebGame --stress birləşdirilmiş HTML-də K, U, F10, menyu, döyüş, pauza və davam sınaqlarından keçdi. Daxildəki xəritə ayrıca HTML ilə eynidir. Godot mühərriki və döyüş paketi dəyişməyib. UE 5.8-də real açılış və Bakının tam 1:1 qəbulu açıqdır.

## UE piyada çıxışında səth və yol məlumatı

`ac025461` üzərindəki süni sınaqda 1 m aralıqlı yoxlama 60 sm-lik dayaq boşluğunu buraxdı. Beş giriş və R üçün indi 2 m boyunca 25 sm aralıqla dayaq axtarılır. Hər metrdə kapsulun maneə yoxlaması saxlanıb. Quraşdırıcı istiqaməti sıfıra düşən küçəni uyğun giriş saymır. Oxuna bilən walks.bin daxilində səhv indeks, NaN və ya həddən kənar koordinat olan sınaq paketi qəbul edilmir. Son nöqtəsi NaN olan paketdən Runtime yaranmadı.

Foot 24/24, Readiness 37/37, Connected 37/37, Installed 11/11 keçdi. Adapterin 171 mənbəsi tutuşduruldu. Səth, şəhər paketi və mühərrik şablonları sünidir. UE 5.8 və tam şəhər paketi burada yoxdur. Real hərəkət və nəqliyyat sınaqları açıqdır. Oflayn oyun faylı dəyişməyib.

## Hazır UE şəhərinin kod yeniləməsi

`6cb11499` üzərində əvvəlki `238d0f19` piyada axtarışı olan BakuHelp.cpp faylı --check yoxlamasından səhvən keçirdi. Qala.source şəhərin ilkin mənbəyini göstərirdi, birləşdirilmiş kodu yoxlamırdı. İndi Baki-Qos.cmd əvvəlcədən qurulmuş Runtime üçün yoxlamanı çağırır. `--refresh-source` kodu təsdiqlənmiş yerli mənbədən hazırlayır və köhnə Source qovluğunu ayrıca saxlayır. İstifadə qaydası UE_Baki/OXU.md faylındadır.

Köhnə 1 m versiyalı sınaq qovluğunda yoxlama xətanı tapdı, şəbəkəsiz yeniləmədən sonra 25 sm versiyası təsdiqləndi. Installed 15/15, Preflight 7/7, Connected 37/37 keçdi. Lokal dəyişiklik, silinmiş fayl, bağlı fayl zamanı geri qaytarma və keşsiz əl ilə mənbə seçimi də yoxlandı. Şəhər və şablonlar sünidir. Windows əmrləri statik oxundu. UE 5.8 yığması və canlı şəhər sınağı aparılmayıb.

## Qız qalası · oflayn küçə və giriş

`90c98d99` nüsxəsində pillələrin qarşısında, qüllə mərkəzindən 10,90 m məsafədə boş yer bağlı idi. İndi dörd pillənin fırlanmış həndəsəsi ilə 33 sm piyada sərhədi bir hesablamadan götürülür. Qala tərəfdən 10,15 m hələ bağlı, 10,35 və 10,90 m açıqdır. Hər iki yan yoxlanıb.

Altı küçə görünüşü müqayisə edildi. 1 və F ilə yeni baxışda bina kadrın solunu daha az örtür. Daş sıraları, tağ, taxta qapı, yaxın ağacların budaqları və yarpaqları yeniləndi. Chromium-da birləşdirilmiş faylda Tower sınağı 28 metrlik modeli kadra sığdırdı. İrəlidə ilk maneə 35,5 m-dədir. OSM 299418016 konturunun 16 təpəsindən modelin ən yaxın alt təpəsinə ən böyük məsafə 1,00 m oldu. 10 m sürüşdürülmüş nümunədə bu fərq 10,44 m oldu. Bu ölçü yalnız həmin plan nöqtələrinə aiddir. Daşlar, qapı və bitki görünüşü bədii seçimdir.

CityPlaces 7 yer və 7 mənfi nümunə, City3D 5 giriş və kontekst bərpası, WebGame --stress K, U, F10, menyu, döyüş, pauza və davam ilə keçdi. Birləşdirilmiş fayldakı xəritə ayrıca HTML ilə, mühərrik və döyüş paketi ilkin Godot ixracı ilə eynidir. Oyun WebGL xəritəsi və ayrıca Godot döyüşüdür. UE 5.8-də tam şəhər təsdiqlənməyib.

- Qala_Qapisi_Baki_QizQalasi.html — SHA-256 `2695f91fd9e4fea74cead413b231cadba47121a7b842771bf8c678727944e5e5`
- Baki_3D_QizQalasi.html — SHA-256 `bea7b9796795737a38d4096ae47ac94bdf5256deb15a9b6647101c51f0652883`
- Baki_QizQalasi_Chromium.jpg — birləşdirilmiş oyunda 1440 × 944 ölçülü piyada görünüşü.

## Filarmoniya və hazır Runtime · 7b899c3e üzərində

- Filarmoniyada 4 → F üçün küçədən hər iki qülləni göstərən baxış seçildi. Dairəvi fasad, sütunlar, tağlar, şüşə, məhəccər, günbəz və iki açıq qüllə yenidən modelləşdirildi. [Ünvan](https://philharmonichall.az/contact), [məkan nöqtəsi](https://www.wikidata.org/wiki/Q58823) və [fasad görünüşü](https://commons.wikimedia.org/wiki/File:Azerbaijan_State_Philharmonic_Hall_2016.jpg) istinad üçündür. Tekstura və hazır model götürülməyib. Hündürlüklər və bəzəklər təxminidir.
- Köhnə modeldə 2,48 m hündürlükdə yeddi şüanın hamısı şüşəni divarın 0,77–8,02 sm arxasında tapırdı. Yeni modeldə hər yeddi mərkəz divardan 6 sm irəlidədir. Yan qüllələrə girən iki əlavə pəncərə çıxarıldı. Chromium-da Philharmonic keçdi, qarşıda ilk maneə 33,5 m məsafədədir. CityPlaces 7 yer və 7 güzgü nümunəsini, City3D 5 hava və 5 piyada baxışını, toqquşma və kontekst bərpasını yoxladı.
- WebGame `--stress --districts` oflayn keçdi. K, U, F10, hər iki Godot məhəlləsi, menyu, döyüş, pauza və davam sınaqdan keçdi. HTML-də xəritə ayrıca faylla, index.wasm və index.pck ilkin Godot ixracı ilə bayt səviyyəsində eynidir.
- Əvvəlki `--check` səhv başlanğıc xəritəsi və rejimi ilə bağlı 5 mənfi nümunəni buraxırdı. İndi beşi də rədd edilir. Hazır Runtime-da köhnə K xəritəsi ayrıca aşkarlanır. Sınaq qovluğunda 7b899c3e xəritəsini `--refresh-atlas` ilə yenilədik. Keşsiz əvvəlki Atlas saxlandı, yenisi layihəyə uyğun gəldi, Content eyni qaldı. İstifadə qaydası UE_Baki/OXU.md faylındadır.
- Installed 18/18, Preflight 7/7, Connected 37/37. Yerli girişlərdə 20 səhnə hissəsi və 55 tekstura yoxlanıb. Şəhər paketləri və UE şablonları sınaq maketləridir. UE 5.8, real şəhər paketi və kifayət qədər disk yoxdur. UE-də yığma, piyada gedişi, avtobus/metro və tam 1:1 qəbul açıqdır.

Şəxsi Kitabxanada saxlanan fayllar

- Qala_Qapisi_Baki_Filarmoniya.html — SHA-256 `a37c0c1e6cb24a5c79fd727c714460a4d0719ea7d104e290195c2d6eb1e71bad`
- Baki_3D_Filarmoniya.html — SHA-256 `25000357c4207f8febde7f589af27c54d8e59c5aefbffd9e4fa5ab18be5e819f`
- Baki_Filarmoniya_Chromium.jpg — oyundan 1440 × 944 piyada kadrı.

## Sarayın həyəti, WebGL yaddaşı və UE girişləri · 3dd0514a üzərində

**Oflayn oyun.** 2 → F sarayın həyətini açır. Əvvəl yan divar görünürdü. [Saray kompleksi](https://icherisheher.gov.az/en/monuments/show/sirvansahlar-sarayi-kompleksi) və yerli OSM planı istinad götürüldü. Tağ, qapı, pillələr, pəncərə şəbəkələri, hovuz, sərv və daşlar orijinal şərti modellərdir. Piyada hovuzun yanından keçərək yeddi pillə ilə 1,19 m qalxdı, bağlı qapıda dayandı və geri endi. Sarayın içərisi açıq deyil. Altı seçilmiş plan nöqtəsinin modelin alt təpələrinə ən böyük məsafəsi 0,10 m, 10 m sürüşdürülmüş nümunədə 10,07 m oldu. Bu yalnız planın həmin nöqtələrini ölçür.

**Chromium və SwiftShader.** Əvvəl WebGL 1281 xətası zamanı görünüş hazır sayılırdı. İndi bufer və yol teksturası xətalarında plan açıldı, bufer buraxıldı və 3D yenidən işlədi. Rəng üçün üç float əvəzinə dörd bayt ayrılır. Sarayda 233 695 üçbucaq üçün əvvəlki 36 baytlıq düzülüşlə hesablanan 25 239 060 baytın yerinə WebGL-dən 19 630 380 bayt oxundu. Bu yalnız təpə buferinin ölçüsüdür. Ümumi VRAM, RAM və FPS ölçülməyib.

Palace, AtlasMemory, City3D və WebGame `--stress --districts` keçdi. Beş məkan, qrafik kontekstin bərpası, K, U, F10, hər iki Godot məhəlləsindən çıxış, döyüş, pauza və davam yoxlandı. Xəritə ayrıca HTML ilə eynidir. index.wasm və index.pck ilkin ixracla bayt səviyyəsində tutuşduruldu.

**UE üçün kod.** Yarım metrdə 64 sm eniş-yoxuş əvvəl qəbul edilirdi. İndi 25 sm aralı nümunələrin hər sürüşən metr daxilindəki fərqləri yoxlanır. R zamanı minimum məsafəyə yan mövqedən də çata bilməyən yaxın yollar 256 namizədlik yeri tutmur. Köhnə 6cb1149 piyada kodunun şəbəkəsiz yenilənməsi ehtiyat nüsxə ilə keçdi. Metroda səhv stansiya qapısı və bütün girişlərin bağlı olması, avtobusda isə üfüqi uzunluğu 8 m-dən çox olan uyğun yolun olmaması quraşdırmada aşkarlanır. Əvvəl bu hallar yoxlamadan keçirdi.

Foot 29/29, Readiness 44/44, Installed 19/19, Connected 37/37, Preflight 7/7. Adapter 171 mənbəni tutuşdurdu. Bunlar C++ axtarışı və süni paketlər üzərində sınaqlardır. Bu mühitdə UE 5.8, icazəli tam şəhər paketi və kifayət qədər disk yoxdur. Real UE yığması, beş giriş, avtomobilsiz gəzinti, avtobus, metro və F10 hələ açıqdır. Tam 1:1 qəbul yoxdur.

Şəxsi Kitabxana

- Qala_Qapisi_Baki_Saray.html — SHA-256 `71cc4912ed384cb8f23defc2edebf963c4396b60497108ff1677a4e0cae44d31`
- Baki_3D_Saray.html — SHA-256 `b95f5a1f5abb366ffde4d5387309d02f73126b761671a4a0fefff05c513467e9`
- Baki_Saray_Chromium.jpg — birləşdirilmiş oyundan 1440 × 944 kadr.
