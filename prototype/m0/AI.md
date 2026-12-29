# M0 · AI və tarix üzrə təhvil

**Bitdi · 29 dekabr 2026.** Yekun təhvil və təkrar addımları §13-dədir. `m0-ai` qolunun özündə 175/175 sınaq keçdi. Dörd digər qoldan uyğun fayllar əlavə edilən yerli nüsxədə 420/420 sınaq keçdi. Əvvəlki bölmələr hər mərhələdə istifadə edilən versiyaların gündəliyidir.

## 01 · 29 dekabr 2026 · Döyüşlərin təkrarlana bilən ilkin ölçüsü

Əsas AI və QA `c679ce3b3be74f39ca7b2000580a6c3c6c168f92`, təmiz inteqrasiya `839e3d72a438059060dd3ed4ba68ecbf047760de`. QA.md ilkin baxışda mövcud deyildi. Yeni fayllar `ai-battles.test.js` və bu qeyddir. Hər iki ssenaridə oyunun öz Battle.step və Commander modulları işləyir. “Klassik” rejimdə interfeys uyğunlaşan sərkərdəni açmadığı üçün həmin rejim hesablanmır.

**Təkrar.** Node.js 24.24.0 ilə `node check.js` ilkin 130/130, ölçü sınaqları ilə 132/132, buraxılan 0. `node ai-battles.test.js --batch 0 4096` eyni nəticəni verən dörd 1024-lük ardıcıl hissədə işlədildi. Bir gediş üçün ikinci arqumenti 1 seçin. Hər sətir döyüş nömrəsi, ssenari, 20 millisaniyəlik addımla əmrlər, qəbul, nəticə, səbəb, vaxt, iki tərəfin sağ sayı, oxu, ilk plan, plan keçidləri və qərar sayını verir. Alt gedişlər ayrıca avtomatik test kimi sayılmır.

| Əmr ailəsi | A qalib | B qalib | Vaxt bitdi |
|---|---:|---:|---:|
| Erkən hücum | 8 | 504 | 0 |
| Əvvəl süvari | 180 | 332 | 0 |
| Əvvəl piyada | 240 | 230 | 42 |
| Oxçunu ehtiyatda saxla | 512 | 0 | 0 |
| Piyadanı saxla və yenidən irəlilət | 120 | 392 | 0 |
| Hamısını göndər, oxçunu saxla | 19 | 492 | 1 |
| Süvarini saxla və yenidən irəlilət | 340 | 172 | 0 |
| Gec hücum | 231 | 278 | 3 |
| Cəm | 1650 | 2400 | 46 |

**Tənqidi nəticə.** 4096 fərqli ssenari və əmr cədvəli, iki xəritəyə tətbiq edilən 2048 cüt giriş var. Yalnız 67 cütdə qalib fərqlənib. Orta müddət 44,3 oyun saniyəsi idi. 1033 gedişdə ən azı bir əmr qəbul edilmədi. Bu sayda ünvanın artıq itirilməsi də mümkündür. Cədvəllərin müxtəlifliyi bütün döyüşlərin müxtəlif trayektoriya alması demək deyil. Əmrlər sabitdir, insan reaksiyası ölçülmür.

**Əks nümunə.** Erkən hücumda yüksək üstünlük gec oxçuya qarşı sıfır qələbəni gizlədir. Oyunun əvvəlində əmrsiz gözləmə və açılışdan sonra 10-cu saniyədə oxçunun irəliləməsi əks nəticələri qoruyan iki nəzarət halıdır. Növbəti iş müşahidə və varis səhvlərini bağlamaq, sonra ehtiyatın hərəkətini ayrıca girişlərlə sınamaqdır. Döyüş qaydaları, HTML və başqa rolun faylları göndərilmir. Cihaz, brauzer və insan sınağı bu ölçüyə daxil deyil.

## 02 · 29 dekabr · Cəbanidən Şərura

Əsas `1296fda`, inteqrasiya `839e3d7`, QA `b9520c9`. [Mətnlər](history/serur.az.json) və [mənbə kartları](history/serur-sources.md) əlavə edildi. İki giriş, üç Şərur kartı, iki avadanlıq və iki muzey qeydi Azərbaycan dilindədir. Əşyanın üzərindəki ad onun kimə məxsus olduğunu sübut etmir. Təbrizdə 1522-ci ildə zərb olunan HCR18187 şahisi 1501-ci ilin əşyası kimi verilməyib. Eyni salnamənin iki nəşri iki şahid sayılmır.

JSON oxundu, 9 fərqli açar və istifadə edilmiş 13 mənbənin hamısı cədvəldə tapıldı. `node check.js` 132/132, buraxılan 0. Oyunçu nəticəsi ayrıca saxlanmalıdır. Menyuya inteqrasiya aparılmayıb. Birbaşa əlyazma və ikinci tarix redaktoru yoxlaması açıqdır. Növbəti AI işi QA-106-dakı varis fərqidir.

## 03 · R02, R04 və QA-106 · varisin seçim sərhədi

Əsas AI `a28c47b`, inteqrasiya `f0b7ab4`, QA `d2cb93e`. Dəyişənlər `commander.js`, `ai-intel.test.js`, `ai-succession.test.js` və bu qeyd.

