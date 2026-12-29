# Qala qapısı · QA qüsur dəftəri

**29 dekabr 2026, 11:59 Bakı · QA təhvili bitdi, M0 qəbulu açıqdır.** Bu sənəd müstəqil yoxlamadır. Başlıqdakı vaxt son sübutun vaxtıdır. Sıra P0, P1, P2, P3-dür. P0 əsas qaydanı pozur, P1 prototipin qəbulunu saxlayır, P2 inkişaf zamanı düzəlir, P3 təkmilləşdirmədir. Tapıntılar aşağıdakı konkret versiyalara aiddir.

## Yekun təkrar · QA-198 · 11:59 Bakı

**P2 · QA-195-DOC · fayl fərqi aradan qalxıb, tam icra açıqdır.** `m0-night 2b42d7e1d12df68f868ca4603470d209e86b6fc4` ilə `bd514e793b15d78234f1decb8568af940cd80fac` arasında dəyişən beş oyun sınağı faylını `m0-game c6db25a111601cfdc76b2bb0ccce10661d40cb2a` ilə müqayisə et. `game-archer-choice` (+2), `game-bow-reload` (+6), `game-sword-aim` (+5), `game-facing` (+8), `game-archer-melee` (+2) üçün bütün `.test.js` fayllarının Git blob SHA-ları artıq GAME ilə eynidir. 23 ssenari bərpa edilib. PM bir əlavə nəzarət sınağı daxil edib. 588/588 əvvəlki koda aiddir. Təmiz nüsxədə `timeout 13 node check.js --release` vaxt həddində dayandı (124). PM-in 612/612 nəticəsi müstəqil təsdiqlənmədi. Mənbə, QA və mənfi nəzarət bu SHA-da təkrarlanmadı.

Qəbul üçün hazır HTML ilə `node check.js --release`, ayrıca təmiz mənbədə `node check.js` və QA reqressiyaları buraxılmadan keçməli, sınaq sayı azaldılan mənfi nüsxə rədd edilməlidir. QA-133/134, fiziki Windows/RTX, toxunma, beş oyunçu və 3D render açıqdır.

**P2 · QA qeydinin düzəlişi.** GAME.md 769–787 tək qol və yerli birləşməni ayırır. 605/611 yerli nəticələrdir, müstəqil təsdiqlənməyib. QA-192/194 üçün ümumi test jurnalları 218/218 və 224/224 göstərir. GAME-də hər iki çağırış mənbəni yenidən yığır. QA-195-də iki əmr eyni qovluqda paralel başladığından ilkin paketin ayrıca təsdiqi yoxdur.

## Əvvəlki qəbul · QA-197

**Yeni faktiki dəyişiklik — m0-night 2b42d7e1d12df68f868ca4603470d209e86b6fc4.** Commit yalnız DAVAM.md və QA.md sənədlərini dəyişir; mənbə, test faylları və HTML əvvəlki 162ba8d inteqrasiyası ilə eynidir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-197 · NIGHT · sənəd-only təsdiq | Fərq yoxlamasında yalnız iki sənəd dəyişdi. Əvvəlki 588/588 release/source, 400/400 ümumi, 129/129 QA, 175/175 game, 12/12 hədəf və 12/12 handoff nəticələri 162ba8d koduna aid olaraq qüvvədə saxlanıldı; bu SHA üçün testlər təkrar keçilmiş kimi yazılmadı. | Sənəd-only qəbul mənbə kodunu dəyişməməli və əvvəlki sübutun SHA-sını dəqiq göstərməlidir. Şərt diff yoxlaması ilə ödənir. |

**Yeni faktiki dəyişiklik — m0-night 999cf0273b90a608244d4214b0ff9d55322abf39.** Bu commit yalnız DAVAM.md və QA.md sənədlərini dəyişir; mənbə, test faylları və yığılmış HTML əvvəlki 162ba8d inteqrasiyası ilə eynidir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-196 · NIGHT · sənəd-only təsdiq | Commit fərqi yalnız iki sənəddir. Buna görə əvvəlki 588/588 release/source, 400/400 ümumi, 129/129 QA, 175/175 game, 12/12 hədəf və 12/12 handoff nəticələri 162ba8d koduna aiddir və qüvvədə saxlanıldı; bu sənəd-only SHA üçün testlər təkrar keçilmiş kimi yazılmadı. | Sənəd-only qəbul mənbə kodunu dəyişməməli və əvvəlki sübutun SHA-sını dəqiq göstərməlidir. Bu şərt diff yoxlaması ilə ödənir. |

**Yeni faktiki dəyişiklik — m0-night 162ba8d21912874910ab67735cf19bb90421b742.** İnteqrasiya qolu m0-game c6db25a və m0-qa efa5d75 qəbulunu birləşdirir; mənbə və yığılmış HTML ayrıca təmiz klonda yoxlanıldı.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-195 · NIGHT · təsdiqləndi | node check.js --release 588/588, node check.js 588/588; node --test '*.test.js' 400/400; node --test qa-*.test.js 129/129; node --test game-*.test.js 175/175; node --test game-rider-passage.test.js game-court-contact.test.js 12/12; node --test qa-handoff.test.js qa-ai-origin.test.js 12/12. Mənfi nüsxədə closing dəyişəni müvəqqəti false edildi: hədəf 12 sınaqdan 8-i keçdi, 4-ü uğursuz oldu, çıxış kodu 1 verdi. HTML SHA-256 8c71d809868b01056adcf5a2a63259101965792c6bff870a0e25c3c2506a028f. | İnteqrasiya release/source və bütün əsas reqressiya qruplarını sıfır uğursuzluqla keçməli; süvari keçidi, meydan yaxınlaşması, handoff və mənfi nəzarət inteqrasiyada davranış göstərməlidir. Bu SHA-da avtomatik sınaqlarla ödənir. Real Windows, RTX 3050 Ti, fiziki touch və tam 3D render ölçülməyib. |
| P2 · QA-195-DOC · geri götürüldü | GAME.md nəticələri ayırır. | QA-198-ə bax. |

**İnteqrasiya sərhədi yeniləndi.** QA-193-də açıq olan m0-night/game sinxronluğu bu SHA-da bağlandı: m0-night artıq c6db25a düzəlişlərini daşıyır. QA-133/134, fiziki cihaz/render, touch və tam 3D yoxlamaları hələ açıqdır.

**Yeni faktiki dəyişiklik — m0-game c6db25a111601cfdc76b2bb0ccce10661d40cb2a.** Meydanda yol verən döyüşçünün görünən rəqibə yaxınlaşması, üç saniyəlik gözləmə, maneədən yayınma və 6 m həddi üçün approachRival/yielding düzəlişi və səkkiz sınaqlı game-court-contact.test.js yeniləndi. Təmiz ayrıca klonda yoxladım.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-194 · GAME · təsdiqləndi | node check.js 412/412 (mənbə), node --test '*.test.js' 224/224; node --test game-court-contact.test.js 8/8; node --test game-*.test.js 198/198; node --test ui-tests.js 94/94. Hər iki commander sırası, iki atışdan sonrakı görünən oxçu, başqa qat və meydandan çıxan rəqib, sağa/irəli hərəkət, 6 m görünüş sərhədi, blok/atış və 150 addımlıq hərəkətsizlik yoxlandı. closing dəyişənini müvəqqəti false edən mənfi nüsxədə hədəf sınaq 4/8 keçdi, 4/8 uğursuz oldu və çıxış kodu 1 verdi. HTML SHA-256 4b4ba5fdaa827ea353aa96096b799e4adf5bccd744bb8069e5c627127013bb6e. | Görünən və eyni qatda olan rəqibə yol verən döyüşçü üç saniyədən sonra yaxınlaşmalı, gizli/başqa qatda/meydandan çıxmış rəqibə yönəlməməli, maneədən keçid və insan idarəsi saxlanmalı, düzəlişi söndürən mənfi nəzarət uğursuz olmalıdır. Bu SHA-da avtomatik sınaqlarla ödənir; real brauzer/touch və RTX ölçülməyib. |
| P2 · QA-194-DOC · geri götürüldü | GAME.md nəticələri ayırır. | QA-198-ə bax. |

**İnteqrasiya sərhədinin yenilənməsi — m0-night 7d156f4357fc716a3f094e16dc75b8dd70011a1e.** Bu başlıq yalnız sənəd dəyişir və m0-game c6db25a kodunu daşımır. QA-193-də qeyd olunan inteqrasiya açığı hələ bağlanmayıb; m0-night-ın 2174eb3a mənbəsi ilə əvvəlki 578/578 yoxlamaları son mənbə üçün deyil, yalnız həmin köhnə kod üçün keçərlidir. c6db25a düzəlişi night-a qəbul edilənə qədər yeni night sınağı keçilmiş sayılmır.

## Əvvəlki qəbul · 05:23 Bakı

**Yeni faktiki dəyişiklik — m0-game 96cb497aa7bb0e4be4f41aff93888a6da1a011e4.** Ehtiyat düzülüşündə iki süvarinin boş atların yanında qarşılıqlı itələnməsi üçün passing/escape düzəlişi və game-rider-passage.test.js əlavə edilib. Təmiz, ayrıca klonda yoxladım.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-192 · GAME · təsdiqləndi | node check.js 406/406 (mənbə), node --test '*.test.js' 218/218; node --test game-rider-passage.test.js 4/4; node --test game-*.test.js 192/192; node --test ui-tests.js 94/94. Yeni ssenarilər tərs roster, başqa qat, açıq keçid, yaxın/gizli rəqib, 60 ms gecikmə və geri qayıdan süvarini əhatə edir. passing dəyişənini müvəqqəti false edən mənfi nüsxədə hədəf sınaq 2/4 keçdi, 2/4 uğursuz oldu və çıxış kodu 1 verdi. HTML SHA-256 63b2b9a4e330a69404be1fd6b9618460fd0e6ce2d19173982d5b32602a6def91. | İki süvari boş atların yanında bir-birini titrətmədən yolunu davam etdirməli, təmas məsafəsi qorunmalı, gecikmə və tərs sıra nəticəni pozmamalı, düzəlişi söndürən mənfi nəzarət uğursuz olmalıdır. Bu SHA-da avtomatik sınaqlarla ödənir; real brauzer/touch və RTX ölçülməyib. |
| P2 · QA-192-DOC · geri götürüldü | GAME.md nəticələri ayırır. | QA-198-ə bax. |

**Yeni faktiki dəyişiklik — m0-night 7d156f4357fc716a3f094e16dc75b8dd70011a1e.** Son commit yalnız DAVAM.md və QA.md sənədlərini dəyişir; m0-night mənbə ağacı 2174eb3ab9f3ffbd5e93abd1416369648698aede ilə eynidir. Buna görə 578/578 release/source, 390/390 ümumi, 129/129 QA və 165/165 game nəticələri əvvəlki kod üçün qüvvədə saxlanıldı, bu sənəd-only commit üçün sınaq təkrarını keçilmiş kimi yazmıram.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-193 · NIGHT · inteqrasiya açıq | m0-night@7d156f4 yalnız sənəd commitidir və m0-game@96cb497a düzəlişini ehtiva etmir. Beləliklə son game SHA-sı ilə night SHA-sı sinxron deyil; gecə qolu əvvəlki 2174eb3a kodunda qalır. Yeni source test aparılmadı, çünki mənbə dəyişməyib. | m0-night ya 96cb497a (və aradakı tələb olunan test fayllarını) qəbul etməli, ya da qəsdən dondurulmuş baza kimi işarələnməlidir; qəbuldan sonra onun öz təmiz klonunda release/source və bütün reqressiya qrupları yenidən keçirilməlidir. |

## Əvvəlki qəbul · 06:30 Bakı

**Yeni faktiki dəyişiklik — m0-night e57f95c6d2d3a2d270927135aad436fa38829031.** m0-night inteqrasiyası game 2833153c və əvvəlki QA paketini qəbul edib, geniş test dəstini birləşdirib.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-191 · NIGHT · qismən təsdiqləndi | Təmiz m0-night nüsxəsində node check.js --release və node check.js 577/577 keçdi. node --test '*.test.js' 390/390, node --test qa-*.test.js 129/129, node --test game-*.test.js 165/165 və node --test game-court-contact.test.js 2/2 keçdi. pressingAlly funksiyasını söndürən mənfi inteqrasiya nüsxəsi 2 sınağın 2-sini uğursuz etdi. HTML SHA-256 ec229824608dffc5786c03efa22fff369821d1631eea0f8af5a0b859976bd216. | İnteqrasiya qolu release/source və bütün əsas reqressiya qruplarını sıfır uğursuzluqla keçməli, konkret meydan kontaktı düzəlişi inteqrasiyada davranış göstərməlidir. Bu SHA-da ödənir. |

**İnteqrasiya sərhədi.** m0-night bu sınaqda m0-game-in e0445859, 0da1ae94 və sonrakı bəzi dəyişikliklərini ehtiva etmir. Buna görə ən son game qolunun bütün funksiyalarının night-a keçdiyi iddia edilmir. QA-133/134, fiziki render və m0-night/game SHA sinxronluğu açıqdır.

## Əvvəlki qəbul · 06:26 Bakı

**Yeni faktiki dəyişiklik — m0-game e044585975042d9e643536284b3557ad08db70ef.** Çox alçaq görünüşdə sol məlumat, sağ əmrlər və orta oyun sahəsi ayrılır. Kamera sahəsi yan relslərin enini nəzərə alır, xəritə və atış proyeksiyası eyni playable field-dən istifadə edir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-190 · GAME · qismən təsdiqləndi | Təmiz nüsxədə node check.js --release və node check.js 402/402 keçdi. node --test ui-tests.js 94/94 keçdi. 284×160, 301×213, 378×213 və 429×320 ölçülərində xəritə/nişan nöqtələri yan relslərin arasında qaldı, M xəritəsi və 568×400→401 miqyas sərhədi yoxlandı. 2174eb3a inteqrasiyasında mənbə və HTML birlikdə dəyişəndə sides=false ilə 94/94 keçib. Yan panel yoxlamasının bu dəyişikliyi tutması açıqdır. | Çox alçaq görünüşdə nişan, xəritə və seçilmiş döyüşçü yan panellər tərəfindən örtülməməli, kamera miqyası 1 px hündürlük dəyişməsində kəskin pozulmamalıdır. Deterministik viewport sınağı keçdi, fiziki cihaz/touch renderi ölçülməyib. Qəbul qismən təsdiqlənir. |

**Açıq risk.** 284×160-də düymələr çox sıxdır, fiziki touch/insan qarşılaşması, QA-133/134 və m0-night inteqrasiyası açıqdır.

## Əvvəlki qəbul · 06:22 Bakı

**Yeni faktiki dəyişiklik — m0-game 2833153c63a9611a867bfbed70aba0a85cf67f8c.** Meydanda artıq yanaşı dayanmış süvari və piyada bir-birinə doğru boş yürüşlə təkrar itələnmir. Təmas hər addımda yenidən yoxlanır, uzaqlaşma, təqib, hücum, oyunçu girişi və yeni açılan yol üstün qalır.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-189 · GAME · bağlandı | Təmiz nüsxədə node check.js --release və node check.js 401/401 keçdi. node --test game-court-contact.test.js 2/2 keçdi. Real geniş yol gedişi, roster tərsi, 150 canlı addım, 17,02–20,02 s meydan pəncərəsi, uzaqlaşma, başqa qat, görünən təhlükə və gizli təhlükə yoxlandı. Reciprocal push suppression-u söndürən mənfi nüsxə hər iki hədəf sınağını uğursuz etdi. | Yanaşı dostlar bir-birini kəskin dönüşlə təkrar itələməməli, meydandakı canlı addım və yol qorunmalı, uzaqlaşma/təqib/hücum və insan girişi boğulmamalıdır. Bu SHA-da sınaqlarla ödənir. |

**Açıq risk.** Ehtiyat düzülüşündə iki süvarinin geriyə itələndiyi ayrıca nümunə qalır. QA-133/134, fiziki render və m0-night inteqrasiyası açıqdır.

## Əvvəlki qəbul · 06:18 Bakı

**Yeni faktiki dəyişiklik — m0-game 805a3a07a2562e5d1ff739ebd478e493b772f4b6.** Yekun mətnində 30 saniyəlik meydan rekordunun son anda hansı hadisə ilə kəsildiyi ayrılır. Kəsilmə yalnız real meydan dəyişməsi, son itki və ya qarşılıqlı itki olduqda yazılır; rekord, zolaq və qalib qaydası dəyişmir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-188 · GAME · bağlandı | Təmiz nüsxədə node check.js --release və node check.js 399/399 keçdi. Mənbə yığımından sonra node --test ui-tests.js 93/93 keçdi. Son meydan girişi, 359,999 s ox, ±1 ms, iki tərəfli son itki, iki atlı, sağ qalan və restart ssenariləri 20 ms addımlarla yoxlandı. interruption mətnini söndürən mənfi nüsxə 93 sınaqdan 2-ni uğursuz etdi. | Tam 30 saniyəlik nəzarət, son anda kəsilən nəzarət, meydanda iki tərəf və son itki ayrı səbəblərlə göstərilməli, rekord/zolaq/qalib dəyişməməlidir. Bu SHA-da UI və inteqrasiya sınaqları ilə ödənir. |

**Açıq risk.** R01-in düz 360 s rəqib girişi işçi variant olaraq qalır. QA-133/134, fiziki render və m0-night inteqrasiyası açıqdır.

## Əvvəlki qəbul · 06:14 Bakı

**Yeni faktiki dəyişiklik — m0-game 0da1ae94d9abd48371491f3e6fc1fd87e37a0191.** Alçaq üfüqi görünüşdə kamera üçün yuxarı/aşağı HUD zolaqları ayrıldı, 430–619 px en və 400 px-ə qədər hündürlükdə atış hədəfi keçid düyməsindən ayrıldı, alt idarə paneli üç sütuna keçirildi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-187 · GAME · qismən təsdiqləndi | Təmiz nüsxədə node check.js --release və node check.js 397/397 keçdi. node --test ui-tests.js 91/91 keçdi. 430×256, 454×256, 568×320 və 619×400 viewportlarda kamera, nişan məsafəsi, seçilmiş A05 və 128 düymə yoxlaması keçdi. short=false mənfi mutasiyası UI sınaqlarında uğursuz oldu. | Alçaq üfüqi görünüşdə atış hədəfi keçid düyməsi ilə toqquşmamalı, kamera sahəsi yuxarı/aşağı zolaqları saxlamalı, seçilmiş döyüşçü mərkəzi görünməlidir. Deterministik viewport sınağı keçdi, fiziki cihaz/touch renderi ölçülməyib. Qəbul qismən təsdiqlənir. |

**Açıq risk.** 430 px-dən dar və 256 px-dən alçaq görünüş, fiziki cihaz/touch, 5/24 HUD hədəfi, QA-133/134 və m0-night inteqrasiyası açıqdır.

## Əvvəlki qəbul · 06:10 Bakı

