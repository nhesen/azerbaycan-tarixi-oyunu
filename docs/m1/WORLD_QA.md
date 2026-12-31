# M1 · Əsas döyüş səhnəsinin təkrar yoxlanması

> **M1 arxivi.** Godot əmrləri [əvvəlki versiyaya](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1) aiddir. Cari [UE 5.8 layihəsini](../../prototype/ue5/README.md) aç.

29 dekabr 2026 · `m1-world` · Godot 4.8.stable.official.6b1d9928d · Blender 4.3.2

Bu qol [d3850f98 döyüşünü](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/d3850f98fb0d228a4477114d01e301a765a24cba/prototype/m1) və [ed54ec75 səhnəsini](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/ed54ec75464ad88689f40675c22dcfc45bf3dc66/prototype/m1) birləşdirir. [QA komandasının ikinci rəyi](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/a8f7ef49650e71f5cd060fd4f6bd041518553331/docs/m1/qa/R02) və əvvəlki iki tapıntı əsas götürülüb. Aşağıdakılar World komandasının təkrar sınaqlarıdır. Müstəqil qəbul qərarı QA komandasına aiddir.

## Dəyişiklik və nəticə

| QA | Dəyişiklik | Yoxlama |
|---|---|---|
| 001 | [İxrac yoxlaması](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/tools/m1/check_pipeline.py) istirahət pozasından sonra klipin ilk açarını da oxuyur | 10 sm qalxma keçdi. QA-nın ilk kadrı 5 sm qaldıran nümunəsi gözlənildiyi kimi rədd edildi |
| 002 | Game bazasındakı tarix kataloqu düzəlişi saxlanıb | 20 mənbə kodunun hamısı təkrarsız tapıldı |
| 003 | Oyunçu, minilmiş və sahibsiz at, qarovulçu GLB ilə işləyir. Qala və davranış modulu da əsas səhnədədir | Təmiz idxal və ixrac olunmuş PCK-də [363/363](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/tests/actors.gd). Dörd animasiya obyektinin hamısı aktivdir. Ehtiyat modellər gizlidir |
| 004 | Oyunçu ilə qarşılaşan rəqib üçün Game bazasındakı `Opponent` qorunub | Maneə arxasında iki fərqli gedişin ilk 90 addımı eyni oldu. Maneə açıldıqdan sonra reaksiya 102-ci, ilk zərər 429-cu addımda oldu |
| 005 | Nalların yerə basdığı mövqeni saxlayan oynaq hesabı və diaqonal dönüş addımları | İlkin relyef sınağında 3 sm həddini aşan dayaq yoxdur. [33 düz səth sınağında](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/world/check_hooves.gd) dayaq zamanı ən böyük üfüqi sapma 0,35 mm oldu |
| 006 | Sağ düymə ilə ləğvdən sonra yay üçün yeni sol basma tələb olunur | Hər iki buraxma ardıcıllığında 8 ox qaldı. Növbəti atışda 7-yə endi |
| 007 | Tağın əyri hissəsi ayrıca toqquşma səthləri ilə örtüldü | Mərkəzdəki ox keçdi. x=1,8 və x=±1,4 m nöqtələrində daş oxu saxladı |
| 008 | Kamera qarovulçunun həcmini nəzərə alır və maneədən çıxanda məsafəni tədricən bərpa edir | İki istiqamətin hər birində 338 addımda 0 kəsişmə. 60 Hz-də bərpa sürəti addıma ən çox 0,15 m |
| 009 | Qarovulçunun addımı səthə və ayaqaltı hündürlüyə görə hesablanır | Həm müstəqil, həm oyuna qoşulmuş rəqib 0°, +5° və −5° səthlərdə hücuma çatdı |
| 010 | İnsan üzündə göz qapaqları, saqqal, əlcək, silah tutuşu, atın gözü və zirehin səthi yeniləndi | Qılınc, qalxan və sürmə fazalarında sol əlin və cilovun bağlama nöqtələri 1 mm həddindədir. Barmaq və parçanın bütün səthlərində kəsişməsizliyə zəmanət verilmir |
| 011 | Quyruğa üç hərəkətli sümük, müxtəlif uzunluq, sıxlıq və gecikmə verildi | Arxadan və yandan çəkilmiş oyun kadrlarında yoxlanıb. Yaxın plan üçün bədii qiymətləndirmə qalır |
| 012 | Divarın aşağı hissəsində rəng, rozetlərdə dərinlik, cığır və otlarda yerli fərqlər, fənərlərdə gündüz parlaqlığı yeniləndi | Əsas kameradan günəşli və kölgəli tərəflərə baxılıb. Qapı tarixdən ilhamlanan tək tağlı kompozisiyadır |
| 013 | Ölü rəqibin hədəf pozasını oxuması dayandırıldı | 60 addımda görünən canlı rəqib üçün 30, gizli və ölü rəqiblər üçün 0 oxuma |
| 014 | [Oyun resursları](../../prototype/m1/game/ASSET_LICENSES.md) və [model mənbələri](../../prototype/m1/assets/ASSET_LICENSES.md) qeyd edildi | Windows arxivinin Notices qovluğunda mühərrik, şrift, hərəkət cədvəlləri və model mənbələri var |