**Qüsur.** B01-in özünün gördüyü, bölüyə çatmayan cinah məlumatı ölümdən sonra siyahıdan silinirdi. Lakin göndərilməmiş planı 0,05 dəyişmə həddi vasitəsilə B02-nin ilk seçimində qalırdı. QA-nın −24/−13 gedişlərində eyni məlumatla B05 bir dəfə dayanır, başqa dəfə irəliləyirdi. İkinci müstəqil ssenaridə B03-ün çatmış xəbəri hər iki tərəfdə eyni idi, üç əsgərin əmri yenə fərqlənirdi.

**Düzəliş.** Komandir dəyişdikdə əvvəlki planın üstünlüyü silinir. Döyüşdə artıq qəbul olunmuş bölük əmri yeni qəbuladək qalır. Eyni vaxtda varis dərhal öz adından qərar verir. Eyni müşahidə nömrəsi başqa ad və ya xəbərçi ilə inamı təkrar artırmır. Zidd surətlər, vaxtı köhnəlmiş nömrənin təkrar istifadəsi, etibarsız koordinat və başqa döyüşün obyekti yoxlanır.

**Dəlil.** Köhnə kodda yeni 11 əks-sınağın 10-u uğursuz idi. Düzəlişdən sonra `node --test ai-intel.test.js ai-succession.test.js` 11/11. Təmiz inteqrasiyada `node check.js` 143/143, buraxılan 0. Eyni oyun mənbələrinin `839e3d7` təmiz nüsxəsində yerli yığıma `node check.js --release` də 143/143 verdi. HTML repoya göndərilmədi. QA qolundan ayrıca götürülən `node --test qa-ai-boundaries.test.js` 4/5. QA-106 hər iki müstəqil ssenaridə düzəlib. QA-103-də məhz 0,72 saniyədə dost xətti bağlayanda 8/0 əvəzinə 7/1 qalır. Ondan əvvəl bağlı və açıq nəzarətlər düzgün işləyir. Buraxılış qərarı GD-nin battle.js faylındadır.

**Təkrar ölçü.** Eyni 0–4095 girişlərində A 1641, B 2412, vaxt 43. A-dan B-yə 13, B-dən A-ya 4, heç-heçədən B-yə 3 dəyişiklik oldu. Bu düzəlişin qəbul meyarı gizli xəbərin təsirinin itməsi idi. Gec oxçu qarşısında 0/512 problemi qalır. Növbəti addım taktikanı ayrıca sınaq dəstində ölçməkdir.

## 04 · Meydana mərhələli giriş və hərəkətli oyunçu

Əvvəlki sərkərdə `dba027b`, inteqrasiya `6245316e`, QA `40cf706b`. Fayllar `commander.js`, `ai-stagger.test.js`, `ai-battles.test.js` və bu qeyd.

B06 sıradan çıxıbsa və B01-in yanında oxu qalan B05 və azı iki piyada varsa, sərkərdə meydanı yeni tutan rəqibə qarşı piyadaları qısa müddət saxlayır. Şərtlər ictimai nəzarətin ilk 4 saniyəsi, yaşı ən çox 2 saniyə olan iki fərqli hədəf haqqında çatmış vizual məlumat, inam ən azı 0,5 və döyüş vaxtı 350 saniyədən azdır. Süvari sərkərdə və oxçu irəliləyir. Tək hədəf haqqında iki məlumat kifayət etmir. Şərtlərdən biri itəndə növbəti əmrdə adi plan işləyir.

**Seçim.** 512 nümunədə 1, 2, 2,5, 3, 4, 5 və 6 saniyəlik variantları yoxladım. Daha uzun gözləmə oyunçunun açıq xəritədə 10-cu saniyədə oxçu göndərərək qazandığı mövcud sınağı pozurdu. 4 saniyə ilə bir və iki hədəf variantları 4096 girişdə eyni 2738 qələbə verdi. İki hədəfdə əvvəlki qələbələrdən 42-si, tək hədəfdə 46-sı itdi. İki hədəf variantı seçildi.

| Eyni giriş hər iki sərkərdəyə verilib | B əvvəl → sonra | Vaxt bitdi | Əvvəl A, sonra B | Əvvəl B, sonra A |
|---|---:|---:|---:|---:|
| Seçim · `--batch 0 4096` | 2412 → 2738 | 43 → 43 | 368 | 42 |
| Seçim · `--active 12288 768` | 604 → 601 | 8 → 9 | 34 | 35 |
| Ayrı yoxlama · `--batch 65536 2048` | 1207 → 1387 | 17 → 19 | 204 | 22 |
| Ayrı yoxlama · `--active 72000 1024` | 745 → 780 | 19 → 23 | 71 | 33 |

Təkrar üçün sətirdəki arqumentləri `node ai-battles.test.js` əmrinə əlavə edin. Köhnə versiya üçün yalnız commander.js faylını əvvəlki versiyaya qaytarın. `--active` ilk 30 saniyədə öz mövqeyinə görə 200 ms addımla hərəkət, blok və zərbə seçən oyunçu ssenarisidir. Dörd dəstdə xəritə, əmr və oyunçu girişləri birləşməsinə görə 7936 fərqli hal var. Bunlar eyni mexanikanın variantlarıdır, insan sınağı keçirilməyib.