**Yeni faktiki dəyişiklik — m0-game bffec6c70db179af57cbdcd16d73681127846a54.** Dar portret və yüksək böyütmədə HUD, nişan, dəstə əmrləri, xəritə və kamera sahələri eyni görünüşə uyğunlaşdırılıb. 256/213/160 CSS pikseli enlər üçün ayrıca layout qaydaları əlavə olunub.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-186 · GAME · qismən təsdiqləndi | Təmiz nüsxədə node check.js --release və node check.js 396/396 keçdi. node --test ui-tests.js 90/90 keçdi. Yeni 256×454, 213×378 və 160×284 viewport kamera proyeksiya ssenariləri daxil edildi. zoomed=false mutasiyası UI sınaqlarında uğursuz oldu. | Dar portret görünüşdə nişan, əmrlər, xəritə və seçilmiş döyüşçü mərkəzi bir-birini örtməməlidir. Deterministik viewport sınağı keçdi, lakin fiziki brauzer, touch/pointer və real zoom renderi ölçülməyib. Qəbul qismən təsdiqlənir. |

**Açıq risk.** Dar üfüqi ekranda kamera və düymə toqquşması, fiziki cihaz/touch, 5/24 HUD hədəfi, QA-133/134 və m0-night inteqrasiyası açıqdır.

## Əvvəlki qəbul · 06:06 Bakı

**Yeni faktiki dəyişikliklər — m0-game 6785d1c027a94867ed0173989b54f87d51f2d963 və 43178c7671f1f6dc9409cbe77cf7ea85939483ab.** Birinci commit Q1 keçidində yeni komandirin qərarı ilə iki piyadanın dar qapıdan keçməsini düzəldir. İkinci commit yüksək böyütmə və dar enlərdə ssenari/fasilə menyusunu bir şaquli sürüşmə oxunda saxlayır.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-184 · GAME · bağlandı | Təmiz nüsxədə node check.js --release və node check.js 396/396 keçdi. node --test game-commander-gate.test.js 1/1 keçdi. Keçmiş Saxla/İrəli əmri, roster tərsi, başqa qat, divar, at məsafəsi və yeganə yekun yoxlandı. Köhnə v.order !== advance məhdudiyyətini qaytaran mənfi nüsxə hədəf sınağını uğursuz etdi. | Yeni komandirin yürüş qərarı piyada keçidi ilə eyni hesablanmalı, köhnə əmr növbəni ilişdirməməli, başqa qat və divar qaydaları qorunmalıdır. Bu SHA-da sınaqla ödənir. |
| P2 · QA-185 · GAME · qismən təsdiqləndi | Eyni release/source 396/396 keçdi. Yüksək böyütmə CSS qaydaları paketə daxil oldu. Fiziki brauzer screenshotu və real zoom bu sessiyada aparılmadı. GAME.md-də 5/24 HUD hədəfinin tam görünmədiyi açıq qeyd olunur. | 300 CSS pikselinə qədər dar və 100–200% böyüdülmüş görünüşdə ssenari/fasilə menyusu üfüqi daşmamalı, əsas elementlər əlçatan qalmalıdır. Kod səviyyəsində qismən təsdiq var, fiziki render və HUD hədəfləri açıqdır. |

**Açıq risk.** 5/24 canlı HUD hədəfi tam görünmür, fiziki cihaz/şrift/zoom ölçülməyib, QA-133/134 və m0-night inteqrasiyası açıqdır.

## Əvvəlki qəbul · 06:02 Bakı

**Yeni faktiki dəyişiklik — m0-game c6466f0a38a7f419063cc315ddbe38af3f74116f.** Sursatsız oxçu varis olduqdan sonra ortaq meydanda görünən rəqibə öz qüvvədə olan qərarı ilə yaxınlaşa bilir. Əvvəlki Saxla əmri yeni qərarı bloklamır, yeni Saxla qərarı isə yaxınlaşmanı dayandırır.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-183 · GAME · bağlandı | Təmiz nüsxədə `node check.js --release` və `node check.js` 395/395 keçdi. `node --test game-archer-leader.test.js` 6/6 keçdi. Açıq yol, Dar döngə, Ehtiyat, tək varis, əvvəlki İrəli/Saxla, yeni müdafiə və roster tərsi yoxlandı. Düzgün tətbiq edilmiş mənfi mutasiya əvvəlki `u.order==='advance'` şərtini qaytardı və 6 sınaqdan 4-nü uğursuz etdi. | Oxçunun sursatı bitəndə yalnız ortaq meydanda görünən rəqibə yaxınlaşmalı, əvvəlki əmr yeni aktiv qərarı bloklamamalı, yeni Saxla qərarı irəliləyişi dayandırmalıdır. Bu SHA-da sınaqlarla ödənir. |

**Açıq risk.** Q1-də köhnə əmrdən asılılıq, QA-133/134 və m0-night inteqrasiyası açıq qalır.

## Əvvəlki qəbul · 05:58 Bakı

**Yeni faktiki dəyişiklik — m0-game 595fe20e13697ad76ef52457cd598dd6d3ee8f91.** Sərkərdə və varis öz aktiv yürüş qərarı ilə boş atların yanından keçə bilir. Keçmiş tabelik əmri artıq sərkərdənin cari qərarını bloklamır, lakin yeni Saxla qərarı marşrutu dayandırır.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-182 · GAME · bağlandı | Təmiz nüsxədə `node check.js --release` və `node check.js` 389/389 keçdi. `node --test game-leader-route.test.js` 4/4 keçdi. Dar döngədə B01-in iki boş atın yanından 150 canlı addımı, tərs sıra, piyada/süvari varis, keçmiş İrəli/Saxla və yeni həqiqi Saxla qərarı yoxlandı. Köhnə `u.order !== advance` məhdudiyyətini qaytaran mənfi nüsxə 4 sınaqdan 3-nü uğursuz etdi. | Sərkərdənin öz aktiv planı köhnə tabelik əmri ilə bloklanmamalı, boş atların yanından stabil keçid olmalı, varis eyni qaydanı saxlamalı, yeni həqiqi Saxla qərarı isə irəliləyişi dayandırmalıdır. Bu SHA-da sınaqlarla ödənir. |

**Açıq risk.** Oxçusuz B05 və Q1 sırası üzrə əvvəlki əmrdən asılılıq, QA-133/134 və m0-night inteqrasiyası açıq qalır.

## Əvvəlki qəbul · 05:54 Bakı

**Yeni faktiki dəyişiklik — m0-game 6000ed903f203bd2817b42cb0af7f82176c037af.** Nəticə paneli üçün CSS mətn böyüməsində başlıq, nəticə zolaqları və təkrar düymələrinin sıxılmasını yaxşılaşdırır, çox dar ekranlarda zolaqları ayrıca sətrə keçirir və overflow-wrap əlavə edir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-181 · GAME · qismən təsdiqləndi | Təmiz nüsxədə `node check.js --release` və `node check.js` 385/385, mənbə yığımından sonra `node --test ui-tests.js` 90/90 keçdi. Kod paketində nəticə ekranı və restart DOM ssenariləri pozulmadı. | Böyüdülmüş mətn nəticə başlığını, zolaqları və təkrar düymələrini örtməməli, çox dar ekranlarda overflow olmamalıdır. Deterministik sınaq keçdi, lakin bu sessiyada fiziki brauzer screenshot və real font/zoom render ölçülməyib. Qəbul qismən təsdiqlənir. |

**Açıq risk.** Fiziki cihaz və fərqli şrift/zoom, 300 CSS pikselindən dar canlı görünüş, QA-133/134 və m0-night inteqrasiyası açıqdır.

## Əvvəlki qəbul · 05:50 Bakı

**Yeni faktiki dəyişiklik — m0-game 1df9d5d86c4de12dc2cc97aa16b990cedbb76073.** Ləğv edilmiş meydan nəzarət həddi artıq qılınc və ox addımını qabağa çəkmir. Hədd yalnız meydan/itki hadisələrinin sıralanma nöqtəsi kimi istifadə olunur, uçan zərbə və hərəkət öz vaxtında həll edilir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-180 · GAME · bağlandı | Təmiz nüsxədə `node check.js --release` və `node check.js` 385/385 keçdi. `node --test game-court-deadline.test.js` 3/3 keçdi. 359,985 s meydan girişi, 359,995 s uçan ox, 359,984 s real nəzarət, eyni-anlı itki, gecikmiş ox, bot oxu, roster tərsi və müdafiəsiz nəzarət ssenariləri yoxlandı. Deadline kəsilməsini söndürən mənfi nüsxə 3 sınaqdan 1-ni uğursuz etdi, qaytarılmış kod 1. | Ləğv edilmiş nəzarət həddi döyüş zərbəsini qabağa çəkməməli, uçan oxun/hücumun vaxtını dəyişməməli, real 30 saniyə nəzarətini, itki və heç-heçə hökmlərini qoruyub roster sırasından asılı olmamalıdır. Bu SHA-da sınaqlarla ödənir. |

**Açıq risk.** QA-133/134-ün canlı addım nəticələri hələ əsas qəbul həddinə çatmır və m0-night son game SHA-sına inteqrasiya olunmayıb.

## Əvvəlki qəbul · 05:47 Bakı

**Yeni faktiki dəyişiklik — m0-game eac28e5d3adb07cc50705ff022c9d78c905088d3.** Oyun kodu dəyişmədən QA-133/134 üçün ayrıca canlı addım və təmas sübut testi əlavə olunub. Test yalnız üç oyunçu əmri verir, 20 ms intervalın hər iki ucunda döyüşçünü canlı sayır və hərəkət, meydan, təmas və itki vaxtını ayırır.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-179 · GAME · qismən təsdiqləndi | Təmiz nüsxədə `node check.js --release` və `node check.js` 382/382 keçdi. `node --test game-mount-evidence.test.js` 6/6 keçdi. B04 üç ±60 ms variantında 447/500 meydan addımı və 81 hərəkət verdi. B06 əsas pəncərədə 76/150 canlı, 40 hərəkət, 70 meydan addımı və 35,7251778321 s təmas verdi; erkən pəncərə 150/150-dir. Hərəkəti `B.step(s,0)` ilə sıfırlayan mənfi nüsxə sınaqları uğursuz oldu. | Canlı addım, meydanda olma, təmas və itki vaxtı ayrı ölçülməli, hərəkətsizlik və yerində titrəmə qəbul edilməməlidir. Test bunu təsdiqləyir. Lakin əsas B04/B06 pəncərələri əvvəlki tam qəbul hədəflərinə çatmadığı üçün QA-133/134 bağlanmır. |

**Açıq hökm.** Bu commit ölçmə keyfiyyətini artırır, oyun davranışını düzəltmir. QA-133 və QA-134 açıqdır. m0-night inteqrasiyası son game SHA-sına çatmayıb.

## Əvvəlki qəbul · 05:44 Bakı

**Yeni faktiki dəyişikliklər — m0-game d7a9dd23baeac9485738acb23a78dc959d8c934f və ceede1b91c1607536b52a148871c0120b06cf917.** Oxçu bütün sursatını bitirdikdən sonra yeni atış-xətti xəbərdarlığı yaranmır, əvvəlki qanuni müşahidə qalır. Enter və NumpadEnter menyuda eyni başlat/davam/yenidən başlat davranışına qoşulub.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-177 · GAME · bağlandı | Son nüsxədə node check.js --release və node check.js 376/376 keçdi. node --test ui-tests.js 90/90 keçdi. 8+0 və 7+1 ox ssenariləri, əvvəlki müşahidənin qorunması, həqiqi hökm və təkrar yoxlandı. Sursat-xəbər məntiqini əvvəlki vəziyyətə qaytaran mənfi nüsxə UI sınaqlarında uğursuz oldu. | Son oxdan sonra yeni atış xəbərdarlığı yaradılmamalı, əvvəl yaranmış qanuni müşahidə tarixçədə qalmalı və yekun statistikası dəyişməməlidir. Bu SHA-da sınaqlarla ödənir. |
| P2 · QA-178 · GAME · bağlandı | Eyni release/source 376/376 və UI 90/90 nəticələrində Enter və NumpadEnter üçün fokuslu düymə, repeat, pause, start, end və restart halları keçdi. NumpadEnter normallaşdırmasını çıxaran mənfi nüsxə 90 sınaqdan 2-ni uğursuz etdi, qaytarılmış kod 1. | Enter və NumpadEnter eyni menyu hərəkətlərini verməli, fokuslu düymənin standart davranışını pozmamalı, basılı repeat yeni döyüş açmamalıdır. Bu SHA-da DOM sınaqları ilə ödənir. |

**Açıq risk.** QA-133/134, qısa ekranlarda fiziki uzun mətn davranışı və m0-night inteqrasiyası açıq qalır.

## Əvvəlki qəbul · 05:41 Bakı

**Yeni faktiki dəyişikliklər — m0-game a69060e432c227e5d799e86ecb50f0c51ed04ca0 və 22129cebddbe8064d7f470b4c194a9ad560ceb1d.** Birinci commit ardıcıl varislərin hadisə vaxtını və icmal sırasını düzəldir. İkinci commit qısa ekranlarda yekun, hadisələr və təkrar düymələrini eyni görünən paneldə yerləşdirir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-175 · GAME · bağlandı | Təmiz son nüsxədə `node check.js --release` və `node check.js` 374/374 keçdi. Mənbə yığımından sonra `node --test ui-tests.js` 88/88 keçdi. Ardıcıl, eynianlı və ilk varisin sağ qaldığı itkilər, hadisə vaxtı, gizli rəqib varisi və icmal sırası yoxlandı. Komandir hadisələrini qəsdən yazmayan mənfi nüsxə UI sınaqlarından 1-ni uğursuz etdi, qaytarılmış kod 1. | Ardıcıl varis keçidləri həqiqi hadisə vaxtı ilə göstərilməli, aralıq varis uydurulmamalı, gizli rəqib varisi icmala düşməməli və müşahidə/əmr xronologiyası qorunmalıdır. Bu SHA-da sınaqlarla ödənir. |
| P2 · QA-176 · GAME · qismən təsdiqləndi | Eyni son nüsxədə 374/374 release/source və 88/88 UI keçdi. Sonuç/yenidən başlatma panelinin DOM və yığılma sınaqları keçdi. Fiziki brauzer screenshotu bu sessiyada alınmadı. | Kiçik üfüqi ekranlarda hökm, hadisələr və təkrar düymələri görünən sahədə qalmalı, şaquli ekran düzülüşü pozulmamalı, overflow olmamalıdır. Kod və deterministik sınaq bunu qismən təsdiqləyir, real piksel ölçümü açıqdır. |

**Açıq risk.** Fərqli şrift/miqyas və daha uzun mətnlə fiziki brauzer davranışı, qısa ekranlarda sürüşdürmə ehtiyacı, QA-133/134 və m0-night inteqrasiyası açıq qalır.

## Əvvəlki qəbul · 05:38 Bakı

**Yeni faktiki dəyişiklik — m0-game 619999ad2367bd69e34bcce7bccfae654946c61b.** Yeddi sətirlik döyüş icmalında ilk etibarlı kəşf və ondan sonra baş verən ilk real əmr dəyişikliyi qorunur. Eyni əmrin təkrarı dəyişiklik kimi sayılmır, yeni döyüşdə yaddaş sıfırlanır və fərziyyə əlavə edilmir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-174 · GAME · bağlandı | Təmiz nüsxədə `node check.js --release` 373/373 və `node check.js` 373/373 keçdi. Mənbə yığımından sonra `node --test ui-tests.js` 87/87 keçdi. İki döngə, kəşfsiz gediş, dəyişməyən əmr, 48 hadisəlik bufer, 4 gediş və 4 təkrar ssenarisi yoxlandı. Yaddaşı ləğv edib sadə `shift()` istifadə edən mənfi nüsxə 87 sınaqdan 2-ni uğursuz etdi, qaytarılmış kod 1. | İlk kəşf və ilk həqiqi əmr dəyişikliyi xronoloji ardıcıllıqla qalmalı, təkrar əmr dəyişiklik kimi ayrılmamalı, yeni döyüşdə əvvəlki icmal daşınmamalıdır. Bu SHA-da DOM və inteqrasiya sınaqları ilə ödənir. |

**Açıq risk.** Eyni addımda iki komandan itkisi zamanı aralıq varisin icmalda itməsi və qısa ekranlarda yekun düymələrinə sürüşdürmə ehtiyacı ayrıca həll edilməyib. QA-133/134 və m0-night inteqrasiyası açıqdır.

## Əvvəlki qəbul · 05:36 Bakı

**Yeni faktiki dəyişiklik — m0-game ce13d0ff5dfe585ac6f80ba46ac72135fdd77895.** Başlanğıc və fasilə ekranlarında sol/sağ klik, 1–4, Q/E, Tab, Space, Shift, M və Esc idarələri göstərilir. Qısa üfüqi ekranlarda panel iki sütuna keçir və əsas düymə görünən sahədə saxlanılır. Fasilə mətni istiqamətli müdafiəni izah edir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-173 · GAME · bağlandı | Təmiz nüsxədə `node check.js --release` 371/371 və `node check.js` 371/371 keçdi. Mənbə yığımından sonra `node --test ui-tests.js` 85/85 keçdi. Yeni idarəetmə sınağı bütün göstərişləri, dəstə əmri, xəritə və fasilə vəziyyətini yoxladı. Təlimat siyahısına saxta düymə əlavə edən mənfi nüsxə 85 sınaqdan 1-ni uğursuz etdi, qaytarılmış kod 1. | Başlanğıc və fasilə ekranında əsas klaviatura/siçan idarələri görünməli, fasilə istiqamətli müdafiəni izah etməli, qısa ekranlarda əsas düymə əlçatan qalmalıdır. Bu SHA-da deterministik DOM sınaqları ilə ödənir. |

**Sınaq sərhədi.** 1366×768, 568×320 və 320×568 görünüş iddiaları bu sessiyada fiziki brauzer screenshot ölçümü ilə yenidən təsdiqlənməyib. Sensor/touch dəstəyi də ölçülməyib. QA-133/134 və m0-night inteqrasiyası açıqdır.

## Əvvəlki qəbul · 05:34 Bakı

**Yeni faktiki dəyişiklik — m0-game d755e3915ba310127165accf011dde33f5f5e750.** Eyni məsafəli hədəf seçimində onluq yuvarlaqlaşdırma fərqi artıq sıra ID-sindən asılı nəticə yaratmır. Tie həddi xəritənin ±30 m diapazonuna uyğun `32 × Number.EPSILON` olaraq saxlanılıb və silah radiusunu böyütmür.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-172 · GAME · bağlandı | Təmiz nüsxədə `node check.js --release` 370/370 və `node check.js` 370/370 keçdi. `node --test game-rounding.test.js` 3/3 keçdi. Oyunçu/bot, tərs sıra, üç hədəf, 10⁻⁹ m fərq, başqa qat, açıq nişan və radiusdan kənar nümunələr yoxlandı. Tie həddini `0` edən mənfi nüsxə 3 sınaqdan 3-nü uğursuz etdi, qaytarılmış kod 1. | Eyni məsafəli hədəf seçimi roster sırasından asılı olmamalı, həqiqi minimum məsafə qorunmalı, başqa qat və radiusdan kənar vahid hədəf olmamalıdır. Tie toleransı atış məsafəsini genişləndirməməlidir. Bu SHA-da sınaqlarla ödənir. |