## Əlavə keçidlər

- 256 yəhər ölçməsinin 44-ü havada aparılıb. Oturacaq düyününün gözlənilən mövqedən maksimum fərqi 0,002 mm-dən az olub. Bu rəqəm yalnız bağlama nöqtəsinə aiddir.
- Minərkən hücum, müdafiə, tullanma və düşərkən hücum sınaqlarında süvari bir fizika addımında ən çox 0,158 m yer dəyişdi. Əvvəl tullanma zamanı 2,23 m sıçrayış müşahidə olunurdu.
- Oyunçu tullanarkən ikinci oxla qalib gəldi. Nəticə və vaxt dəyişmədən 0,834 m hündürlükdən yerə endi. Son zərbə tamamlandıqda sağ qalan döyüşçü istirahət pozasına qayıdır.

## Təkrar icra

[Başlama və sınaq əmrləri](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/README.md) · [Kamera və çəkiliş](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/world/README.md). QA skriptləri üçün ayrıca [a8f7ef49 nüsxəsini](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/a8f7ef49650e71f5cd060fd4f6bd041518553331/prototype/m1/tests) götürün. Layihənin kökündən işlədin. Burada `QA` həmin nüsxənin test qovluğunun mütləq yoludur.

```sh
python3 tools/m1/check_pipeline.py
python3 "$QA/qa_probe_start.py" tools/m1/check_pipeline.py
godot --headless --path prototype/m1 --import
for case_name in binding arch_arrow world_turn bow_cancel camera_guard pose_rate slope guard_gate
do
  godot --headless --fixed-fps 60 --path prototype/m1 --script "$QA/qa_${case_name}.gd" || exit 1
done
```

Təmiz layihədə 22 Godot sınaq dəsti 0 çıxış kodu ilə bitdi. AI dəsti ayrıca GodotPhysics3D və Jolt Physics-də hərəsində 76 yoxlama keçdi. Oyun üçün GodotPhysics3D seçilib. PCK ilə açılış, modellər, keçidlər, ox, tağ, kamera və AI ayrıca təkrarlandı. PCK SHA-256 dəyəri `2d6045ef798b0b30fc487866968f1447b83591ea8b3a7e0b5951a1ff6728f8a9` oldu.

## PM-in əlavə yoxlamaları

[1e3126f2 nüsxəsinin](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/1e3126f2423d3d384d16586ec94fffa2706b009d/prototype/m1/tests) üç sınağı dəyişdirilmədən son PCK üzərində işə salındı.

- `pm_gate_test.gd` əvvəl mərkəzdə y=4,032 m nöqtəsində görünməz maneə tapdı. Üstdəki qutunun altı y=4,12 m-ə qaldırıldı. Tağın görünən hissəsi boyunca ±5 sm məsafədə 14 yeni şüa yoxlanır. PM nəticəsi 23/23 oldu.
- `pm_route.gd` ilə atın sürəti 8,92 m/s-ə çatdı. Tağdan keçid, dayanma və düşmə uğurlu oldu.
- `qa_hoof_stance.gd` ilə 120 Hz-də iki istiqamətdə ən az iki dayaq və ayaq başına ən az dörd qaldırma müşahidə edildi. Dayaq zamanı üçölçülü yerdəyişmənin yuxarı həddi 1,19 sm oldu. Bu sınağın ölçüsü düz səthdəki üfüqi sürüşmədən fərqlidir.

Bu təhvildə `m1-integration` dəyişməyib. Həmin qolun `pm_models.gd` sınağı köhnə hissəli zireh, 25 sümüklü at və 20 addımlıq minmə vaxtına bağlıdır. Yeni skelet üçün `tests/actors.gd` və `tests/transitions.gd` istifadə edilir. PM-in `qa_daylight.gd` sınağı da onun ayrıca material skriptinə əsaslanır. Bunlara keçdi hökmü verilməyib. Ortaq qola götürüləndə PM-in köhnə geyim və at adapterləri ilə eyni vaxtda ikinci vizual sistem işlədilməməlidir.

Görüntülər Linux, Mesa llvmpipe, GL Compatibility mühitində çəkilib. Videodan sonra yalnız tağdakı görünməz toqquşma sərhədi düzəldildi. Yeni PCK-də oyun hadisələrinin izi və 20 seçilmiş 1080p kadr əvvəlki çəkilişlə eyni oldu. İdarəetmə hadisələrini sınaq skripti göndərib. 1080p kadrlar və 720p video səhnənin öz kamera və interfeysini göstərir. 24 kadr/s sabit yazı intervalıdır. Windows EXE-nin cihazda açılışı, RTX 3050 Ti-də FPS və VRAM, uzunmüddətli oyun və bədii qəbul ayrıca yoxlanmalıdır.