**Zəiflik.** Oxçunu gec göndərən rəqibə qarşı 0/512 → 122/512, ayrı yoxlamada 0/256 → 64/256. Bu rəqib hələ də üstün gəlir. Hərəkətli oyunçunun seçim dəstində üç qələbə itirilib. Ayrı yoxlamalarda əvvəlki 2 və 6 qələbə vaxtın bitməsinə çevrilib. Məğlubiyyətləri `--batch 65784 1` və `--active 72027 1`, yaxşılaşmaları 65586 və 72006 ilə müqayisə etmək olar.

**Yoxlama.** Yeni mərhələ sınaqları əvvəl 0/3, indi 3/3. Təmiz inteqrasiya nüsxəsində `node check.js` və yerli yığımla `node check.js --release` 158/158, buraxılan 0. Ayrı QA sınağı yenə 4/5, açıq məsələ QA-103 (GD). Növbədə yolun bağlanması və xəbərin mənşəyi dayanır.

## 05 · Zidd xəbərlər, meydanın qatı və iki fərqli açılış

Əsas AI `aceb1489`, inteqrasiya `3b9165ef`, QA `2fb4e02d`. Dəyişənlər `commander.js`, `ai-intel-edge.test.js`, `ai-contact-geometry.test.js` və bu qeyd.

**Xəbərin mənşəyi.** Eyni müşahidəçi, növ, hadisə və an üçün zidd mövqelər eyni anda gəlsə, kiçik nömrənin qalib gəlməsi təsadüfi əmr yaradırdı. Zidd qrup indi yeni adla da keçmir. Müstəqil şahid, ilk çatmış düzgün xəbər və yeni müşahidə qorunur. Əsgərin sıradan çıxdığı ilk məlum andan sonra onun adından yaradılan müşahidə qərara düşmür. Əvvəlki xəbər yolda qala bilir. Bu süni girişləri sınaq üçün xəbər sisteminə verdik.

**Real səhnə.** Üst qatda eyni x və y nöqtəsi, yaxud y=4,9996 rəqibi səhvən meydanda sayılırdı. Görünən təmasın qatı və dəqiq koordinatdan çıxarılan meydan statusu müşahidədə saxlanır. Sonrakı hərəkəti izlənmir. Sərhəd Battle.inZone ilə tutuşdurulur. Dəqiq koordinatlar ekranda göstərilməzdən əvvəl təsnif edilir.

**Yeni asılılıq.** Əvvəlki dəyişiklik yeni GD açılışının `reserve` variantında oyunçunun 1-ci saniyədə piyada, 6-cı saniyədə süvari göndərərək qazana bildiyi yolu bağlayırdı. 10-cu saniyədə meydan yenidən əl dəyişəndə hücumdakı ön sıra dayanırdı. İndi sərkərdənin gördüyü, aşağı qatda meydandan ən çox 2 m uzaqdakı irəliləyən piyadaya görə həmin qrup dayandırılmır. Xəritənin variantı və oyunçunun gələcək əmrləri qərara daxil deyil.

**Sınaq.** İki yeni fayl əvvəldə 1/10, sonradan 10/10. `node --test game-bend.test.js` əvvəl 5/6, indi 6/6. `node --test qa-ai-boundaries.test.js` 5/5. GD-nin daxil edilmiş atış düzəlişi QA-103-ü də bu nüsxədə bağlayır. Təmiz nüsxədə `node check.js` və `node check.js --release` 206/206, buraxılan 0.

**Qiymət.** Yeni döyüş qaydaları ilə `node ai-battles.test.js --batch 81920 1024` əvvəl 695 B qələbəsi, yalnız müşahidə düzəlişi ilə 695, irəliləyən bütün piyadaları gözləmədən azad edəndə 673, görünən ön sıra qaydası ilə 691 verdi. Hər birində vaxt 8 dəfə bitdi. Son variantda dörd əvvəlki qələbə itdi. Oyunun iki fərqli həllini qorumaq bu kiçik itkiyə dəyər. Bu 1024 giriş seçimdə işlənib. Yeni `reserve` düzülüşü bu toplu ölçüyə daxil edilməyib, ayrıca cüt sınaqda yoxlanıb. Növbəti məsələ bağlı keçiddir.

## 06 · QA-119 və QA-120 · Şərur, ikinci redaktə

Əsas AI `52f3dc5f`, inteqrasiya `79663723`, QA `732dfd63`. Dəyişənlər `history/serur.az.json`, `history/serur-sources.md`, `ai-history.test.js` və bu qeyd.

**Məzmun.** 10 kart, 21 işlənən mənbə açarı. 1500-cü il Cəbani döyüşü ilə Şirvanın 1538-ci ildə birbaşa Səfəvi idarəsinə keçməsi ayrıldı. A26-nın s. 99, qeyd 9 məlumatı A16 ilə ziddiyyət kimi yazıldı. Şərur üçün 1501 seçimini dəstəkləyən dəlillərin yanında 1502 yazı variantı görünür. Eyni müəllifin iki məqaləsi və eyni ilkin təsvirin təkrarları ayrı şahid sayılmır. Yeni dəbilqə kartında yazı ilə şəxsi sahiblik ayrılır. 25,4 və 28,3 sm ölçü fərqi dəftərdə açıqdır.