**Açıq risk.** Başlanğıc/fasilə menyularında istiqamətli hücum və müdafiə izahı, 568×320-də düymə yerləşimi, QA-133/134 və m0-night inteqrasiyası hələ açıqdır.

## Əvvəlki qəbul · 05:32 Bakı

**Yeni faktiki dəyişiklik — m0-game 5262c8ef9332392f3d00c97807eef7c0fa717324.** İki siçan düyməsindən biri buraxıldıqda basılı müdafiə saxlanılır, pointer capture yalnız eyni mouse göstəricisi və qalan düymə üçün bir dəfə bərpa olunur. Sağ klik istiqaməti əvvəlki sol klikdən üstün tutulur, həqiqi ləğv və fokus itkisi bərpa edilmir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-171 · GAME · bağlandı | Təmiz nüsxədə `node check.js --release` 367/367 və `node check.js` 367/367 keçdi. Mənbə yığımından sonra `node --test ui-tests.js` 84/84 keçdi. Sol/sağ düymə sırası, qalan düymə, cancel, yanlış pointer, qələm, capture xətası, blur və iki ekran ölçüsü ssenariləri keçdi. Pointer-capture bərpasını söndürən mənfi nüsxə 84 sınaqdan 1-ni uğursuz etdi, qaytarılmış kod 1. | Basılı müdafiə bir düymənin buraxılması ilə itirilməməli, bərpa yalnız eyni mouse pointer və qalan düyməyə aid olmalı, cancel/blur/başqa pointer hallarında müdaxilə etməməlidir. Bu SHA-da UI və deterministik sınaqlarla ödənir. |

**Açıq risk.** Başqa brauzerlərdə fiziki siçan davranışı ölçülməyib. Eyni məsafədə rəqib seçiminin yuvarlaqlaşdırma həssaslığı, QA-133/134 və m0-night inteqrasiyası açıq qalır.

## Əvvəlki qəbul · 05:30 Bakı

**Yeni faktiki dəyişiklik — m0-game ce8e1aea2d6991b357d286647ab1110f7696a472.** Uzun piy  

ida/süvari sıralarında təmas artıq yalnız bir istiqamətdə yayılmır. Aktiv təmas komponenti əvvəlcədən tam toplanır, 12 keçiddən sonra bərabər bölüşdürmə ilə basqı məhdudlaşdırılır, uzaq və ayrı qat qrupları qoşulmur.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-170 · GAME · bağlandı | Təmiz nüsxədə `node check.js --release` 365/365 və `node check.js` 365/365 keçdi. `node --test game-rider-crowd.test.js` 6/6 keçdi. 7 nəfərlik iki sıra, 11 canlı döyüşçü, divar və sahibsiz at, iki addım ölçüsü, tərs emal sırası və geriyə çıxış yoxlandı. 12 keçiddən sonrakı bərabər bölüşdürməni söndürən mənfi nüsxə 6 sınaqdan 1-ni uğursuz etdi, qaytarılmış kod 1. | Uzun sırada canlı bədənlər 10 sm həddini davamlı aşmamalı, emal sırası və at/divar qonşuluğu nəticəni dəyişməməli, ölü vahid son koordinatı ilə sıxlığı saxlamamalı, ayrı qat və uzaq qrup təsir etməməlidir. Bu SHA-da sınaqlarla ödənir. |

**Açıq risk.** Sağ müdafiədən əvvəl sol klik və iki düymənin qarışıq girişi ayrıca giriş riski kimi qalır. QA-133/134 və m0-night inteqrasiyasının bu son game SHA-sına keçirilməsi açıqdır.

## Əvvəlki qəbul · 05:28 Bakı

**Yeni faktiki dəyişiklik — m0-game e26c1f8b3d51736ea64c934eb7d9607d1efc8db6.** Qısa sağ klik artıq göstərilən dünya istiqamətini bir addımlıq müdafiəyə saxlayır. Xəritə və resize bucağı dəyişmir, ləğv edilmiş blok tətbiq olunmur, əvvəlki sol klik sağ klik istiqamətini əvəz etmir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-169 · GAME · bağlandı | Təmiz nüsxədə `node check.js --release` 363/363, sonra `node check.js` 363/363 keçdi. Mənbə yığımından sonra `node --test ui-tests.js` 82/82 keçdi. A01/A05, ön/arxa, xəritə, resize, uzun basma və ləğv olmaqla 20 yeni vəziyyət keçdi. Sağ klik istiqamətini silən mənfi nüsxə 82 sınaqdan 3-ni uğursuz etdi, qaytarılmış kod 1. | Qısa sağ klik göstərilən tərəfdən gələn zərbəni bloklamalı, arxa tərəfi açıq saxlamalı, xəritə/resize ilə dönməməli və ləğvdə blok yaratmamalıdır. Bu SHA-da deterministik UI sınaqları ilə ödənir. |

**Açıq risk.** GAME.md-də yeddi nəfərlik uzun sırada təmas emal sırasının 10 sm həddini aşa bilməsi qeyd olunur. Bu sessiyada həmin risk ayrıca yenidən ölçülməyib. QA-133/134 və m0-night inteqrasiyasının bu son game SHA-sına keçirilməsi də açıqdır.

## Əvvəlki qəbul · 05:25 Bakı

**Yeni faktiki dəyişikliklər — m0-game 97698b590ea253211b5a0e7724b21d36b0c8e9cb və 85178dee8da6ce36beb8bda47daaf79d687707b6.** Birinci commit ayrı döyüşçü sıralarının itələnməsini təcrid edir və süvari sıxlığını azaldır. İkinci commit bir addımdan qısa klikdə yay, qılınc və boş oxçunun dünya istiqamətini xəritə/ölçü dəyişikliyindən qoruyur.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-168 · GAME · bağlandı | Təmiz m0-game nüsxəsində `node check.js --release` 362/362 və `node check.js` 362/362 keçdi. `node --test game-crowd-isolation.test.js game-rider-crowd.test.js` 5/5, `node --test game-horse-push.test.js game-horse-live-push.test.js` 2/2 keçdi. Mənbə yığımından sonra `node --test ui-tests.js` 81/81 keçdi. Qısa klik bucağını silən mənfi nüsxə 81 sınaqdan 2-ni uğursuz etdi, qaytarılmış kod 1. | Ayrı sıralardakı sıxlıq son hökmü və meydan vaxtını dəyişməməli, başqa qatdakı və uzaq sıxlıq təsir etməməli, qısa klikdən sonra silah istiqaməti xəritə/resize ilə dönməməlidir. Bu SHA-da sınaqlarla ödənir. |

**Açıq risk.** GAME.md-də sağ kliklə qısa blok zamanı seçilən tərəfə çevrilməmə riski qeyd olunur. Bu sessiyada həmin risk ayrıca müstəqil ölçülməyib və bağlanmayıb. QA-133/134 də açıqdır. m0-night son yoxlanmış SHA `dab058ac26b9cb49c60877b90de00f259ecb3697` olaraq qalır, bu iki m0-game commitini hələ ehtiva etmir.

## Əvvəlki qəbul · 05:22 Bakı

**Yeni faktiki dəyişikliklər — m0-game 77824fcfc00a98c0b07e13df8d25ca5d0c03d346 və 1c74e59c2e951a3368d9d5961df571aa98001c1e.** Birinci commit təkan zamanı bütün aralıq trayektoriyanı sahibsiz atın dairəsinə qarşı yoxlayır. İkinci commit iki kadr arasındakı qısa siçan klikinin dünya bucağını xəritə və ölçü dəyişikliyindən sonra da saxlayır.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-166 · GAME · bağlandı | Təmiz m0-game nüsxəsində `node check.js --release` 355/355 və `node check.js` 355/355 keçdi. `node --test game-horse-push.test.js game-horse-live-push.test.js` 2/2 keçdi. İkinci yol yoxlamasını qəsdən `true` edən mənfi nüsxə 2 sınaqdan 1-ni uğursuz etdi, qaytarılmış kod 1. | Təkanla birləşən addımın heç bir aralıq nöqtəsi sahibsiz atın dairəsini kəsməməli, həqiqi toxunma və atın düşməsi zamanı qanuni çıxış qorunmalıdır. Bu SHA-da həndəsə sınaqları ilə ödənir. |
| P2 · QA-167 · GAME · bağlandı | Təmiz m0-game nüsxəsində `node check.js --release` və `node check.js` 356/356 keçdi. Mənbə yığımından sonra `node --test ui-tests.js` 80/80 keçdi. 19/20/21/40 ms gecikmə, xəritə, ölçü dəyişikliyi, fokus və keçid ssenariləri təkrarlandı. `aim:clickAim` yolunu çıxaran mənfi nüsxə 80 sınaqdan 1-ni uğursuz etdi, qaytarılmış kod 1. | İki kadr arasındakı qısa klik buraxılış anının dünya bucağını saxlamalı, xəritə/resize köhnə pikseli yeni görünüşdə yenidən şərh etməməli, növbəti klaviatura addımı köhnə nişanı daşımamalıdır. Bu SHA-da ödənir. |

**İnteqrasiya vəziyyəti.** m0-night son yoxlanmış SHA `dab058ac26b9cb49c60877b90de00f259ecb3697` olaraq qalıb və bu iki son m0-game commitini hələ ehtiva etmir. Buna görə onlar üçün m0-night inteqrasiya nəticəsi iddia edilmir. Son m0-night sübutu QA-165-dəki 523/523-dür.

**Açıq hökmlər.** Yeni faktiki qüsur tapılmadı. GAME.md-də qeyd olunan sıxlıq izolyasiyası PM açıq geriləməsi ayrıca saxlanılır. QA-133-də B04 əsas pəncərəsi 447/500, QA-134-də B06 əsas pəncərəsi 63/150 olaraq açıq qalır. Real Windows, RTX 3050 Ti, tam 3D renderer və insan oynanışı hələ ölçülməyib.

## Əvvəlki qəbul · 05:20 Bakı

**Yeni faktiki dəyişikliklər — m0-game 2cb2aaf589aead2359d3c36e3635d8ca0f3b2936 və m0-night dab058ac26b9cb49c60877b90de00f259ecb3697.** m0-game Space və siçanın eyni yay gərməsində buraxılış sırasını sabitləşdirir, son siçan istiqamətini 20 ms addımına qədər qoruyur və xəritə, fasilə, keçid, fokus itkisi və ləğvdə köhnə nişanı silir. m0-night bu dəyişikliyi inteqrasiyaya daxil edir, əlavə kod dəyişmir, QA/DAVAM təhvil qeydi yenilənir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-164 · GAME · bağlandı | Təmiz m0-game nüsxəsində əvvəl `node check.js --release` 349/349, sonra `node check.js` 349/349 keçdi. Mənbə yığımından sonra `node --test ui-tests.js` 79/79 və `node --test game-*.test.js` 150/150 keçdi. Yeni 24 istiqamət/sıra/variant ssenarisi və 5 ləğv-davam halı keçdi. `mouse.releaseAim??u.dir` qəsdən `u.dir` ilə əvəz edilən mənfi nüsxə 79 sınaqdan 2-ni uğursuz etdi, qaytarılmış kod 1. | Space və siçan bir gərmədə qarışıq buraxıldıqda nəticə buraxılış sırasından asılı olmamalı, seçilmiş son istiqamət saxlanmalı, keçid/fasilə/ləğv köhnə nişanı daşımamalıdır. Bu SHA-da ödənir. |
| P2 · QA-165 · NIGHT · bağlandı | Təmiz m0-night nüsxəsində əvvəl `node check.js --release`, sonra `node check.js` 523/523 və 523/523 keçdi. HTML SHA-256 `6bc11136ed44566df7292d7deb6842327f42ab7b1cc8ef46b47d71640c00d9a9`. Ayrı QA reqressiyası `node --test qa-*.test.js` 129/129, oyun reqressiyası `node --test game-*.test.js` 127/127 keçdi. | İnteqrasiya qolu son yay mexanikasını itirmədən release/source yoxlamalarını sıfır buraxılanla keçməli, yığılmış HTML SHA-sı təhvil qeydindəki SHA ilə eyni olmalıdır. Bu SHA-da ödənir. |

**Açıq hökmlər.** Yeni faktiki qüsur tapılmadı. QA-133-də B04 əsas pəncərəsi 447/500, QA-134-də B06 əsas pəncərəsi 63/150 olaraq açıq qalır. Real Windows, RTX 3050 Ti, tam 3D renderer və insan oynanışı hələ ölçülməyib. Bu sınaqlar onları keçirilmiş hesab etmir.

## Əvvəlki qəbul · 05:17 Bakı

**Yeni faktiki dəyişikliklər — m0-game 0bf92ccb3804012b802cbbfd4de1555e61eebd43 və m0-night 61b05fe34fdbc27f3a65e9a5a9c2476c5dba49d8.** m0-game-də dəstə seçiminin paneli ilə əmrin real alıcıları eyni `Battle.recipients` qaydasına keçirilib. Seçim artıq əmr yaratmır, Saxla/İrəli bölgüsü, itki sonrası saylar və `aria-pressed` vəziyyəti yenilənir. m0-night bu düzəlişi 521 sınaqlı inteqrasiyaya yığıb.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-162 · GAME · bağlandı | Təmiz m0-game nüsxəsində əvvəl `node check.js --release` 347/347, sonra `node check.js` 347/347 keçdi. Mənbə yığımından sonra `node --test ui-tests.js` 77/77, `node --test game-*.test.js` 150/150 keçdi. Yeni klik/rəqəm, qarışıq Saxla/İrəli, varis, boş dəstə, son döyüşçü və restart ssenariləri keçdi. `Battle.recipients`-də komandiri alıcıya qatan mənfi nüsxə 76/77 UI sınağında uğursuz oldu, qaytarılmış kod 1. | Panelin göstərdiyi alıcılar əmrin tətbiq etdiyi alıcılarla eyni olmalı, dəstə seçimi yan təsirsiz qalmalı, itki və varislikdən sonra saylar yenilənməli, boş dəstə düymələri söndürülməlidir. Bu SHA-da deterministik və UI sınaqları ilə ödənir. |
| P2 · QA-163 · NIGHT · bağlandı | Təmiz m0-night nüsxəsində əvvəl `node check.js --release`, sonra `node check.js` 521/521 və 521/521 keçdi. HTML SHA-256 `d3e51293242ac72fb7bdabfa102604573b064efe143349d727066c280c3305b4`. Ayrı QA reqressiyası `node --test qa-*.test.js` 129/129, oyun reqressiyası `node --test game-*.test.js` 127/127 keçdi. | İnteqrasiya qolu son GAME dəyişikliklərini itirmədən release/source yoxlamalarını sıfır buraxılanla keçməli və təhvil SHA-sı faktiki yığımla uyğun olmalıdır. Bu SHA-da ödənir. |

**Açıq hökmlər.** Yeni faktiki qüsur tapılmadı. QA-133-də B04 əsas pəncərəsi 447/500, QA-134-də B06 əsas pəncərəsi 63/150 olaraq açıq qalır. Real Windows, RTX 3050 Ti, tam 3D renderer və insan oynanışı hələ ölçülməyib. Bu sınaqlar onları keçirilmiş hesab etmir.

## Əvvəlki qəbul · 05:14 Bakı

**Yeni faktiki dəyişikliklər — m0-game 551fd1c0ec983de3b004c1e356fd81f6efb400cc və m0-night 99a4e35d25ce0964132335c809bec010b31c8ee6.** m0-game-də A03/A05 itkisi və oxsuz oxçu zamanı köhnə atış-maneə xəbəri artıq növbəti taktiki göstərişi örtmür. m0-night yalnız DAVAM.md-də əvvəlki HTML SHA-nı düzəldir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-160 · GAME · bağlandı | Təmiz m0-game nüsxəsində əvvəl `node check.js --release` 345/345, sonra `node check.js` 345/345, `node --test ui-tests.js` 75/75 keçdi. Yeni ssenari Açıq yol və Dar döngədə A03, A05 və sursatın bitməsi üçün 6 halda 16/16, nişan 16/16, sursat 8/8 nəticə verdi. Gizli B03 itkisi köhnə xəbər mətnini dəyişmədi. Düzəliş sətrini `const relevant=true` ilə qəsdən pozan mənfi nəzarət `node --test ui-tests.js` üçün uğursuz oldu, qaytarılmış kod 1. | Ölmüş və ya gizli vahid əvvəlki maneə xəbərini canlı taktiki göstəriş kimi saxlamamalıdır, oxsuz oxçu yaxın döyüş göstərişi almalıdır, gizli itki görünən mətnə təsir etməməlidir. Bu SHA-da deterministik və DOM sınaqları ilə ödənir. |
| P3 · QA-161 · NIGHT · bağlandı | Təmiz m0-night nüsxəsində əvvəl `node check.js --release`, sonra `node check.js` 519/519 və 519/519 keçdi. HTML SHA-256 `2370be8aa9d1f20da70701973983e786a0bb49b41cbad395a92e28b53bd45584`. Ayrı mənbə yığımı `node --test '*.test.js'` 352/352, QA reqressiyası `node --test qa-*.test.js` 129/129, oyun qrupu `node --test game-*.test.js` 127/127 keçdi. | DAVAM.md-də göstərilən HTML SHA faktiki yığımla eyni olmalı və inteqrasiya qolu release/source yoxlamalarını sıfır buraxılanla keçməlidir. Bu SHA-da ödənir. |

**Açıq hökmlər.** Yeni faktiki qüsur tapılmadı. QA-133-də B04 əsas pəncərəsi 447/500, QA-134-də B06 əsas pəncərəsi 63/150 olaraq açıq qalır. Real Windows, RTX 3050 Ti, tam 3D renderer və insan oynanışı hələ ölçülməyib. Bu sınaqlar onları keçirilmiş hesab etmir.

## Əvvəlki qəbul · 04:37 Bakı

**Yeni faktiki dəyişiklik — m0-game 20422c4a3cd7cb94e7bb050378a5b1ab6cd112ff.** Commit maili divar küncünü kəsən diaqonal addımı rədd edir və düz qapı yanaşmasında ilk maneəyə qədər hərəkəti saxlayır. Təmiz m0-game nüsxəsində node check.js --release 288/288, node check.js 288/288 və node --test game-wall-stop.test.js game-wall-sweep.test.js 13/13 keçdi. Divar süpürmə yoxlamasını qəsdən boşaldan mənfi nəzarət 2 test uğursuzluğu verdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-159 · GAME · bağlandı | D1–D3 küncləri, Q1 keçid boşluğu, 4 addım ölçüsü, at itkisi, blok, 7 məsafə və 4 vaxt nöqtəsi yoxlandı. Ox təması divar sərhədində düzgün vaxtda qaldı, qılınc artıq məsafədən dəymədi, erkən dayanma və divara batma təkrar olunmadı. | Qanuni xətt divarın küncünü kəsməməli, toxunma sərbəst qalmalı, divar qarşısında dayanma ilk maneədə olmalı və nəticə addım ölçüsündən asılı qalmamalıdır. Şərt bu SHA-da ödənir. |