**Yoxlama.** Təmiz nüsxədə `node check.js` və `node check.js --release` 220/220, buraxılan 0. Buraya iki yeni məzmun testi daxildir. Əvvəlki mətn paketi yeni yoxlamada 0/2 idi. Ayrı qovluqda QA qolunun `qa-history.test.js` faylı ilə `node --test ai-history.test.js qa-history.test.js game-bend.test.js` 12/12. Yeni GD açılışında əvvəl pozulan 112-ci sətir də keçir. Üç ayrı nüsxədə iki tarix faylına aid altı sınaq işə salındı. Yarımçıq JSON, itmiş HCR18187 sətri və sikkə ilinin 1501-ə dəyişməsi müvafiq 6, 4, 3 uğursuzluqla çıxış 1 verdi. Təmiz paket çıxış 0 verdi.

**Təhvil.** Mətnlər oflayn interfeysə qoşulmayıb. Mənbə əlaqəsinin sınağı tarixçinin rəyini əvəz etmir. QA-119-un məcburi sınaq siyahısı PM-ə aiddir. `check.js` daxilində history/ qovluğunu daşıyan inteqrasiya yoxlamasına `ai-history.test.js` və QA-nın `qa-history.test.js` fayllarını məcburi əlavə etmək lazımdır. AI qolunun köhnə yığım aləti history/ qovluğunu buraxılış nüsxəsinə daşımır. Buraxılış nəticələri qeyd edilən inteqrasiya nüsxəsinə aiddir. Növbəti iş R05-də görünən maneədir.

## 07 · QA-126 və QA-130 · Xəbərin təkrarı və dəqiq vaxt

Əsas AI `124f4d27`, inteqrasiya `c2de54af`, QA `c5e2f583`. Fayllar `commander.js`, `ai-intel-edge.test.js`, `ai-stagger.test.js` və bu qeyd.

**QA-126.** B02 eyni anda eyni G1 nömrəsi ilə iki zidd mövqe bildirir. Əvvəl nömrə bloklanırdı, G5 eyni müşahidəni bərpa edirdi. İndi müşahidənin mənşəyi də etibarsız qalır. Ziddiyyətli cütlə bir vaxtda və ya sonra gələn başqa nömrə keçmir. Əvvəldən qəbul olunmuş düzgün xəbər, başqa müşahidəçi və daha yeni müşahidə qorunur. Eyni qayda səs istiqamətinə aiddir. Qüsur süni məlumat girişində təkrarlandı.

**QA-130.** Meydan vaxtını mində bir saniyəyə yuvarlaqlaşdırmaq 3,9996-da erkən irəliləməyə səbəb olurdu. Qərar indi verilən dəqiq vaxtla işləyir. 3,9999999999-da gözləmə, 4-də və 4,0000000001-də irəliləmə yoxlanılıb.

**Dəlil.** QA qolundan `qa-ai-origin.test.js`, `qa-stagger.test.js` ayrıca nüsxəyə əlavə edildi. Bu iki fayl əvvəl 6/9, indi 9/9. `node --test qa-ai-origin.test.js qa-stagger.test.js ai-intel-edge.test.js ai-stagger.test.js` 15/21-dən 21/21-ə keçdi. Bu müvəqqəti nüsxədə `node check.js` və `node check.js --release` hərəsi 304/304, buraxılan 0. QA mənbələri dəyişdirilməyib. Yeni inteqrasiyada QA-119 üçün tələb olunan QA tarix sınağı artıq məcburidir. Növbədə QA-127 üzrə düzülüş cütləri və bağlı keçid yoxlaması var.

## 08 · QA-127 · Ehtiyat və iki fərqli süvari düzülüşü

Əsas AI `eed1a4eb`, inteqrasiya `c2de54af`, QA `cdb3cad3`. Dəyişənlər `commander.js`, `ai-reserve.test.js`, `ai-battles.test.js` və bu qeyd.

**Qərar.** Meydanda iki və ya üç təzə təmas, arxa mövqedən çatmış ayrıca vizual xəbər olduqda sərkərdə meydanın rəqibə keçməsindən sonra ilk 6 saniyədə geridə qala bilir. Oxçunu önə göndərir. Rəqibin silahı və əmri oxunmur. Yeni planı ən çox 3 saniyəlik xəbər aça bilər. Əvvəlki ehtiyatı ən çox 5 saniyəlik eyni xəbər və oxçunun artıq qəbul etdiyi irəliləmə əmri davam etdirə bilir. Adi müdafiə və başqa bir köhnə xəbər bu güzəşti almır. Müdaxilə şərtləri ödənirsə, dörd təmas zamanı qüvvəni bölməyin üstünlüyü azalır. Meydan boşalanda köhnə gözləmə planı sərkərdəni kənarda saxlamır. Planı dəyişmək üçün 0,05 həddi qorunub.

**Ölçü.** Hər üç düzülüşdə eyni əmr vaxtları işlədildi. Hərəkətli oyunçuda yol və zərbə ssenarisi də eynidir. Hər sətirdə B qələbəsi, sonra vaxtın bitməsi göstərilir. Köhnə AI-nin müqayisəsi üçün yeni ölçü faylının yanında yalnız commander.js-i `eed1a4eb` ilə dəyişmək lazımdır. Təkrar üçün GD-nin bendVariant qəbul edən döyüş mənbəsini işlədin. Köhnə döyüş mənbəyi cüt sınaqda açıq xəta verir.

| Əmr və düzülüş | Giriş | B əvvəl → sonra | Vaxt əvvəl → sonra | B → A | B → vaxt |
|---|---:|---:|---:|---:|---:|
| Sabit · Açıq yol | 1024 | 678 → 881 | 7 → 5 | 18 | 4 |
| Sabit · Dar döngə, road | 1024 | 668 → 867 | 9 → 7 | 26 | 1 |
| Sabit · Dar döngə, reserve | 1024 | 628 → 633 | 7 → 7 | 16 | 0 |
| Hərəkətli · Açıq yol | 512 | 381 → 410 | 15 → 8 | 24 | 2 |
| Hərəkətli · Dar döngə, road | 512 | 370 → 409 | 11 → 6 | 23 | 3 |
| Hərəkətli · Dar döngə, reserve | 512 | 385 → 385 | 14 → 13 | 6 | 2 |

- `node ai-battles.test.js --batch 98304 2048 --paired` 1024 əmr cədvəli üzrə 3072 döyüş verir. B 1974 → 2381, vaxt 23 → 19. Yalnız süvari düzülüşü dəyişəndə nəticə 346 → 367 cütdə fərqlənir.
- `node ai-battles.test.js --active 104448 1024 --paired` 512 cədvəl üzrə 1536 döyüş verir. B 1136 → 1204, vaxt 40 → 27. Nəticəsi fərqli cütlər 201 → 175. Hərəkətli reserve düzülüşündə ümumi qələbə sayı dəyişməyib.
- `policy=reserve` oyunçunun oxçunu gec göndərməsidir. `bendVariant=reserve` rəqib süvarisinin başlanğıc mövqeyidir. Birincinin üç düzülüş üzrə nəticəsi sabitdə 127 → 285 (384 hal), hərəkətlidə 152 → 179 (192 hal). 65784 və 72027 əvvəlki məğlubiyyətdən B-nin meydan qələbəsinə çevrildi. Hərəkətli sürətli hücumda 130 → 126 geriləmə var. Bu nümunələr insan balansını ölçmür.
- **QA-132 açıqdır.** Əvvəlki 1,34 / 6,14 / 9,52 gedişi yeni taktikada 43,81-də B qələbəsi verir. Ancaq `--batch 98404 1` girişində A piyada 0,66, oxçu 7,66, süvari 8,82 saniyədə irəli gedir. 30 və 40 saniyədə oxçular bir-birini görür, məsafə 6,6736 m, hər iki tərəfdə 22 can və sıfır ox qalır. Döyüş 360-da bitir. Sabit sınağın 19 vaxt nəticəsinin 13-də sursatsız, görünən, 6 m-dən uzaq iki oxçu 60–70 saniyələrdə tərpənmir. GD üçün `battle.js` botun hədəf seçimi açıqdır. Qalibin dəyişməsi kök səbəbin həlli sayılmır.

**Sınaq.** Yeddi ehtiyat sınağı əvvəl 0/7, indi 7/7. QA-nın iki əlavə faylı daxil olmaqla təmiz nüsxədə `node check.js` və `node check.js --release` 312/312, buraxılan 0. Dar döngənin hər iki oyunçu həlli və əks gedişlər dəyişməyib. Növbədə yol və sursatsız oxçu üçün davranış sınağı var.

## 09 · R05 · Qapı bağlı olanda bölüyün vaxt itirməməsi

Əsas AI `6790d75e`, inteqrasiya `c2de54af`, QA `972326a5`, ayrıca GD `61a11c86`. Dəyişənlər `commander.js`, `ai-gate-intel.test.js`, `ai-reserve-bridge.test.js` və bu qeyd.

**Davranış.** Cənubdan Q1-ə yaxınlaşan piyada öz qatında sahibsiz atı görürsə, keçidin eni ilə hər iki tərəfin bağlanıb-bağlanmadığını yoxlayır. Yarım en 1,6 m, piyada radiusu 0,39 m, at üçün keçid ehtiyatı 0,91 m. At qapının içindədirsə və mərkəzdən yayınma 0,09 m-dən çox deyilsə, hər iki tərəf bağlı sayılır. Sərkərdəyə yalnız piyadanın öz keçidi barədə xəbər çatır. Gizli düşmən, atın kimliyi, məxsusiyyəti və koordinatı xəbərdə saxlanmır. Xəbər piyadadan iki saniyəyə çatır. Müşahidədən üç saniyə keçməyibsə və həmin piyada hələ də sıradadırsa, əlavə gözləmə verilmədən qrup irəliləyir. Fiziki marşrutu GD-nin döyüş sistemi hesablayır.