**Sınaq sərhədi.** Deterministik Battle.js həndəsə sınaqları keçirilib. Real Canvas, Windows, RTX 3050 Ti və fiziki insan oynanışı ölçülməyib.

## Əvvəlki qəbul · 04:36 Bakı

**Yeni faktiki dəyişiklik — m0-game 56ef20a3f7107664b80e2979f2efea71ef944599.** Commit oxçu gərilərkən nişan xəttindəki ilk görünən dostu, rəqibi və divarı göstərir, köhnə müşahidə xəbərini cari nişanla qarışdırmır. Təmiz m0-game nüsxəsində node check.js --release 275/275, node check.js 275/275 və node --test ui-tests.js 62/62 keçdi. aimClue nəticəsini qəsdən həmişə “Hədəf görünmür” edən mənfi nəzarət 1 test uğursuzluğu verdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-158 · GAME · bağlandı | Açıq yol və Dar döngədə A03, A06, divar, rəqib, görünməyən hədəf, başqa qat və itki ssenariləri yoxlandı. Atış və ləğvdən sonra əvvəlki nişan və gərilmə faizi aralıq kadrda qalmadı. | Cari görünən ilk maneə düzgün rəng və mətnlə göstərilməli, gələcək nəticə proqnozlaşdırılmamalı, gizli və ya ölü hədəf göstərilməməlidir. Şərt bu SHA-da ödənir. |

**Sınaq sərhədi.** DOM və deterministik UI simulyasiyası keçirilib. Real brauzer piksel müqayisəsi, Windows və RTX 3050 Ti performansı ölçülməyib.

## Əvvəlki qəbul · 04:34 Bakı

**Yeni faktiki dəyişiklik — m0-night 7da8624120dc2ef08a44a7d137bc08d90800dfa4.** İnteqrasiya qolu game-live-mount.test.js canlı hərəkət sınağını və son təhvil qeydlərini əlavə edir. Təmiz nüsxədə node check.js --release 457/457, node check.js 457/457 və node --test game-live-mount.test.js 8/8 keçdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-157 · NIGHT · qismən təsdiqləndi | B04 və B06 üçün canlılıq, sürət, at yaxınlığı, kəskin dönüş, meydan girişi və 500/150 addımlıq pəncərələr inteqrasiyada da keçdi. Əsas B04 447/500, B06 əsas pəncərə 63/150, erkən pəncərə 150/150 verdi. | QA-133 və QA-134 əsas döyüş ssenarisində tam qəbul meyarını keçməlidir. Bu commit testin inteqrasiyaya daxil olmasını təsdiqləyir, açıq qüsurları bağlamır. |

**Sınaq sərhədi.** Deterministik canlı simulyasiya keçirilib. Real Windows, RTX 3050 Ti, tam 3D və insan oynanışı ölçülməyib.

## Əvvəlki qəbul · 04:33 Bakı

**Yeni faktiki dəyişiklik — m0-game f2b38d616b891304698984b4cba2501808876b81.** Commit QA-133 və QA-134 üçün canlı hərəkət ölçümü əlavə edir. Təmiz m0-game nüsxəsində node check.js --release 272/272, node check.js 272/272 və node --test game-live-mount.test.js 8/8 keçdi. Əmr tətbiqini qəsdən yalnız hold-a çevirən mənfi nəzarət bütün 8 canlı sınağı uğursuz etdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-133 · GAME · açıq, qismən sübut | B04 üçün üç vaxt sürüşməsi ilə 500 addımlıq pəncərə 447/500 meydanda qaldı. İlkin maneələri təcrid edən tam canlı sınaq keçdi, amma əsas döyüşdə at itkisi və sonrakı qarşılaşma pəncərəni kəsir. Bu commit klassik əsas ssenarini tam qəbul etmir. | Əsas klassik ssenaridə piyada canlı qalmalı və 500 addımlıq pəncərənin hamısında maneədən yan keçməlidir. |
| P1 · QA-134 · GAME · açıq, qismən sübut | B06 üçün 60 ms erkən pəncərə 150/150, əsas pəncərə 63/150, gec pəncərə 123/150 verdi. Ayrı təcrid edilmiş maneə sınağında 133/150 keçdi. Əsas döyüşdə at itkisi və döyüş nəticəsi ölçməyi qısaldır. | Ehtiyat süvari əsas canlı döyüş pəncərəsində atların yanından dayanmadan və kəskin titrəmədən keçməlidir. |
| P3 · QA-155 · GAME · test qoruması təsdiqləndi | `game-live-mount.test.js` ilkin yürüşü, canlılıq, sürət həddi, at yaxınlığı, meydan girişi və 500/150 addımlıq pəncərələri yoxlayır. Mənfi nəzarət əmr tətbiqini `hold` etdikdə 8/8 uğursuz oldu. | Testlər real hərəkət dayanmasını və yalnış keçidi tutmalıdır. Şərt bu SHA-da ödənir, amma QA-133/134 qəbul meyarları hələ açıqdır. |

**Yeni faktiki dəyişiklik — m0-night 2bfb3611cc0291be255366ccce0d899f8cf12405.** Yalnız DAVAM.md və QA.md-də son QA təhvil qeydləri yenilənib. Bu commit üçün kod dəyişikliyi yoxdur. Əvvəlki m0-night mənbə yoxlaması qüvvədədir.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P3 · QA-156 · NIGHT · sənədləşmə təsdiqləndi | Təhvil başlıqları və son açıq QA-133/134 vəziyyəti sənəddə saxlanılıb. Kod dəyişmədiyi üçün yeni release nəticəsi əvvəlki 449/449 ilə eynidir. | Sənəd son branch başlıqlarını və açıq qəbul meyarlarını düzgün göstərməlidir. |

## Əvvəlki qəbul · 04:27 Bakı

**Yeni faktiki dəyişiklik — m0-game d62fdac0781708f861eb7d3e9ac5237ab266a0da.** Commit oxçunun növbəti atışına qalan vaxtı geniş və yığcam ekranda göstərir. Təmiz m0-game nüsxəsində node check.js --release 262/262, node check.js 262/262 və node --test ui-tests.js 57/57 keçdi. Gözləmə göstəricisini müvəqqəti söndürən mənfi nəzarət 1 test uğursuzluğu verdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-153 · GAME · bağlandı | 1366×768, 1030×768, 1031×620, 320×568 və 568×320 ölçülərində atışdan sonra 0,86 s, 0,42 s, 0,02 s və sərhəd sonrası gərilmə yoxlandı. Blok, idarə keçidi və boş oxqabı məlumatı bir-birini örtmədi. | Növbəti atışın qalan vaxtı doğru ekranda görünməli, 860 ms sərhədində silinməli, blok və gərilmə göstəricilərini pozmamalıdır. Şərt bu SHA-da ödənir. |

**Yeni faktiki dəyişiklik — m0-night bd3a86e9cc7c79e381f33d4b9fa8ccec216d32ba.** Yalnız DAVAM.md-də 439/439 inteqrasiya yığımının HTML SHA-sı düzəldilib. Təmiz nüsxədə node check.js --release 439/439 keçdi. Mənbə kodu dəyişmədiyi üçün əvvəlki ea570abb test nəticələri qüvvədə saxlanılıb.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P3 · QA-154 · NIGHT · bağlandı | Sənəddəki HTML SHA ilə təmiz release yığımı arasındakı uyğunsuzluq aradan qaldırılıb. `node check.js --release` 439/439 və 0 buraxılan verdi. | DAVAM.md-dəki SHA həmin yığımın faktiki SHA-sı ilə eyni olmalıdır. Şərt bu SHA-da ödənir. |

**Sınaq sərhədi.** UI və release yoxlamaları deterministik mühitdə keçirilib. Real Windows, RTX 3050 Ti, fiziki ekran və tam 3D performansı ölçülməyib.

## Əvvəlki qəbul · 04:24 Bakı

**Yeni faktiki dəyişiklik — m0-night 6b3ad7e5b3bda3b8f96709745f8a3ab6c81e7fb9.** İnteqrasiya qolu game-facing.test.js və yekun təhvil qeydlərini əlavə edir. Təmiz nüsxədə node check.js --release 436/436, node check.js 436/436 və node --test game-facing.test.js 3/3 keçdi. Zərbə və ox istiqaməti qorumasını müvəqqəti çıxaran mənfi nəzarət 3 test uğursuzluğu verdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-152 · NIGHT · inteqrasiya təsdiqləndi | Qılınc zərbəsindən sonra ani əks nişan, zərbə zamanı hərəkət və idarə keçidi, buraxılmış oxun istiqaməti təkrarlandı. Release və mənbə dəstləri eyni 436 nəticəsini verdi. | Zərbə və buraxılmış ox animasiyası ilkin istiqaməti saxlamalı, yeni nişan yalnız animasiya bitəndən sonra qəbul edilməlidir. Şərt bu SHA-da ödənir. |
| P1/P2 · QA-133 və QA-134 · açıq | Bu inteqrasiya commitinin istiqamət dəyişiklikləri piyadanın klassik at ilişməsini və süvarinin dar döngə titrəməsini ayrıca qəbul etmir. Əvvəlki qəbul meyarları açıq qalır. | Hər iki konkret ssenari ayrıca hərəkət və zaman sabitliyi testi ilə bağlanmalıdır. |

**Sınaq sərhədi.** Node, Canvas və deterministik DOM testləri keçirilib. Real Windows, RTX 3050 Ti, tam 3D renderer və fiziki insan oynanışı ölçülməyib.

## Əvvəlki qəbul · 04:23 Bakı

**Yeni faktiki dəyişiklik — m0-game 308d5f179c433b63ca07975b8d80341cea52d6a3.** Commit meydan sərhədində üzən nöqtə fərqini eyni qaydaya salır və uzaq oxun 30 saniyəlik nəzarəti sıfırlamasının qarşısını alır. Təmiz m0-game nüsxəsində node check.js --release 257/257, node check.js 257/257 və node --test game-guard-stop.test.js 3/3 keçdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-151 · GAME · bağlandı | 640 hərəkət və at, daş, ox, sipər ssenarisi, 4 meydan kənarı, künclər, 1e-6 və 1e-8 hədləri, 20/10/5/1 ms addımlar yoxlandı. Uzaq ox meydanın kənarında dayanan komandirin 29,99 saniyəlik nəzarətini sıfırlamadı. Sərhəd normallaşdırmasını müvəqqəti çıxaran mənfi nəzarət 3 test uğursuzluğu verdi. | Eyni sərhəd qaydası hərəkət və meydan qərarında istifadə edilməli, uzaq ox nəzarəti kəsməməli, kənar və künc testləri addım ölçüsündən asılı qalmamalıdır. Şərt bu SHA-da ödənir. |

**Sınaq sərhədi.** Deterministik Battle.js sınaqları keçirilib. Real Canvas, Windows, RTX 3050 Ti və fiziki insan oynanışı ayrıca açıq qalır.

## Əvvəlki qəbul · 04:21 Bakı

**Yeni faktiki dəyişiklik — m0-night 03ba4640d0c4cbacc6e0910f93a621519a96016f.** Bu inteqrasiya commitində dörd rolun mənbələri, tarix faylları, 54 test faylı və yığılmış HTML birlikdədir. Təmiz nüsxədə əvvəl node check.js --release 433/433, sonra node check.js 433/433 keçdi. Ayrı node --test *.test.js əmri 290/290 keçdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-149 · NIGHT · inteqrasiya təsdiqləndi | `m0-night@03ba4640` təmiz nüsxəsində mənbə yığımı, release müqayisəsi, AI, tarix, oyun və dünya testləri keçdi. `world-aim.test.js` 4/4 keçdi. `world.js` içində uçan oxun çəkiliş çağırışını müvəqqəti silən mənfi nəzarət həmin testdə uğursuz oldu. | Release və mənbə yığımı eyni nəticəni verməli, bütün inteqrasiya testləri keçməli, əsas vizual düzəlişlər mənfi nəzarətdə tutulmalıdır. Şərt bu SHA-da ödənir. |
| P1/P2 · QA-133 və QA-134 · açıq | İnteqrasiya dəsti keçsə də əvvəlki QA qeydlərində klassik piyadanın at arxasında ilişməsi və süvarinin dar döngədə titrəməsi üçün qəbul meyarı ayrıca açıq saxlanılıb. Bu commit həmin iki konkret qəbul şərtini ayrıca bağlamır. | Hər iki əvvəlki ssenarinin ayrıca reproduksiya testi insan hərəkətini dayandırmadan keçməlidir. |

**Sınaq sərhədi.** Node, Canvas və deterministik DOM yoxlamaları keçirilib. Real Windows, RTX 3050 Ti, tam 3D renderer və fiziki insan oynanışı ölçülməyib.

## Əvvəlki qəbul · 04:11 Bakı

**Yeni faktiki dəyişiklik — m0-game 5e58ba6fda36c14ef1772d32dd4cc2961c799469.** Commit ani dönüş zamanı zərbə və buraxılmış oxun istiqamətini animasiya tamamlanana qədər qoruyur. Təmiz m0-game nüsxəsində node check.js --release 237/237, node check.js 237/237 və node --test game-facing.test.js 3/3 keçdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-148 · GAME · bağlandı | Qılınc təmasından sonra əks istiqamətə ani nişan, zərbə zamanı hərəkət və idarə keçidi, yaydan çıxan oxun istiqaməti yoxlandı. Hücum davamında istiqamət dəyişmədi, animasiya bitəndən sonra yeni nişan qəbul edildi. Qoruma şərtini müvəqqəti silən mənfi nəzarət 3 test uğursuzluğu verdi. | Zərbənin 240 ms və ox buraxılışının 220 ms davamında ilkin istiqamət saxlanmalı, hərəkət və idarə keçidi işləməli, animasiyadan sonra yeni istiqamət qəbul edilməlidir. Şərt bu SHA-da ödənir. |

**Sınaq sərhədi.** Battle.js istiqamət sınaqları keçirilib. Real Canvas piksel müqayisəsi, fərqli FPS, Windows və RTX 3050 Ti performansı ölçülməyib.

## Əvvəlki qəbul · 04:09 Bakı

**Yeni faktiki dəyişiklik — m0-game bd004c2d6560857eff852948bfd6f7f2013316e1.** Commit panel göstəricilərini göstərilən döyüş anı ilə uyğunlaşdırır. Təmiz m0-game nüsxəsində node check.js --release 234/234, node check.js 234/234 və node --test ui-tests.js 49/49 keçdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-147 · GAME · bağlandı | Piyada və süvari ilə meydanın giriş-çıxışı, saatın 06:00-dan 05:59-a keçidi, görünən rəqib sayının 0-dan 1-ə və yenidən 0-a dəyişməsi, can zolağının 75% olması yoxlandı. HUD yeniləməsini müvəqqəti söndürən mənfi nəzarət ui-tests.js-də 1 uğursuzluq verdi. | Meydan, saat, görünən rəqib sayı, can və idarə ID-si eyni simulyasiya kadrını göstərməlidir. Şərt bu SHA-da ödənir. |

**Sınaq sərhədi.** DOM və Node simulyasiyası keçirilib. Real FPS, fiziki ekran ölçüləri, Windows və RTX 3050 Ti performansı ölçülməyib.

## Əvvəlki qəbul · 04:07 Bakı

**Yeni faktiki dəyişiklik — m0-game d33479bf0ab1b4320902b1c77ffb2150cc903481.** Commit oxçunun gərilmə faizini hər kadrda yeniləyir və yığcam ekranda sursat göstəricisinin yanında saxlayır. Təmiz m0-game nüsxəsində node check.js --release 232/232, node check.js 232/232 və node --test ui-tests.js 47/47 keçdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P2 · QA-146 · GAME · bağlandı | 1366×768, 800×600 və 320×568 ölçülərində ilk addım, 240 ms, tam gərilmə, atış və blok sınaqdan keçirildi. Geniş və yığcam görünüşdə faiz doğru kadrda göstərildi, atış və blokda silindi, ox sayı 7 oldu. Kadr yeniləməsini müvəqqəti söndürən mənfi nəzarət ui-tests.js-də 1 uğursuzluq verdi. | Üç ekran ölçüsündə gərilmə faizi 2/24/100% kimi düzgün görünsün, atış və blokda faiz gizlənsin, sursat uçotu dəyişməsin. Şərt bu SHA-da ödənir. |

**Sınaq sərhədi.** DOM ölçü simulyasiyası keçirilib. Real brauzer ekranı, font ölçüsü, Windows və RTX 3050 Ti performansı ölçülməyib.

## Əvvəlki qəbul · 04:06 Bakı

**Yeni faktiki dəyişiklik — m0-game 919782d3c259644b801a593c924239e1a29952d3.** Commit itkilərdən sonra idarə panelində artıq mümkün olmayan keçid və əmr göstərişlərini gizlədir. Təmiz m0-game nüsxəsində node check.js --release 231/231, node check.js 231/231 və node --test ui-tests.js 46/46 keçdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-145 · GAME · bağlandı | Bütün piyada və atlıların itirilməsi, oxçunun komandirə çevrilməsi və son oxçunun atışı yoxlandı. Ölü oxçuya keçid, itirilmiş süvariyə əmr tövsiyəsi göstərilmədi. Son oxçu bir ox atdı. swap məhdudiyyətini müvəqqəti çıxaran mənfi nəzarət ui-tests.js-də 1 uğursuzluq verdi. | Mümkün olmayan keçid və əmr düymələri deaktiv olmalı, son canlı oxçuya uyğun yay və əmr göstərişi qalmalı, real idarə əmri bir dəfə işləməlidir. Şərt bu SHA-da ödənir. |

**Sınaq sərhədi.** DOM və Node testləri keçirilib. Real ekran oxunaqlılığı, fiziki klaviatura, Windows və RTX 3050 Ti performansı ölçülməyib.

## Əvvəlki qəbul · 04:04 Bakı

**Yeni faktiki dəyişiklik — m0-game fed348870acbafa5ed3852b8084ded6419260255.** Bu commit game-horse-sweep.test.js-ə sıx həndəsə sınağı əlavə edir və GAME.md-də təkrar qaydasını sənədləşdirir. Təmiz m0-game nüsxəsində node check.js --release 229/229, node check.js 229/229 və node --test game-horse-sweep.test.js --dense 7/7 keçdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P3 · QA-144 · GAME · bağlandı | Ayaq və atlı hərəkət, sağ və sol güzgü, 7 istiqamət, 9 təmas bucağı, 7 təmas vaxtı və 20/5/1 ms addımlar sıx sınaqda yoxlandı. Yeni yol düzəlişini müvəqqəti söndürən mənfi nəzarət 2 test uğursuzluğu verdi. | Sıx həndəsə sınağı 7/7 keçməli, addım ölçüsü nəticəni dəyişməməli və yol atın içindən keçməməlidir. Şərt bu SHA-da ödənir. |

**Sınaq sərhədi.** Bu, müstəqil Battle.js həndəsə sınağıdır. Real 3D renderer, Windows klaviaturası və RTX 3050 Ti performansı ölçülməyib.

## Əvvəlki qəbul · 04:03 Bakı

**Yeni faktiki dəyişiklik — m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408.** Bu commit AI.md-də QA-139 ölçmə intervalını düzəldir və QA-140 üzrə qolun öz nəticəsini yerli inteqrasiya nəticəsindən ayırır. Təmiz m0-ai nüsxəsində node check.js --release 175/175, node check.js 175/175 və node --test ai-history.test.js 2/2 keçdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P3 · QA-140 · AI · bağlandı | Əvvəlki qeyddə 354/354 və 16/21 nəticələri m0-ai qolunda təkrar edilə bilmirdi. Yeni §13 m0-ai üçün 175/175 nəticəsini ayrıca göstərir, yerli inteqrasiya nəticəsini ayrıca izah edir və hədəf sınağı faylları yoxdursa testin çıxış kodu 1 verməsi üçün fayl varlığı və sıfır-test qoruması əlavə edir. Təmiz branch-də mövcud check.js nəticəsi 175/175, tarix mənfi nəzarəti 2/2-dir. | Branch və inteqrasiya nəticələri ayrı göstərilməli, hər nəticə öz SHA-sı ilə təkrar edilə bilməli, çatışmayan test faylları uğurlu sıfır-test nəticəsi verməməlidir. Şərt bu SHA-da sənədləşmə baxımından ödənir. |

**Sınaq sərhədi.** Bu commit əsasən sənədləşmədir. Tarix redaktorunun təsdiqi, tam 3D, real Windows və RTX 3050 Ti performansı açıq qalır.

## Əvvəlki qəbul · 04:02 Bakı

**Yeni faktiki dəyişiklik — m0-game 797765cec5b85f7aa82b3eb47e834001931c42bd.** Commit maili hərəkətdə atın sərhədini və xətt üzrə ilk toxunma nöqtəsini hesablayır. Təmiz m0-game nüsxəsində node check.js --release və node check.js ayrı-ayrılıqda 228/228 keçdi. Yeni game-horse-sweep.test.js 6/6 keçdi, 0 buraxılan.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-142 · GAME · bağlandı | Sağ və sol güzgü ssenarilərində 20, 5 və 1 ms addımlar yoxlandı. Maili yol meydan sərhədinə atdan əvvəl çatdıqda, atla təmasdan yayınanda və ayrı qatdakı atda nəticələr sabit qaldı. Yeni yol alqoritmini müvəqqəti söndürən mənfi nəzarət game-horse-sweep.test.js-də 1 uğursuzluq verdi. | 6 həndəsə ssenarisi hər iki istiqamətdə və üç zaman addımında keçməli, atın daxilindən keçid olmamalı, sərhəd qərarı addım ölçüsündən asılı qalmamalıdır. Şərt bu SHA-da ödənir. |

**Sınaq sərhədi.** Həndəsə və Node Canvas sınaqları keçirilib. Real Windows, RTX 3050 Ti, fiziki klaviatura və tam 3D səhnə ölçülməyib.

## Əvvəlki qəbul · 04:00 Bakı

**Yeni faktiki dəyişiklik — m0-game d9ff5a77ce9f93a424df4b687f342b795b2a59f6.** Commit fasilə menyusunda basılı Space, Enter və NumpadEnter düymələrinin təkrar siqnalının yeni döyüş açmasını dayandırır. Təmiz m0-game nüsxəsində əvvəl node check.js --release, sonra node check.js işlətdim. Hər iki dəst 222/222 keçdi, 0 uğursuz, 0 buraxılan. node --test ui-tests.js 44/44 keçdi.

| Prioritet | Reproduksiya və nəticə | Qəbul şərti |
|---|---|---|
| P1 · QA-141 · GAME · bağlandı | Fasilə vəziyyətində Space, Enter və NumpadEnter basılı saxlanılır, sonra buraxılır. Düzəlişli kodda vaxt, döyüş ID-si, fasilə və ox sursatı dəyişmədi. Yeni ayrıca basış yalnız bir dəfə yeni döyüş açdı. Düzəliş sətrini müvəqqəti if(false) ilə söndürən mənfi nəzarətdə ui-tests.js 1 test uğursuz oldu. | Üç düymənin təkrar siqnalı fasilədə yeni döyüş açmamalı, real yeni basış bir dəfə sıfırlamalı, check.js və ui-tests.js tam keçməlidir. Şərt bu SHA-da ödənir. |

**Sınaq sərhədi.** Chromium davranışı DOM simulyasiyası ilə yoxlanıb. Fiziki klaviatura, fərqli brauzerlər və real Windows build-i ayrıca açıq qalır.

## Əvvəlki qəbul · 03:58 Bakı

**Yeni faktiki dəyişiklik — m0-ai 1320b7e2eaf111c08ce00d8b22a790f4651fc422.** Bu commit AI.md, ai-history.test.js, history/serur.az.json və history/serur-sources.md fayllarını dəyişir. Təmiz nüsxə üzərində əvvəl node check.js --release, sonra node check.js işlətdim. Hər iki dəst 175/175 keçdi, 0 uğursuz, 0 buraxılan. node --test ai-history.test.js qa-history.test.js nəticəsi 2/2-dir. Tarix testinin daxilindəki mənfi nəzarət sınağı iki Təbriz sikkəsinin faktını eyniləşdirmə cəhdini assert.throws ilə rədd etdi və keçdi. Bu, məzmunların qarışdırılmasına qarşı qorumanın işlədiyini göstərir. Yeni kartlar mənbə id-lərini ayırır və 907/928 hicri tarixlərini bir-birinin əvəzi kimi qəbul etmir. İki sikkənin döyüş gününü sübut etmədiyi məhdudiyyəti də açıq saxlanılıb.

| Prioritet | Tapıntı və reproduksiya | Nəticə | Qəbul şərti |
|---|---|---|---|
| P3 · QA-140 · AI | AI.md §12-də node check.js və node check.js --release üçün 354/354, ayrıca hədəf sınağı üçün 16/21 yazılıb. Təmiz m0-ai@1320b7e2 nüsxəsində node check.js və --release 175/175 verdi. Hesabatda sadalanan qa-bow-infantry.test.js, qa-bow-path.test.js, qa-mount-path.test.js, qa-horse-path.test.js, game-cross-plan.test.js və game-archer-melee.test.js faylları bu branch-də yoxdur. node --test qa-*.test.js real QA faylı tapmadı və 0 test göstərdi. | Nəticələr bu branch üçün müstəqil təkrar edilə bilmir. Bu, kod qüsuru sübut etmir, amma audit izi və təhvil hesabatı etibarsızlaşır. | Ya sadalanan test faylları eyni commitdə saxlanılsın, ya da AI.md yalnız bu branch-də həqiqətən işləyən əmrlərin və 175/175 nəticəsinin SHA ilə yenilənsin. Hədəf sınağı fayl tapılmadıqda sıfır testlə uğurlu çıxmamalıdır. |

**Sınaq sərhədi.** Bu təkrar Node və mənbə Canvas yığımındadır. Real Windows, RTX 3050 Ti, 3D görüntü, tarixi mənbə PDF-lərinin tam vizual yoxlanması və istifadəçi oynanışı bu icraya daxil deyil.

## Əvvəlki qəbul · 03:54 Bakı

**QA təhvili — Bitdi. Oyun qəbulu — Asılılıq var.** Son birgə mənbə yığımında 411 sınağın 409-u keçdi. İki uğursuzluq hərəkət sisteminə aiddir. Yeni birləşmədə əvvəlki P0 QA-136 təkrarlanmadı. Dərc olunmuş HTML bu yerli yığımı hələ əhatə etmir.

| Mənbə | Yoxlanmış başlıq |
|---|---|
| m0-night | `c2de54af254b814f2236045bf058bf79625bd89b` |
| m0-game | `b20f40f8097cd864315df9734d817f9f227a0058` |
| m0-world | `1273b95577001eb07a50261e7d2e62e0321d40ea` |
| m0-ai | `99e28bcabf88cb92e385d979efe4b98c5ec10ff4` · yalnız AI.md yenilənib. İcra mənbəyi `d891fe2475ccb3e4a0261fe51e410da81649590e` |
| m0-qa | `a5f7d5f13a4e351c4e49b44e6919a0831e679a61` · bu qeyddən əvvəlki sınaq dəsti |

### Açıq qalan məsələlər

| Prioritet | Təkrar və sübut | Qəbul şərti |
|---|---|---|
| P1 · QA-133 · GD | Klassik, piyada 4,24 s, süvari 5,90 s, oxçu 22,56 s irəli. B04 40–50 s-də 500 addımın hamısında sahibsiz atın yanındadır. Rəqib ən azı 23,62 m aralıdır. Yerdəyişmə 0 m. | Döyüşü dayandırmadan maneədən yan keçsin. [Sınaqda](qa-mount-path.test.js) əvvəlcə hərəkət təsdiqlənsin, 500 addımlıq ilişmə aradan qalxsın. |
| P2 · QA-134 · GD + AI | Dar döngə, ehtiyat. Piyada 3,20, süvari 4,38, oxçu 27,24 s irəli. 34,20–37,20 s-də B06 17,70 m yol, cəmi 0,1764 m yayılma, 135 kəskin dönüş. 150 addımın 134-də at yaxınlıqdadır. | Maneə qarşısında yayınma istiqamətini saxla. Həm əsas, həm 60 ms erkən nəzarət variantı keçsin. Bütün hərəkəti dayandırmaq qəbul edilmir. |
| P3 · QA-139 · AI + QA | AI.md §11, sətir 167-də örtüşmə üzrə altı ardıcıl addım qeyd olunub. [Sürücü](qa-campaign.test.js) 52, 54, 61-ci sətirlərdə yalnız hər beşinci 20 ms addımı götürür. | Həddi altı ardıcıl 100 ms aralı müşahidə kimi yaz. Birinci və altıncı ölçü arasında 500 ms var. Aradakı bütün addımlarda fasiləsiz örtüşmə nəticəsi çıxarılmamalıdır. |

### Düzəlişlərin müstəqil təkrarı

- **P0 QA-136 bağlandı.** `node --test qa-horse-path.test.js game-horse-contact.test.js` əmrində yalnız battle.js-i 439d63650-yə qaytaranda 7/12, b20f40f80 ilə 12/12. 359,98 s-dən sonra B06 üçün X=3,85 m olduqda meydan xətti maneədən 1 sm əvvəl keçilir. 20/5/1 ms, iki ayrı at itkisi və ikinci ox daxil olmaqla [qalan yol](qa-horse-path.test.js) sınaqları keçir.
- **P1 QA-137 və P2 QA-138 cari birləşmədə keçir.** GD 439d63650 sabit saxlanıldı. `node --test ai-reserve.test.js game-cross-plan.test.js game-archer-melee.test.js` əmrində əvvəlki AI fd70f0562 ilə 11/14, yeni d891fe247 ilə 14/14. Tab 0,5 və 1 s, piyada 2 s, oxçu 11 s. Süvari 6,50/6,60/6,70-də yol və ehtiyat üzrə A/B, 7,50/7,60/7,70-də B/A verir. `node game-cross-plan.test.js --batch` də keçdi. QA-138 üçün GD sınağı yenə konkret gedişdə iki oxçunun yaşamasına bağlıdır. Müstəqil sabit həndəsə sınaqlarını saxla.
- **Yığım.** Təmiz yerli birləşmədə əvvəl `node check.js --release` köhnə c2de54af2 HTML-i ilə gözlənildiyi kimi uyğunsuzluğu tutdu. Ayrı mənbə nüsxəsində `node check.js` 346/346. Yenidən yığılan 150 574 baytlıq HTML iki nüsxədə eynidir. SHA-256 `1377acf104f0b703ffcf7b1ab2b1a0f9df7a74b82c84c5dcfb8aeb087b736199`. Tam dəstlə `--release` 409/411, çıxış 1. Ayrı `node --test qa-*.test.js` 127/129. Hər üç dəstdə 0 buraxılan. Saylar üst-üstə düşür, toplanmır.
- **P3 QA-139 üçün təkrar.** AI.md-dəki sınağı GD `439d63650` və AI `d891fe247` ilə `node qa-campaign.test.js --stress 425984 4096` əmri ilə təkrarladım. Çıxış 0. A 38, B 4 042, heç-heçə 16. 9 338 732 addım, 53 086 əmr, 48 412 keçid, 45 678 serial, 7 918 at itkisi, 4 096 yenidən başlatma. Örtüşmə sayğacı 0-dır. Rəqəmlər hesabatla üst-üstə düşür. Bu seçim paylarından oyun balansı barədə nəticə çıxarılmır.
- **Ölçmə sərhədi.** Bu təhvil Node və Canvas yoxlamalarına əsaslanır. Canlı Windows, RTX 3050 Ti, 3D performansı və insan müşahidəsi açıqdır.

## Əvvəlki qəbul · 03:49 Bakı

**İnteqrasiya üçün hökm — saxla.** Son birgə işçi yığımında 408 sınağın 402-si keçdi, 6-sı uğursuz oldu, 0 buraxıldı. Altı uğursuz yoxlama dörd ayrı məsələyə aiddir. Aşağıdakı cədvəl cari prioritetdir. Arxiv bölmələrindəki rəqəmlər həmin vaxt sınanmış SHA-lara aiddir.

| Prioritet | Məsələ | Qərar və təkrar şərti |
|---|---|---|
| P0 | QA-136 · GD · 3 uğursuz | Meydan xətti maneədən 1 sm əvvəl keçilir. Tək at, iki at və ikinci oxda 20/5/1 ms nəticələri eyni olmalıdır. [Sınaq](qa-horse-path.test.js) |
| P1 | QA-133 · GD + AI · 1 uğursuz | B04 atın arxasından çıxa bilmir. 500 addımlıq nəzarəti, atlı və atsız nümunəni birgə yoxla. [Sınaq](qa-mount-path.test.js) |
| P1 | QA-137 · GD + AI + PM · 1 uğursuz | Yeni AI ilə əvvəldən gözlənən iki çarpaz taktika eyni nəticəni vermir. Altı vaxt cütünü birlikdə qəbul et. |
| P2 | QA-138 · GD · 1 uğursuz | Sursatsız oxçu düzəlişi müstəqil 7/7 keçdi, GD sınağının ilkin vəziyyəti başqa AI ilə yaranmır. |

### QA-138 · P2 · Dəyişən taktika sınağın ilkin şərtini pozur

**GD · f516b84a1, 439d63650 + AI fd70f0562 · game-archer-melee.test.js 64–76.** 81924 gedişində 30 s-də A05-in canı 0, B05-in 78, oxları 1 və 3-dür. Meydan B-dədir. 43,8142006015-də B qazanır. 71-ci sətir məcburi olaraq iki sağ, sursatsız oxçu və mübahisəli meydan axtarır. Bu səbəbdən faktiki davranışa çatmadan sınaq dayanır. Bu məhdudiyyət QA-nın əvvəlki sınağında da var idi.

Canlı gedişdə durğunluğu yalnız uyğun vəziyyət yarananda ölç. Eyni vəziyyəti sabit həndəsə ilə də ayrıca məcburi yarat. [İki oxçu](qa-bow-path.test.js) və [oxçu ilə piyada](qa-bow-infantry.test.js) əvvəl 3/7, yeni GD ilə 7/7 verdi. Əvvəl vaxt bitən 19 nümunə yeni GD və üç AI variantının hər birində 0/19-a endi. Geriləməni tutmaq üçün hərəkəti tam söndürən dəyişiklik ayrıca rədd edilməlidir.

### Son ölçmələr

| Yığım | Faktiki nəticə |
|---|---|
| Dərc olunan m0-night c2de54af2 | Təmiz 290/290. Yeni QA faylları daxil edilən ayrıca nüsxə 322/355. Yeni AI imkanlarına bağlı yoxlamalar da var. 33-ü ayrı oyun xətası kimi sayma. |
| c2de54af2 üzərində GD f516b84a1, AI fd70f0562, WG 1273b9557 və bütün QA | 389/404. |
| Eyni yığımda GD 439d63650 | **402/408**. 4 GD sınağı əlavə olunub. QA-135 üçün 9 uğursuzluq aradan qalxıb. Gec düymə, buraxılış, siçan, əmrlər, fasilə və davam sınaqları keçir. |
| Yerli HTML | 149 220 bayt, SHA-256 `72b2bf86169cbee9b2b27e86856a7d994895354bedfddefceaf9d3771d573249`. GitHub-a bu HTML göndərilməyib. |

[Qarışıq gediş sürücüsü](qa-campaign.test.js) standart yoxlamada 4 ssenarini işlədir. `node qa-campaign.test.js --stress 410000 4096` ilə 334b80995 + 6790d75ea mənbələrində nəticə iki dəfə eyni oldu. Bu təkrar 8192 unikal sınaq demək deyil. 9 537 364 addımda 4096 döyüş uğurla sıfırlandı. Beş süni qüsurun hər biri dörd qısa ssenarinin hamısını uğursuz etdi. Bunlar köhnə əmrin qəbulu, döyüş ID-sinin dəyişməməsi, ox azalmasının itməsi, at yaranmaması və ikiqat nəticədir.

**Digər statuslar.** QA-123, 124, 126, 127, 128, 129, 130, 131, 132, 135 üçün uyğun təkrarlar və ya hesabat düzəlişi işçi qollarda təsdiqləndi. QA-134 son düzülüşdə təkrarlanmır, səbəb ayrıca yoxlanmalıdır. Bu nəticələr canlı Windows, RTX 3050 Ti, iştirakçı və 3D qəbulu əvəzi deyil.

## İlk ölçmə bazası

| Qol | Sınanmış SHA | Yoxlama |
|---|---|---|
| m0-night | `839e3d72a438059060dd3ed4ba68ecbf047760de` | Təmiz qovluqda `node check.js --release`, 130 keçdi, 0 buraxıldı. 87 548 bayt HTML. |
| m0-game, m0-world, m0-ai | `c679ce3b3be74f39ca7b2000580a6c3c6c168f92` | Eyni SHA bir dəfə sınandı. Ayrı surətdə `node check.js`, 130 keçdi, 0 buraxıldı. |
| m0-qa | `c679ce3b3be74f39ca7b2000580a6c3c6c168f92` | QA qeydlərindən əvvəlki baza. |

İki nüsxədə oyun mənbələri və HTML eynidir. Yoxlama əmri, README və DAVAM fərqlidir. Node v24.24.0. Paket SHA-256 `e6e7a1377c5262559803e807e53c6dc83e10afd4895128e407c04959836f2a8e`. Hər iki nüsxədə aşağıdakı davranışlar təkrarlanıb. UI yoxlamaları HTML-dəki real skriptlər və sadələşdirilmiş DOM ilə aparılıb. Canlı brauzer, Victus, 3D və beş iştirakçı üzrə nəticə yoxdur.