**Əks hallar.** Maneə divar arxasında, başqa qatda, yaxud yan keçid açıqdırsa eyni qərar alınır. İtirilən piyadanın xəbəri qrupu vaxtından əvvəl buraxmır. Üç yol sınağı əvvəl 1/3, indi 3/3. Müstəqil sınaq iki kəşfiyyatçıdan gələn ayrı xəbərlərin bir-birinin beş saniyəlik güzəştini almamasını yoxlayır. Yeni nüsxədə QA-nın iki əlavə faylı ilə `node check.js` və `node check.js --release` 316/316, buraxılan 0.

**Fiziki keçid.** Qapıdakı atın 3 üfüqi və 5 şaquli mövqeyi, piyadanın 7 üfüqi və 3 şaquli başlanğıcı ilə 315 hal sınaqdan keçirildi. B02-nin 12 saniyədə meydana girişi əvvəlki döyüş mənbəyi ilə 3/315, GD-nin yeni hərəkət sistemi ilə 315/315 oldu. İkinci nüsxədə 315 keçidin hamısı şərq yolu ilə baş verdi. Bu irəliləyiş GD-nin dəyişən marşrut hesabına aiddir. İki kənar hal açıqdır. QA-133-də klassik B04 qapıdan kənarda ilişir. GD-nin yeni `game-cross-plan.test.js` nümunəsində əlavə süvari sağ ikən sərkərdənin də ehtiyatda qalması iki taktiki həlli pozur. Həmin birləşmə üçün ayrıca düzəliş yoxlanır.

## 10 · QA-137 · İkinci süvari və iki müdaxilə vaxtı

Əsas AI `fd70f056`, inteqrasiya `c2de54af`, GD `61a11c86` və `f516b84a`, QA `b08e6426`. Dəyişənlər `commander.js`, `ai-reserve.test.js` və bu qeyd.

**Qüsur və seçim.** Arxa xətt xəbəri gələndə ehtiyat süvarisi hələ sağ olsa belə sərkərdə arxada qalırdı. İndi həmin halda ikinci ehtiyat yaradılmır. Bu şərt A və B üçün eynidir. Oyunçunun düymələrini, səhnənin adını və hərəkət vaxtını bilməyə ehtiyac yoxdur. Əvvəlki əlavə süvari sınağı uğursuz idi. Düzəlişdən sonra 2-ci saniyədə piyada, 11-ci saniyədə oxçu, 6,60-da süvari göndərən oyunçu road-da qalib, reserve-də məğlubdur. Süvarini 7,60-da göndərdikdə nəticələr tərsinədir. GD-nin `node game-cross-plan.test.js --dense` sınağı ilə hər üç vaxt ±0,10 s dəyişdi. 11³ × 2 plan × 2 düzülüş = 5324 döyüşün hamısında uyğun nəticə alındı. Bu, hər GD nüsxəsində bir avtomatik sınaqdır.

**Əvəzində itki.** GD `61a11c86` və `--paired` ilə `--batch 135168 1024` dəstində B 1212 → 1150 / 1536, vaxt 10 → 15. `--active 145408 512` dəstində B 622 → 607 / 768, vaxt 11 → 16. Əlavə üç məhdudlaşdırma variantı sabit dəstdə 1148, 1152 və 1150 qələbə verdi. Sadə şərt seçildi. Yüksək qələbə sayı əvvəlki taktiki seçim itkisini kompensasiya etmirdi.

**Ayrı yoxlama.** GD `f516b84a` ilə eyni mənbələrdə, ölçü faylı sabit saxlanaraq, ehtiyat mexanikasından əvvəlki `eed1a4eb` və bu düzəliş müqayisə edildi. Yeni girişlər seçimin qurulmasında işlənməyib.

| Gediş | Hər düzülüşdə say | Açıq yol B və vaxt | Dar döngə road B və vaxt | Dar döngə reserve B və vaxt |
|---|---:|---|---|---|
| `--batch 155648 1024 --paired` | 512 | 342 → 409, 0 → 0 | 341 → 408, 0 → 0 | 335 → 340, 2 → 1 |
| `--active 174080 512 --paired` | 256 | 206 → 214, 4 → 1 | 194 → 204, 2 → 1 | 194 → 191, 6 → 8 |

Sabit B 1018 → 1157 / 1536. Hərəkətli B 594 → 609 / 768. Hərəkətli reserve düzülüşündə üç qələbə azalıb. Bunlar ssenari nəticələridir. İnsanlar üçün çətinlik ölçülməyib.

**İnteqrasiya.** `c2de54af` üzərinə GD `f516b84a` faylları, bu AI, QA-nın əlavə origin və stagger sınaqları ilə `node check.js` və `node check.js --release` 343/343, buraxılan 0. Son GD `439d6365` eyni döyüş mənbəyi ilə yeni QA-nın sursatsız oxçu yoxlamalarını 6/6 keçdi. 81924 gedişi 24,78-də bitdi. 30 saniyəyə qədər hər iki oxçunun sağ qalmasını tələb edən əvvəlki nümunənin ilkin şərti dəyişmişdi.

**Açıqdır.** Yeni QA qolundan `qa-mount-path.test.js` 1/3. QA-133 klassik rejimdədir, orada Commander çağırılmır. QA-134-də B06 150 addımda 17,7 m gedir, mövqeyindən cəmi 0,176 m uzaqlaşır, 135 dəfə dönür. 35-ci saniyədə B05-in əmri irəliləməkdir, hərəkət istiqaməti `battle.js` daxilində hesablanır. Maneəni fiziki keçməyən döyüşçünü sadəcə dayandırmaq həll sayılmır.

## 11 · Qarışıq əmrlər üzrə 4096 əlavə döyüş

AI `d891fe24`, GD `439d6365`, QA `a5f7d5f1`, inteqrasiya `c2de54af`. Yalnız bu qeyd dəyişir. QA-nın müstəqil sürücüsü işlədilib. Təmiz müvəqqəti nüsxədə `node qa-campaign.test.js --stress 425984 4096` ardıcıllığını dörd 1024-lük hissəyə böldüm. Başlanğıclar 425984, 427008, 428032 və 429056-dır.

| Göstərici | Say |
|---|---:|
| Real simulyasiya addımı | 9 338 732 |
| Qəbul edilmiş əmrlər | 53 086 |
| İdarə keçidi | 48 412 |
| Atılan ox | 45 678 |
| Sürücüsüz at | 7 918 |
| Düzgün yenidən başlatma | 4 096 |
| A, B və heç-heçə | 38, 4 042, 16 |

Saat, əvvəlki döyüşün ID-si, meydanın tutulması, itki və varis, ox uçotu, yekun hökm və sıfırlama qaydalarından heç biri bu girişlərdə pozulmadı. Örtüşmə hər beşinci 20 ms-lik oyun addımında, yəni 100 ms aralı ölçüldü. Eyni cüt üçün 0,10 m-dən çox gövdə örtüşməsi altı ardıcıl müşahidədə qeydə alınmadı. Birinci və altıncı ölçü arasında 500 ms var. Aradakı bütün oyun addımlarında örtüşmənin davam edib-etmədiyini bu ölçmə göstərmir. Oyunçu təsadüfi, çox vaxt zidd əmrlər verir. Klassik rejim də var. B qələbələrinin çoxluğu rəqibin insanlara qarşı balansını göstərmir.

**Əvvəlki birgə yoxlama.** GD `439d6365` və QA `a5f7d5f1` faylları ilə §13-də göstərilən altı xarici fayl üzrə 16/21 sınaq keçdi. Bu fayllar `m0-ai` qoluna daxil deyil. Nəticəyə QA-137 və QA-138 sınaqları daxildir və hər ikisi keçir. Qalan beş uğursuz sınaq üç problemə aiddir. QA-136-da üç hərəkət sərhədi, QA-133-də piyada və QA-134-də süvari. Təsadüfi girişlərin bu halları tutmaması onların düzəldiyini göstərmir.

## 12 · Şərur · Sikkələr və tarixi coğrafiya

Əsas AI `99e28bca`, inteqrasiya `c2de54af`, GD `439d6365`, QA `a5f7d5f1`. Fayllar `history/serur.az.json`, `history/serur-sources.md`, `ai-history.test.js` və bu qeyd.

Üçüncü redaktədə 11 kart, 24 mənbə açarı var. MATM907, NF 55579, hicri 907 ilə HCR18187, hicri 928 ayrı gümüş şahilərdir. Sikkə döyüşün miladi gününü təsdiqləmir. Müəllifin yazılı mənbəyə əsaslanan tarixləndirməsi ayrıca göstərilir. Rəsmi muzey kataloqu və nəşrin mətn nüsxəsi oxundu, muzey PDF-inin görüntüsü açılmadı. HG221 Şərur adının coğrafi sərhədi üçün, BAR66 at və süvari zirehləri arasındakı müqayisə üçün əlavə edildi. Həsən Rumlunun Seddon nəşrindəki səhifə fərqi açıq saxlanılıb.

İki məzmun testi əvvəlki paketlə 0/2, yenisi ilə 2/2. Ayrıca `m0-ai` qolunda `node --test ai-history.test.js` 2/2. İki sikkənin təsvirini eyniləşdirən sınaq nüsxəsi rədd olunur. QA-dan `qa-history.test.js` də əlavə olunanda 6/6. Əvvəlki yerli inteqrasiya nüsxəsində GD `439d6365` və QA-nın 17 sınaq faylı ilə 354/354 sınaq keçmişdi. Həmin aralıq ölçünü aşağıdakı tam yoxlama əvəz edir.

## 13 · AI & History · Yekun təhvil

**Vəziyyət — Bitdi.** AI & History üzrə açıq iş qalmayıb. Bu təhvil yalnız `AI.md` sənədini dəyişir. QA-139 üzrə §11-də vaxt vahidi düzəldildi. QA-140 üzrə qolun öz nəticəsi ilə birgə nəticənin mənbələri ayrıldı. QA qeydləri müvafiq olaraq `223f8869` və `c7c82376` nüsxələrindən oxundu.

### Yalnız m0-ai

`1320b7e2eaf111c08ce00d8b22a790f4651fc422` nüsxəsinin `prototype/m0` qovluğunda Node.js 24.24.0 ilə yoxlanıldı. Sərkərdənin son kod dəyişikliyi `d891fe2475ccb3e4a0261fe51e410da81649590e` nüsxəsindədir.