## Əvvəlki qəbul · 03:46 Bakı

### QA-137 · P1 · Son iki işçi qol birləşəndə süvarinin vaxt sınağı pozulur

**GD 61a11c861 + AI 6790d75ea · game-cross-plan.test.js, son iki gözlənti.** Döyüş kodu 334b80995 ilə eynidir. Dar döngədə 0,5 və 1 s Tab, 2 s piyada, 11 s oxçu irəli. Süvari vaxtından başqa giriş dəyişmir. Hər xanada əvvəl road, sonra reserve qalibidir.

| Süvari vaxtı | AI eed1a4ebd | AI 6790d75ea |
|---|---|---|
| 6,50 | A / B | B / B |
| 6,60 | A / B | B / A |
| 6,70 | A / B | B / A |
| 7,50 | B / A | A / A |
| 7,60 | B / A | A / A |
| 7,70 | B / A | A / A |

Cədvəli ilk uğursuzluqda dayanmayan sürücü ilə ayrıca çıxardım. Yeni əmr və itki sırası sınaqları 3/3 keçir. QA-122-dəki əsas cədvəl də işləyir. Uyğunsuzluq bu yeni əlavə cədvəldədir. PM bu əlavə davranışı qəbul şərti edirsə hər iki düzülüşdə əks nəticələri və zaman dayanıqlığını birləşdirilmiş versiyada yenidən sübut etmək lazımdır. Əks halda cədvəli balans ölçüsü kimi ayrıca saxlayıb əsas taktikanın sınağını məcburi et. Sadəcə gözlənən qalibin adını dəyişmək problemi örtər.

### Müstəqil təkrarlar

- **QA-135 və QA-136** üçün [gec əmrlər](qa-late-actions.test.js) və [maneəyə qədərki yol](qa-horse-path.test.js) sınaqları 334b80995 ilə hər iki AI versiyasında 2/9 keçdi. Təmasdan əvvəlki yol tək at, ikinci at və ikinci ox hallarında kəsilir. Fasiləsiz gec giriş düymələri, siçan və Space üçün də təkrarlanır.
- **QA-132** üçün [yenilənmiş sınaq](qa-bow-path.test.js) həm 81924, həm 98404 tam döyüşünü və iki sabit həndəsəni yoxlayır. Hər iki AI ilə 3/6. Hər iki sabit ssenari və bir real gediş uğursuzdur. Botu tam dayandıran dəyişiklik 0/6, insanın hərəkətini söndürən 1/6, təcrid olunmuş 7 m yaxınlaşma nümunəsi 6/6. Sonuncu yalnız diaqnostikadır.
- **QA-127** üzrə 6790d75ea artıq düzülüşləri ayrıca ölçür. 18 432 müqayisəli simulyasiyada altı sətrin hamısı ilkin döyüş versiyasında təkrarlandı. 334b80995 ilə 104469 ehtiyat gedişi dəyişir. Hərəkətli dəstdə B 1135→1203, əvvəlki mənbədə 1136→1204 idi. Bu fərq hesablamadan deyil, döyüş versiyasından gəlir.
- **Geniş sınaq** üçün yerli sürücü 334b80995 + 6790d75ea ilə 410000–414095 aralığında 4096 ayrı giriş ardıcıllığı işlətdi. 9 537 364 addım, 54 446 qəbul edilmiş əmr, 49 485 keçid, 45 567 atış, 4096 təkrar. Saat, sursat, varis, meydan, keçmiş döyüş ID-si, tək hökm və sıfırlama pozuntusu 0. A 26, B 4046, heç-heçə 24. A tərəfinin hərəkəti təsadüfidir. Bu nisbət insan çətinliyi ölçüsü kimi işlədilməməlidir.
- **Tam yerli yığım** c2de54af2 üzərində GD 61a11c861, AI 6790d75ea, WG 1273b9557, həmin anda bütün QA faylları ilə 373/390, 17 uğursuz, 0 buraxılan. QA-137 üçün bir, QA-132 üçün üç, QA-133 üçün bir, QA-135 üçün doqquz, QA-136 üçün üç sınaq uğursuzdur. QA-134 bu taktika ilə təkrarlanmadı. Həndəsə dəyişdiyindən səbəbin aradan qalxması ayrıca yoxlanmalıdır.

## Əvvəlki qəbul · 03:44 Bakı

### QA-136 · P0 · Atın qarşısında qanuni hərəkət hissəsi də kəsilir

**GD · R01a, R05 · 334b80995, battle.js 638–649.** QA-128 ilkin nümunəsi artıq keçir. Burada maneəyə çatmadan əvvəl döyüşçü meydan xəttini keçə bilir. 330-da A05=(5,089 m / 9 m), B06=(3,85 m / 9 m), 48 can, B02=(0,9). Botlar bağlı, A05 seçilir. 358,94-də qərbə yayı 1 s gər, 20 ms-də burax, 359,96-dan qərbə get. 359,98-də X=5,02. 359,9808571429-da sahibsiz at yaranır. A05 hələ maneədən 1,167 m aralıdır.

Atın şərq sərhədi 3,85+1,14=4,99-dur. X=5 xətti bundan əvvəl, 359,9857971014-də keçilir. Deməli meydan mübahisəlidir və nəticə vaxt üzrə heç-heçə olmalıdır. 20 ms-də A05 X=5,01704, 5 ms-də X=5,00275 qalır, B nəzarətlə qalib olur. 1 ms-də X=4,9924 və düzgün heç-heçədir. Qalan yolun son nöqtəsi qadağan edildiyindən bütün hissə silinir. Hərəkəti ilk təmasa qədər saxla, yalnız sonrakı maneəli hissəni kəs. Üç addımda da X=3,85 və 3,79 ssenariləri heç-heçə, X=3,87 ssenarisi B olmalıdır.

**Qarışıq sınaq, dərc edilməyən yerli yığım.** c2de54af2 üzərində GD 334b80995, AI 6790d75ea və WG 1273b9557 ilə əsas 326/326. QA-132-nin 81924 gedişində indi iki sursatsız oxçu qalmır. Bu səbəbdən iki sınaq ilkin şərti itirib. Onları qüsur sayı kimi təqdim etmirəm. Yeni 98404 gedişində 0,66 s piyada, 7,66 s oxçu və 8,82 s süvari əmrləri eyni 330 s durğunluğu yenidən yaradır. QA-135 üçün əlavə təbii giriş Dar döngədə 38,20-də son kadr, 100 ms boşluq, E, Tab, Q, 20 ms-dir. 38,2898550725-də artıq B qalib olmalıdır. Kadr gecikəndə 38,20-yə 2 əmr və 1 keçid yazılır. Vaxtında gələn kadrla qəbul edilən əmr və keçid 0-dır.

## Əvvəlki qəbul · 03:41 Bakı

### QA-135 · P0 · Kadr gecikəndə sonradan basılan düymə keçmişi dəyişir

**GD · R01a · c2de54af2 və 334b80995 · app.js keydown, keyup, advanceClock · [7 sınaq](qa-input-time.test.js).** Fasilə yoxdur. Adi klassik döyüşdə ilk 400 ms düyməsiz, sonra D və 20 ms. 400 ms-də kadr çatanda A01 sağa 0,118 m gedir. Kadr olmayanda eyni 20 ms basılma ilə 2,478 m gedir. Hər iki döyüşdə vaxt 0,42 s-dir. Düymənin yeni vəziyyəti əvvəlki 400 ms-ə tətbiq edilir.

Eyni fərq qalibi dəyişir. Botlar bağlı, 330-da B02 meydanda (0,9), A05 seçilir və (5,02 m / 9 m) nöqtəsindədir. B 29,98 s nəzarətdədir. Son 20 ms tamamlandıqdan 1 ms sonra A basılır. Bu anda hökm artıq B-nin xeyrinə olmalıdır. Kadr gecikəndə A05 geri tarixlə meydanı kəsir, nəticə heç-heçədir. Əvvəldən A basılı olub 21 ms-də buraxılanda səhv əks istiqamətdədir. 100 ms də təkrarlanır. 19 ms nəzarətində iki giriş eynidir.

Giriş vəziyyətini dəyişməzdən əvvəl həmin ana qədər tamamlanmış addımları köhnə girişlə hesabla, nəticə yaranıbsa sonrakı əmri rədd et. Eyni məntiqi siçan, keçid və əmrlər üçün də yoxla. Sınaq 2/7. Yalnız basmanı düzəldən yerli nüsxə 5/7, yalnız buraxılış 4/7, hər ikisi 7/7. Qəbul üçün bu 7 hal, QA-121 və QA-131 birlikdə keçməlidir. Məhsul kodunda düzəliş hələ təsdiqlənməyib.

**İşçi qollar üzrə təkrar.** d80cdd145-də QA-128 və 129 açıqdan yaşıl nəticəyə keçdi. GD 334b80995, WG 874a097cf, AI eed1a4ebd, c2de54af2 bazası ilə əsas yoxlama 317/317. Əlavə QA 103/111, 0 buraxılan. QA-131 yeni mənbədə keçir, QA-135 ondan müstəqildir. Qalan səkkiz uğursuz sınaq QA-132, 133, 134 və 135-ə aiddir. 317 ilə 111-i toplamaq olmaz, ortaq fayllar var.

## Əvvəlki qəbul · 03:40 Bakı

### QA-133 · P1 · Piyada atın arxasında ilişir və sərkərdə olduqdan sonra da çıxa bilmir

**GD + AI · c2de54af2 və 6e5e87d49 · battle.js canStand, bot · [sınaq](qa-mount-path.test.js).** Klassik, 12 döyüşçü, 20 ms. 4,24 s piyada, 5,90 s süvari, 22,56 s oxçu irəli. B04 14,4-dən 360-a qədər yerindədir. 32,32-də sərkərdə olur. 36,16-dan yalnız A01 və B04 sağdır, meydan boşdur. 40–50 s müddətində yerini 0 m dəyişir, ən yaxın rəqib 23,62 m aralıdır. B06-nın boş atına məsafə təqribən 1,027 m, tələb olunan 1,14 m. Yalnız həmin atı diaqnostik nüsxədə çıxarmaqla B04 0,12 saniyədə 0,4 m-dən çox irəliləyir. A06-nın atını götürəndə qüsur qalır. 60 ms erkən əmrlər də qüsuru təkrarlayır. Maneədən uzaqlaşdıran yan addım və yolun təkrar hesabı lazımdır. Qəbul üçün öncə botun hərəkət etdiyini təsdiqlə, sonra təhlükə və döyüş olmayan 500 addım boyunca ilişmə qalmasın. Atı silmək düzəliş deyil.

### QA-134 · P2 · Süvari üç saniyədə 135 dəfə istiqamət dəyişir

**GD + AI · eyni versiyalar və sınaq.** Dar döngə, ehtiyat. 3,20-də piyada, 4,38-də süvari, 27,24-də oxçu irəli. 34,20–37,20 s ərzində B06 17,70 m qət edir, başlanğıcdan ən çox 0,176 m uzaqlaşır. 150 addımın 135-də istiqamət 90°-dən çox dəyişir. Ən yaxın rəqib 17,04 m aralıdır. 60 ms erkən əmrlər titrəməni aradan qaldırır. Yayınma tərəfini bir neçə addım saxla və irəliləyiş olmayanda yenidən yol qur. Eyni 150 addımda 15 m-dən çox yol, 0,4 m-dən az uzaqlaşma və 75-dən çox dönüş birgə təkrarlanmamalıdır.

**Sınaq düzəlişi.** Bot əvvəldən dayandırılanda ilkin sınaq gözlənilən səhnəyə çatmadan keçirdi. İndi ilkin mövqedən azı 1 m uzaqlaşma da yoxlanır. Hər üç hal tam dayanma nümunəsini tutur. Ayrı D3 küncündə 103 məsafə × 3 düzülüşdə irəli əmri ilə 309/309 maneəni keçdi. Gözlə əmri ilə 309/309 yerində qaldı. Ümumi divar qüsuru demək üçün əsas yoxdur.

**Son işçi sınaq.** c2de54af2 üstündə ddabecc9e, 874a097cf, eed1a4ebd birlikdə əsas 309/309, ayrıca 104 QA sınağında 92 keçdi, 12 uğursuz, 0 buraxılan. İki dəstdə ortaq sınaqlar var. QA-123, 124, 126 və 130 üçün düzəlişlər bu birləşmədə təsdiqləndi. QA-131 [əlavə canlı ssenaridə](qa-prepause.test.js) də təkrarlanır. Fasilədən əvvəlki kadr gəlməyən 16 ms və fasilədən sonrakı 4 ms bir addım olmalıdır, faktiki 0-dır.

## Əvvəlki qəbul · 03:37 Bakı

**Qəbul hələ açıqdır.** `c2de54af254b814f2236045bf058bf79625bd89b` təmiz paketində 290/290. HTML 137 361 bayt, SHA-256 `a4387cfd604a1fc764b54e9e072c4fbedbabd156ceed2323e0071f8ecc422750`. Geniş yoxlama 306/313, ayrıca iki yeni fayl 4/8. Heç bir buraxılma yoxdur. Fərqli nəticə verən ciddi risklər aşağıdadır.

| Prioritet | Qüsurlar və qərar |
|---|---|
| P0 | QA-128 sahibsiz at və QA-131 fasilədən əvvəlki vaxt qalibi dəyişir. |
| P1 | QA-129 toxunan ox. QA-123 inteqrasiyada açıq idi, GD 23e2a7eea ilə 7/7 keçir. |
| P2 | QA-126 şahid surəti, QA-127 ölçmə əhatəsi, QA-132 sursatsız oxçular. QA-124 ddabecc9e ilə düzəlib, inteqrasiya gözlənir. |
| P3 | QA-130 qərarın vaxt dəqiqliyi. QA-120 mənbə qeydi AI 124f4d27c-də düzəlib. |
| Təsdiq | Əvvəlki düzəlişlərə əlavə olaraq QA-109, 112, 118 bu paketdə keçir. QA-121 fasilədə keçən vaxt üçündür, QA-131 isə fasiləyə qədərki fəal vaxtı ölçür. |

### QA-131 · P0 · Son kadrdan fasiləyə qədərki aktiv vaxt silinir

**GD + PM · 6e5e87d49, c2de54af2 · app.js 100–106, 124, 237, 261, 283–284, 346–365 · [sınaq](qa-pause-boundary.test.js).** Klassik, botlar bağlı. 330-da B02=(0,9), A05=(5,02 m / 9 m), A05 seçilir. Meydan yenilənir, 29,98 s keçir. İlk 15 ms kadrdan sonra 6 ms fəal vaxt, gizlət, 500 ms gözlə, Davam, sola 20 ms. 6 ms-in sonunda kadr çatdırılsa 360-da B qalibdir. Çatdırılmasa həmin vaxt itir, A05 X=4,951 nöqtəsinə keçir, heç-heçə yaranır. Eyni fərq 5 ms-də var. 4 ms-də hər iki halda heç-heçə düzgündür. Gizlətmə, Esc, fokus itkisi və ekran düyməsi sınaqdan keçib.

Fasilə girişinə qədərki vaxtı əvvəlki əmrlə hesabla. Hökm yaranıbsa onu fasilə paneli ilə əvəz etmə. 10 × (16 ms kadr + 5 ms aktiv kadrarası vaxt) indi 0,16 s verir, 0,20 s və 0,01 s qalıq olmalıdır. 3/6 keçir. İzolyasiya edilmiş nümunədə 6/6. Qalıq silmə, təkrarda qalıq daşıma, fasiləni sayma və hökmü gizlətmə süni qüsurları tutulub. QA-121 və QA-131 eyni versiyada birlikdə keçməlidir.

### QA-132 · P2 · İrəli əmri alan sursatsız oxçu 330 saniyə tərpənmir

**GD + AI · c2de54af2 · battle.js bot · [sınaq](qa-bow-path.test.js).** Açıq yol, adaptiv rəqib, normal 12 nəfər, heç bir mövqe dəyişmir. 1,34-də piyada, 6,14-də oxçu, 9,52-də süvari irəli. 30-cu saniyədən 360-a qədər iki oxçu 6,6432 m aralı, hərəsində 22 can və 0 ox, bir-birini görürlər, xətt açıqdır. A05 irəli əmrinə baxmayaraq heç tərpənmir. Təkrar irəli, yalnız Tab və diaqnostika üçün atları çıxarma dəyişiklik vermir. Tab, 0,24 s W və Tab ilə A 31,92-də qalib gəlir. Vaxt hökmü düzgün işləyir, taktiki durğunluq oyunu ləngidir. Sursatsız, irəli əmrli oxçuya mübahisəli meydanda görünən hədəfə yaxınlaşma ver. Təklif olunan qəbul 10 s-də ən azı 0,5 m yaxınlaşma, zərər, mübahisənin və ya döyüşün bitməsidir. Yeni balans meyarıdır.

**İşçi qollar.** c2de54af2 ilə GD 23e2a7eea 297/297. Üstəlik WG d55ed8cc1 və AI 124f4d27c ilə yerli yığım 303/303. Yeni tarix dəftəri 1500 və 1538-i ayırır, A26-nı avadanlığa məhdudlaşdırır. GD ddabecc9e ayrıca 299/299. 32-ci addımda döngə, 33-də kənardakı süvari barədə əlavə məlumat var. Həmin məlumat Tab-dan sonra qalır.

## Əvvəlki qəbul · 03:34 Bakı

**m0-night 6e5e87d49f9f3603e0fc1586396f9bd34a56a4eb** · Təmiz buraxılış 267/267. Əlavə QA sınaqları, yerli monoton saat və aktiv sağ düymə ləğvi ilə 293/304, 11 uğursuz, buraxılan 0. HTML 133 403 bayt, SHA-256 `61e3f4b17fd07bb4bd57a1a8bb1cf36222fb60cdbedeb8221277597ce45b65ec`. Yeni at ssenarisi ayrıca təkrarlandı, bu saya daxil deyil. QA-121 indi 6/6, QA-125 8/8, QA-122 ikinci taktika ilə keçir. Bu halları inteqrasiyada bağlayıram. QA-123, 126, 109, 112, 118 hələ təkrarlanır.

### QA-128 · P0 · Son anda yaranmış at maneəsi qalibi dəyişir

**GD · R01a, R05 · b770fd774 və 6e5e87d49 · battle.js 342–361, 517–584.** Botlar bağlıdır. 330-da B02=(0,9), B06=(3,98 m / 9 m) 48 can, A05=(5,06 m / 9 m). A05-i seç, meydanı yenilə, 28,96 s keç. Qərbə bir saniyə gər, 20 ms-də burax, 359,98-dən son 20 ms sola hərəkət et. Gerçək atış 359,9951785714-də B06-nı sıradan çıxarır. A05 hələ meydandan kənarda, boş at maneəsinə icazə veriləndən yaxındır.

| Son addım | A05 son X | Faktiki hökm |
|---|---|---|
| 1 × 20 ms | 4,991 | 359,9973913043-də meydan mübahisəli olur, 360-da heç-heçə |
| 20 × 1 ms | 5,0048 | Meydana girmir, 360-da B nəzarətlə qalib |

Əvvəlcədən hesablanan yol at yarananda yenilənmir. Maneənin içindən uzaqlaşmağa icazə verən canStand qaydasına görə daha da yaxınlaşmaq olmaz. Yeni maneə yaranan anda qalan yolu və meydan keçidlərini yenidən hesabla. Qəbul üçün hər iki ölçüdə B qalib gəlməli, B06 112 canla sağ qalanda və ya X=3,88-də sonradan itiriləndə hər ikisi heç-heçə qalmalıdır.

### QA-129 · P1 · Ox bədənə tam toxunanda nəticə addımdan asılıdır

**GD · R06 · 6e5e87d49, battle.js 181–188 · [sınaq](qa-tangent.test.js).** Son iki döyüşçü, B05=(10,0) şərqə 359,7-də 28 m/s-lə atır. A02=(11,5 m / 0,435 m) 30 can, şaquli fərq radiusların cəmidir. 20 ms heç-heçə, 1 ms B qalib. X=13 olduqda tərsinədir. Diskriminantın sıfıra çox yaxın mənfi qiymətini kiçik miqyaslı dözümlülüklə idarə et. Qəbul üçün iki nöqtədə də iki addım eyni nəticə verməlidir. 1 mm içəridə B, 1 mm çöldə heç-heçə qalmalıdır. Bu nadir süni sərhədin real tezliyi məlum deyil.

### QA-130 · P3 · Dörd saniyəlik AI həddi erkən işə düşür

**AI · 52f3dc5f7 və 6e5e87d49 · commander.js publicZone, firstWave · [sınaq](qa-stagger.test.js).** İki müşahidə olunan hədəf meydandadır. 3,9994-də müdafiə qalır, 3,9996-da vaxtı 4 kimi qəbul edən AI irəli gedir. Mövqe həddinin əvvəlki 0,4 mm qüsuru düzəlib. Zaman müqayisəsini yuvarlaqlaşdırmadan qabaq et və ya məlumatın ±0,5 ms dəqiqliyini sənədləşdir. Dəqiq hədd siyasətində 4/4 gözlənir, indi 3/4. Hədd siyasətini PM müəyyənləşdirir.

**AI hesabatına dəqiqləşdirmə.** 36 864 müqayisəli simulyasiyanın tərkibi 4 × 7936 + 2 × 1536 + 2 × 1024-dür. Mənbə versiyalarında cədvəllərin hesabları təkrarlandı. 79663723f və iki AI ilə 81920-dən başlayan 1024 gedişdə B 695→691, vaxt hər ikisində 8. QA-127 nəticəsi əhatə dairəsinə aiddir.

## Əvvəlki qəbul · 03:33 Bakı

**İnteqrasiya 79663723f** · 204/204 əsas yoxlama, 237/257 geniş yoxlama, 0 buraxılan. SHA-256 `b23ca4363c4a95b8c77fbf7e6cf9715f7ed24050f3896b9038774b5fa45e4deb`. Bu hesab divar və məlumat mənbəyi üzrə son 8 sınaqdan əvvəldir. QA-115 üçün tək boş sınaqla 68 qaydanın itirilməsi indi çıxış 1 verir. **QA-121 açıq qalır.**

| İşçi qol, 79663723f bazası | Müstəqil yoxlama |
|---|---|
| GD b770fd774 | 220/220 əsas, ayrıca 57/68 QA. QA-101, 102, 104, 107, 108, 110, 114, 116 və 117 üçün müvafiq sınaqlar keçir. QA-109, 112, 118, 121 və 123 hələ təkrarlanır. |
| WG 03c4cd64e | 206/206 əsas sınaq. Kamera və sayğac üçün aşağıdakı qeydə bax. |
| AI 52f3dc5f7 | Əsas 218/218. QA-122 üçün geriləmə aradan qalxıb. Ehtiyatda gec əmrlə A qalibdir. Əvvəlki aceb1489f versiyasında B qalib idi. |

**QA-nın öz düzəlişi.** pointercancel üçün hadisəsiz maket yeni interfeysdə TypeError verirdi. Bu, oyun xətası kimi hesablanmır. İndi aktiv id=7 ilə basma və ləğv göndərilir. Sınaq köhnə 3b9165efb-də vaxtın itməsini aşkar edir. c37ced818-də 10/10 giriş sınağı keçdi. Kamera ölçüləri dəyişdiyinə görə QA-118 ilkin sabit kamera üzrə ayrıca izlənir.

### QA-125 · P0 · Ox bərabər təmasda blok və daşı keçib nəticəni dəyişir

**GD · R01a, R06 · 79663723f, c37ced818 · battle.js contacts, resolveTick.** QA-108-dən fərqli olaraq nəticə ilə bitən iki sınaq var. [Ön blok](qa-arrow-tie.test.js) və [daş](qa-wall-tie.test.js) 275d8aa19 və b770fd774-də birlikdə 8/8, köhnə mənbədə 6/8. Düzəliş işçi qolda təsdiqlənib, inteqrasiyada təkrar tələb olunur.

1. 330-da A02=(4,6 m / 9 m), 30 can, A05=(5,4 m / 9 m) şimala blok. B05=(5,19) 359,5-də cənuba atır. Təmas 359,8510373854-də eynidir. Blok üstün olmalı, A 360-da meydanı qazanmalıdır. Əvvəl A02 ölürdü, nəticə heç-heçə idi. 20 və 1 ms addım, tərs sıra, arxa blok və ±5 sm fərq yoxlanır.
2. B05=(−1,61 m / −2 m) şimala, son A02=(−1,185 m / −0,907263815 m), 30 can. B05 359,8-də atır. Dəqiq Y üçün −1+√(0,435²−0,425²) istifadə et. Daş və bədən əmsallarının 2,22×10⁻¹⁶ fərqi 20 ms-də B qələbəsi, 1 ms-də heç-heçə yaradırdı. Daş üstün olmalıdır. 1 sm əvvəldə bədən, 1 sm arxada daş yoxlanır.

### QA-126 · P2 · Eyni şahidin zidd xəbərini əlavə surət bərpa edir

**AI · yalnız 52f3dc5f7 · commander.js 171–190 · [sınaq](qa-ai-origin.test.js).** B02 t=8-də A02-ni x=1 və 14, y=8-də eyni G1 ilə bildirir. T=10-da çatır. Ayrı B04 şahidinin A03 barədə G3 xəbəri var. Tək zidd cüt çıxarılır. İlk məzmunun G5 surəti 10 və ya 11-də göndərildikdə yaddaşa düşür və B02/B04 əmri dəyişir. G1/G2 nəzarəti düzgündür. 3/5 keçir. Ziddiyyəti mənşə üzrə yaddaş müddətində saxla, başqa şahidi silmə. Həm gec, həm də dərhal təkrarda eyni 5/5 alınmalıdır. Süni məlumat girişidir. Canlı oyunda zidd xəbər istehsalı aşkarlanmayıb. Köhnə, mərhələli hücumu olmayan commander.js ilə bu testi qiymətləndirmə.

### QA-127 · P2 · AI qiymətləndirməsi iki xəritəni ayırmır

**AI · aceb1489f · ai-battles.test.js simulate, AI.md §04.** 7 936 unikal cədvəl var, amma Dar döngənin standart girişi yalnız road verir. Eyni 1024 girişdə 3b9165efb döyüşü ilə 343 nəticə düzülüş dəyişəndə fərqləndi. Köhnə və yeni AI üzrə B qələbələri road 605→696, reserve 653→658. Gec oxçu əmri xəritə variantı deyil. Hesabatda hər iki düzülüşü eyni cədvəllə, ayrıca qələbə və vaxt bitməsi sayları ilə ver. 52f3dc5f7-də məhdudiyyət qeyd olunur. Simulyasiya nəticələri insan qələbə faizi deyil.

## Əvvəlki qəbul · 03:30 Bakı

### QA-121 · P0 · Fasilədə keçən vaxt rəqibə qələbə verir

**GD · R01, M0-07b/14 · 31aa40dcc, 3b9165efb, 23ad30b55 və c37ced818 · app.js panel, start, reset, frame · [sınaq](qa-resume.test.js).** Dar döngə, yol variantı, əmr yoxdur. 1910 × 20 ms sonra t=38,20 s, rəqib təxminən 29,91 s nəzarətdədir. Səhifəni gizlət, visibilitychange ilə fasiləni yoxla, 200 ms ərzində kadr gəlməsin. Görünən kimi ilk kadrdan qabaq Davam, sonra 20 ms aktiv vaxt. Gözlənti t=38,22 və döyüş davam edir. Faktiki B 38,2898550725-də qalibdir. Yenidən başlanmış ikinci döyüş 0,02 əvəzinə 0,22 s irəliləyir. 5000 ms fasilədən sonra hər iki əməliyyat oyunu təkrar dayandırır. Fasilədə kadr gələn iki əks hal düzgündür. 6 yoxlamadan 2-si keçir.

Oyna rejiminə keçiddə monoton saatın istinad anını təzələ. Təhvil və fasilə zamanı əvvəlki aktiv vaxtın düzgün qalığını saxla. Altı halın hamısı keçməli, oyunçuya fasilə vaxtı yazılmamalıdır. Hadisə ardıcıllığı sintetikdir, real brauzerdə tezlik ölçülməyib.

### QA-122 · P1 · Yeni AI qəbul edilmiş ikinci taktikanı pozur

**AI + GD + PM · 3b9165efb üzərinə yalnız AI aceb1489f, game-bend.test.js 109–113.** Əvvəl təmiz 192/192. Yeni AI öz əlavə sınaqları ilə 195/196. Ehtiyat düzülüşü və gec əmrdə A yerinə B qalibdir. GD 23ad30b55, WG 48400a29a və eyni AI birlikdə də 206/207, həmin yeganə xəta. Bu nəticə ikinci taktikanın qeyri-mümkün olduğunu göstərmir. Cari inteqrasiya müqaviləsi pozulur. Qəbuldan qabaq iki düzülüşdə fərqli əmrlə iki qələbəni və çarpaz nəticələri təkrar nümayiş etdir, cədvəl dəyişirsə PM ilə səbəbini qeyd et. Uğursuz yoxlamanı silmə.

### QA-123 · P1 · Yeni idarə olunan döyüşçünün ləğvi əvvəlki oxçunun atışını silir

**GD · 23ad30b55 və c37ced818 · app.js pointercancel, battle.js 68–70 · [sınaq](qa-handoff.test.js).** QA-102 əsas halı, QA-116 və QA-117 bu mənbədə keçir. Dar döngə, 20 ms, Tab, Space 15 × 20 ms, burax, Tab. İndi A01 üçün yeni sağ düymə id=4, eyni kadrda pointercancel və ya lostpointercapture, sonra 40 ms. A05-in qəbul edilmiş atışı 8/0 olur. Shift, adi buraxılış, yad id=5 və 20 ms gecikmiş ləğv 7/1 verir. Ləğvi döyüş, idarəçi və göstərici ilə bağla. Öz atıcısının ləğvi 8/0, yeni idarəçinin ləğvi 7/1 qalmalıdır. 5/7, yalnız müvəqqəti düzəlişlə 7/7.

### QA-124 · P2 · Yol müşahidə olunsa da panel yenə müşahidə istəyir

**GD · 31aa40dcc və 3b9165efb · battle.js 148–154.** Ehtiyat düzülüşü, 1280×800, Digit4, E, 33 × 20 ms, Tab. A05 (14,2) və B06 (5,15) görür. intel.seen.B06 vaxtı 0,66-dır. B06 ekranın yuxarısında kadrdan kənardadır. intel.road və bendCheck boş qalır. Panel “Geniş yolu yoxla” deyir. 32 addımda düzgün mənfi xəbər var. Döngənin boş olması və süvarinin başqa yerdə görünməsini ayrı qeyd et. Nöqtə görünməyəndə əlavə məlumat vermə.

## Əvvəlki qəbul · 03:27 Bakı

**Son yoxlanmış inteqrasiya `3b9165efba9d08e3a825b1c69a05fcd964f88edd`.** `node check.js --release` dərc olunmuş 106 024 baytlıq paketdə 192/192 keçdi. Eyni mənbə ilə əlavə QA daxil olmaqla 208/227 keçdi, 19 uğursuz, 0 buraxılan. Burada artıq qəbul edilmiş QA sınaqları bir dəfə sayılır. Təzə WG `de8bb561a` ilə təcrid olunmuş yerli yığımda 209/228, eyni 19 uğursuzluq. Açıq sınaqlar hələ düzəliş gözləyir. Aşağıdakı köhnə nəticələr diaqnostika üçündür.

| Prioritet | Cari hökm |
|---|---|
| P0 | QA-105 **təsdiqlənib**. GD e8ce8bb33 və 3b9165efb-də 35/36/37/38 gərmə, siyahının tərsi və iki vaxt addımı gözlənən qalibi verir. |
| P1 | QA-103 **təsdiqlənib**. GD d89d85c7a ilə eyni battle.js olan 3b9165efb-də A və B üçün dost yolu bağlayanda 8/0, açıq olanda 7/1. QA-106 və QA-111 üzrə nəzarətlər yaşıl qalır. **Açıq** QA-101, 102, 108, 116, 117. |
| P2 | QA-113 ilkin halı düzəlib. QA-104, 107 (panel), 109, 110, 112, 114, 115, 118, 119 açıqdır. QA-115 və 119 təhvil prosesinə aiddir. |
| P3 | QA-120 redaksiya qeydi. |

### QA-116 · P1 · Sağ düymə gərilmiş yayı dayandırmır