| Əmr | Nəticə | Əhatə |
|---|---:|---|
| `node check.js` | 175/175 | Yerli HTML yığılır, mövcud sınaqlar işləyir |
| `node check.js --release` | 175/175 | Bu qoldakı skript əlavə arqumenti ayırmır, eyni yığımı və yoxlamanı təkrarlayır |
| `node --test ai-history.test.js` | 2/2 | Yuxarıdakı 175 sınağa daxildir |

Bu qolda hazır HTML-in mənbəyə uyğunluğu ayrıca təsdiqlənmir. Hədəfli QA əmri üçün aşağıdakı fayllar tələb olunur. Təkcə AI qolunda sınaq bu şərti yoxlayıb ilk çatışmayan faylda çıxış kodu 1 verdi.

### Yerli inteqrasiya nüsxəsi

Boş müvəqqəti qovluqda aşağıdakı ardıcıllıqla hər SHA-nın `prototype/m0` qovluğundan göstərilən faylları köçürün. Eyni adlı fayl varsa sonrakı nüsxə onu əvəz edir. Git qollarını birləşdirməyə ehtiyac yoxdur.

| Qol | SHA | Fayllar |
|---|---|---|
| m0-night | `c2de54af254b814f2236045bf058bf79625bd89b` | İnteqrasiya əsası, o cümlədən bu qolun `check.js` və `build.js` faylları |
| m0-game | `9789243cc6ee6da548e86107ceb6acb4ffc3dc06` | `app.js`, `battle.js`, `index.html`, `style.css`, `ui-tests.js`, 11 `game-*.test.js` |
| m0-world | `1273b95577001eb07a50261e7d2e62e0321d40ea` | `world.js`, `render-tests.js`, `world-aim.test.js`, `world-obstacles.test.js` |
| m0-ai | `1320b7e2eaf111c08ce00d8b22a790f4651fc422` | `commander.js`, 10 `ai-*.test.js`, `history/` |
| m0-qa | `a5f7d5f13a4e351c4e49b44e6919a0831e679a61` | 27 `qa-*.test.js` |

Əvvəl `node check.js`, sonra `node check.js --release` işlədildi. Hər ikisində eyni 420 sınağın hamısı keçdi, buraxılan 0. İnteqrasiya skripti təzə yığımı yerli HTML ilə müqayisə etdi. Fayl 153 229 bayt, SHA-256 `5a08a52143761540a20f8e22df886217aae913f37ed9a37a7570b4f3267c8310`. Bu nəticə PM-in yayımladığı versiyaya aid deyil.

Altı fayl üzrə təkrar üçün ayrıca müvəqqəti nüsxədə bu əmrlər işlədildi. Faylın olmaması, boş olması, test xətası və sıfır test uğursuz nəticə verir.

```sh
set -eu
set -- qa-bow-infantry.test.js qa-bow-path.test.js qa-mount-path.test.js qa-horse-path.test.js game-cross-plan.test.js game-archer-melee.test.js
for f in "$@"; do
  test -s "$f" || { echo "Çatışmayan və ya boş fayl — $f" >&2; exit 1; }
done
node --test --test-reporter=tap "$@" > targeted.tap || { cat targeted.tap; exit 1; }
grep -E '^# tests [1-9][0-9]*$' targeted.tap
grep -E '^# (pass|fail|skipped) ' targeted.tap
```

Yeni tərkibdə **22/22** keçdi. Əvvəlki 21 sınağa bir hal əlavə olunub. QA-133 və QA-134-də ilişən piyada və süvari üzrə B04 meydançaya 15,48 saniyədə 65 canla, B06 isə 34,58 saniyədə 5 canla daxil oldu. QA-136, QA-137 və QA-138 üzrə də hədəfli sınaqlar keçdi. Bu nəticələr GD-nin yuxarıda göstərilən hərəkət kodundan asılıdır.

`node game-cross-plan.test.js --dense` ilə 5 324 döyüşdə §10-dakı hər iki taktiki seçim qorundu. Üç əmrin hər biri üçün ±100 ms aralıqda 11 vaxt seçildi. Bunlar bir avtomatik sınağın daxilindəki döyüşlərdir. §11-dəki 4 096 qarışıq gediş ayrıca ölçüdür. QA-139 üçün ölçmə qaydası `qa-campaign.test.js` faylının 34, 52, 54 və 61-ci sətirlərindədir.

### Məhdudiyyətlər və təhvil sərhədi

- Hərəkətli oyunçu ilə `reserve` altqrupunda rəqibin qələbələri 256 gedişdə 194-dən 191-ə düşdü. Digər qruplardakı artım insanla oynanış sınağını əvəz etmir.
- “Cəbanidən Şərura” üçün 11 kart və 24 mənbə açarı təhvil verildi. 1500-cü il Cəbani hadisəsi ilə Şirvanşahların 1538-ci ilədək davam edən hakimiyyəti ayrılıb. Şərur üçün 1501 əsas, 1502 alternativ tarix kimi qeyd olunub. İki sikkənin kataloq məlumatı və tarixi ayrıdır.
- Kartlar redaksiya layihəsidir. Tarix redaktorunun təsdiqi, səhnədə göstərilmə, tam 3D və real cihazda performans bu ölçüyə daxil deyil. PM-in qəbuluna və digər qollara dəyişiklik edilməyib.