**GD · 31aa40dcc və 3b9165efb · app.js 251–270 · [sınaq](qa-pointer.test.js).** Dar döngənin hər iki düzülüşündə başla, 20 ms, Tab, 20 ms. A05 sağa nişan alır. Sol düymə basılır (buttons=1), 15 × 20 ms sonra sağ düymə də basılır (pointermove, buttons=3). Bir addım sonra sol buraxılır (buttons=2), bir addımdan sonra sağ buraxılır. Gərmə 0,30-dan 0,32-yə çıxır, blok işləmir, 7 ox və 1 atış. Shift nəzarətində gərmə 0, blok aktiv, 8/0. [W3C Pointer Events §4.2.4](https://www.w3.org/TR/pointerevents3/#the-pointermove-event) eyni göstəricinin əlavə düymələrinin dəyişməsini pointermove ilə də ötürür. Aktiv göstəricidə düymə maskasını izlə, buraxılış və ləğv zamanı sıfırla. Hər iki düzülüşdə Shift və sağ düymə eyni 8/0 nəticəsi verməlidir.

### QA-117 · P1 · Buraxıldıqdan sonra ox əks istiqamətə çevrilir

**GD · eyni iki versiya və fayl.** Eyni səhnədə 16 × 20 ms sol düymə, sağa burax, növbəti yeniləmədən əvvəl düyməsiz sola apar. Faktiki vx=−21,2, gözlənən +21,2 m/s. Hərəkət 20 ms sonraya qalanda +21,2 alınır. Buraxılışda oyunçu, nişan və gərmə dövrünü saxla. Sonrakı hərəkət artıq buraxılmış oxu çevirməməlidir. Sol istiqamət üçün də güzgü sınağı əlavə edilməlidir. QA-116/117-də süni DOM və real paket skripti istifadə olunub. İki düzəlişi təqlid edən ayrıca nüsxələr 6/8 və 6/8, birlikdə 8/8 verdi. Hamı üçün atışı söndürən nümunə dörd, Shift-i pozan nümunə iki yoxlamada tutuldu.

### QA-118 · P2 · Komandir nişanı xəritə sayğacını örtür

**WG · abe87d76e, 31aa40dcc, 3b9165efb, de8bb561a · world.js, meydan və marker sırası · [sınaq](qa-map-clock.test.js).** A02=(0,9), botlar bağlıdır. B01 meydandan kənarda, 1280×720 üçün (−0,6 m / 14 m), 1920×1080 üçün (−0,4 m / 13,8 m). Xəritədə 28,0 və 29,0 göstəriciləri sahəsində 0 fərqli piksel. B01-in X-i 4 olduqda 31aa40dcc-də 47 və 45 piksel dəyişir. Məntiq işləyir. Toqquşma zamanı nişanı və ya sayğacı yana sürüşdür, ikisinin də oxunmasını saxla. Piksel dəyişikliyi zəruri ilkin siqnaldır, oxunaqlılıq ayrıca baxış tələb edir.

### QA-119 · P2 · Tarix məlumatının pozulması təhvili dayandırmır

**AI & History + PM · 31aa40dcc · check.js 69–77, history/ · [sınaq](qa-history.test.js).** Doqquz kart və 13 mənbə açarından ibarət təmiz nüsxədə yeni 4 sınaq keçdi. Ayrı-ayrı yarımçıq JSON, HCR18187 üçün itmiş istinad, 1522 yerinə 1501 olan sikkə nümunəsində əvvəl 164/164 qəbul edildi. Yeni yoxlama ilə müvafiq 4, 3 və 1 uğursuzluq qeydə alındı. [Ashmolean 18187](https://hcr.ashmus.ox.ac.uk/coin/hcr18187) Təbriz şahisini 928 hicri, 1522 miladi kimi tarixləndirir. Təmiz tarix mətnində yanlış sikkə ili yoxdur. Sınağı history/ olan inteqrasiyada məcburi et. Bütün üç qəza çıxış 1, təmiz paket 0 verməlidir.

### QA-120 · P3 · Zireh mənbəyinin siyasi tarixi üçün ikinci qeyd lazımdır

**AI & History · dba027bc6 və 31aa40dcc · history/serur-sources.md 41.** [A26, s. 99, qeyd 9](https://resources.metmuseum.org/resources/metpublications/pdf/Two_Aspects_of_Islamic_Arms_and_Armor_The_Metropolitan_Museum_Journal_v_18_1983.pdf#page=3) Fərrux Yasarın ölümündə hakimiyyətin bitdiyini də bildirir. [Bosworth, Šervānšahs](https://www.iranicaonline.org/articles/servansahs/) asılı hakimiyyətin 1538-ə qədər davamını göstərir. Kartın siyasi faktında qəti səhv aşkar edilmədi. Dəftərdə il ziddiyyətinin yanına hakimiyyət fərqini də yaz, A26-nı avadanlıq üzrə saxla. Qəbul üçün oxucu 1500-cü il döyüşü ilə 1538-ci il inzibati dəyişikliyini ayıra bilməlidir.

## Əvvəlki təkrar yoxlama · 03:25

Aşağıdakı ilkin təsvirlər hadisə tarixçəsidir. Bu cədvəl 31aa40dcc versiyasını göstərir. [Girişlər](qa-inputs.test.js), [AI](qa-ai-boundaries.test.js), [təmas](qa-first-contact.test.js), [mexanika](qa-mechanics.test.js), [göstəricilər](qa-visual.test.js), [oflayn paket](qa-offline.test.js) və [sabit kadr](qa-idle.test.js) yerli qovluqda `node --test qa-*.test.js` ilə sınaqdan keçirilib. İşçi qolların HTML-i inteqrasiya üçün yerində yenidən yığılıb, GitHub-a yığım göndərilməyib.

| Mərhələ | Yoxlama və nəticə |
|---|---|
| f0b7ab4af üzərində ayrılıqda GD 02feeb096, WG 68e93308a, AI dba027bc6 | Müvafiq 138/138, 135/135, 143/143. Üçü birlikdə 156/156. Əlavə 22 QA sınağı GD və WG-də 13, AI və birləşmədə 14 keçid verdi. |
| m0-night `31aa40dccf10ca8d7f2fd9b538f5815c10f2e152` | Təmiz `node check.js --release` 164/164. HTML 104 105 bayt, SHA-256 `f7837032b9184208e12938783cea4377c0306e12ad31e16be81b163c74779e6c`. 36 əlavə QA sınağında 20 keçdi, 16 qırmızıdır. Bütöv yoxlama 184/200, 0 buraxılan. |
| QA-106 · təsdiqlənib | dba027bc6 və 31aa40dcc-də gizli müşahidə fərqli olsa da varisin əmri eynidir. Köhnə nümunə eyni sınaqda qırmızıdır. |
| QA-107 · qismən | WG abe87d76e və 31aa40dcc-nin world.js faylları eynidir. Xəritə nişanı 29,96-da 29,9 verir. Əvvəlki xəritə yalnız tam saniyə göstərirdi. Erkən 30,0 problemi app.js panelindədir və hələ təkrarlanır. |
| QA-111 · təsdiqlənib | 31aa40dcc-də xarici CSS və defer skriptli iki ayrı nüsxə hər ikisi çıxış 1 verdi. Təmiz paket çıxış 0. |
| QA-113 · ilkin hal təsdiqlənib | 31aa40dcc-də tests.js yalnız şərhdən ibarət olanda yekun çıxış 1-dir. Yeni qismən itki riski QA-115-dədir. |
| QA-101, 102, 103, 104, 105, 108, 109, 110, 112, 114 | 31aa40dcc-də təkrarlandı. QA-104-də README izahı ikimənalıdır. Sınaq P ilə davamı gözləyir, PM bu davranışı və ya yalnız Esc təlimatını seçə bilər. |

### QA-115 · P2 · Məcburi ssenarilərin qismən yoxa çıxması aşkarlanmır

**PM · 31aa40dcc · check.js verifySuites.** Təmiz 164 sınaqlı nüsxədə tests.js faylının 69 qeydiyyatını bir boş, amma düzgün qeydiyyatdan keçən sınaqla əvəz et. 96/96, çıxış 0. 68 sınaq səssiz itdi. Qrupda ən azı bir sınağın olması tamlıq vermir. Əsas qayda ID-lərinin siyahısını məcburi et. Gözlənti hər hansı əsas qayda yoxa çıxarsa çıxış 1, say artımı və qanuni bölünmə halında ID-lər qalırsa çıxış 0.

**Əks nümunələr.** 60 Hz vaxt izi, 4 saniyə, 16 Tab keçidi nəticəni 3,84-ə saldı. Eyni M keçidləri ilə 4,00 alındı. 120 Hz-də girişsiz 3,98, saniyədə bir Tab ilə 3,92 alındı. 80,001 ms-də 0,08, 80 ms-də 0,06 alındı. 1000,001 ms-də fasilə işlədi. Bunlar idarə olunan vaxt nişanlarıdır. 390×400, 1280×720, 1920×1080-də xəritə və yaxın kamerada 02feeb096 + 68e93308a ilə iki açılışda A01 görünüşü eyni, A05 görünüşü 92–8585 piksel fərqli idi. Gizli süvari, at və oxun yeri A01 üçün görünüşü dəyişmədi. Süzgəci çıxarmaq hər görünüşdə aşkarlandı.

## İlkin hadisələr · P0

### QA-105 · Müxtəlif anlarda dəyən son iki ox süni heç-heçə yaradır

**GD · R01b, R06 · battle.js 450–468, 537–545.** Son iki oxçu A05=(14,−5), B05=(14,5), hərəsində 30 can. Digər insanları itki kimi çıxar, botları bağla. Hər biri digərinə yönəlib. Eyni anda A05 1,00 və B05 0,98 güclə ox buraxsın. Səthədək məsafə 10−0,39−0,045=9,565 m-dir. Təmaslar 9,565/28≈0,341607 və 9,565/27,8≈0,344065 saniyələrindədir. Bunlar ayrı anlardır.

| Güc A / B | 20 ms addımda faktiki | 1 ms addımda faktiki | M0-v1 gözləntisi |
|---|---|---|---|
| 1 / 0,98 | 0,36-da ikiqat itki | 0,342-də A | A |
| 0,98 / 1 | 0,36-da ikiqat itki | 0,342-də B | B |
| 1 / 1 | İkiqat itki | İkiqat itki | Qalibsiz |
| 1 / 0,4 | A | A | A |

Eyni addımda ilk təmas əmsalları itir, hər iki zərbə addım sonuna yazılır. 1 ms diaqnostik müqayisədir. Oyun standart 20 ms-də bu fərqi itirir. Həqiqi təmas anına görə qrupla, yalnız eynianlı zərbələri birgə həll et. İlk tam itkidən sonra gələn zərbə ikinci hökm yaratmasın. Qəbul üçün hər iki istiqamətdə qalib addımdan asılı olmamalıdır. Bütün bir addımı eyni an saymaq ayrıca texniki siyasət olardı və M0-v1-in vaxt sırasına ziddir.

**İkinci, təbii giriş.** İki oxçu (14,−5) və (14,5,56) mövqelərində, hərəsində 30 can, botlar aktivdir. A05 yayı 37 × 20 ms gərir, B05 0,74, A05 0,76-da atır. 0,8-dən sonra yalnız addımı dəyiş. B oxunun təması 1,141786, A oxunun təması 1,158622 s-dir. 20 ms-də hər ikisi 1,16-ya yazılır, 1 ms-də B 1,142-də qalibdir. 35, 36 və 38 addımlıq nəzarətlər müvafiq olaraq A, eynianlı itki və B verir. Bax [qa-mechanics.test.js](qa-mechanics.test.js).

## İlkin hadisələr · P1

### QA-101 · Tab döyüş saatının vaxtını silir

**GD · R01, QA-07, M0-07c/d · app.js 67–69, 145–148, 270, 277–283.** `ui-tests.js` daxilindəki `host()` ilə başla. Hər biri 16 ms olan 21 kadr ver. İlk kadrdan sonra hər kadrın qabağında Tab basıb burax. Eyni kadrları keçidsiz təkrarla. Hər iki sonda A01 seçilib, fasilə yoxdur.

| Giriş | Gözlənti | Faktiki |
|---|---|---|
| 21 × 16 ms, keçidsiz / 20 keçid | Hər ikisi 0,32 s | 0,32 / **0,00 s** |
| 21 × 39 ms, keçidsiz / 20 keçid | Hər ikisi 0,80 s | 0,80 / **0,42 s** |

Təhvil zamanı düymələr təmizlənərkən sabit addımın yığılmış qalığı da sıfırlanır. Təkrarlanan seçim saatı dayandıra bilir. İdarə düymələrinin təmizlənməsini zaman qalığından ayır. Eyni vaxt izində könüllü keçid və məcburi təhvil döyüş və nəzarət vaxtını dəyişməməlidir.

**Məcburi keçid də təsirlənir.** Yoldakı süvari ilə Dar döngə, Q, Tab, W, 240 × 20 ms. A05 itki verəndə bir 900 ms kadrda 4,80-dən 4,90-a çatır. 45 × 20 ms verəndə saat 5,70-dir. E əmrli əks halda A05 sağdır, 5,68 və 5,70 alınır. Oyunçu seçimi dəyişəndə və pointercancel zamanı vaxt saxlanmalıdır. 100 × 16 ms, hər altıncı kadrda Tab 1,60 əvəzinə 1,34 s verir. M xəritəsi ilə 1,60 s alınır.

### QA-102 · Buraxılmış düymədən sonra eyni kadrda keçid atışı itirir

**GD · R02, X01, M0-11b/12d · app.js 145–148, 234, 240, 250–269, battle.js 65–75, 418–424.** Başla, Tab, Space basılı 300 ms, Space burax, növbəti kadrdan əvvəl Tab, 60 ms gözlə. Gərmə müsbətdir, itki, blok və açıq ləğv yoxdur. A01 idarədədir. Gözlənti A05-in bir oxu və 7 qalıqdır. Faktiki 0 ox, 8 qalıqdır. Buraxılışla Tab arasına tək 20 ms addım qoyanda 1 ox, 7 qalıq alınır.

Buraxılış niyyətini atıcı və gərmə dövrü ilə saxla. Giriş növbəsini itki və ləğvdən sonra bir dəfə həll et. Qəbul üçün burax→Tab hər iki vaxtda 7/1, hələ gərərkən Tab və buraxılış anında itki 8/0 olmalıdır.

### QA-103 · Dost qarşıya çıxanda bot son anda ox sərf edir

**GD + AI · R06 · battle.js 345–368, 401, 418–424.** `bend`, adaptiv bot. Hər insanı əvvəlcə (2×n, A üçün −24, B üçün 27) nöqtəsinə yerləşdir. B05=(12,10), A01=(7,752,−3), B03=(12,42,4). A01 sağa 36 × 0,02 s hərəkət edir. 0,70-də ilk hədəf A01, 0,72-də B03-dür. Bot dostu görüb yayı endirməli, 8 ox qalmalıdır. 0,74-də B05 ox buraxır, 7 qalır. Dost və hədəf zərər almır.

Nəzarət üçün B03-ün X-i 12,37 olanda bir addım əvvəl bağlanır və 8/0 alınır. X=12,50 olanda niyyət anında xətt açıqdır və 7/1 alınır. Gərmə həddinə çatdıqda da ilk təması yenidən yoxla. Hər iki orduda 0,72-dəki maneə 8/0 verməlidir.

### QA-106 · Yeni komandirə göndərilməmiş planın təsiri keçir

**AI + GD · R02, R04 · commander.js 109,128–140, battle.js 510–520.** Adaptiv bend. Hər iki gedişdə başlanğıc (2×n, A üçün −24, B üçün 29), sonra B01=(14,5), A01=(−5,5), A06=(14,−24) və ya (14,−13). Meydanı yenilə, A01-i 1,02 s sola apar, B01-i sıradan çıxar. İlk 8 saniyə ərzində B01 tərəfindən heç bir əmr verilməyib.

Hər iki gedişdə B02 üçün yaddaş boş, zona eyni, ballar 68000/63750/62500-dür. B01-in əvvəlki şəxsi müşahidəsindən asılı olaraq varisə `previous=commit` və ya `split` keçir. Saat 8-də B05 bir halda irəliləyir, digərində dayanır. Bu nəticə gizli koordinatın birbaşa oxunmasını göstərmir. Fərq icraya verilməmiş qərarın təsirindən yaranır. Yeni liderdə göndərilməyən şəxsi planı sıfırla, bölüklərin artıq qəbul etdiyi əmri saxla. Qəbul üçün bu cütdə B02-nin planı və B05-in əmri eyni olmalıdır. Gerçək çatmış xəbərli nəzarət nümunəsi ayrıca qalsın.

### QA-108 · Eyni təmasda zərərin taleyini massiv sırası həll edir

**GD · R06 · battle.js 168–175, 439–455.** A01=(14,0) 1-ci saniyədə şimala vurur. B02=(13,55 m / 1,40 m) bloksuz, B03=(14,45 m / 1,40 m) öndən blokdadır, soyuma vaxtı 1. Hər iki təmas əmsalı 0,4658002300582698-dir. Adi sırada B02 94-dən 55-ə düşür. Təkcə siyahını tərsinə çevirəndə B03 bloklayır, hər ikisi 94-də qalır. B02-ni 5 sm önə və ya arxaya alanda sıra nəticəni dəyişmir. Əvvəl həqiqi ilk təmas, bərabərlikdə divar, uyğun blok, bədən, sonra sabit ID təklif olunur. Qəbul üçün hər üç səhnədə sıra neytral olmalı, yalnız eyni vaxtda blok üstünlüyü tətbiq edilməlidir. [Sınaq](qa-first-contact.test.js).

### QA-111 · Təhvil yoxlaması tək HTML-dən kənar asılılığı buraxır

**PM · 839e3d72a · build.js 6–8, ui-tests.js 55–63, check.js.** Təcrid olunmuş nüsxədə style.css məzmununu theme.css-ə köçür, yerinə `@import url("./theme.css");` qoy. Başqa nüsxədə index.html-ə `<script defer src="helper.js"></script>` və köməkçi fayl əlavə et. Yenidən yığ və `node check.js --release` çağır. Hər ikisində 130/130 və çıxış 0, tək ötürülən HTML asılılığı daşımır. Mövcud rəsmi paketdə həmin qüsurun olduğuna dair dəlil yoxdur. Üslub importunu və element atributlarını sıradan asılı olmadan yoxla. Hər iki süni qüsur çıxış 1, düzgün daxili paket çıxış 0 verməlidir.

## İlkin hadisələr · P2

### QA-104 · P ilə davam əmri işləmir

**GD · README, idarəetmə cədvəli · app.js 220–234.** Oyuna başla, 100 ms, P, 500 ms, P, 100 ms. İkinci P-dən sonra hələ fasilədir. Eyni gedişdə Esc → Esc davam edir. Ekrandakı təlimat və README ilə düymə davranışını eyniləşdir. Təkrar keydown fasiləni özbaşına açmamalıdır.

### QA-107 · Ekran nəzarət tamamlanmadan 30,0 yazır

**GD + WG · R01 · app.js 190, world.js 346.** Paket UI-də “Dar döngə” və ya “Açıq yol” seçib giriş vermədən 20 ms kadrlarla irəlilə. 1912–1914-cü kadrlarda (38,24–38,28 s) faktiki nəzarət 29,9501449275–29,9901449275-dir. Ekranda “30,0 / 30 s” görünür, yekun hələ yoxdur. B yalnız 38,2898550725-də qalibdir. Bu halda səhv göstəricidədir. Nəzarətin onda birini aşağı kəs, 29,96-da rəqib girişi və normal tamamlama ilə yenidən yoxla.

### QA-109 · Tək qalmış komandirə işləməyən əmr düymələri göstərilir

**GD · M0-16a · app.js 203–206, style.css 67.** A05 tək sağdır, (0,9) nöqtəsində 7 ox, 10 s nəzarət. B sağdır. Digit3-dən sonra Q və E aktivdir. E faktiki rədd olunur, səbəb sətri 950 px və aşağıda gizlənir. A06 sağ qalanda E bir dəfə qəbul edilir. 1 s sonra hər iki halda 11 s və 7 ox qalır. Əmr alan olmadıqda hər iki düymə sönməli, səbəb kiçik ekranda görünməli, mümkün əmrlər açıq qalmalıdır.

### QA-110 · İtki anında iki fərqli oyunçu göstərilir

**GD · app.js 270–283.** QA-101 məcburi təhvilində 4,90–4,92-də A01 seçilib, bildiriş A01-dir, panel A05-in 49/78 və 8 oxunu saxlayır. Seçim itki ilə dəyişəndə həmin kadrda paneli yenilə. Qəbul üçün ilk kadrdan ID, can və sursat canlı seçilmiş döyüşçüyə uyğun olmalıdır.

### QA-112 · Fasilə və yekunda eyni kadr yenidən çəkilir

**GD + WG · app.js 276–307, world.js 672–735.** 1280×720 DPR 1, Node VM və @napi-rs/canvas 0.1.100. Dar döngə, 165 × 20 ms, Esc, bir sabitləşmə, sonra 30 × 20 ms. 30 tam çəkiliş, yalnız bir fərqli RGBA izi. Davamdan 100 ms sonra görüntü dəyişir. B qalib gəldikdən və ölçü yeniləndikdən sonra da 30 eyni çəkiliş var. 839e3d72a-da fasilə/yekun 228/237 ms cəmi, tam iz hesablaması xaric. Hərəkətsiz vəziyyətdə dəyişiklik bayrağı saxla. Qəbul üçün sabitləşmədən sonra 30 çağırışda 0 əlavə çəkiliş, ölçü və rejim dəyişərkən yeni görüntü lazımdır.

### QA-113 · Sınaq faylı boşaldıqda buraxılış uğurlu sayılır

**PM · 839e3d72a · check.js.** Ayrı nüsxədə tests.js-i yalnız şərhlə saxla. 69 sınaq itir, Node boş faylı 1 keçid sayır və 62/62 ilə qəbul edilir. Faylı tam siləndə çıxış 1-dir. Məcburi qruplarda gözlənən sınaq identifikatorlarını yoxla. Boşalmış və itmiş qrup hər ikisi uğursuz olmalıdır.

### QA-114 · Kadrın tam addım həddində vaxt bir addım geri qalır

**GD · app.js 283.** 80 ms bir kadr 0,06 verir, 4 × 20 ms 0,08 verir. 10 × 100 ms nəticəsi 0,98, 50 × 20 ms isə 1,00-dır. Qalıq sonrakı kadrda ödənə bilər. Bu, QA-101-dən ayrıca yuvarlaqlaşdırma problemidir. Tam vaxt vahidlərindən və ya məhdud ədədi dözümlülükdən istifadə et. 19,999 ms erkən addım yaratmamalıdır. 80 və 1000 ms bölünmə üsulundan asılı olmamalıdır.

## Sınaq həssaslığı və ölçü

İki ilkin nüsxənin hər birində dörd yeni QA faylı 22 sınaq, 13 keçid, 9 uğursuzluq verdi. Eyni qüsur bir neçə tərəfdə sınanır. Qəsdən yaradılmış boşluqlar real istifadəçi qüsurlarından ayrılıb. 6 fərqli görünüş və ölçüdə gizli B06-nı hərəkət etdirmək 0 pikseli dəyişdi, A05 görünüşündə 184–17 164 piksel dəyişdi. Görmə süzgəcini müvəqqəti çıxaranda 6 halın hamısı sızmanı müəyyənləşdirdi.

839e3d72a-da Node Battle.step, adaptiv Dar döngə, əmrsiz, 20 ms addım, 2 isinmə və hərəsində 1 915 çağırış olan 3 təkrarda p95 12,349 / 11,217 / 8,412 mikrosaniyə. 11 ardıcıl təkrarda başlanğıc vəziyyət uyğun gəldi. Müvəqqəti köhnə ox, sursat və qərar qalığı üçü də tutuldu. Bu ölçülərdən GPU, FPS və ya bütün yaddaş sızmaları barədə nəticə çıxarılmır.

## Növbəti yoxlama

Hər düzəlişdə eyni giriş və nəzarət variantları yeni SHA-da təkrar işlədiləcək. Təkcə mövcud sınaqların yaşıl olması ilə bu qeyd bağlanmır. Sınaq mənbələri və əlavə nəticələr bu qolda ayrıca veriləcək.
