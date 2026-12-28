# Qala qapısı · M0 üzrə QA qərarı

**29 dekabr 2026 · M0-v1 · 6-ya 6 · müstəqil sənəd yoxlaması**  
Qərarın əhatəsi bu tarixli ilk bədii döyüşdür. İşlək paket təqdim edilməyib. Oyun, cihaz, idxal və oyunçu üzrə faktiki nəticə hər yerdə **yoxlanmayıb**.

## Qərar səhifəsi

| Sual | Hökm | Qərarın həddi və ən kiçik növbəti addım |
|---|---|---|
| 1. R01 və R02 yazıda uyğundurmu? | **Bəli. Əsas qaydalar üzrə sənədlər uyğun gəlir.** | R01a, R01b və R02 təsdiqlənib. §11-in yazılı P0 şərti ortaq hallar üzrə ödənir. 330→360 qələbədir. 360-da rəqib içəridədirsə tək nəzarət pozulur. Tam itki bir yekun verir. Varis əmr verə bilir. §3-dəki əlavə variantları eyni girişlə saxlayın. |
| 2. Boş səhnə, bir piyada, saat və yenidən başlama ilə ilk texniki işə keçmək olarmı? | **Bəli, məhdud başlanğıc üçün.** | Növbəti icrada yerli, öz sadə həndəsəsi olan səhnə, bir idarəçi, saat, açıq fasilə və bir dəfə yenilənən döyüş nömrəsi kifayətdir. İlk dəlil 129-da fasilə, real 134-də hələ 129 və iki basışdan bir yeni döyüş göstərən qısa qeyddir. Bu sənəd turunda həmin iş aparılmayıb. |
| 3. Oynanılan 6+6 qəbul edilirmi? | **Xeyr. Oyunda yoxlanmayıb.** | 12 insan və 4 atla iki tərəfli qayda izi, işlək qapı, tək zərbə və atış, ədalətli rəqib, təkrar idxal, cihaz gedişi və oyunçu müşahidəsi yoxdur. Əvvəl daxili sınaq nüsxəsi yaradılır. İnsan müşahidəsi həmin nüsxədən sonra qəbul dəlilidir. |

**Minimum iş siyahısı.** Hər sətir öz maneəsini aradan qaldırır. Birinin bağlanması digərlərini əvəz etmir.

| Maneə | Qərarı dəyişəcək ən kiçik dəlil | Məsul |
|---|---|---|
| Eyni anda iki səbəb, köhnə döyüşün təkrarı | 02b, 03b, 06a/b və 14 üzrə mərhələli qeyd, bir nəticə və iki basışa bir yeni nömrə | GD + QA |
| Görünən, amma işləməyən əmr hüququ | 15 üzrə hər iki tərəfdə 03-ün əmri 06-ya çatır, gec 01 rədd edilir, 04 dəyişir. 12b/c-də ox sayı 0/1 olur | GD + AI |
| Keçid, qapı və zərbə ayrı hesablanır | Eyni səhnədə dolu dar yol, açıq geniş yol, qalxan, daş və blok üçün görüntüyə bağlı hadisə qeydi | WG + GD + AI |
| Rəqib gizli məlumat ala bilər | Görünməyən sol və sağ variantda eyni qərar izi, həqiqi şahid olduqda yalnız xəbərin çatmasından sonra izahlı fərq | AI + GD |
| Paket və material təkrarlana bilmir | Versiya siyahısı, öz etalonunun iki idxalı, məhdud nümunəsiz təmiz yerli açılış, hüquq kartı | GD + WG |
| Profil və yük sübutsuzdur | Əvvəl 90 saniyəni qaydanı dəyişmədən tamamlayan giriş. Sonra §6-nın xam kadr, yaddaş, təkrar və istilik qeydləri | QA + GD + WG |
| Taktiki fayda və vaxt büdcəsi məlum deyil | §7 üzrə beş anonim müqayisə, §11 üzrə həftəlik saat həddi və faktiki əmək qeydi | QA + rəhbər |

**Ziddiyyət var** ifadəsi eyni girişə əks göstəriş üçündür. Köhnə auditdəki qadağa belə idi və burada ləğv olunur. **Qərar gözləyir** yalnız texniki detallara, məsələn, model gecikəndə təhvil anına və təkrarın hansı dünyanı açmasına aiddir. Əsas üç qərar yenidən səsverməyə çıxarılmır.

---

## 1. Düzəliş və dəlil sərhədi

Əvvəl K və Q açıldı. Rəhbərin mətni əsasında §2-nin ilkin gözləntiləri ayrıca yazıldı, sonra D, W, A və H ilə tutuşduruldu. Altı faylın hamısına giriş alındı. Köhnə sənədlər dəyişməyib. İstinadlar boş sətirlər daxil olmaqla birinci sətirdən sayılır. K-nın içindəki ilkin hesabat adları ilə bu sənədin qısa adlarını qarışdırmamaq üçün köhnə yerlər “ilkin” sözü ilə verilir.

| İşarə | Kitabxanadakı nüsxə | İstifadə sahəsi |
|---|---|---|
| K | QA_Cross_Agent_Audit.md | §3 itkilər, §7 qaydalar, §8 ölçmə, §9 xəritə, §11 qəbul, Əlavə C |
| Q | QA_Initial_Audit.md | §11 ilkin 78 qeyd, §12 bal şkalası |
| D | M0_Game_Developer_v1.md | §1.1–1.5 qərarlar, §2 hadisə qeydi, §3–5 mühərrik, ölçmə, düzəliş |
| W | M0_World_Graphics_v1.md | §1–3 məkan və görünüş, §4–8 idxal, yük, hüquqlar |
| A | M0_AI_v1.md | §1–2 vəziyyət, §3–5 yerli rəqib, §6–8 sonrakı iş və qəbul |
| H | M0_History_v1.md | §1–7 Şərur, mübahisəli istinad, anım və əmək |
| T | Rəhbərin 29.12.2026 tarixli M0 düzəliş tapşırığı | Təsdiqlənən üç qərar, 1–6 işçi bənd, 16 hal |

### 1.1. Öz auditimdə dəyişən hökm

| İlkin yer | Audit bəndi və qərarın gücü | Qüvvədə olan ifadə | Səbəb | Qəbul dəlili və məsul |
|---|---|---|---|---|
| İlkin GD 377–383, WG 603–613, AI 310–312, Q 257–264 | K §7.2 320, 330–336, §11 485 · R01a təsdiqli | 330-dan fasiləsiz tək A, 360-da rəqib yoxdur → A qalib. Vaxtı üstün tutan 336-cı sətirdəki alternativ çıxarılır. | Tamamlanmış nəzarəti saat ləğv etmir. | D58–63, A40–45, W131–136. GD və QA 329/330/331 ilə sərhədin üç anını təkrar edir. |
| Eyni ilkin yerlər | K §7.2 325, 333–334, §11 485 · R01b təsdiqli | Bütöv bir tərəf tükənəndə sağ tərəf dərhal qalibdir. Eynianlı iki tam itkidə qalib yoxdur. Yalnız meydanı gözləmək variantı çıxarılır. | Son əsgərdən sonra gözləmə və iki mükafat yaranmır. | D72–73, A55–56, W145–146. GD nəticə səbəbini, QA bölgə yazısını sayır. |
| İlkin GD 169–173, WG 208, AI 45–51, 73–79 | K §7.1 bənd 5, s. 315, §11 486 · R02 təsdiqli | **Yeni əmr qadağasını və rəqib planlayıcısının dayandırılmasını geri götürürəm.** Sağ əsgər komandanlığı alır. Hər iki tərəf sağ komandir və alıcı olduqda dərhal yeni əmr verə bilir. Tək komandir itkisi məğlubiyyət yaratmır. | Köhnə qaydam rəhbərin qərarına zidd idi. | 09, 10, 15, 16. GD səlahiyyəti, AI əmrin icrasını, WG görünən səbəbi, QA mənfi cütü yoxlayır. |
| İlkin AI 45–51, K 313–314 və 316 | K §7.1 bənd 3, 4, 6 · R02 işçi izah | A05-də qalmaq əmr menyusunu bağlamır. Köhnə sərkərdənin özbaşına ikinci əmri yoxdur. Hazırkı komandanın adından insanın yeni əmri mümkündür. | Özünümüdafiə, əmr hüququ və fiziki idarə ayrılır. | A05-dəykən 06 üçün iki fərqli əmr və iki fərqli müəllif dövrü. Sahibsiz atın payı sıfırdır. |

### 1.2. M0-v1 işçi müqaviləsi

Bu hissədəki konkret üsullar müqayisə bazasıdır. Təsdiqlənmiş hüququn icrasında seçim nömrəsi, zaman dəqiqliyi, kamera dayağı, əmr ünvanı və göstərici hədləri hələ texniki fərziyyədir.

- “Qala qapısı” müasir Bakıdan ilhamlanan bədii sınaqdır. Bir qapı, dar piyada keçidi, geniş süvari yolu, bir meydan və yerli rəqib var. A və B üçün 01 atlı sərkərdə, 02–04 piyada, 05 piyada oxçu, 06 süvaridir. Hər 05-də 8 ox olur. Cəmi 12 insan, 4 at. İki əmr, bir istiqamətli zərbə, blok, təhvil və təkrar kifayətdir. M1-də 48 insan və 14 at ayrıca ölçüləcək.
- Döyüş və nəzarət üçün bir simulyasiya saatı istifadə edilir. Giriş, hazırlıq, açıq fasilə və yerli fokus itkisi ikisini də saxlayır. Adi seçim, kamera və təhvil saxlamır. Real saat ayrıdır. Δ bir sabit addımdır. D36–41-də 0,020 s və addımdaxili vaxt təklifdir. Oyun 360-dan o tərəfə keçmir.
- Eyni anın dəyişməz sırası belədir. Döyüş və niyyət kimliyini yoxla → hərəkət və təmasları topla → eyni zərbələri əvvəlki vəziyyətdən birlikdə hesabla → bütün itkiləri çıxar → hər tərəfdə bir dəfə varis, sonra idarəçi və kamera hədəfi seç → buraxılış, ləğv və yeni əmr hüququnu yoxla → eyni qatdakı iştirakı yenilə → ikiqat tam itki → birtərəfli tam itki → fasiləsiz 30 → vaxt 360 → ilk uyğun səbəblə bir yekun. Ayrı anlar bir addıma düşsə də zaman sırası saxlanır.
- Piyadanın gövdə kökü və atlının yəhərdəki sürücü nöqtəsi yerə proyeksiya edilir. Xətt daxildir. Döyüşə qadir yaralı sayılır. Ox, sahibsiz at, başqa qat və fəaliyyətsiz insan sayılmır. Boşluq və mübahisə vaxtı silir. Eyni tərəfin boşluqsuz əvəzi vaxtı saxlayır.
- Komandir itiriləndə yalnız həmin tərəfin döyüşə qadir sağ insanları arasından ən kiçik sabit nömrə seçilir. Sağ idarəçi qalır. İtiriləni cari komandir əvəz edir. Heç kim qalmayıbsa varis yoxdur. Geri dönüş cari komandanın özünədirsə kamera yerində qalır. Yeni səlahiyyət yaraya, silaha, sursata, ata, yerə, məlumata və şəxs sayına toxunmur.
- Sağ atıcının keçiddən əvvəl açıq niyyəti yalnız təhvilə görə silinmir. Eyni anda və ya əvvəl itki və ləğv buraxılışı kəsir. Etibarlı buraxılış bir ox və bir azalmadır. Sonrakı itki ilkin müəllifi dəyişmir. Atın ayrıca sıradan çıxması M0-da bağlıdır.
- Bir döyüş bir nəticə, mükafat nəzərdə tutulubsa bir mükafat, ən çox bir sahib dəyişikliyi yaradır. Qalib yoxdursa və ya qalib artıq sahibdirsə dəyişiklik sıfırdır. Yekundan sonra fizika və giriş nəticəni dəyişmir.


## 2. Müstəqil QA nəticə cədvəli

Hər əsas hal ayrıca başlanır. Ardıcıl addımlar 01, 14 və 15-də öz gedişini davam etdirir. 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13 və 16 variantları göstərilən başlanğıca qaytarılır. İstisna yazılmayıbsa hər iki tərəf sağ, sahib və rəng B, meydan boş, idarə və kamera A01, komandirlər 01, hər 05-də 8 ox, uçuş 0-dır. B ilə güzgü ayrıca insan sınağıdır. Adi bot kamerası yoxdur. Tire nəticəyə aid olmayan sahədir. S “Mövqeyi saxla”, İ “İrəlilə”, Son isə yeni oyun əmrlərinin bağlanmasıdır. 15-də ayrıca ünvan kimi sağ qalan 06 seçilir, digər sağ dəstələr əvvəlki əmrindədir.

İlkin 56 sətirdə QA nəticələri digər üç cavabdan ayrıca çıxarılıb. Müqayisədən sonra eyni qaydalarla 05f, 07d, 09d/e, 11c, 12e, 13e və 14d/e ayrılıb. Bunlar və sonrakı cədvəl yeni unikal sınaq sayına çevrilmir. “8, uçuş 0” itirilmiş oxçuda son uçotdur. 12c-də oxun növbəti addımadək səthə dəymədiyi giriş seçilir. 16-da əvvəlki oxun uçuşu bitib.

### 2.1. Vaxt və iştirak

| Hal | Giriş | Eyni anın sırası | Nəzarət, saniyə | Nəticə, səbəb və bölgə | İlkin sərkərdə | Varis | İdarə olunan şəxs | Kamera və qayıdış | Əmr | Ox | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M0-01a | 100-dən A tək, 129-da B daxil | Giriş → mübahisə | 29→0 | Davam, B | — | — | — | — | S | — | yoxlanmayıb |
| M0-01b | 135-də B çıxır | Çıxış → A yenidən tək | 0-dan başlayır | Davam, B | — | — | — | — | S | — | yoxlanmayıb |
| M0-01c | 165-ə qədər A tək | 30 tamam → bağla | 30 | A, nəzarət, B→A | — | — | — | — | Son | — | yoxlanmayıb |
| M0-02a | A 329-dan tək | Nəzarət vaxtdan tez | 359-da 30 | A 359, B→A | — | — | — | — | Son | — | yoxlanmayıb |
| M0-02b | A 330-dan tək | İştirak → nəzarət → vaxt | 360-da 30 | A 360, B→A | — | — | — | — | Son | — | yoxlanmayıb |
| M0-02c | A 331-dən tək | Nəzarət çatmır → vaxt | 360-da 29 | Qalib yoxdur, B | — | — | — | — | Son | — | yoxlanmayıb |
| M0-03a | A 330, B 360−Δ-da xəttə çatır və qalır | Giriş → sıfır → vaxt | 30−Δ→0 | 360-da qalibsiz, B | — | — | — | — | Son | — | yoxlanmayıb |
| M0-03b | B düz 360-da xəttə çatır | Əvvəl iştirak → vaxt | 30 yazılmır, 0 | 360-da qalibsiz, B | — | — | — | — | Son | — | yoxlanmayıb |
| M0-03c | B üçün giriş niyyəti 360+Δ | 360-da yekun → gec giriş rədd | 30 | A 360, B→A | — | — | — | — | Son | — | yoxlanmayıb |
| M0-04a | 100-dən A02, 115-də A02 çıxır və A03 girir | Bir anda son tərkib, boşluq yoxdur | 15 davam | Maneə yoxsa A 130, B→A | — | — | — | — | S | — | yoxlanmayıb |
| M0-04b | A03 bir addım gec | 115 boş → 115+Δ giriş | 15→0→yeni 0 | Maneəsiz 145+Δ, B→A | — | — | — | — | S | — | yoxlanmayıb |
| M0-04c | 115-də A02 çıxır, heç kim girmir | Boşluq → sıfır | 15→0 | 360-da qalibsiz, B | — | — | — | — | S | — | yoxlanmayıb |
| M0-05a | Yalnız sürücüsüz at aşağıda | Atı iştirakdan çıxar | 0 | Davam, B | — | — | — | — | S | — | yoxlanmayıb |
| M0-05b | A-nın döyüşə qadir yaralısı aşağıda tək | Kök, qat və qabiliyyət → say | 0→artır | Yetərli vaxt varsa giriş+30-da A, B→A | — | — | — | — | S | — | yoxlanmayıb |
| M0-05c | Sıradan çıxmış A02 piyada | İtki → sayılmır | 0 | Davam, B | — | — | — | — | S | — | yoxlanmayıb |
| M0-05d | Oxçu üst keçiddə | Fərqli qat → sayılmır | 0 | Davam, B | — | — | — | — | S | — | yoxlanmayıb |
| M0-05e | A təkdir, B06 atlısı iki ölçü arasında kəsir | Yəhər nöqtəsi giriş g → çıxış ç | g-də sıfır, ç-də yeni başlanğıc | g yekundan gec deyilsə A ən tez ç+30, vaxt çatmayanda B qalır | — | — | — | — | S | — | yoxlanmayıb |
| M0-05f | B06 hər iki ölçü arasında yuxarıdan keçir | Qatı ayır → aşağıda A tək | Kəsilmədən artır | Başlanğıc+30 vaxtında çatırsa A, B→A | — | — | — | — | S | — | yoxlanmayıb |
| M0-06a | A02 120-dən tək, son B01 150-də itir | Zərbə → itki → A30 qeydi → tam itki üstün | 30-a çatma anı | A 150, B tükənib, B→A bir dəfə | A01 sağ, B01 itir | B-də yoxdur | A01→— | A01→yekun | Son | — | yoxlanmayıb |
| M0-06b | A 120-dən tək, 150-də son A01 və B01 birgə itir | Birgə itki → boşluq → ikiqat tükənmə | 0 | Qalibsiz 150, B | Hər iki 01 itirilib | Yoxdur | Heç kim | — | Son | — | yoxlanmayıb |
| M0-07a | 100-dən A, 129-da 5 real saniyəlik fasilə | Dondur → davam | Real 134-də oyun 129, nəzarət 29 | A oyun 130, real 135, B→A | — | — | — | — | S | — | yoxlanmayıb |
| M0-07b | 129-da fokus 5 saniyə itir | Dondur → köhnə düyməni burax → davam | Real 134-də oyun 129, nəzarət 29 | A oyun 130, real 135, B→A | — | — | — | — | S | — | yoxlanmayıb |
| M0-07c | 129-da 5 saniyəlik adi seçim | Vaxt gedir → yekun seçimi kəsir | Real 130-da oyun 130, nəzarət 30 | A real 130, B→A. 134-ə qədər oyun getmir | A01 | — | Qəbuladək A01 | Qəbuladək A01 | Son | — | yoxlanmayıb |
| M0-07d | 129-da A05 seçimi qəbul edilib, görünüş 5 s çəkməlidir | Təhvil → 130-da son | 30, oyun və real 130 | A, B→A. Kamera döyüşü uzatmır | A01 | — | A05 | A05 məntiqi hədəf | Son | 8, uçuş 0 | yoxlanmayıb |

### 2.2. İdarə və atış

| Hal | Giriş | Eyni anın sırası | Nəzarət, saniyə | Nəticə, səbəb və bölgə | İlkin sərkərdə | Varis | İdarə olunan şəxs | Kamera və qayıdış | Əmr | Ox | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M0-08a | A05 qəbuldan əvvəl itirilir | İtki → hədəf rədd | 0 | Davam, B | A01 | — | A01 | A01 | S, imtina görünür | 8, uçuş 0 | yoxlanmayıb |
| M0-08b | A05-dən qadir yaralı A01-ə qayıt | Canlılığı yoxla → təhvil | 0 | Davam, B | A01 yaralı | — | A01 | A01 cari yer | S, can artmır | 8, uçuş 0 | yoxlanmayıb |
| M0-08c | A01-ə yol bağlı, model hazırdır | Səlahiyyət → təhvil, yol şərt deyil | 0 | Davam, B | A01 | — | A01 | A01 | S | 8, uçuş 0 | yoxlanmayıb |
| M0-08d | Sağ A01 modeli gecikir, A05 sağdır | Etibarlı idarəni saxla → hazır olduqda bir təhvil | 0 | Davam, B | A01 | — | A05→A01 | A05→A01 | S | 8, uçuş 0 | yoxlanmayıb |
| M0-08e | Əlavə sərhəd. Gözləyən A05 də itir | İtki → canlı komandir, ölü hədəfə dönüş yoxdur | 0 | Davam, B | A01 | — | A01 dərhal | A01 nöqtəsi, görüntü ehtiyatı açıq | S | 8, uçuş 0 | yoxlanmayıb |
| M0-09a | A05 idarədə, A01 itir | İtki → ən kiçik sağ 02 | 0 | Davam, B | A01 itir | A02 | A05 | A05, dönüş A02 | S qalır, A02 yeni əmr verir | 8, uçuş 0 | yoxlanmayıb |
| M0-09b | B05 seçilib, B01 itir | B üzrə eyni seçim | 0 | Davam, B | B01 itir | B02 | B05 rol sınağı | B05 yalnız güzgüdə | S qalır, B02 planı davam edir | 8, uçuş 0 | yoxlanmayıb |
| M0-09c | A01 və B01 eyni anda itir, A05 idarədədir | İtkilər birgə → hər tərəf ayrıca | 0 | Davam, B | Hər iki 01 itir | A02 və B02 | A05 | A05 | Hər iki S qalır, hər iki 02 verə bilər | Hər sağ 05-də 8 | yoxlanmayıb |
| M0-09d | A04 idarədə, etibarlı A05 seçimi ilə A01 itkisi birlikdə | A02 seç → sağ A04 niyyətini tətbiq et | 0 | Davam, B | A01 itir | A02 | A05 | A05, dönüş A02 | S qalır, A02 açıq | 8, uçuş 0 | yoxlanmayıb |
| M0-09e | A01 idarədə, A05 seçimi ilə özü itir | Məcburi keçid → köhnə seçim silinir, təklif | 0 | Davam, B | A01 itir | A02 | A02 | A02 | S qalır, A02 açıq | 8, uçuş 0 | yoxlanmayıb |
| M0-10a | A05 itir, A01 sağ | İtki → sağ komandirə keç | 0 | Davam, B | A01 | — | A01 | A01 | S | 8, uçuş 0 | yoxlanmayıb |
| M0-10b | A01 və A05 itir, yalnız A03 və A04 sağ | Bütün itkilər → bir seçim | 0 | Davam, B | A01 itir | A03 | A03 | A03 | S qalır, A03→A04 mümkündür | 8, uçuş 0 | yoxlanmayıb |
| M0-10c | A-da heç kim qalmır | Varis yoxdur → tam itki | 0 | B qalib, B sahib qalır, dəyişiklik 0 | A01 itir | Yoxdur | Heç kim | Yekun | Son | Son qeyd 8, uçuş 0 | yoxlanmayıb |
| M0-11a | A05 gərir, təhvil, sonra ləğv | Avtomatik atış yoxdur → endir | 0 | Davam, B | A01 | — | A05→A01 | A01 | S | 8, uçuş 0 | yoxlanmayıb |
| M0-11b | Eyni başlanğıc, əvvəlki açıq niyyət tamamlanır | Təhvil → tək buraxılış | 0 | Davam, B | A01 | — | A05→A01 | A01 | S | 7, uçuş 1, A05 | yoxlanmayıb |
| M0-11c | A05-də qal, ləğv və buraxılış eyni an | Ləğv → rədd | 0 | Davam, B | A01 | — | A05 | A05 | S | 8, uçuş 0 | yoxlanmayıb |
| M0-12a | A05 t−Δ-da itir, t-də qayıt və burax | Əvvəl itki → etibarsız buraxılış | 0 | Davam, B | A01 | — | A01 | A01 | S | 8, yaranan 0, sahib yoxdur | yoxlanmayıb |
| M0-12b | A05 itkisi, qayıdış və buraxılış t-də | İtki → A01 → atış rədd | 0 | Davam, B | A01 | — | A01 | A01 | S | 8, yaranan 0, sahib yoxdur | yoxlanmayıb |
| M0-12c | A05 t+Δ-da itir | t-də qayıdış + etibarlı buraxılış → gec itki | 0 | Davam, B | A01 | — | A01 | A01 | S | 7, yaranan 1, ilkin sahib A05 | yoxlanmayıb |
| M0-12d | Nəzarət cütü. İtki yoxdur, t-də qayıt və etibarlı burax | Təkcə təhvil atışı pozmur | 0 | Davam, B | A01 | — | A01 | A01 | S | 7, yaranan 1, A05 | yoxlanmayıb |
| M0-12e | A05 sağ, t-də qayıt, ləğv və buraxılış | A01 → ləğv → rədd | 0 | Davam, B | A01 | — | A01 | A01 | S | 8, uçuş 0 | yoxlanmayıb |
| M0-13a | A06 itir, at dar qapıda qalır | Sürücünü ayır → fiziki maneəni hesabla | 0 | Davam, B | A01 | — | A01 | A01 | S, yol gözləyə bilər | — | yoxlanmayıb |
| M0-13b | Sahibsiz A atı xəttə düşür | At insan sayılmır | 0 | Davam, B | A01 | — | A01 | A01 | S | — | yoxlanmayıb |
| M0-13c | Atın ayrıca itirilməsi | M0-da bağlı, piyada keçidi işə salınmır | — | Hadisə rədd, B | — | — | — | — | — | — | yoxlanmayıb |
| M0-13d | Əlavə. İtən sürücü A01-dir, idarə ondadır | İtki → A02 seç → at ayrıdır | 0 | Davam, B | A01 itir | A02, piyada | A02 | A02 | S, yeni əmr açıq | 8, uçuş 0 | yoxlanmayıb |
| M0-13e | Sürücüsüz B atı xəttdə, B06 itirilib | Fiziki həcm qalır → iştirak yoxdur | 0 | Davam, B | B01 | — | A01 | A01 | S | — | yoxlanmayıb |

### 2.3. Təkrar və varislik

| Hal | Giriş | Eyni anın sırası | Nəzarət, saniyə | Nəticə, səbəb və bölgə | İlkin sərkərdə | Varis | İdarə olunan şəxs | Kamera və qayıdış | Əmr | Ox | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M0-14a | A 165-də qalib. Yekun ekranı iki dəfə açılır | Bir yekun → yalnız oxu | Qələbə səbəbi verilməyib | A 165, B→A bir dəfə, mükafat varsa 1 | — | — | — | Yekun | Son | Dəyişmir | yoxlanmayıb |
| M0-14b | Eyni köhnə döyüşdən iki təkrar basışı | Bir yeni döyüş → ilkin heyət | Saat 0, say 0 | 1 yeni döyüş, köhnə nəticə 1, yeni bölgə yazısı 0 | A01 və B01 | — | A01 | A01 | Yeni S, köhnə əmr keçmir | Hər 05-də 8, uçuş 0 | yoxlanmayıb |
| M0-14c | Köhnə döyüşdən gec əmr | Döyüş nömrəsi fərqli → rədd | Yeni vaxt dəyişmir | Yeni yekun və bölgə yazısı 0 | Yeni 01-lər | — | Yeni A01 | Yeni A01 | Yeni əmri pozmur | 8/8, uçuş 0 | yoxlanmayıb |
| M0-14d | 135-dən tək A, 165-də 30 tamam, iki açılış | Nəzarət → yekun → oxu | 30 | A, B→A bir dəfə, mükafat varsa 1 | A01 | — | A01→— | Yekun | Son | 8, uçuş 0 | yoxlanmayıb |
| M0-14e | Meydan boş, 165-də son B itir, iki açılış | İtki → tükənmə → oxu | 0 | A, B→A bir dəfə, mükafat varsa 1 | A01 | B-də yoxdur | A01→— | Yekun | Son | 8, uçuş 0 | yoxlanmayıb |
| M0-15a | A05 idarədə, A01+A02 itir | Hər iki itkini çıxar → bir seçim | 0 | Davam, B | A01 itir | A03 | A05 | A05, dönüş A03 | S, A03 səlahiyyətli | 8, uçuş 0 | yoxlanmayıb |
| M0-15b | A03 “İrəlilə” verir | Cari səlahiyyət → qəbul | 0 | Davam, B | A01 itirilib | A03 | A05 | A05, dönüş A03 | İ, A03 adından bir dəfə | 8, uçuş 0 | yoxlanmayıb |
| M0-15c | A01-in gecikmiş yeni əmri gəlir | Köhnə səlahiyyət → rədd | 0 | Davam, B | A01 itirilib | A03 | A05 | A05, dönüş A03 | İ qalır | 8, uçuş 0 | yoxlanmayıb |
| M0-15d | A03 də itir | Sağ 04,05,06 → A04 | 0 | Davam, B | A01 itirilib | A04 | A05 | A05, dönüş A04 | İ qalır, A04 dəyişə bilər | 8, uçuş 0 | yoxlanmayıb |
| M0-15e | B05 seçilib, B01+B02 itir | Birgə itkilər → B03 | 0 | Davam, B | B01 itir | B03 | B05 | B05, dönüş B03 | S, B03 səlahiyyətli | 8, uçuş 0 | yoxlanmayıb |
| M0-15f | B03 “İrəlilə” verir | Cari səlahiyyət → qəbul | 0 | Davam, B | B01 itirilib | B03 | B05 | B05, dönüş B03 | İ bir dəfə | 8, uçuş 0 | yoxlanmayıb |
| M0-15g | B01-in gecikmiş yeni əmri | Köhnə səlahiyyət → rədd | 0 | Davam, B | B01 itirilib | B03 | B05 | B05, dönüş B03 | İ qalır | 8, uçuş 0 | yoxlanmayıb |
| M0-15h | B03 də itir | Sağ 04,05,06 → B04 | 0 | Davam, B | B01 itirilib | B04 | B05 | B05, dönüş B04 | İ qalır, B04 dəyişə bilər | 8, uçuş 0 | yoxlanmayıb |
| M0-16a | Tək A05, B-dən azı iki nəfər, heç biri içəridə deyil | A05 həm komandir, həm oxçu | 10 davam, daha 20 lazımdır | İndi qalib yoxdur, B | A01 itirilib | A05 | A05 | A05, dönüş yerində | Səlahiyyət var, başqa dəstə yoxdur | 7, uçuş 0 | yoxlanmayıb |
| M0-16b | A05 və A06 sağ, B-dən azı iki nəfər kənarda, eyni nəzarət | Ən kiçik 05, 06 mümkün alıcı | 10 davam | İndi qalib yoxdur, B | A01 itirilib | A05 | A05 | A05, dönüş yerində | A06-ya əmr açıq | 7, uçuş 0 | yoxlanmayıb |

**Sətirlərdə an seçimi.** D55–76 və A37–60-da saxlanmış son aktiv şəxsi W130–149-dakı yekundan sonra idarənin kəsilməsi ilə tutuşdur. Məsələn, 02b-də son oyun kadrı A01, yekun ekranda aktiv şəxs yoxdur. Bu iki kadr ayrı qeydə alınmasa eyni davranış zidd görünər.

**Sərhədin oxunuşu.** 03b-də 30-a riyazi çatma ilə tək nəzarətin təsdiqi ayrıdır. B döyüşə qadir qalırsa xəttdə hesablanır. Eyni anda B də sıradan çıxırsa əvvəl itkilər tətbiq edilir. Başqa B sağdır və kənardadırsa A nəzarətlə, heç bir B qalmırsa tam itki ilə qalib gəlir. Hər iki halda yalnız bir nəticə olur. 07-də real və simulyasiya saatları 129-a qədər bərabər götürülüb. 14b/c-də yeni döyüşün bölgə mənbəyi §4-dəki rejimə bağlıdır.


## 3. GD, AI və WG ilə sətir-sətir tutuşdurma

Sütundakı nömrələr müvafiq sənədin sətirləridir. Hər xanada əsas halın bölməsi verilir. Kəsişən istinadlarda D25–32 §1.1, D173–194 §2.2, A21–27 §1, W196–221 §3 C8-dir. “Ümumi qayda” konkret variantın ayrıca cavabının verilmədiyini göstərir. “Eyni” yazılı nəticə və açıq mərhələlər üzrə uyğunluqdur. Əməliyyatın müşahidəsini ifadə etmir. N nəzarət, T tam itki, Z vaxt, M iştirak, V təhvil, O atış yoxlamasıdır. §2 ilə açar eynidir.

### 3.1. R01 · K §7.2 və §11, 485

| Hal və altvariant | Müstəqil QA gözləntisi | GD cavabı | AI cavabı | WG görünüşü və ya yazılı hal | Sənəd və bölmə | Fərq | Məsul | Konkret düzəliş | Yenidən yoxlama şərti | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M0-01a | 29→0 · Davam, B | 29 silinir | 29→0 | 29→0 | D§1.3 55 · A§2.1 37 · W§2 130 | W üç anı birləşdirir | GD | 129 girişini ayır | 29-dan sonrakı ilk dəyər 0 | yoxlanmayıb |
| M0-01b | 0-dan başlayır · Davam, B | 135 yeni başlanğıc | A0 | 135-də 0 | D§1.3 56 · A§2.1 38 · W§2 130 | Eyni | GD | Başlanğıcı yaz | 135-də 29 qayıtmır | yoxlanmayıb |
| M0-01c | 30 · A, nəzarət, B→A | A 165 | A 165 | A→yekun | D§1.3 57 · A§2.1 39 · W§2 130 | Son kadr ayrıdır | GD+WG | Son kadrı yekundan ayır | A30, tək yazı | yoxlanmayıb |
| M0-02a | 359-da 30 · A 359, B→A | A 359 | A 359 | 359 son | D§1.3 58 · A§2.1 40 · W§2 131 | Eyni | GD | 359-da bağla | 360 hadisəsi yoxdur | yoxlanmayıb |
| M0-02b | 360-da 30 · A 360, B→A | A 360 | N üstün | 30 görünür | D§1.3 59 · A§2.1 41 · W§2 132 | Eyni | GD | Nəzarət səbəbini saxla | Vaxt ikinci nəticə yaratmır | yoxlanmayıb |
| M0-02c | 360-da 29 · Qalib yoxdur, B | 29, qalib yox | Vaxt | 29, B qalır | D§1.3 60 · A§2.1 42 · W§2 133 | Eyni | GD | 361-i qadağan et | Rəng və sahib B | yoxlanmayıb |
| M0-03a | 30−Δ→0 · 360-da qalibsiz, B | 359,980 giriş | 360−Δ sıfır | Birgə iştirak | D§1.3 61 · A§2.1 43 · W§2 134 | D konkret Δ | GD | Δ-nı izə yaz | Δ=0,020 üçün 29,980→0 | yoxlanmayıb |
| M0-03b | 30 yazılmır, 0 · 360-da qalibsiz, B | Xətt→0→vaxt | M→N→Z | Əvvəl iştirak | D§1.3 62 · A§2.1 44 · W§2 135 | Eyni | GD+WG | Xətti daxil say | 360-da A qələbəsi yoxdur | yoxlanmayıb |
| M0-03c | 30 · A 360, B→A | 360,020 gecdir | A 360 | Gec giriş yoxdur | D§1.3 63 · A§2.1 45 · W§2 136 | D konkret Δ | GD | Gec girişi rədd et | Bir nəticə, A | yoxlanmayıb |
| M0-04a | 15 davam · Maneə yoxsa A 130, B→A | 15 davam | A 130 | Fasiləsiz say | D§1.3 64 · A§2.1 46 · W§2 137 | Eyni | GD | Son tərkibi birləşdir | 115-də aralıq 0 yoxdur | yoxlanmayıb |
| M0-04b | 15→0→yeni 0 · Maneəsiz 145+Δ, B→A | 145,020 | 145+Δ | Yeni 0 | D§1.3 65 · A§2.1 47 · W§2 138 | D konkret Δ | GD | Boş addımı yaz | 115+Δ-dan 30 keçsin | yoxlanmayıb |
| M0-04c | 15→0 · 360-da qalibsiz, B | 0, B qalır | Vaxt | Boş, son | D§1.3 66 · A§2.1 48 · W§2 139 | Eyni | GD | 360-a qədər saxla | Yeni sahib yazılmır | yoxlanmayıb |
| M0-05a | 0 · Davam, B | At sayılmır | 0 | Yəhər boş | D§1.3 67 · A§2.1 49 · W§2 140,196 | Eyni | WG | Atı ayrıca göstər | At içəridə, insan sayı 0 | yoxlanmayıb |
| M0-05b | 0→artır · Yetərli vaxt varsa giriş+30-da A, B→A | A02 sayılır | A02 sayılır | Yaralı mesajı | D§1.3 68 · A§2.1 50 · W§2 141,197 | Eyni | WG+GD | Qabiliyyəti saxla | A sayır, yara qalır | yoxlanmayıb |
| M0-05c | 0 · Davam, B | A02 sayılmır | A02 çıxıb | A03 çıxıb | D§1.3 69 · A§2.1 51 · W§2 142,198 | Şəxs fərqli | WG | Hər üçündə A02, sonra A03 | Hər iki girişdə 0 | yoxlanmayıb |
| M0-05d | 0 · Davam, B | Üst qat 0 | Üst qat 0 | Üst keçid | D§1.3 70 · A§2.1 52 · W§2 143,199 | Eyni | WG | Qatı ayır | Eyni planda altda 0 | yoxlanmayıb |
| M0-05e | g-də sıfır, ç-də yeni başlanğıc · g yekundan gec deyilsə A ən tez ç+30, vaxt çatmayanda B qalır | 110,004–110,016 | 129,2–129,4 | Kəsilmə görünür | D§1.3 71 · A§2.1 53,62 · W§2 144,200 | Vaxt nümunəsi fərqli | GD+AI | İki izi ayrıca adlandır | A ən tez 140,016 və 159,4 | yoxlanmayıb |
| M0-05f | Kəsilmədən artır · Başlanğıc+30 vaxtında çatırsa A, B→A | Qat qaydası | A vaxtı artır | Üst qat qaydası | D§1.1 30, §1.3 70 · A§2.1 54 · W§2 116,143 | Yalnız A ayrıca keçirir | WG | B06-nı yuxarıda keçir | A-da sıfırlama yoxdur | yoxlanmayıb |
| M0-06a | 30-a çatma anı · A 150, B tükənib, B→A bir dəfə | B son 01, tam itki | T→yekun | A02-də 30 | D§1.3 72 · A§2.1 55 · W§2 145 | Şəxs seçimi, səbəb eyni | GD | A02 içəridə, son B01 kənarda | 150-də tək səbəb tam itki | yoxlanmayıb |
| M0-06b | 0 · Qalibsiz 150, B | İki 01, 0 | İtki→M→T | İştirak 0 | D§1.3 73 · A§2.1 56 · W§2 146 | A-da son şəxs açıq deyil | GD | İki son 01 seç | Hər iki zərbə, 0 varis, 0 dəyişiklik | yoxlanmayıb |
| M0-07a | Real 134-də oyun 129, nəzarət 29 · A oyun 130, real 135, B→A | Real 135 A | Real 135 A | 129 və 29 | D§1.3 74 · A§2.1 57 · W§2 147 | Eyni | GD | Fasilənin iki saatını saxla | Real 134-də 129/29 | yoxlanmayıb |
| M0-07b | Real 134-də oyun 129, nəzarət 29 · A oyun 130, real 135, B→A | Köhnə basış silinir | 135 A | Təkrarsız bərpa | D§1.3 75 · A§2.1 58 · W§2 148 | Eyni | GD | Fokusda basışı təmizlə | Real 135 A, təkrar əmr 0 | yoxlanmayıb |
| M0-07c | Real 130-da oyun 130, nəzarət 30 · A real 130, B→A. 134-ə qədər oyun getmir | 01 qalır | 01 son şəxs | 01 mümkündür | D§1.3 76,78 · A§2.1 59 · W§2 149,182 | Gec təsdiq | GD+WG | Qəbul vaxtını 134 qoy | 130-da bağlanır, seçim keçmir | yoxlanmayıb |
| M0-07d | 30, oyun və real 130 · A, B→A. Kamera döyüşü uzatmır | 05 mümkündür | 05 son şəxs | 05 mümkündür | D§1.3 78 · A§2.1 60 · W§2 182 | Erkən təsdiq | GD+WG | Qəbulu 129-a çək | 05 hədəf, 130-da son | yoxlanmayıb |

### 3.2. R02 · K §7.1 və §11, 486

| Hal və altvariant | Müstəqil QA gözləntisi | GD cavabı | AI cavabı | WG görünüşü və ya yazılı hal | Sənəd və bölmə | Fərq | Məsul | Konkret düzəliş | Yenidən yoxlama şərti | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M0-08a | A01 / A01 · S, imtina görünür | 05 rədd | 01 qalır | İtki görünür | D§1.4 88 · A§2.2 70 · W§2 157,201 | D oxu boş saxlayır | GD | Rəddi yaz | Təhvil 0, 8 dəyişmir | yoxlanmayıb |
| M0-08b | A01 yaralı / A01 · S, can artmır | 01 yaralı | Yara qalır | Yəhərə dönüş | D§1.4 89 · A§2.2 71 · W§2 158,202 | Eyni | WG | Əvvəl və sonra yaranı tut | Can artımı 0 | yoxlanmayıb |
| M0-08c | A01 / A01 · S | 01-ə keç | Yol lazım deyil | Bağlı yol bildirişi | D§1.4 90 · A§2.2 72 · W§2 159,203 | Eyni | GD+WG | Fiziki yolu bağla | Heç kim yer dəyişmir | yoxlanmayıb |
| M0-08d | A01 / A05→A01 · S | 05 gözləyir | 05→01 | Sadə görüntü alternativi | D§1.4 91 · A§2.2 73,102 · W§2 160,204 | Qəbul anı açıq | GD+WG | Əsas izi 05-də saxla | Hazırlıqda bir təhvil | yoxlanmayıb |
| M0-08e | A01 / A01 dərhal · S | 01 dərhal | 01 müvəqqəti | Sadə görünüş | D§1.4 92 · A§2.2 74 · W§2 182 | W ayrıca sətir vermir | WG | Sağ 01 dayağını göstər | Ölü 05-ə bir kadr da idarə verilmir | yoxlanmayıb |
| M0-09a | A02 / A05 · S qalır, A02 yeni əmr verir | 02 v2, 05 | 02, S qalır | Əmr açıqdır | D§1.4 93 · A§2.2 75 · W§2 161,205 | Eyni | GD+AI | 02 ilə yeni əmr ver | 05 qalır, 06 qəbul edir | yoxlanmayıb |
| M0-09b | B02 / B05 rol sınağı · S qalır, B02 planı davam edir | B02 və B05 | Bot davam edir | B05 güzgüsü | D§1.4 94 · A§2.2 76 · W§2 162,206 | Botla insan baxışı ayrıdır | AI+WG | İki vəziyyəti etiketlə | A rəqibin menyusunu görmür | yoxlanmayıb |
| M0-09c | A02 və B02 / A05 · Hər iki S qalır, hər iki 02 verə bilər | 02 və 02 | Ümumi qayda | Ümumi qayda | D§1.4 95 · A§1 21–25, §2.2 106 · W§2 114–115 | A və W ayrıca göstərmir | AI+WG | İki 01 itkisini eyni anda ver | İki seçim, tərəfə bir, A05 qalır | yoxlanmayıb |
| M0-09d | A02 / A05 · S qalır, A02 açıq | 02, idarə 05 | Sağ seçim qaydası | Ümumi qayda | D§1.4 96 · A§1 23, §2.2 106 · W§2 115 | Yalnız D konkretləşdirir | GD+AI | A04 sessiyasını saxla | Bir könüllü keçid, dönüş 02 | yoxlanmayıb |
| M0-09e | A02 / A02 · S qalır, A02 açıq | 02 məcburi | Sağ komandir | İtki qaydası | D§1.4 97,115 · A§1 23, §2.2 106 · W§2 115 | Növbədəki seçim açıq | GD | Köhnə sessiyanı sil, §4 | 02-dən sonra özbaşına 05 yoxdur | yoxlanmayıb |
| M0-10a | A01 / A01 · S | 01 avtomatik | 01 | Nişangah sönür | D§1.4 98 · A§2.2 77 · W§2 163,207 | Eyni | WG+GD | Tək təhvil yaz | Kamera və idarə 01 | yoxlanmayıb |
| M0-10b | A03 / A03 · S qalır, A03→A04 mümkündür | 03 v2 | 03→04 əmr | 03 piyada | D§1.4 99 · A§2.2 78 · W§2 164,208 | Eyni | GD | 02 və 06 əvvəl çıxıb | Bir seçim, 04 alıcı | yoxlanmayıb |
| M0-10c | Yoxdur / Heç kim · Son | B, 0 yazı | B, 0 varis | Son kadr | D§1.4 100 · A§2.2 79 · W§2 165,209 | A qısa sırada M görünmür | GD+AI | Boş iştirakı da yaz | Tək B nəticəsi, yazı 0 | yoxlanmayıb |
| M0-11a | A05→A01 · 8, uçuş 0 | 8/0 | 8/0 | Endirir | D§1.4 101 · A§2.2 80 · W§2 166,210 | Eyni | GD | Gərməni sonlandır | Yeni atış yalnız yeni niyyətlə | yoxlanmayıb |
| M0-11b | A05→A01 · 7, uçuş 1, A05 | 7/1 A05 | 7/1 A05 | A05 atdı | D§1.4 102 · A§2.2 81 · W§2 167,211 | Niyyət yaranması ayrı andır | GD | Əvvəl qəbul, sonra təhvil və icra | A01-dən uzaq atış olmur | yoxlanmayıb |
| M0-11c | A05 · 8, uçuş 0 | 05-də 8/0 | Qayda, 12d-də 01 | Ləğv qaydası | D§1.4 103 · A§1 24, §2.2 85 · W§2 180 | Təhvil yoxdur | GD+AI | 12e ilə qarışdırma | 05 qalır, ox yaranmır | yoxlanmayıb |
| M0-12a | A01 · 8, yaranan 0, sahib yoxdur | 01 əvvəldən | 8/0 | Erkən itki | D§1.4 104 · A§2.2 82 · W§2 168,212 | Eyni | GD | t−Δ itkisini saxla | t-də ikinci keçid 0 | yoxlanmayıb |
| M0-12b | A01 · 8, yaranan 0, sahib yoxdur | İtki→01→rədd | İ→V→O | Atış ləğv | D§1.4 105,178 · A§2.2 83 · W§2 169,213 | W səbəbi ümumiləşdirir | WG | İtki ilə əl ləğvini ayır | 8/0, səbəb itki | yoxlanmayıb |
| M0-12c | A01 · 7, yaranan 1, ilkin sahib A05 | 01→ox→itki | V→O, sonra İ | A05 oxu uçur | D§1.4 106,179–180 · A§2.2 84 · W§2 170,214 | Eyni | GD | Ox müəllifini sabit saxla | Bir ox, 7, müəllif A05 | yoxlanmayıb |
| M0-12d | A01 · 7, yaranan 1, A05 | 11b qaydası | 11b qaydası | 11b qaydası | D§1.1 29, §1.4 102 · A§1 24, §2.2 81 · W§2 115,167 | QA 12d müsbət nəzarətdir | GD+QA | İtki və ləğvi çıxar | t-də bir ox, A01 idarədə | yoxlanmayıb |
| M0-12e | A01 · 8, uçuş 0 | Qayda, 11c keçidsiz | A 12d, 01-də 8/0 | Eynianlı ləğv | D§1.1 29, §1.4 103 · A§2.2 85 · W§2 180 | A 12d bu sətirdir | AI+QA | Qayıdışla ləğvi saxla | 01, 8/0, səbəb ləğv | yoxlanmayıb |
| M0-13a | Sürücünü ayır → fiziki maneəni hesabla | At maneə | A06 itki | Boş yəhər | D§1.4 107 · A§2.2 86 · W§2 171,215 | Eyni | WG+AI | Qapı həcmini saxla | Növbə və ya dolanma, pay 0 | yoxlanmayıb |
| M0-13b | At insan sayılmır | A atı 0 | 13a-da xətt | A atı (5,9) | D§1.4 108 · A§2.2 86 · W§2 172,216 | A 13b başqa sürücüdür | QA+WG | A atını ayrıca yerləşdir | Kök daxil olsa da 0 | yoxlanmayıb |
| M0-13c | M0-da bağlı, piyada keçidi işə salınmır | Hadisə rədd | Bağlı | Dəyişməz | D§1.4 109 · A§2.2 88 · W§2 173,217 | A sahələri tire edir | GD | Rədd və əvvəlki vəziyyəti qeyd et | At və sürücü ayrılmır | yoxlanmayıb |
| M0-13d | İtki → A02 seç → at ayrıdır | A02 varis | A 13b | Ümumi varis qaydası | D§1.4 113 · A§2.2 87 · W§2 114–115 | Sürücü 01-dir | WG | Boş yəhər və A02-ni göstər | A02 at almır | yoxlanmayıb |
| M0-13e | Fiziki həcm qalır → iştirak yoxdur | B atı 0 | Ümumi qayda | B atı (5,9) | D§1.4 108 · A§1 27 · W§2 172 | B-ni ayrıca ayır | WG | B atında təkrarla | Fiziki maneə, pay 0 | yoxlanmayıb |

### 3.3. R01, R02 və R19 · nəticənin təkliyi və ikinci varis

| Hal və altvariant | Müstəqil QA gözləntisi | GD cavabı | AI cavabı | WG görünüşü və ya yazılı hal | Sənəd və bölmə | Fərq | Məsul | Konkret düzəliş | Yenidən yoxlama şərti | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M0-14a | A 165, B→A bir dəfə, mükafat varsa 1 | A bir dəfə | N və ya T | İki açılış | D§1.4 110,117 · A§2.2 89,100 · W§2 174,180 | Səbəb girişdə yoxdur | GD | 14d və 14e kimi ayır | Bir yekun, bir yazı | yoxlanmayıb |
| M0-14b | 1 yeni döyüş, köhnə nəticə 1, yeni bölgə yazısı 0 | Bir yeni nömrə | Yeni S və 8 | Hər 05-də 8 | D§1.4 111,117 · A§2.2 90,100 · W§2 174,182 | Rejim tələb edir | GD | Valideynə tək övlad bağla | Bir yeni döyüş, 12+4 | yoxlanmayıb |
| M0-14c | Yeni yekun və bölgə yazısı 0 | Köhnə rədd | Köhnə rədd | Yeni S görünür | D§1.4 111 · A§2.2 90 · W§2 174 | Əmr və təkrar bir sətirdə | GD | Köhnə sorğunu gec çatdır | Yeni S və 8/8 qalır | yoxlanmayıb |
| M0-14d | A, B→A bir dəfə, mükafat varsa 1 | A30 fərziyyəsi | N variantı | A30 | D§1.4 110 · A§2.2 89,100 · W§2 180 | Səbəb nəzarət | GD | 135 girişini yaz | 165-də tək N | yoxlanmayıb |
| M0-14e | A, B→A bir dəfə, mükafat varsa 1 | T alternativi | T variantı | 30 tələb olunmur | D§1.4 117 · A§2.2 89,100 · W§2 180 | Səbəb tam itki | GD | Son B itkisini yaz | 165-də tək T | yoxlanmayıb |
| M0-15a | A03 / A05 · S, A03 səlahiyyətli | A03 v2 | A03 | 05, 03→04 | D§1.5 125 · A§2.2 91 · W§2 175,218 | W gedişi birləşdirir | GD | 01 və 02-ni birlikdə çıxar | 02-yə keçid 0 | yoxlanmayıb |
| M0-15b | A03 / A05 · İ, A03 adından bir dəfə | İ2 qəbul | 06 İ | A03 əmr verdi | D§1.5 126,189 · A§2.2 92 · W§2 175,218 | Gec əmrdən ayrı tutulur | AI+GD | A06-da qəbulu göstər | Bir əmr, icraçı 06 | yoxlanmayıb |
| M0-15c | A03 / A05 · İ qalır | A01 rədd | İ qalır | Köhnə rədd | D§1.5 126,191 · A§2.2 92 · W§2 175 | Səbəb səlahiyyətdir | GD | İlk dəfə gələn köhnə niyyət ver | İ2 versiyası artmır | yoxlanmayıb |
| M0-15d | A04 / A05 · İ qalır, A04 dəyişə bilər | A04 v3 | 04, İ qalır | A06 irəliləyir | D§1.5 127 · A§2.2 93 · W§2 175,218 | D və A-da 15c | GD+WG | Dönüşü A04-ə bağla | 05 baxışı qalır, A04 yeni S verə bilir | yoxlanmayıb |
| M0-15e | B03 / B05 · S, B03 səlahiyyətli | B03 v2 | B03 | B05 güzgüsü | D§1.5 128 · A§2.2 94 · W§2 176,219 | D və A-da 15d | AI | B01 və B02 birlikdə | B02 aralıq komandir olmur | yoxlanmayıb |
| M0-15f | B03 / B05 · İ bir dəfə | B03 İ2 | B06 İ | B03 əmr verdi | D§1.5 129 · A§2.2 95 · W§2 176,219 | W birləşdirir | AI | B06 qəbulu yaz | Bir plan, bir yeni əmr | yoxlanmayıb |
| M0-15g | B03 / B05 · İ qalır | B01 rədd | İ qalır | Köhnə rədd | D§1.5 129 · A§2.2 95 · W§2 176 | Gec sorğu ayrıca | AI+GD | Yeni kimlikli köhnə müəllif | B06 əmri dəyişmir | yoxlanmayıb |
| M0-15h | B04 / B05 · İ qalır, B04 dəyişə bilər | B04 v3 | Bot davam edir | B04, B06 irəliləyir | D§1.5 130 · A§2.2 96 · W§2 176,219 | D və A-da 15f | AI+WG | Geri ünvan B04 | Bot yeni S verə bilir, A-ya gizli | yoxlanmayıb |
| M0-16a | Səlahiyyət var, başqa dəstə yoxdur · 10 s | 05, ünvan yoxdur | İzah görünür | 10→10, 7 ox | D§1.5 131 · A§2.2 97,104 · W§2 177,220 | 10→10 bir andır | WG | Səbəbi düymədə göstər | Kamera yerində, sonrakı 1 s-də 11 | yoxlanmayıb |
| M0-16b | A06-ya əmr açıq · 10 s | 06 seçilir | 06 açıq | A06-ya əmr ver | D§1.5 132 · A§2.2 98 · W§2 178,221 | Səlahiyyət əvvəldən var | WG+GD | A06-nı sağ saxla | Tək dəyişən alıcıdır, 7 ox qalır | yoxlanmayıb |


## 4. Eyni nəticəni verən fərqli ardıcıllıqlar və açıq seçimlər

D25–32, A19–27, W113–118 tam sıra üzrə uyğun gəlir. **Eyni nəticə təklikdə kifayət deyil.** Sıra fərqi ilə qısaldılmış təsviri aşağıdakı kimi ayırıram.

| İlkin yer və risk | Aşkar edilən fərq və ya çatışmayan qərar | M0-v1 ilə gözlənilən ifadə və alternativin təsiri | Məsul və qəbul dəlili |
|---|---|---|---|
| K320–324, R01 · D72, A55, W145 | D “B boş” ifadəsini 30-dan qabaq, A və W iştirak yeniləməsini hökmün qabağında göstərir. | B-nin siyahısının boşalması itki mərhələsidir. Hökmü o anda dərhal yazmaq iştirak izini itirər. Əvvəl A30 namizədini qeyd et, tək yekunu tam itki ilə bağla. | GD, AI. Hər iki hadisə çatdırılma sırası eyni mərhələləri və 1 nəticəni versin. |
| K320, R01 · A43,79,89, D31, W117 | A43 M→Z, A79 O→T, A89 “N və ya T” qısaltmaları mərhələləri buraxır. A19 onları ümumi sıraya tabe edir. | N-ni T-dən əvvəl hesablamaq 06a-da eyni qalibi, səhv səbəbi verər. 14-də T və N eyni anda doğru olsa da səbəb T-dir. M→T→N→Z sırası saxlanır, ilk uyğun səbəb sonrakı hökmü kəsir. | AI. Qısaldılmış sətirdə də sıfırlanan pay, seçilməyən şərt və dayanma səbəbi görünür. |
| K312, R02 · D102,106, A81,84, W167,170,180 | D niyyəti təhvildən əvvəl göstərir, A və W icranı təhvildən sonra göstərir. | Niyyət əvvəlki oyunçuya məxsusdur. Təhvil, sonra buraxılış hüququ, sonra bir ox. Əvvəl ox yaradıb sonra itkini silmək 12b-də yanlışdır. Etibarlı niyyət yoxdursa endirmə və 8/0. | GD. Niyyətin qəbul və icra vaxtları, gərmə nömrəsi, ilk sərbəst ox və sursat eyni qeyddədir. |
| K312–315, R02 · D78,91–92, A59–60,102, W182 | Seçimin başlanması və təsdiqi, modelin hazır olması və idarəçinin dəyişməsi bəzən bir vaxt kimi oxunur. | 07c gec qəbulda 01, 07d erkən qəbulda 05. 08d-də əsas variant 05-də gözləməkdir. Sadə görünüş təmin edilərsə alternativ dərhal 01-dir. 05 itərsə yalnız sağ komandir. | GD + WG. Qəbul sərhədini və sadə kamera dayağını versiyalaşdır. Giriş yiyəsiz qalmır. |
| K312,315, R02 · D96–97,115, A23, W115 | A01-in öz itkisi ilə yeni seçim eyni anda gəlir. | 09e-də təklifim 02-yə məcburi dönüş və köhnə sessiyanı bağlamaqdır. Alternativ növbədəki seçimi daşımaqla 05-ə keçməkdir. Sağ A04-dən qəbul edilmiş 09d-ni silmə. | GD + AI. Seçimin hansı sessiyadan keçə bildiyi qərar gözləyir. Eyni basışdan iki keçid yoxdur. |
| K323–324, X02 · D71, A53,62, W144 | İki fərqli kəsişmə nümunəsi eyni vaxt izi deyil. | 110,020−110,016=0,004. İkinci nümunədə 129,4+30=159,4. Kəsişməni yalnız addım sonu ilə hesablamaq A-ya səhvən 130-da qələbə verər. | WG + GD. Hər birində giriş və çıxış nöqtələrini saxla. 12 ms nümunəsi zaman hesabıdır. Atın meydanın bütün enini bu vaxtda keçdiyi iddia olunmur. |
| K316, R05 · D107–113, A86–88, W171–173 | 13b-ni eyni adla birləşdirmək komandir itkisini gizlədir. | 06 itəndə 01 qalır. 01 itəndə 02 təhvil alır. At hər ikisində fiziki cisim, payı 0. Tək at itkisi bağlıdır. | QA + WG. Sürücü və at kimlikləri ayrı yazılır. 13b/d/e üç ayrı girişdir. |
| K333–348, X06 · D110–117,168–169, A89–100, W174,182 | 165 rəqəmi qələbə səbəbini, təkrar düyməsi dünya mənbəyini bildirmir. D168-də “yekun növü” ifadəsi açar kimi risklidir. | 14d üçün N, 14e üçün T. Yekunun açarı tək döyüşdür. Səbəb açara daxil edilmir. Eyni Fəth dünyasında təkrar A ilə, təmiz şablonda B ilə başlayır. Təkrarın növü düymədə göstərilsin. | GD + rəhbər. İki sorğu, hətta fərqli niyyət nömrələri ilə, bir bağlanmış döyüşdən bir yeni döyüş açır. Şablonun B-si köhnə dünyaya yazılmır. |
| K311–315, R02 · D125–134, A100–106, W180 | Əmr ünvanı və əvvəlki itkilərin sırası verilmir. | 15-də 06 yaşayırsa İ qalır. Tək alıcı 03 olsaydı onun itkisi ilə icraçı qalmazdı. 16-da bütün əvvəlki itkilər birlikdədirsə v2, 01→02→03→04→05 ardıcıldırsa v5. Cari şəxs yenə 05-dir. | GD. Əmr ünvanı və hər səlahiyyət dəyişikliyi ayrıca verilsin. Sayğac və ox dəyişmir. |
| K159–165, R06 · D208, W63 | Dost qalxanı xətti bağlayır. Dost zərəri seçilməyib. | İlk maneə qalxandır. Təklif edilən sınaqda dost zərəri 0-dır. Alternativ dostun zərər almasıdır. Hər ikisində arxadakı düşmənə həmin oxdan zərər 0-dır. | Rəhbər + GD. Zərər seçimi qeyd edilənədək yalnız təmas, sərf və arxadakı hədəf qiymətləndirilir. |

### 4.1. R02-ni həqiqətən fərqləndirən mənfi sınaq

**Bu, ehtimal olunan kritik qüsuru tutmaq üçün qurulmuş ssenaridir.** Heç bir işlək sistemdə bu davranış müşahidə edilməyib. Giriş M0-15-dir. A06-nın qarşısı açıq, hazırkı əmri S1, A05 insanın nəzarətindədir. B güzgüsündə insan sınağını və həqiqi yerli botu ayrıca saxla.

| Kəsik | Tətbiq ediləcək giriş | Düzgün nəticə | Qüsuru ayıran sübut | Faktiki nəticə |
| --- | --- | --- | --- | --- |
| Əvvəl | 01 v1-dən S1, 06 sağ, 05-də 8 ox | S1 icradadır | Hərəkət sifarişi və əmr eyni ünvandadır | yoxlanmayıb |
| İtki | 01 və 02 eyni anda, köhnə düymə hələ basılıdır | 03 v2, idarə və kamera 05, geri 03 | Aralıq 02, əlavə basış, ikinci insan yoxdur | yoxlanmayıb |
| Müsbət | Yeni basışla 03 v2 adından 06-ya İ | Bir qəbul, İ2, 06 hərəkətə başlayır | Menyu açıq olduğu halda ölü 01 tələb edilərsə rədd qeydi bunu ayırd edir. Qəbul olub yol bağlıdırsa ayrıca R05-dir | yoxlanmayıb |
| Mənfi | İlk dəfə çatdırılan başqa niyyət, müəllif 01 v1, ünvan 06, əmr S | Köhnə səlahiyyətə görə rədd, İ2 qalır | Əvvəldən işlənmiş nömrə vermə. Təkrar süzgəci səhvən uğur göstərməsin | yoxlanmayıb |
| Təkrar | Qəbul olunmuş İ2 niyyətini yenidən çatdır | Əvvəlki cavab, əlavə təsir 0 | Yeni əmrin versiyası artmır | yoxlanmayıb |
| İkinci varis | 03 itir, sonra 04 v3-dən S | İ2 əvvəl qalır, sonra S3 qəbul edilir | 05 hələ idarədədir. Qayıdış 04-ədir. 06 dayanır | yoxlanmayıb |
| Güzgü | B üçün eyni ardıcıllıq və qanuni qərar imkanı | B03, B04 və 06, eyni hüquq | Bot planlayıcısı işləyir. A gizli yer, xəbər, kamera və ya əmr əldə etmir | yoxlanmayıb |

**Kritik imtina.** Varislik özü əlavə insan, can, at, ox, gizli məlumat, ikinci hərəkət sahibi və ya ikinci zərər yaradırsa, yaxud qanuni yeni əmri 01-in ölümünə görə bağlayırsa, 6+6 təhvili dayanır. Müqayisə əvvəlki və sonrakı şəxs siyahısı, yara, mövqe, silah, at bağları, sursat, icazəli məlumat, əmr, səlahiyyət və kamera ilə aparılır. İtki anında seçimlərin sayı hər təsirlənən tərəf üçün ən çox birdir. 16a-da mətn “Komandir sizsiniz. Əmr alacaq başqa döyüşçü qalmayıb.” olur. Alıcısız əmrin sönməsi şəxsi hərəkəti, bloku və qanuni atışı bağlamır.

### 4.2. Hadisə qeydinin minimumu

D144–169, A169–184 və W120 üzrə hər sətirdə paket, ssenari, dünya və döyüş, addım, addımdaxili vaxt, real vaxt, mərhələ, mənbə və niyyət nömrəsi olsun. Mövzuya görə tərəf, itki qrupu, sağ şəxslər, komandir və səlahiyyət versiyası, idarəçi və sessiya, kamera hədəfi və ilk görünən kadr, ünvan və əmr versiyası, gərmə, ilkin atıcı, ox, ilk təmas, qat, sayğacın başlanğıcı, rədd səbəbi, yekun və bölgə yazısı əlavə edilsin. QA-nın tam qeydi botun girişinə verilmir.

Bir gərmə ikinci buraxılış nömrəsi alsa da ikinci ox yarada bilməz. Zərərin sərhədi döyüş, hücum və hədəfdir. Mükafat varsa bir nəticəyə bir təsir, bölgə üçün isə dünya, bölgə və həmin yekuna bir yazı düşür. Yekun ekranı yalnız oxuyur. Təkrar basışlar eyni valideynin açdığı yeni döyüşü göstərir. Gec əmrlə yanaşı köhnə zərbə, uçuş, yol cavabı və ikinci ekran açılışında da yeni döyüş dəyişməməlidir.


**X06 bərpa cütü.** Yazı sınağı yalnız ayrıca surətdə planlanır. Birinci kəsikdə yekun saxlanıb, bölgə hələ yazılmayıb. Yenidən açılarkən çatışmayan B→A təsiri bir dəfə tamamlanmalıdır. İkincidə B→A artıq yazılıb, ekrana cavab çatmayıb. Bərpa həmin yazını tanıyıb sıfır əlavə təsir verməlidir. Hər iki sonda cəmi bir A nəticəsi və bir bölgə dəyişikliyi gözlənir. Davamlı yaddaş ilk maketdə yoxdursa, bu iki kəsik R19-da açıq saxlanır.

## 5. R03–R20 üzrə qəbul dəftəri

İlkin yer sütunu K §11-də göstərilən əvvəlki hesabat sətirləridir. GD, WG, AI və Tarix həmin ilkin sənədləri bildirir. Rəhbər dizayn, büdcə və buraxılış qərarını verir. QA paketdən müstəqil təkrar və ilk fərqin qeydini tələb edir.

### 5.1. İlk oynanılan paketə aid P1 şərtləri

| Bənd və ilkin yer | Sənədlə bağlanan hissə və səbəb | Qalan düzəliş və yalnız işlək paketdə qəbul dəlili | Məsul | Faktiki nəticə |
| --- | --- | --- | --- | --- |
| R03 · K487, Q203–216,242, GD419, AI323 | W55–65,355–364, A284, D§4.6. İki baxış və iki əmr qurulur. Atış məcburi deyil. | §7-də eyni təhlükəyə cavabı növbəli müqayisə et. İlk əmr, izah və könüllü təkrar ayrıca yazılsın. | QA + rəhbər, GD | yoxlanmayıb |
| R04 · K488, GD190, AI23–33,187–194 | D225, A159–184, W98. Göz, eşitmə, ictimai siqnal və müşahidə zənciri ayrılır. Kamera və uzaqdakı gizli yol xərci məlumat mənbəyi deyil. | A D1–D15 üzrə oxunan sahələrin izi, eyni xəbərli sol/sağ və gecikmiş ikinci şahid. Eyni təsadüf ardıcıllığında səbəbsiz fərq 0. | AI + GD | yoxlanmayıb |
| R05 · K489, AI125–131,158, WG584, GD182 | W27–103, A186–213, D218–225. Hərəkət zərfi, giriş sırası, yol sonu, sorğu və xəritə nömrəsi ayrılır. | §5.3-də Q1, G1, əks axın, boş at, bağlanma və açılma. Hər adam çıxır və ya səbəb görünür. Köhnə yol S əmrini pozmur. | AI + WG + GD | yoxlanmayıb |
| R06 · K490, GD148–165, WG199–208,593–595 | D198–210, W227–245. Atın mövqeyini hərəkət sistemi yazır. Klip onu izləyir. İlk etibarlı təmas üstündür. | İlkin kəsişmə, boş zərbə, qövs, daş, vaxtında və gec blok, bədən, iki sümük üçün yandan video və vahid hücum izi. Zərər bir dəfə. | GD + WG | yoxlanmayıb |
| R07 · K491, GD355–357, WG377–382,416–418, Q186 | D330–358, W294–335, A286–289. Eyni 60+30 saniyə və tək dəyişənli müqayisə mümkündür. | §6 profil, xam kadrlar, ilk və üç isti keçid, qızmış cihaz. Hər gedişin ortası, p95, p99 və ən pis keçidi yenidən hesablanır. | QA + GD + WG | yoxlanmayıb |
| R08 · K492, WG388–425, GD90–98, Q164–195 | W339–351-də iki azaltma yolu və xəbərdarlıq hesabı var. D356 ilə dayanma şərtində ziddiyyət var. | §6.3-də hər ciddi əlamət ayrıca dayandırsın. Eyni başlanğıca 10 dönüş, faktiki pik, büdcə, köhnə obyekt sayı və ilk giriş qeydi. | WG + GD | yoxlanmayıb |
| R10 · K494, GD29–64,215,409–417 | D231–302. Unity 6000.7.1f1 və URP ilk sınaq namizədidir. 15 mövzu, 9 çəki, cihaz balının həssaslığı göstərilib. | Dəqiq asılılıqların yerli siyahısı, təmiz Windows x64 açılışı, eyni etalonun təkrar idxalı, cihaz balını ±1 ilə yenidən müqayisə et. Quraşdırma aparılmayıb. | GD + rəhbər | yoxlanmayıb |
| R11 · K495, WG243–290, GD277–294, Q134–158 | W368–415, D328, H166–173. Öz sadə həndəsəmiz başlanğıcdır. Mənşə, dəyişiklik, oyun daxilində yayım, xam paylaşma və üçüncü xidmətə ötürmə ayrılır. | Hər fayl üzrə hüquq sahibi və tarix, klip və model ayrı. Məhdud sınaq faylı çıxarılanda əvəzedici ilə təmiz açılış. Naməlum hüquqlu fayl kənarda qalır. | WG + rəhbər + GD | yoxlanmayıb |
| R12 · K496, GD226–239, WG309,427,617 | D318–326, W248–288. İnsan və at üçün ayrı skelet, 1 m və kanal etalonu var. Çevirmənin sahibi üzrə ziddiyyət var. | §5.3 üzrə bir çevirmə, iki idxal. Ox istiqaməti, sağ-sol, insan, at, yəhər, silah, görüntü və kanal qeydləri üst-üstə düşür. | GD + WG, QA şahid | yoxlanmayıb |
| R18 · K502, GD253–273, WG548, AI277–292, Tarix344–352, Q93–108 | D§5.2–5.3, W§6, A291–303, H§7.1 və §11-də ilkin iş, təkrar, alış və aylıq xərc ayrılıb. | Rəhbər həftəlik saatı təyin edir. Paket işi başlayanda real vaxt, təkrar səbəbi və asılılıq tutulur. Maliyyə qeydi üçün işlək oyun gözlənilmir. | Rəhbər + bütün sahələr | yoxlanmayıb |

### 5.2. M0-a toxunan sonrakı asılılıqlar

| Bənd, K və ilkin yer | M0 daxilində indi qorunan sərhəd | Sonrakı qəbul və məsul | Faktiki nəticə |
| --- | --- | --- | --- |
| R09 P2 · 493, Tarix229–256,405–406 | 20 Yanvar və Xocalı M0/M1-dən kənarda qalır. Anım üçün mükafat bağlantısı yoxdur. | H140–173, X08 üzrə iki redaktor, ayrı razılıq, geri götürmə və ehtiyat nüsxəsindən bərpaya nəzarət. Tarix + rəhbər + QA. | yoxlanmayıb |
| R13 P2 · 497, GD104–140, WG348–363, AI248–264 | 12 insan və 4 at. Görünən, fərdi hesablanan, həqiqi təmasda olan insan və at ayrıca sayılır. | D360–386, A287. M1 48+14 ayrıca. 50, 100, 500, 1000 və daha böyük süni yüklərdə eyni sıxlıq və dar yol, tam fərdi, qarışıq və yalnız görüntü ayrıca. İlk pozuntuda artımı saxla. GD + AI + WG. | yoxlanmayıb |
| R14 P2 · 498, WG28–113, Tarix298–323 | Qapı bədii adlanır. Həndəsə versiyası hərəkət, kamera, göz və ox üçün ortaqdır. | W425–456. Tarixi görünüş üçün ayrı dövr, həqiqi ölçü və müstəqil mənşə. İki xəritənin eyni ilkin bazadan gəlməsi iki təsdiq sayılmır. WG + Tarix. | yoxlanmayıb |
| R15 P2 · 499, Tarix267,344–360,401, GD419 | Piyada oxçu ilə Şərur iddiası verilmir. Qala qapısı ayrıca qalır. | H8–91. Atlı atış, dönmə, geri təhvil və hər iki tərəfin kartından sonra Şərur namizədinə baxılır. Hazır deyilsə Cəbani sənədli girişdir. Tarix + GD + WG + AI. | yoxlanmayıb |
| R16 P2 · 500, Tarix129,162,190–191,523 | M0 səhnəsində mübahisəli gün, say və məkan fakt kimi verilmir. | H92–135, §9. Müxtəlif nüsxə, səhifə, təqvim və doqquz keçid kartına ikinci redaktor baxır. Tarix + redaktor. | yoxlanmayıb |
| R17 P2 · 501, AI179–194,226–238 | Bir yerli “Sərkərdə” səviyyəsi. Gizli tarixçə ilə uyğunlaşma yoxdur. | A215–239. Eyni müşahidə imkanında A/B/C/D və dörd qonşu çətinlik cütü. Fərqsiz pillələr birləşdirilir. AI + QA. | yoxlanmayıb |
| R18 P1 · 502, bütün sahələr | 0 AZN əlavə alış və 0 kredit. Əmək açıq qalır. | §11-də eyni iş bir dəfə, plan və fakt ayrı. Rəhbər + QA. | yoxlanmayıb |
| R19 P2 · 503, GD328,343, AI202–224, Tarix414 | 14-də tək nəticə və təmiz başlanğıc. Əvvəlki ox, əmr və gizli bilik daşınmır. | A240–248, X06. Fəth, İmperiya və tarixi xəttin dünya, şəxs və hadisə açarları ayrı. Köhnə yaddaşı yalnız surətdə, yazıdan əvvəl və sonra bərpa et. GD + AI + Tarix. | yoxlanmayıb |
| R20 P3 · 504, GD214–218, AI277–292 | Lokal açılış şəbəkə, xarici AI, təlim və abunə tələb etmir. | D247,442. Onlayn oyun və öyrənmə üçün ayrıca fayda, asılılıq, xərc, sadə rəqiblə müqayisə və geri dönüş. GD + AI + rəhbər. | yoxlanmayıb |

### 5.3. İnteqrasiya zamanı həqiqi ziddiyyətlər və nəzarət hesabları

**R12-də ziddiyyət var.** D322 son çevirmənin sahibini GD, W275 və W473 yalnız WG kimi göstərir. Hər ikisi çevirmə aparsa eyni materialın kanal sırası ikinci dəfə dəyişə bilər. QA təklifimə görə WG dəyişməz mənbə və gözlənilən kanal cədvəlini verir. GD yeganə son çevirmə sahibidir. İdxalçı artıq çevirmişsə GD yalnız bunu təsdiqləyir. WG vizual müqayisəni, QA iki idxalın qeydini qəbul edir. Razılaşdırılmış iş kartı olmadan real material təhvili açıqdır. Bir piyada ilə ilk səhnə üçün bu asılılıq yoxdur.

**R10/R12 versiyası.** W250-dəki 6000.0 nümunəsi ilə D239-dakı 6000.7.1f1 namizədi eyni idxal sübutu sayıla bilməz. İlk müqayisədə yalnız bir redaktor və bir idxal yolu seçilsin. Sadə etalon üçün ayrıca insan və at FBX-i, insan üçün uyğun olduqda Humanoid, at üçün Generic işlədilsin. GLB alternativi ayrıca müqayisədir. 1,000 m ±0,001 m etalon, torpaq səviyyəsi, oxlar, sümük, klip, əyri və silah dayağı hər idxalda yazılsın. Mənbə kanal sınağında ayrıca AO-nun həmin teksturaya bağlandığı, amillərin 1 olduğu hal seçilir. R/G/B = 0,5/0,2/1 üçün hədəf R/G/B/A = 1/0,5/0/0,8. B-ni sıfırlamaq etalon seçimidir. İkinci çevirmə sayı sıfır olmalıdır.

**R05 həndəsə hesabı.** W28,69–88 üzrə Q1-in 3,20 m enində üç nəfərin nəzəri tələbi 3×0,80 + 2×0,20 + 2×0,15 = 3,10 m-dir. Divar çıxıntıları iki yandan 0,05 m olsa sərbəst qalıq 0-dır. W82-dəki 0,82 m çiyinlə eyni hesab 3,16 m edir və aşağı həddə 0,06 m çatmır. İlk girişdə 2+1 daha etibarlı seçimdir. Mərkəzdə 1,20 m enli boş at hər yanda 1,00 m buraxır. Tək piyada üçün 1,12 m tələb olunduğundan bu quruluşda yan keçidə icazə vermə. Atın meydan payı yenə 0-dır. Hündürlük, üzəngi, dönmə və künc zərfləri ayrıca tələbdir.

**R05 növbə.** A202–213-də iki ardıcıl dost axınından sonra qarşı tərəfi buraxmaq və ya 4 s gözləyənin xeyrinə yeni girişi saxlamaq təklif edilir. Bu, düşmənə yol açmaq əmri deyil. Boş yolda İ alan dəstə 2 saniyədə məqsədə 0,25 m-dən az yaxınlaşırsa maneə və alternativ araşdırılır. Müdafiə, S, qanuni növbə və düşmən blokunu ayır. 100→97 və 100→91 dəyişməsin. 100→90 iki saniyə sabitdirsə dəyiş. Cari yol bağlanırsa dərhal yenidən hesabla. Eyni anda səhv qarşılıqlı girişdə “son daxil olan” müəyyən edilmirsə sabit sıra ilə əvvəl ayrılmış keçid hüququ qalsın. Alternativ hər ikisini təhlükəsiz nöqtədə saxlamaqdır. AI bu bərabərlik qaydasını yazmalı, WG iki çıxışın boşluğunu göstərməlidir.

**R04 qərar hesabı.** A114–131 üzrə Saxla 0,790, Böl 0,815 və bütün sərbəst ehtiyatı göndər 0,495 edir. İlkin plan yoxdursa Böl, cari Saxla mümkündürsə 0,025 fərqlə Saxla qalır. 0,050 bərabərliyi dəyişdirmir, 0,051 dəyişdirir. D11-də 14,5-də çatacaq məlumat 14-də oxunmamalıdır. 15-də oxuna bilər. İki xəbərçi eyni ilkin müşahidəyə ikinci inam bonusu vermir. Varis də yalnız tərəfin qanuni məlumatını alır. Həm planı, həm oxunan girişləri tutuşdur. Məlumat sızsa belə son plan təsadüfən eyni qala bilər.

**R06 üzrə buraxılışın sərhədi.** A157 və H85-də çıxış artıq divarın daxilindədirsə buraxılış etibarsızdır. D208-də isə ox sərbəst çıxışdan ayrılıb qarşıdakı maneəyə dəyir. “Divar var” ifadəsi təkbaşına nəticəni seçmir. GD və WG ilkin kəsişmə ilə sonrakı təması ayrı yazsın. Birincidə 8/0, ikincidə 7/1 yaranır və ox ilk səthdə dayanır. Bot dost qalxanını əvvəlcədən görürsə niyyət verməməsi üçüncü, ayrıca haldır.

**R06 təmas.** D202–210-da daş, aktiv uyğun blok və bədən yalnız dəqiq bərabərlikdə bu sıraya qoyulur. Bədən 4 ms-də, daş 6 ms-dədirsə bədən əvvəl gəlir. Başlanğıcda daşla kəsişən qılıncın arxadakı bədənə zərəri 0-dır. Eyni zərbənin iki sümüyə dəyməsi yalnız bir zərərdir. W235–240-da çanaq–yəhər qalığı üçün 3 sm, əl və ayaq əlaqələri üçün 2 sm, barmaq–kiriş üçün 1 sm ayrıca təklifdir. Ölçü və təbii hərəkət istinadı olmadan bu rəqəmləri keçilmiş saymaq olmaz.


## 6. Cihaz və oyun gedişi üzrə ölçmə protokolu

Hədəf istifadəçinin bildirdiyi RTX 3050 Ti Laptop 4 GB olan Victus-dur. Ölçmə eyni yerli Windows paketində, diaqnostik alət yükü ayrıca qeyd olunmaqla aparılacaq. Aşağıdakı hədlər K §8, D330–358, W294–351 və A286–289 əsasında **sınaq təklifidir**. Nə cihaz nəticəsi, nə də rəhbərin dördüncü qərarıdır.

### 6.1. Profillər və 90 saniyəlik vahid gediş

| Profil | Faktiki tələb olunan çıxış və UI | Daxili 3D | Piksel sayı və nisbət | İstifadə | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- |
| V1080 | 1920×1080 | 1920×1080 | 2 073 600 · 100% | Başlanğıc müqayisə | yoxlanmayıb |
| V900 | 1920×1080 | 1600×900 | 1 440 000 · 69,44% | Əsas cihaz namizədi | yoxlanmayıb |
| V720 | 1920×1080 | 1280×720 | 921 600 · 44,44% | Yük diaqnostikası, V900 əvəzinə keçid vermir | yoxlanmayıb |
| UI720 | 1280×720 | 1280×720 | 921 600 · öz çıxışının 100%-i | Kiçik çıxışda mətn, nişangah və əmrlər | yoxlanmayıb |

Eyni xəritə, giriş ardıcıllığı, təsadüf toxumu, kamera, işıq, hamarlama, model, klip, detal məsafələri, 35 m kölgə, iki kaskad, ortaq 1024 və seçilmiş 2048 tekstura, az toz saxlanır. Dinamik ölçü, süni kadr, şaquli sinxronlaşma və kadr limiti söndürülür. Menyu yazısından əlavə real bufer ölçüsü tutulur. İkinci turda V900 bazasına qayıdıb hər dəfə yalnız bir göstərici dəyişir. UI720 ayrıca çıxış sınağıdır. 1080p və UI720-də “Əə Ğğ Iı İi Öö Şş Üü Çç”, uzun düymə mətni, dost, rəqib, aktiv əmr və sahə səssiz, rəngsiz, açıq daş və kölgə fonunda ayrılmalıdır.

| Oyun saniyəsi | Giriş | Qeyd | Qəbul üçün görünməli olan | Faktiki nəticə |
| --- | --- | --- | --- | --- |
| 0–15 | G1 geniş yolda atlı baxışı, ilk S | Basış, qəbul, təsir, ilk görünən kadr | Bir əmr, doğru dəstə | yoxlanmayıb |
| 15–30 | Q1 altı, künc, 2+1, açılma | Kamera məsafəsi, növbə, ən dar en | Divarın arxasından üstünlük yoxdur | yoxlanmayıb |
| 30–45 | A05 çiyni, dost qalxanı, yan addım, bir qanuni atış | İlk keçid, kiriş, ox və ilk maneə | Bir ox və 8→7. Bu atış yalnız ölçmə marşrutundadır | yoxlanmayıb |
| 45–60 | A01-ə qayıdış və sıx meydan | Mövqe, yeriş, sayğac, əmr | Əsgərlər yerinə sıçramır, əmr davam edir | yoxlanmayıb |
| 60–75 | Əks axın, yol dəyişikliyi | Qismən yol, gec cavab, dönmə | Cari əmr köhnə yolla pozulmur | yoxlanmayıb |
| 75–90 | Uzaq sağ A05-ə keçid və kamera dönüşü | Detal, sursat, giriş, keçid kadrı | Eyni A05 və 7 ox, əlavə atış yoxdur | yoxlanmayıb |

**Erkən yekuna qarşı sübut.** W318-dəki nümunəni əsas götürürəm. 0–40-da meydan boşdur. A02 40-da daxil olur. B02 50-də daxil olur. 50−40=10 saniyədir. 50–90 arası hər ikisi eyni qatda içəridə və döyüşə qadir qalmalıdır. Başqa heç bir tərəf 30 saniyə tək qalmır. Atış onları və son döyüşçünü hədəfləmir. Hər addımda hər iki tərəfin ən azı bir döyüşçüsünün qaldığını yoxla. Yerli bot onları çıxarırsa, yol vaxtı pozulursa və ya erkən yekun baş verirsə qısa gedişi ayrıca uğursuz giriş kimi saxla. Başlanğıcı düzəlt və bütün profilləri yenidən apar. Qaydaları söndürüb ölçülmüş gediş yalnız diaqnostikadır. Real dəstələr bu vaxtlara çata bilirmi, oyunda yoxlanmayıb.

### 6.2. Ayrı saxlanacaq gedişlər və göstəricilər

| Qrup | İcra qaydası | Qəbul və ya dayanma meyarı | Faktiki nəticə |
| --- | --- | --- | --- |
| İlk açılış və ilk keçid | Hər V profilində təzə proses, keşin vəziyyəti ayrıca. İlk 90 s və ilk keçidi saxla. | 50 ms-dən uzun keçid kadrını araşdır. 100 ms-dən uzun keçid kadrı və ya itmiş etibarlı giriş varsa nümayişi saxla. Bunlar düymədən ekrana ümumi gecikmə həddi deyil. | yoxlanmayıb |
| İsinmə | Hər V profili üçün bir ayrıca 90 s | İsti statistikaya qatma. | yoxlanmayıb |
| Üç isti gediş | Hər profilə 3×90 s, sıra dövri dəyişir. Eyni gedişdə hər 15 s, 0–60, 60–90 və 0–90 ayrıca. | V900 üçün hər tam gedişdə orta ≥30 FPS, p95 ≤1000/30 ms, p99 ≤50 ms. Hər keçidin ±1 saniyəsində ən uzun kadr ≤50 ms. Hər gediş, ortanca və ən pis ayrıca. | yoxlanmayıb |
| 360 s | İki tərəf sağ, davamlı mübahisəli meydan, tam itki və 30 s tək nəzarət yoxdur | 360-da vaxt səbəbi ilə bir qalibsiz son. B və rəng qalır, 361 yoxdur. | yoxlanmayıb |
| Adi qələbə | M0-01, sonra 14d | A 165, bir yazı, bir yekun, gec giriş təsirsiz. | yoxlanmayıb |
| 10 təkrar başlanğıc | Bir prosesdə 10 ayrıca bağlanmış döyüşdən təkrar. Hər dəfə eyni sabitləşmə aralığı. 14b-də iki basış ayrıca sərhəd halıdır. | Hər təzə başlanğıcda 12 insan, 4 at, 8+8 ox, uçuş 0. Köhnə döyüş obyektləri qalmır. | yoxlanmayıb |
| 20 dəqiqə istilik | Eyni yükü ardıcıl döyüşlərdə 20 real dəqiqə saxla, sonra eyni 90 saniyəni ayrıca təkrarla. | Temperatur, tezlik, güc rejimi və yaddaşı isti baza ilə müqayisə et. Qızmış V900 eyni hədləri ödəməlidir. | yoxlanmayıb |
| Yüksək hədəf | Ayrıca 60 FPS iddiası varsa | Orta ≥60 və p95 ≤1000/60 ms. Əsas hədlərlə qarışdırılmır. | yoxlanmayıb |

**29,54 FPS əks nümunəsi.** Kağız üzərində 95 kadrın hər biri 33 ms, 5 kadrın hər biri 50 ms çəkir. Cəm 95×33 + 5×50 = 3 385 ms. Artan sırada 1-dən sayıb 0,95N və 0,99N-ni yuxarı yuvarlaqlaşdırdıqda 95-ci kadr 33 ms, 99-cu kadr 50 ms-dir. Hər iki faiz həddi ödənir. Orta sürət 100 / 3,385 ≈ **29,54 FPS** olduğundan 30 şərti ödənmir. Ani FPS-lərin ədədi ortası bu hesabı əvəz etmir.

Hər kadrda real vaxt nişanı, göstərilən kadr müddəti, simulyasiya anı, CPU əsas axını, GPU, AI, fizika, animasiya, görünən və aktiv say, yol sorğuları, yaddaş və keçid nömrəsi saxlanır. Eyni vaxtda işləyən CPU və GPU müddətləri toplanmır. Cihaz, sürücü, enerji, temperatur, saat tezliyi və paket eyniliyi gediş başlığında olmalıdır. Etibarlı girişin itməsi, ikinci atış, yanlış varis və ya ikinci nəticə istənilən sürətdə imtinadır.

### 6.3. R08-də ziddiyyət var

D356 davamlı artım, büdcə aşımı **və** donmanın birlikdə olmasını istəyir. W351-də onuncu təkrara qədər davam edən artım, büdcə aşımı **və ya** keçid donması ayrı dayanma səbəbləridir. Məsələn, yalnız büdcə aşılarsa iki sənəd müxtəlif qərar verir. QA təklifim W351-dir. GD356-dakı bağlayıcını dəyişsin. Üç əlaməti gözləmək ilkin yüklənmədə müdaxiləni gecikdirər.

- Eyni anda cari yerli istifadə və sistemin bildirdiyi büdcə baytdan MiB-ə çevrilir. Xəbərdarlıq üçün iki qiymətdən kiçiyi götürülür. Namizədlər 2 800 MiB və büdcənin 85%-idir. Büdcə 3 000 MiB olduqda hədd 2 550 MiB-dir. Bu faiz layihə təklifidir.
- W343–345 cəmləri yenidən toplandıqda ilkin 2 800 MiB həddi 250 MiB keçir. A planı 370+420+310+400+450+550=2 500, B planı 470+460+350+300+450+440=2 470 MiB-dir. Ehtiyatlar müvafiq olaraq 50 və 80 MiB-dir. Dinamik piklərə yetdiyi məlum deyil.
- Həddə çatanda yük artırma. Əvvəl təkrar sayılan faylı, faktiki formatı və piki ayır. Sonra uzaq fonu, ortaq teksturanı, kölgəni, şəffaf effektləri növbə ilə azalt. Qapı xətti, təhlükə, qalxan, yay və giriş oxunaqlılığı qorunsun.
- Sabitləşmiş istifadə ardıcıl üç təkrarda artırsa və ya köhnə obyekt qalırsa səbəbi araşdır. Eyni isinmə ilə keş artımını ayır. Onuncu təkrara qədər artım dayanmazsa, büdcə aşılarsa və ya keçid donarsa genişlənmə ayrıca dayansın. GD və WG hər üç tək səbəbli nümunədə eyni hökm verməlidir.

## 7. Taktiki fayda üçün gələcək müşahidə vərəqi

**Yalnız əmr** gedişində oyunçu atlı sərkərdədə qalır. **Keçidli** gedişdə oxçudan baxmaq və geri dönmək mümkündür. Oyunçuya hansı əmri seçməli olduğu deyilmir. Atışsız qələbə hər iki halda mümkündür. Eyni təhlükə, rəqib, mövqelər və ilkin S əmri hər müqayisədə bərpa edilir. Nəticə, niyyət və şəxsi yaddaş növbəti cəhdə ötürülmür.

| Vəziyyət | Eyni başlanğıc və nəyi ayırırıq | Qərara misal və qiymətləndirmə |
|---|---|---|
| Əmr kifayətdir | Piyadalar Q1 qarşısında S-dədir. Qarşı axının çıxdığı və yolun açıldığı komandirin öz baxışından görünür. | Keçmədən 02–04-ə İ vermək kifayət edə bilər. Oxçuya keçməmək uğursuzluq sayılmır. |
| Oxçu əlavə məlumat verə bilər | S eynidir. W55–65-də C3-Q dost qalxanı xətti tutur. G1-də B06-nın olduğu və olmadığı variantlar ayrıdır. Komandirin gözü D2 arxasındadır. | Oxçu geniş yolda rəqibi görərsə 02–04-ü saxlayıb 06-ya İ vermək, yaxud açıq kəsikdə piyadaları irəli çıxarmaq əsaslandırıla bilər. Təkcə görünən boş kəsik bütün yolun təhlükəsiz olduğunu göstərmir. |

W65 üçün müstəqil həndəsi yoxlama. Gözlə hədəf arasında Y=−1 kəsiyində A01 üçün X=−5,80 + 19,80×2/5 = 2,12. A05 üçün X=−0,15 + 14,15×7,60/10,60 ≈ 10,00. D2-nin X aralığı 1,60–8,00 olduğundan birinci xətt divara düşür, ikinci sağdan keçir. W60-da Y=−4 üçün ox xəttinin X-i 0,80, qalxan kənarı 0,45, fərq 0,35 m-dir. Bu hesab yalnız qurulmuş mövqelərə aiddir. Real görünüş, oxun həcmi və uçuşu yoxlanmalıdır.

**Prosedur.** Yeni beş iştirakçı üçün yalnız ilk təmasın ilk 60 saniyəsi köməksiz göstəriciyə daxil olur. Hər biri hər iki vəziyyəti hər iki idarə üsulu ilə sınayır. Birinci cütdə üsulların sırası iştirakçıdan iştirakçıya dəyişir. İkinci cütdə həmin şəxs üçün tərs sıra işlədilir. Hər iki vəziyyətdə hər iki başlanğıc üsulu təmsil edilməlidir. Əks halda əlavə məlumatın təsiri ilə məşq təsiri qarışar. Tək say səbəbilə 3/2 bölgüsünü növbəti qrupda çevir. Öyrənmə təsirini ilk və sonrakı cəhdlərə ayır. Müşahidəçi yalnız gedişdən sonra əvvəl nə etmək istədiyini, nə gördüyünü, kimə hansı əmri niyə verdiyini soruşur.

| Şərti yer | İlk vəziyyət və üsul sırası | İkinci vəziyyət və üsul sırası | İlk 60 s məqsəd, tərəf, ünvan, əmr, vaxt və səhv | Əvvəlki niyyət → görünən fakt → yeni əmr və səbəb | Könüllü təkrar | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Əlavə baxış · keçid → əmr | Əmr kifayətdir · əmr → keçid | — | — | — | yoxlanmayıb |
| 2 | Əmr kifayətdir · əmr → keçid | Əlavə baxış · keçid → əmr | — | — | — | yoxlanmayıb |
| 3 | Əmr kifayətdir · keçid → əmr | Əlavə baxış · əmr → keçid | — | — | — | yoxlanmayıb |
| 4 | Əlavə baxış · əmr → keçid | Əmr kifayətdir · keçid → əmr | — | — | — | yoxlanmayıb |
| 5 | Əlavə baxış · keçid → əmr | Əmr kifayətdir · əmr → keçid | — | — | — | yoxlanmayıb |

İlkin hədd **4/5** nəfərin köməksiz məqsəd və tərəfi anlayıb ilk düzgün ünvanlı əmri verməsidir. **3/5** nəfər keçiddə gördüyü konkret faktı əvvəlki niyyəti ilə əlaqələndirib hansı əmri niyə dəyişdiyini izah etməlidir. Təkcə “daha yaxşı gördüm”, təsadüfi qələbə və ya atış kifayət etmir. Hər adam hər həddə bir dəfə sayılır. Qeyd üçün yalnız iştirakçı nömrəsi işlədilir. İlk 60 saniyə hər şəxs üçün bir dəfə ölçülür. Keçmək istəməyən iştirakçını saydan çıxarma. İlk hədd çatmazsa göstərici və ünvanı, ikinci çatmazsa iki baxışın verdiyi məlumat fərqini dəyiş. Yeni iştirakçı ilə yenidən yoxla. Bunlar ilkin dizayn siqnallarıdır. Heç kimlə əlaqə saxlanmayıb.


## 8. İlkin yoxlamaların itkisiz əlaqə xəritəsi

Q §11 və K §9 saxlanılır. 16 GD + 18 WG + 20 AH = 54. Üzərinə 24 QA gələndə 78 ilkin qeyd alınır. AI-01…20 həmin mövzuları başqa tərəfdən yoxlayır. X01–X08 sərhəd variantlarıdır. §2 və §3 eyni sətirlərə iki baxışdır. Bunları bir-birinə əlavə edib unikal sınaq sayı çıxarmıram. Bir giriş, bir versiya, bir hadisə izi və gözlənilən nəticə bir neçə kodu əhatə edə bilər.

Son sütundan əvvəlki rəqəmlər M0 kodlarıdır. Məsələn 03b M0-03b deməkdir. R və ya bölmə göstərilibsə tam eyni M0 halı yoxdur, əlavə protokol lazımdır. “Sonra” işin saxlanmış gələcək əhatəsidir. İlkin sətirlərə istinad orijinal addımları və daha geniş sübut tələbini qoruyur. Qüvvədən düşmüş seçimlər aşağıda M0 qaydası ilə əvəz olunub. Risk prioritetində K §11 əsasdır.

### 8.1. GD · 16 ilkin qeyd

| Kod | İlkin yer | Mövzu və ya giriş | M0 üçün gözlənti və ya saxlanan yoxlama | M0 əlaqəsi | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- |
| GD-01 | Q274 | Döyüşü yenidən açmaq | Heyət, əlavə at, havadakı ox və köhnə idarəçini ayrı sayın. | 14 | yoxlanmayıb |
| GD-02 | Q275 | Düzülüş üçün yer çatmır | Dəstənin niyə sıxlaşdığını və seçilən nöqtəni göstərin. | 13, R05 | yoxlanmayıb |
| GD-03 | Q276 | Kamera və hərəkət istiqaməti | Dönmə vaxtı ilə səhv istiqaməti ayırın. | 08, §6 | yoxlanmayıb |
| GD-04 | Q277 | İstiqamətli müdafiə | Zərbə, səs, blok və sağlamlıq qeydlərini tutuşdurun. | 11, R06 | yoxlanmayıb |
| GD-05 | Q278 | Atla qapıya yaxınlaşmaq | Eyni daş, iki sürət və kamera bucağı. | 13, R05 | yoxlanmayıb |
| GD-06 | Q279 | Oxçuya keçib qayıtmaq | Eyni şəxs, 8 → 7, bir real atış və qüvvədə qalan əmr. | 08–12, 15 | yoxlanmayıb |
| GD-07 | Q280 | Seçilən əsgər əlçatmaz olur | Qəbuldan əvvəl itki rədddir. İdarədəki itki cari komandirə bir keçiddir. | 08, 10 | yoxlanmayıb |
| GD-08 | Q281 | 29-cu saniyədə rəqib | Sərhəd və mərkəz üzrə iki təkrar, əvvəlki vaxt silinməlidir. | 01, 03 | yoxlanmayıb |
| GD-09 | Q282 | 30 saniyə tamamlanır | Fasiləsiz 30 hətta 360-da tamamlanırsa A qalibdir. Eyni andakı tam itki üstün səbəbdir. | 02, 06 | yoxlanmayıb |
| GD-10 | Q283 | 360 saniyədə qalib yoxdur | Əvvəlki sahib, rəng və növbəti cəhdin təmiz vəziyyəti. | 02c, 03, 14 | yoxlanmayıb |
| GD-11 | Q284 | Rəqibin məlumatı | Müşahidəçini və ona çatmış xəbəri ayırın. | 09, 15 + R04 | yoxlanmayıb |
| GD-12 | Q285 | Uzaqdakı bölük | Kameranın mövqeyi ilə nəzarət hesabının münasibətini yoxlayın. | 05, §6 | yoxlanmayıb |
| GD-13 | Q286 | İki görünüş | Eyni dövr, silah və məqsəd. Keçidlər fərqli ola bilər. | R14 sonra | yoxlanmayıb |
| GD-14 | Q287 | Tarixi nəticə və yaddaş | Xronoloji fəsli eyni hadisənin İmperiya yaddaşından ayırın. | 14 + R19 sonra | yoxlanmayıb |
| GD-15 | Q288 | Keçid, fasilə, yenidən başlama | Hər addımın vaxtı, təkrarlanan əmr və saatın davranışı. | 07, 08, 14 | yoxlanmayıb |
| GD-16 | Q289 | Ayarlar və əmrlər | Azərbaycan hərfləri, azaldılmış qan təsviri və menyu zamanı hücum. | 16, §6 və ayarlar sonra | yoxlanmayıb |

### 8.2. WG · 18 ilkin qeyd

| Kod | İlkin yer | Mövzu və ya giriş | M0 üçün gözlənti və ya saxlanan yoxlama | M0 əlaqəsi | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- |
| WG-01 | Q290 | Küçənin tanınması | İki istiqamət, üç nişan və şəhəri tanımayan iştirakçı. | R14 sonra | yoxlanmayıb |
| WG-02 | Q291 | İki zaman | Eyni nöqtə, abidənin yeri ilə görünüşün tarixi ayrıdır. | R14 sonra | yoxlanmayıb |
| WG-03 | Q292 | Müasir şəhər | Gündəlik nəqliyyat və piyada axını ilə tarixi iştirakçıları ayırın. | R14 sonra | yoxlanmayıb |
| WG-04 | Q293 | Girişdən idarəyə | Son kadr, idarə olunan ilk kadr və ilk əmr. | 07, 14, §6 | yoxlanmayıb |
| WG-05 | Q294 | Qapıdan iki istiqamətdə keçid | Arxa səth, künc və görünməyən maneə. | 13, R05 | yoxlanmayıb |
| WG-06 | Q295 | Dar və geniş yol | İlk dayanan şəxs, arxa sıxlıq və əmr. | 13, R05 | yoxlanmayıb |
| WG-07 | Q296 | Baxış dəyişikliyi | Qalxanın bağladığı xətt və kameranın modelə girməsi ayrı müşahidələrdir. | 08–12, §7 | yoxlanmayıb |
| WG-08 | Q297 | Sədd və ox | Kameranın gördüyü yer və oxun real başlanğıcını yanaşı göstərin. | 11, 12, R06 | yoxlanmayıb |
| WG-09 | Q298 | Zərbə və müdafiə | Boş zərbə, blok, təmas və hesablanan zərər. | R06 | yoxlanmayıb |
| WG-10 | Q299 | At hərəkəti | Dırnaq, yəhər, üzəngi, cilov və səthi eyni anda izləyin. | 13, X05 | yoxlanmayıb |
| WG-11 | Q300 | Siluet və tərəf | Bayraqsız, tozlu və kölgəli vəziyyətdə tanıma. | 16, §6 | yoxlanmayıb |
| WG-12 | Q301 | İşıq keçidi | İki istiqamətdə silahın və təhlükənin itmə müddəti. | 08, §6 | yoxlanmayıb |
| WG-13 | Q302 | Nəzarət sərhədi | Daş xətt, hesablanan mövqe və sayğac eyni kadrda olsun. | 01–05 | yoxlanmayıb |
| WG-14 | Q303 | Məsafə və detal | İlk keçid, təkrar keçid, yayın və bayrağın görünməsi. | 08, §6 | yoxlanmayıb |
| WG-15 | Q304 | Tam qarşılaşma | İnsan və at sayını, cihazı və ən ləng hissəni ayrıca qeyd edin. | 01–16, §6 | yoxlanmayıb |
| WG-16 | Q305 | Azərbaycan dili və interfeys | Uzun mətn, ekran ölçüsü, əsas hərflər və görünməyən təhlükə. | 16, UI720 | yoxlanmayıb |
| WG-17 | Q306 | Nəticə xəritəsi | Əvvəlki və sonrakı sahibi, rəng və nəticə mətni. | 02, 03, 06, 14 | yoxlanmayıb |
| WG-18 | Q307 | Həssas fəsil | Eyni kadr, müşayiət edən mətn və istinad. | R09 sonra | yoxlanmayıb |

### 8.3. AH · 20 ilkin qeyd

| Kod | İlkin yer | Mövzu və ya giriş | M0 üçün gözlənti və ya saxlanan yoxlama | M0 əlaqəsi | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- |
| AH-01 | Q308 | Görünən və gizli atlı | Divar, görmə bucağı, səs və digər müşahidəçi. | 05, R04 | yoxlanmayıb |
| AH-02 | Q309 | Son görünən nöqtə | Gizli sol və sağ seçimlərdə qərar anının məlumatı. | 09, R04 | yoxlanmayıb |
| AH-03 | Q310 | Kamera üstünlüyü | Yalnız kameranı dəyişin, personajın baxışını sabit saxlayın. | 08, R04 | yoxlanmayıb |
| AH-04 | Q311 | Əmrin davamı | Bir nəfərin yerdəyişməsi ilə bölüyün məqsədini ayırın. | 09, 15 | yoxlanmayıb |
| AH-05 | Q312 | Oxçunun idarəçisi | Yarımçıq gərilmə, həqiqətən buraxılmış ox və silinmiş sursat. | 08, 11, 12 | yoxlanmayıb |
| AH-06 | Q313 | Qapıda tıxac | Tək və çoxlu döyüşçüdə ilk dayanma səbəbi. | 13, R05 | yoxlanmayıb |
| AH-07 | Q314 | Bağlanan yol | Yeni əmr, yolun açılması və köhnə istiqamətə qayıtma. | 13, 15, R05 | yoxlanmayıb |
| AH-08 | Q315 | Ehtiyat | Özünümüdafiə və tapşırığın ləğvi ayrı hadisələrdir. | 09, 15 | yoxlanmayıb |
| AH-09 | Q316 | Uyğunlaşma və təsadüf | Keçmiş müşahidə dəyişsin, qüvvə, vaxt və yorğunluq eyni qalsın. | R17 sonra | yoxlanmayıb |
| AH-10 | Q317 | Köhnə müşahidə | Rəqibin yeni xəbəri həqiqətən aldığını göstərin. | 09, 15, R04 | yoxlanmayıb |
| AH-11 | Q318 | Beş çətinlik pilləsi | Qərar keyfiyyəti, gizli güc fərqi və məlumat üstünlüyü ayrıca ölçülsün. | R17 sonra | yoxlanmayıb |
| AH-12 | Q319 | Meydan və vaxt | Botun əmr anı ilə əvvəlki animasiyanın bitməsini ayırın. | 01–07, 14 | yoxlanmayıb |
| AH-13 | Q320 | Əsgər kimliyi | Eyni adlı iki insandan yalnız hadisəni yaşayan şəxsdə uyğun xatirə. | R19 sonra | yoxlanmayıb |
| AH-14 | Q321 | Yaddaş sərhədi | Fəth, İmperiya və xronoloji gedişdə ayrı məlumat sahələri. | 14 qismən, R19 | yoxlanmayıb |
| AH-15 | Q322 | Mənbə müstəqilliyi | İlkin xətti, nəşri, səhifəni və faktiki oxunmuş hissəni qeyd edin. | §9, R15 | yoxlanmayıb |
| AH-16 | Q323 | Tarixlər | Yazılma, hadisə, xəbərin çatması və təqvim çevirməsi. | §9, R16 | yoxlanmayıb |
| AH-17 | Q324 | Eyni adlı məkanlar | Relyef, yol və çayla yoxlayın, sübutdan artıq dəqiqlik verməyin. | R14–16 sonra | yoxlanmayıb |
| AH-18 | Q325 | Say və miqyas | Yürüş, gün, nisbət və sərkərdənin iki dəfə sayılmaması. | R13, R15 sonra | yoxlanmayıb |
| AH-19 | Q326 | Tarix və alternativ nəticə | Ekran, ensiklopediya və növbəti fəsildə bir-birinə zidd yazılar axtarın. | R19 sonra | yoxlanmayıb |
| AH-20 | Q327 | Şahid və müəllif | Orijinal ifadə, tərcümə, bədii əlavə və lazımsız qələbə işarəsi. | R09 sonra | yoxlanmayıb |

### 8.4. QA · 24 ilkin qeyd

| Kod | İlkin yer | Mövzu və ya giriş | M0 üçün gözlənti və ya saxlanan yoxlama | M0 əlaqəsi | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- |
| QA-01 | Q337 | Ayrı istifadəçi profilində, redaktor quraşdırılmamış uyğun PC-də oyun paketini açın. Lokal səhnəni internetsiz başladın. | Lokal prototip açılır, giriş və resurs çatışmazlığı varsa səbəb göstərilir. Əlavə proqram tələb olunursa siyahıda olmalıdır. | R10, R20 | yoxlanmayıb |
| QA-02 | Q338 | Atı döndərərkən və yayı gərərkən ayrı-ayrılıqda Alt+Tab edin. Düyməni başqa pəncərədə buraxıb qayıdın. | Fokus itkisində iki sayğac dayanır. Qayıdanda ilişmiş giriş, atış və təkrar əmr yoxdur. | 07b, 11 | yoxlanmayıb |
| QA-03 | Q339 | Oxçuya keçmək üçün basılan düyməni keçid bitənədək saxlayın. Sonra bir dəfə buraxın. | Eyni fiziki basma əlavə keçid, atış və menyu əmri yaratmır. | 08, 11, 15 | yoxlanmayıb |
| QA-04 | Q340 | Ox havada ikən sərkərdəyə qayıdın. Eyni atışı idarəni dəyişmədən təkrarlayın. | Sabit hədəfə yönələn ox keçidə görə itmir, eyni təmas təkrar sayılmır, oxun sahibi və zərər düzgün qalır. Başqa atış yoxdursa bir ox silinir. | 11b, 12c | yoxlanmayıb |
| QA-05 | Q341 | Təhlükədəki sərkərdədən oxçuya keçin. Sərkərdə idarəsiz ikən yaralansın və ya sıradan çıxsın. Geri qayıdın. | Yara qalır. 01 itirilsə sağ 05-də qal, varis dərhal əmr verir. Geri cari komandirədir. | 08–10, 15–16 | yoxlanmayıb |
| QA-06 | Q342 | Bölüyə əvvəl “İrəlilə”, dərhal sonra “Mövqeyi saxla” əmri verin. İlk yol hesablaması gec bitsin. | Cari S köhnə İ yolunu rədd edir. Əvvəl qəbul edilən düzgün əmr varisliklə itməməlidir. | 13, 15, R05 | yoxlanmayıb |
| QA-07 | Q343 | Maneəsiz və 29-cu saniyədə kəsilən gedişi müxtəlif kadr hədlərində və qısa ləngimə ilə təkrarlayın. | Eyni oyun vaxtında eyni hadisə sırası eyni nəticəni verir. Bir uzun kadr qələbəni iki dəfə yaratmır. | 01, 07 | yoxlanmayıb |
| QA-08 | Q344 | Rəqibin daxil olmasını 30 saniyədən bir hesablama addımı əvvəl, dəqiq həmin anda və bir addım sonra qurun. | Əvvəl və eyni anda giriş nəzarəti pozur, yekundan sonra gələn geri almır. | 03 | yoxlanmayıb |
| QA-09 | Q345 | Nəzarətə 329, 330 və 331-ci saniyələrdə başlayın. Hər dəfə başqa qələbə səbəblərini ayırın. | A 359, A 360, sonra 360-da qalibsiz. 361 yoxdur. | 02 | yoxlanmayıb |
| QA-10 | Q346 | Meydanı boşaldın. Sonra tək at, yaralı, sıradan çıxmış şəxs, atlı və bir oxçunu növbə ilə sərhədə gətirin. | Sərhəd daxildir. Həmin qatda qabiliyyətli insan sayılır. At tək, ölü insan, ox və üst qat sayılmır. | 04–05, 13, 16 | yoxlanmayıb |
| QA-11 | Q347 | Son rəqibin sıradan çıxmasını meydan qələbəsi ilə eyni ana gətirin. Sonra başqa sıra ilə təkrarlayın. | R01b ilə tam itki üstündür. Bir yekun, ən çox bir sahib dəyişikliyi. İkiqat tükənəndə qalib yoxdur. | 06 | yoxlanmayıb |
| QA-12 | Q348 | Nəticədən dərhal sonra iki dəfə yenidən başlama əmri verin. Köhnə oxun təması və gecikmiş hadisənin vaxtı yeni döyüşə düşsün. | Bir valideyndən bir yeni döyüş, köhnə zərbə və əmr rədd. Yeni 05-lər hərəsi 8, uçuş 0. | 14, X06 | yoxlanmayıb |
| QA-13 | Q349 | Eyni səhnəni təklif olaraq 10 dəfə yenidən başladın. Hər dəfə eyni sakit nöqtəyə qayıdıb yaddaşı və obyekt sayını ölçün. | Köhnə heyət və idarəçilər yığılmır. Sabitləşən yaddaş ehtiyatı ilə hər cəhddə davamlı artımı ayırın. | 14, R08 | yoxlanmayıb |
| QA-14 | Q350 | İlk yükləmədə uzaq oxçuya keçən anda bir müdafiə və ya atış əmri verin. Yenidən yüklənmiş səhnədə təkrarlayın. | İcazəli əmr bir dəfə düzgün şəxsə çatır. Məşğul olduqda imtina səbəbi görünür. | 08, 11, §6 | yoxlanmayıb |
| QA-15 | Q351 | Eyni qısa marşrutu soyuq başlanğıcda və təklif olaraq 20 dəqiqəlik davamlı yükdən sonra təkrarlayın. | İsinmə ilə pisləşməni göstərin. Əvvəlcədən razılaşılmış hədd yoxdursa FPS-ə müsbət və ya mənfi qiymət verməyin. | §6 | yoxlanmayıb |
| QA-16 | Q352 | Səsi kəsin, rəngsiz görüntüdə dost, rəqib, aktiv dəstə və meydanın mübahisəli vəziyyətini seçin. Sonra yalnız səsi bərpa edin. | Vacib məlumat tək səs və ya tək rəngdən asılı qalmır. Forma, nişan və mətn kömək edir. | 03, 16, UI720 | yoxlanmayıb |
| QA-17 | Q353 | Düymə dəyişmə aktivdirsə bir əmri başqa düyməyə verin. Toqquşan təyin edin, oyunu bağlayıb açın. | Ziddiyyət göstərilir. Yeni yarlıq təlimatda da görünür. Əsas idarəetməni bərpa etmək olur. | Ayar varsa 07–08, 15 | yoxlanmayıb |
| QA-18 | Q354 | Layihə sənədini görməyən iştirakçıya səhnəni verin. İlk dəqiqədə kömək etmədən məqsədi, tərəfi və ilk əmri müşahidə edin. | İştirakçının özü nəyi anladığını qeyd edin. Müəllifin oyun qaydasını bilməsi istifadə rahatlığı sübutu deyil. | §7 | yoxlanmayıb |
| QA-19 | Q355 | Eyni vəziyyətin keçidli və yalnız əmrli variantlarını verin. Sıralamanı dəyişin, məcbur etmədən təkrar imkanı verin. | Keçidin hansı yeni qərarı yaratdığı aydınlaşır. Maraq və təkrar davranışı ayrı yazılır. | 08–09, §7 | yoxlanmayıb |
| QA-20 | Q356 | Eyni tərəfləri dəyişərək bir neçə başlanğıcda dar yol, geniş yol və qısa giriş-çıxış taktikasını müqayisə edin. | Yol üstünlüyü, başlanğıc məsafəsi və nəzarəti təkrar sıfırlama üstünlüyü ayrılır. Bir qələbə balans sübutu sayılmır. | 01, 05, 13, §7 | yoxlanmayıb |
| QA-21 | Q357 | Ayrı sınaq yaddaşında sürətlənmiş yürüşü təhlükə ərəfəsində dayandırın. Eyni gedişi adi sürətdə izləyin. | Qəbul edilmiş dayanma qaydası ilə heç bir mühüm qarşılaşma xəbərsiz ötürülmür və ya iki dəfə başlamır. | Yürüş sonra | yoxlanmayıb |
| QA-22 | Q358 | Yalnız surətdə əvvəlki versiyanın yaddaşını açın. Natamam və uyğun olmayan sınaq nüsxəsini də sınayın. | Ya düzgün çevrilir, ya da səbəb aydın göstərilir. Əvvəlki sağlam qeyd dəyişmir. | 14 qismən, R19 sonra | yoxlanmayıb |
| QA-23 | Q359 | Təmiz qovluqda açıq paketlə material siyahısını tutuşdurun. Bir hüquq qeydi olmayan sınaq elementi ilə nəzarətin işləyib-işləmədiyinə baxın. | Üçüncü tərəfin məhdud xam faylı açıq paylaşıma çıxmır. Hüququ bilinməyən obyekt əvəz edilir və ya kənarda qalır. | R11, X07 | yoxlanmayıb |
| QA-24 | Q360 | Sınaq nüsxəsində şahid materialının icazəsini yalnız mətnlə məhdudlaşdırın. Səs, subtitr, önizləmə, treyler və ensiklopediyanı ayrıca nəzərdən keçirin. | Mətn icazəsi digər formalara daşınmır. Əvəzlənən və ya geri çəkilən materialın icazəsiz surəti başqa ekranda qalmır. | R09 sonra, X08 | yoxlanmayıb |

### 8.5. AI-01…20 · K §9-un dəqiq əlaqələri

A269–276 mövzuları bloklara ayırır. Dəqiq kod üçün aşağıdakı xəritədən istifadə et. AI kodundan sonrakı rəqəm ilkin AI hesabatının sətridir. Xüsusilə AI-18 üçün QA-14 əlaqəsi saxlanır. AI-20-nin anım sübutu AH-15–18 üzrə ayrıca araşdırmanı əvəz etmir.

| AI kodu və ilkin sətir | Audit | İlkin əlaqə | Ayırd edən yoxlama | M0 əlaqəsi | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- |
| AI-01 · 300 | K418 | AH-01/02, GD-11 | Gizli sol və sağ variantda son görünən nöqtə, səs və müşahidəçi izi | 09, R04 | yoxlanmayıb |
| AI-02 · 301 | K419 | AH-03, GD-11 | Yalnız kamera qalxır, göz nöqtəsi və planlayıcının girişləri sabitdir | 08, R04 | yoxlanmayıb |
| AI-03 · 302 | K420 | GD-13, WG-02/03 | Tarixi və müasir həndəsənin yol və görmə qatları eyni versiyadadır | 05, 13 və R14 sonra | yoxlanmayıb |
| AI-04 · 303 | K421 | AH-10 | Gec xəbər, iki ötürücü, tək müşahidə. QA-06 köhnə əmr cavabını ayrıca yoxlayır | 09, 15, R04 | yoxlanmayıb |
| AI-05 · 304 | K422 | GD-06, AH-04/05, WG-07 | Tək keçiddə əmr nömrəsi, iki şəxsin vəziyyəti və kamera | 08–10, 15–16 | yoxlanmayıb |
| AI-06 · 305 | K423 | GD-06/07, AH-05, QA-03/04 | Buraxılmadan əvvəl, həmin anda və sonra giriş, 8→8 və ya 8→7 | 11–12 | yoxlanmayıb |
| AI-07 · 306 | K424 | AH-08, GD-02 | Ehtiyatın yerli müdafiədən sonra əvvəlki tapşırığına qayıtması | 09, 15 | yoxlanmayıb |
| AI-08 · 307 | K425 | AH-06, WG-05/06, GD-02 | Tək insanla bütöv dəstənin növbə və çıxış fərqi | 13 | yoxlanmayıb |
| AI-09 · 308 | K426 | AH-07, QA-06 | Qismən yol uğur olmur. Açılan qapıda köhnə əmr bərpa edilmir | 13, 15 | yoxlanmayıb |
| AI-10 · 309 | K427 | AH-07, QA-20 qismən | Kiçik yol dəyəri dalğalanması üçün ayrıca qəbul meyarı əlavə edilir | 13, R05 | yoxlanmayıb |
| AI-11 · 310 | K428 | AH-12, GD-08/09, WG-13, QA-07/08 | 100, 129, 135, 165 hadisələrini bir oxda tutuşdurun | 01 | yoxlanmayıb |
| AI-12 · 311 | K429 | GD-10, WG-17, AH-12, QA-12 | Qalibsiz 360-dan sonra gecikmiş AI əmri qəbul edilmir | 02c, 03b, 14 | yoxlanmayıb |
| AI-13 · 312 | K430 | QA-09, GD-09/10, AH-12 | 330+30, rəqib yoxdursa A qalib. 360-da sağ rəqib xəttdədirsə tam itkisiz halda qalib yoxdur. AH-13 ayrıca şəxs yaddaşıdır. | 02b, 03b | yoxlanmayıb |
| AI-14 · 313 | K431 | AH-09/10, QA-20 qismən | A/B/C/D cütləri, gizli tarixçə və müşahidə imkanları | R17 sonra | yoxlanmayıb |
| AI-15 · 314 | K432 | AH-11, GD-11 | Qonşu çətinlik cütləri, eyni güc və eyni məlumat | R17 sonra | yoxlanmayıb |
| AI-16 · 315 | K433 | AH-13, QA-22 | Eyni ad, dəyişən görünüş, yaddaş yükləməsi və təkrar bonus | R19 sonra | yoxlanmayıb |
| AI-17 · 316 | K434 | AH-14/19, GD-14 | Fəth, xronologiya və İmperiya eyni şəxs adı ilə yoxlanır | 14 qismən, R19 | yoxlanmayıb |
| AI-18 · 317 | K435 | GD-12, WG-14/15, QA-14 | Uzaqdan yaxınlaşanda şəxsin vəziyyəti və tutulmuş kadr ayrılır | 08, §6 | yoxlanmayıb |
| AI-19 · 318 | K436 | QA-07, AH-12, GD-15 qismən | Təkcə FPS yox, AI yenilənmə tezliyi ayrıca dəyişir | 01, 07, 11–12 | yoxlanmayıb |
| AI-20 · 319 | K437 | AH-20, WG-18, QA-24 | Şahid, ekran, səs hüquqları və anım zamanı bağlı mükafat sistemi | R09 sonra | yoxlanmayıb |

### 8.6. X01–X08 · saxlanan əlavə variantlar

| Əlavə və bağlı kod | Audit | Giriş | Qəbul dəlili | M0 əlaqəsi | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- |
| X01 · AI-06 | K445 | Eyni anda oxçunun itirilməsi, idarəçi keçidi və buraxılışı. Sonra bir addım sola və sağa sürüşdürün. | Hadisə nömrəsi, 0 və ya 1 real ox, aktiv idarəçi, sursat, səbəb | 12a–c | yoxlanmayıb |
| X02 · QA-10 | K446 | Atlı iki ölçmə anı arasında içəri girib çıxır. Sonra meydanın üstündəki keçiddən keçir. | Birinci halda toxunma vaxtı, ikinci halda fərqli mərtəbənin rəddi | 05e–f | yoxlanmayıb |
| X03 · AI-10 | K447 | İki yolun qiymətini kiçik fərqlə növbələyin, sonra aktiv yolu bağlayın. | Əmr və yol nömrəsi. Əsassız dönmə yoxdur, həqiqi bağlanmaya cavab var | 13, §5.3 | yoxlanmayıb |
| X04 · AI-19 | K448 | Kamera arxasında gərmə zamanı animasiya detalı və qərar tezliyini ayrı-ayrı dəyişin. | Eyni buraxılış, təmas və nəzarət anı, ayrıca kadr vaxtı | 11–12, §6 | yoxlanmayıb |
| X05 · WG-10 | K449 | Sürücü itir, at qapıda qalır. Boş atı hər iki tərəfin sərhədinə gətirin. | Tək idarəçi, boş at üçün sıfır pay, ilişmə səbəbi | 13a–e | yoxlanmayıb |
| X06 · QA-12 | K450 | Eyni nəticəni iki dəfə göstərin, yazıdan əvvəl və sonra surətdə bərpa sınağı edin. | Bir yekun, bir bölgə əməliyyatı, köhnə əmrlərin rəddi | 14, R19 | yoxlanmayıb |
| X07 · WG-09/14 | K451 | Qara-ağ metal və kobudluq etalonunu ilkin və təkrar idxalda tutuşdurun. | Kanal görüntüsü, versiya, bir çevirmə və eyni işıq altında nəticə | R12, §5.3 | yoxlanmayıb |
| X08 · AH-15/20 | K452 | Eyni mənbənin təkrar nəşri, icazəsi geri götürülmüş şahid fotosu və önizləmə saxlanmış sınaq siyahısı. | Bir sübut xətti, bütün istifadələrin siyahısı və məhdud materialın yayımdan çıxarılması | R09, §9 | yoxlanmayıb |

**Gələcək icranın boş qeydi.** İlk fərqlənən anı itirməmək üçün bütün bağlı kodları eyni qeyddə saxla. Təkrar yalnız düzəlişin versiyası göstərildikdə əvvəlki icraya bağlanır.

| Paket, qayda, cihaz, profil | Kodlar, dünya, döyüş və başlanğıc | Addım və gözlənti | İlk fərqli an, hadisə və video | Təsir, məsul və yeni nüsxə | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | yoxlanmayıb |


## 9. Seçmə tarix yoxlaması və qərara təsir edən mənbələr

**Bütün aşağıdakı keçidlərə baxış tarixi 29.12.2026-dır.** Birbaşa açılmayan, axtarışda indekslənmiş mətni oxunan və yalnız vasitəçi ilə tanınan mənbələri ayırıram. Yoxlama seçmədir. H-dəki bütün hadisələrin, bütün əlyazmaların və şəkil hüquqlarının təsdiqi deyil.

### 9.1. Şərur iddiası · K §6, C.4, 832 və R15

**Ekran üçün saxlanıla bilən mətn**  

1501-ci ildə Araz vadisində, Şərur döyüşündə İsmayılın qızılbaşları Əlvənd Mirzənin Ağqoyunlu qüvvələrini məğlub etdilər. Döyüşdən sonra İsmayıl Təbrizdə özünü şah elan etdi. Oyunçunun idarə etdiyi atlı oxçu və onun şəxsi müşahidələri bədii əlavələrdir.

| Yer və açılmış mənbə | Nəyi dəstəkləyir | Nə üçün daha geniş iddia qəbul edilmir |
|---|---|---|
| H12–29, [R. Matthee, Safavid Dynasty, Esmāʿil I, ilk abzaslar](https://www.iranicaonline.org/articles/safavids/safavid-dynasty-i-background-and-political-history/) | Əlvənd, Araz vadisi, Şərur, 1501 və Təbriz ardıcıllığı | Müasir koordinat, cəbhə xətti, konkret döyüşçü və bütün dəstələrin sayı çıxmır. |
| H25,35–36, [R. M. Savory, Esmāʿīl I, dövlətin qurulması bölməsi](https://www.iranicaonline.org/articles/esmail-i-safawi/esmail-i-safawi-i-biography/) | 1500 Ərzincan toplanışında 7 min üçün Or. 3248 v. 53b, Şərur üçün v. 59a–b, Rumluya ayrıca istinad və dörd dəfədən artıq nisbəti | 7 min başqa hadisənin girişidir. Hətta bu say eyni olsaydı “dörddən artıq” dəqiq 28 min vermir. Əlyazmanın özünü oxumamışam. |
| H25,39, [M. Haneda, Army III, 1501–1576, bölmə 1](https://www.iranicaonline.org/articles/army-iii/) | Ərzincan toplanışı və Şirvan döyüşü üzrə say kontekstləri ayrıdır. | Eyni ensiklopediyanın ayrı müəllifləri avtomatik müstəqil ilkin mənbə olmur. |
| H26, [K. Farrokh, Iran at War, önbaxış PDF 15](https://api.pageplace.de/preview/DT0400.9781780962405_A23433149/preview-9781780962405_A23433149.pdf#page=15) | Mətn 7 mini Şərura gələn qüvvəyə açıq aid edir və iyul və ya avqust variantı verir. | Bu iddianı ədəbiyyatda yox saymaq səhvdir. Mənşəcə ayrıca sayım və dəqiq gün təsdiqlənməyib. |
| H27,37–38, [K. Ghereghlou, JAOS, çap 827, PDF 23, qeydlər 131, 134–135](https://lockwoodonlinejournals.com/index.php/jaos/article/download/1141/941#page=23) | İndekslənmiş mətn açıldı. Həyatinin eşitdiyi 22 dekabr 1501 tarixini müəllif taxtaçıxma ilə əlaqələndirir. 131-ci qeyddə Bakı təsvirlərinin mətn yaxınlığı var. | Nəşriyyatın birbaşa cavabı məqalə mətnini vermədi. Tarixi döyüşün günü kimi yazma. Bakı üzrə asılılığı avtomatik bütün Şərur təsvirlərinə köçürmə. |

**Redaksiya qərarı.** H43–61-dəki iki tərəfin avadanlıq kartları fərdi əşyanın məhz bu döyüşdə daşındığını sübut etmir. Atlı oxçu, geyim, bayraq yeri, marşrut və oyunçunun əmri bədii və ya ehtimallı bərpa kimi ayrılmalıdır. Dəqiq say üçün həmin döyüşə aid əsl qeyd, vərəq, mətnin oxunuşu, sayın əhatəsi və asılı olmayan qarşılaşdırma tələb edilir. H69–88-də beş namizəd eyni meyarlarla verilib. İlk oynanılan tarixi namizəd Şərurdur. Atlı nişan, hərəkətdə buraxılış, maneə, sürücü itkisi, təhlükəsiz at itkisi və geri dönüş çərçivəsi olmadan onu hazır fəsil kimi təqdim etmə. Cəbani barədə sənədli giriş ayrıca qala bilər. M0 bu şərtləri gözləmir.

### 9.2. Mübahisəli istinadların yenidən yoxlanması

| İlkin yer, audit və məsul | Dəlil və fərq | Düzəldilmiş istifadə və qəbul meyarı |
|---|---|---|
| İlkin tarix 129, K821, H98,106–108, R16 · Tarix | [B01, son tarixi abzas](https://bakucity.preslib.az/az/page/CSV4kxjFQJ) birbaşa 26 iyun yazır. [B10, 1723-cü il abzası](https://bakucity.preslib.az/az/page/jOX3WUqYLB) iyulun sonlarını göstərir. [B11, Peterburq müqaviləsi](https://www.iranicaonline.org/articles/russia-i-relations/) ayı həll etmir. [Donanma xronologiyası, 1723, 26 iyul](https://militera.lib.ru/h/boevaya_letopis_flota/09.html) dörd günlük bombardmandan sonra alınmanı göstərir. | İşçi tarix 1723-cü ilin iyulunun sonudur. B01-dəki iyunu səfərin başlanmasına çevirmə. Dəqiq gün üçün təqvim, hərbi jurnal və təslim sənədini tutuşdur. [Arxiv bələdçisi §3](https://guides.rusarchives.ru/terms/145/13683/3-persidskiy-pohod-1722-1723-gg) və [Rusiya EA kataloqu, PDF 145](https://www.rasl.ru/e_editions/opisanie_ruk_otdela_t3_v3_1971.pdf#page=145) bu baxışda birbaşa açılmadı. Həmin fond və məktub təsdiqlənməyib. |
| İlkin tarix 162, H99,110, K C.2–3, R16 · Tarix | [Bosworth, Šervānšāhs, son siyasi mərhələ](https://www.iranicaonline.org/articles/servansahs/) 1500 və 1538-i ayırır. [Alexander, PDF 3, şəkil 3](https://resources.metmuseum.org/resources/metpublications/pdf/Two_Aspects_of_Islamic_Arms_and_Armor_The_Metropolitan_Museum_Journal_v_18_1983.pdf#page=3) indekslənmiş mətndə İstanbul 5911 üçün 1464–1501 verir. [Met, səhifə 24813, 50.87](https://www.metmuseum.org/art/collection/search/24813) öz əşyasının mənşəyini başqa oxşar nümunədən ehtimal edir. | Cəbani və Fərrux Yasarın ölümü üçün 1500 işçi tarixdir. 1501 kataloq fərqi saxlanır. 1538 ayrıca siyasi mərhələdir. Alexander-in birbaşa PDF-i açılmadı, eyni əsərin fərqli keçidlərini iki dəlil sayma. |
| İlkin tarix 282, H100, K C.5, R14/R16 · Tarix + WG | [Met, səhifə 22014, Object Number](https://www.metmuseum.org/art/collection/search/22014) inventar 04.3.461-dir. | D06-nı 50.87 və İstanbul 5911-dən ayır. Səhifə və inventarı birlikdə yaz. Bu əşyanı Şərur döyüşçüsünün təsdiqli dəbilqəsi adlandırma. |
| K792-də öz səhvim, H112, R16 · QA | [TRİMS, X sinif, PDF 130, “Ərzincandan Şirvana”](https://www.trims.edu.az/noduploads/book/quot-azarbaycan-tarixi-quot-fanni-uzra-10-cu-sinif-ucun-darslik.pdf#page=130) indekslənmiş mətndə əvvəlki hissə 127 ilə, Şərurun olduğu səhifə 128 ilə bitir. | **PDF 130, çap 128** qəbul edilir. Əvvəl yazdığım 130/127 cütünü ləğv edirəm. Birbaşa PDF açılmadı. Nəşr üçün həmin nüsxənin səhifə şəklini də arxivləşdirmək qalır. |
| İlkin tarix 523, K118,792, H102,116, R16 · QA + Tarix | **A/66/811, ingiliscə, 2012, Russian Federation, Mediation work by the Russian Federation, bənd 1.** [Peacemaker, s. 94](https://peacemaker.un.org/sites/default/files/document/files/2022/08/sgreportstrenghteningtheroleofmediationa66811.pdf#page=94) və [BMT Kitabxanası, 732148 v1, s. 97](https://digitallibrary.un.org/nanna/record/732148/files/A_66_811-EN.pdf?registerDownload=1&version=1&withMetadata=0&withWatermark=0#page=97) indekslənmiş nüsxələrdə eyni abzas və hər iki səhifə sonluğu açıldı. Birbaşa yükləmə ünvanları işləmədi. | **94 öz nüsxəsində düzgündür.** Əvvəlki ümumi “izlənmə səhvi” iradımı geri götürürəm. Bir dövlət təqdimatı iki yerdədir. 12 may 1994 atəşkəs, 4 fevral 1995 onun möhkəmləndirilməsinə dair razılaşmadır. [ATƏM Budapeşt sənədi, PDF 16, bənd 1](https://www.osce.org/files/f/documents/5/1/39554.pdf#page=16) may tarixini ayrıca dəstəkləyir. 1995 imzalı əslinə baxılmayıb. |

### 9.3. Anım sərhədi · R09, R11, R19 və X08

| İlkin yer | Seçmə sübut | Yayımdan əvvəl tələb edilən düzəliş |
|---|---|---|
| İlkin tarix 405, K C.6, H101,114,144 | [C16, 1990-cı ilin 20 yanvar sətri](https://republic.preslib.az/az_f1.html) 147, [C17, Bakı və rayonlar abzası](https://www.preslib.az/az/historical/page/diaxbwg) 150 ölən göstərir. Hər ikisində 744 yaralı var. | İki səhifə eyni nəşriyyatdandır. Aradakı üç nəfərin səbəbini uydurma. Hər uçotun siyahısı, dövrü, əhatəsi və yenilənmə qaydası müəyyənləşənədək rəqəmləri mənbəsi ilə ayrı saxla. |
| İlkin tarix 229–256, H145 | [C23, 30-cu ildönümü, qurbanlar abzası](https://president.az/az/articles/view/55313) 613 nəfər üçün rəsmi istinaddır. [C20, Helsinki Watch, PDF 30, çap 24](https://www.hrw.org/reports/1992%20Bloodshed%20in%20Cauc%20-%20Escalation%20in%20NK_1.pdf#page=30) səhifənin görüntüsündə əsas abzas dəhlizi əvvəlcədən bilib-bilməməyi, qeyd 13 isə 366-cı alaydan iştirak edənlərin sayındakı qeyri-müəyyənliyi müzakirə edir. | H145-də istinadı iki yerə böl. Dəhliz haqqında konkret məlumatı hücum haqqında ümumi xəbərdarlıqdan ayır. Müsahibə verilənlərdən bütün sakinlərə nəticə çıxarma. |
| H145–146, K C.6 | [C22, HRW, 23.03.1997, məsuliyyət abzası](https://www.hrw.org/news/1997/03/23/response-armenian-government-letter-town-khojaly-nagorno-karabakh) mülki ölümlərə görə bilavasitə məsuliyyəti Qarabağ erməni qüvvələrinə aid edir və əvvəlki araşdırmanı izah edir. | Məktub əlavə müstəqil şahid deyil. Sonrakı mənbənin tarixini oyunun xronologiyasına köçürmə. 1995-ci il əhatə sərhədidir. Onu yekun sülh müqaviləsi kimi təqdim etmə. |

H140–173 üzrə M0 və M1-ə anım materialı daxil edilmir. Gələcək bölmədə bayraq tutmaq, xal, reytinq, qələbə, məğlubiyyət cəzası, məcburi hərəkət və sədaqət bonusu söndürülür. Şahid gördüyünü, eşitdiyini və sonradan öyrəndiyini ayıra bilməlidir. İmtina, dayandırma, anonimlik və geri götürmə yolu açıq olmalıdır. Foto, yazı, səs, subtitr, tərcümə, reklam və önizləmənin hərəsinə ayrıca icazə lazımdır. Bu, layihənin redaksiya şərtidir.

X08 üçün gələcəkdə yalnız uydurma nömrəli əvəzedici istifadə et. İki nəşr və bir önizləmə bir fakt xətti, üç istifadədir. Geri götürmədə material redaktoru yeni istifadəni bağlayır, GD aktiv və saxlanmış nüsxələrin əlaqəsini çıxarır, ikinci redaktor mətni, QA önizləmə, keş, ehtiyat bərpası və yenilənmiş buraxılışı yoxlayır. Nəzarətdən kənar nüsxələr üçün sorğu və vəziyyət ayrıca qeyd edilir. Belə nüsxənin silindiyi dəlilsiz təsdiqlənmir. Şahidə müraciət edilməyib.

### 9.4. Texniki qərarlar üçün yenidən açılmış rəsmi mənbələr

| İlkin yer | Mənbə və bölmə | Qərar üçün sərhəd |
|---|---|---|
| D239,255–258, R10 | [Unity 6000.7.1f1, Known Issues](https://unity.com/releases/editor/whats-new/6000.7.1f1) | UUM-166252 məzmun qovluğu və URP Global Settings istinadı, UUM-164737 CoreCLR ilə klip əyrilərinin saxlanması haqqındadır. Konkret şərti yoxla. Bizim cihazda xəta olduğu qənaəti çıxmır. |
| D247, R20 | [Unity 6.7 keçid bələdçisi, Netcode for GameObjects](https://docs.unity.com/en-us/engine/6000.7/manual/upgrade-guides/upgrade-guide-unity67) | 3.0.0 keçidində Netcode for Entities 7.0.0 asılılığı göstərilir. Sonrakı versiyanın real asılılıq siyahısı ayrıca tələb olunur. M0-a şəbəkə daxil edilmir. |
| D326, W275–288, R12 | [Khronos glTF 2.0, §5.22.5](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) və [Unity 6000.7, URP kanal cədvəli](https://docs.unity3d.com/6000.7/Documentation/Manual/urp/shaders-in-universalrp-channel-packed-texture.html) | glTF G kobudluq, B metallıqdır. URP-də R metallıq, G örtülmə, alfa hamarlıqdır. X07-də çevirmə sayı və həqiqi giriş kanalları yoxlanır. |
| W339, D356, R08 | [Microsoft, DXGI_QUERY_VIDEO_MEMORY_INFO, Budget və CurrentUsage](https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_4/ns-dxgi1_4-dxgi_query_video_memory_info) | Cari büdcə və istifadə ayrı göstəricilərdir. Qutudakı 4 GB-dan tətbiqin cari boş yaddaşını çıxarmaq olmur. |
| D446–448, R18 | [Unity Editor Software Terms §1.1](https://unity.com/legal/editor-terms-of-service/software) və [Epic EULA, Royalty Addendum §4](https://www.unrealengine.com/eula/unreal) | Unity Personal üzrə son 12 aylıq tətbiq olunan maliyyə göstəricisinin 200 000 ABŞ dollarına bərabərliyi özlüyündə hədd aşımı deyil. Epic-də uyğun məhsulun ömürlük ilk 1 milyon dollar istisnası fərqli bazadır. Layihənin faktiki uyğunluğu müəyyən edilməyib. |
| W391, R11 | [Unity Asset Store, §3.8 və Əlavə 1 §2.2.1.1(g)](https://unity.com/legal/as-terms) | Oyun daxilində istifadə hüququnu xam faylın açıq verilməsinə və AI girişinə şamil etmə. Xüsusi icazəsi yoxlanmamış faylı daxil etmə. |
| W397–405, R11 | [Meshy açıq şərtlərinin tarix sətri](https://www.meshy.ai/terms-of-use) və [mənbə nişanları barədə yardım, AI identifiers](https://help.meshy.ai/en/articles/900000394-animation-library-motion-and-ai-identifiers-what-your-license-covers) | Səhifədə 01.01.2027 göstərilir. 29.12.2026 üçün qüvvədə olmuş redaksiyanı bununla sübut etmək olmur. Tekstura metadatası və mənşə qeydi saxlanmalıdır. Hesab, balans və model hüququ təsdiqlənməyib. Yalnız açıq mətnə baxılıb. |


## 10. K §3 üzrə yalnız dəyişən altbəndlərin yenidən qiymətləndirilməsi

Q372–380, 386–391, 399–422 və 428–435-dəki üsul saxlanır. 0 tələb olunan əsasın olmaması, 1 mühüm hissənin çatışmaması, 2 yoxlanıla bilən cavabdır. Əvvəlki tam bəndlərə yenidən bal verməmişəm. Aşağıda yalnız düzəliş təqdim edilmiş altbəndlər var. Dəlil yenilənib, amma tam meyar ödənməyibsə fərq 0-dır. K sətri ilkin hesabatdakı yeri və çıxılma səbəbini göstərir. Rəhbərin əvəz etdiyi köhnə əmr qadağasını meyar kimi istifadə etməmişəm.

| Agent | Əvvəl, ortaq + xüsusi | Ortaq dəyişiklik | Xüsusi dəyişiklik | Yeni sənəd balı | Açıq bal |
|---|---|---|---|---|---|
| Game Developer | 53+35=88 | +4 → 57 | +5 → 40 | **97/100** | 3 |
| World & Graphics | 56+35=91 | +3 → 59 | +5 → 40 | **99/100** | 1 |
| AI & History | 51+33=84 | +8 → 59 | +6 → 39 | **98/100** | 2 |
| AI istiqaməti | 16/20 | — | +4 | **20/20** | 0 |
| Tarix istiqaməti | 17/20 | — | +2 | **19/20** | 1 |

AI və tarix üçün ortaq 60 yalnız bir dəfə sayılır. O5③-dəki bir ortaq bal ayrıca 20 ballıq tarix hissəsindən yenidən çıxılmır. Təhvil sahibi problemini yalnız GD O6⑤, yaddaşın dayanma məntiqini yalnız GD O6④ daşıyır. Paket olmaması özü araşdırma meyarından əlavə bal aparmır. **Yüksək bal hazır oyun faizi deyil.** Məsələn, 99 bal verilmiş WG sənədində istifadə hüququ təsdiqlənməyən material yenə qəbul olunmur.

### 10.1. Game Developer

| Altbənd | K sətri | Köhnə | Yeni | Fərq | Yeni dəlil və balın səbəbi | Açıq qalan məqam |
| --- | --- | --- | --- | --- | --- | --- |
| O2④ | 84 | 1 | 2 | +1 | D239–258,431. Buraxılış nömrəsi, rəsmi bölmə, iki konkret risk və tətbiq şərti göstərilir. | Faktiki paket siyahısı ayrıca dəlildir. |
| O2⑤ | 84 | 1 | 2 | +1 | D432,446. İstehsalçı nümunələrinin eyni xəttdən gəldiyi və müqavilənin bərabərlik həddi ayrılır. | İstifadə günü uyğunluq yenidən yoxlanır. |
| O3④ | 85 | 1 | 2 | +1 | D225,433. Səs, kamera, şahid və gizli yol üçün alternativ izah və nəzarət cütü var. | İcazəli girişlər üzrə iz tələb olunur. |
| O4② | 86 | 1 | 1 | 0 | D266–291. 15→9 xəritəsi və həssaslıq düzəlib. 2/4/4 hələ ekspert fərziyyəsidir. | Eyni ölçülə bilən cihaz göstəricisini 1–5 bala çevirən ümumi cədvəl yoxdur. |
| O5② | 87 | 1 | 2 | +1 | D444–476. 36 ayda iş, saxlama, idxal, abunə, köç və ayrı gəlir bazası göstərilir. | Tarif və faktiki istifadə açıqdır. |
| O6④ | 88 | 1 | 1 | 0 | D295–302,353–356. Məcburi ardıcıllıq var, D356 yalnız üç hadisə birlikdə olduqda dayandırır. | R08-də W351 ilə tək səbəbli imtina qaydası eyniləşsin. |
| O6⑤ | 88 | 1 | 1 | 0 | D318–324 klip, paket və ölçməni bölür. D322 ilə W275 hərəsi son çevirməni özünə götürür. | Bir məsul və bir çevirmə təsdiqlənməlidir. Eyni irad WG-də yenidən çıxılmır. |
| G1⑤ | 89 | 1 | 2 | +1 | D478–485. Mənbə, kamera, material, idarə və təkrar iş ayrı göstərilir. | Real köç vaxtı hələ məlum deyil. |
| G2② | 90 | 1 | 2 | +1 | D367–386. At payı, sıxlıq və yaxın hücum niyyəti, üç hesab rejimi ayrılıb. | Niyyət təmas sayı deyil. 48-dən 1000-ə nəticə köçürülmür. |
| G3② | 91 | 1 | 2 | +1 | D198–210. İlk vaxt və tam bərabərlikdə daş, uyğun blok, bədən ardıcıllığı var. | Təmas videosu və dost zərəri qərarı qalır. |
| G3⑤ | 91 | 1 | 2 | +1 | D25–32,55–76,110–117,168–169. Tam itki, 30, vaxt, təkrar sırası izlənir. | Yekun növü ikinci açara çevrilməsin. |
| G4③ | 92 | 1 | 2 | +1 | D247,442. Lokal tələblə 6.7 şəbəkə keçidinin asılılığı ayrılıb. | Gələcək konkret paket ağacı M0-dan kənardadır. |

### 10.2. World & Graphics

| Altbənd | K sətri | Köhnə | Yeni | Fərq | Yeni dəlil və balın səbəbi | Açıq qalan məqam |
| --- | --- | --- | --- | --- | --- | --- |
| O2③ | 101 | 1 | 1 | 0 | W397–405,467. 01.01.2027 başlığının bu günə sübut olmadığı düzgün göstərilir. | 29.12.2026-da qüvvədə olan, hesaba aid redaksiya yoxdur. İstifadə bağlı qalır. |
| O4② | 103 | 1 | 2 | +1 | W300–307. Eyni şərait, yalnız daxili ölçü, sonra bir dəyişənli ikinci tur. | Bufer və parametr izləri sonradan alınır. |
| O5③ | 104 | 1 | 2 | +1 | W368–405. AI girişi, XMP, klip, model, dəyişiklik və xam yayım ayrılıb. | Fayla aid icazə olmadan giriş yoxdur. |
| O6⑤ | 105 | 1 | 2 | +1 | W113–118,180–182,470. Rəhbərin qaydası, GD icrası, WG görüntüsü və ləğv sərhədi ayrılıb. | Kamera ehtiyatı §4-də açıqdır. |
| W1② | 106 | 1 | 2 | +1 | W67–88,433–435. Aşağı en, hərəkət zərfi və döngə ayrı yoxlanır. | Ən böyük faktiki enlə 2+1 təkrar edilir. |
| W2⑤ | 107 | 1 | 2 | +1 | W227–245. Fazaya bağlı dırnaq, yəhər, əl, üzəngi, kiriş ölçüsü verilib. | İstinad klipi və həqiqi sapmalar yoxdur. |
| W3③ | 108 | 1 | 2 | +1 | W250–288. Metr, asimmetrik nişan və ağ-qara, metal, parça kanalları üzrə etalon var. | Son icraçı mübahisəsi GD O6⑤-də saxlanır. |
| W4④ | 109 | 1 | 2 | +1 | W339–351. Hədd, iki azaltma planı, ardıcıllıq və qorunan elementlər müəyyənləşib. | M1-in 48+14 nəticəsi ayrıca olmalıdır. |
| W4⑤ | 109 | 1 | 2 | +1 | W311–335. Təzə proses, ilk keçid, 90 s, 360 s, təkrar və istilik ayrılıb. | Heç bir sürət vədi verilmir. |

### 10.3. AI & History

| Altbənd | K sətri | Köhnə | Yeni | Fərq | Yeni dəlil və balın səbəbi | Açıq qalan məqam |
| --- | --- | --- | --- | --- | --- | --- |
| O2④ | 118 | 1 | 2 | +1 | H102,112,116. C30-da iki səhifə, eyni bənd və B02-də düzgün çap səhifəsi tapıldı. | K792 düzəldildi. Orijinal 94 üçün itki saxlanmır. |
| O2⑤ | 118 | 1 | 2 | +1 | H98–110. İyun və iyul açıq qarşılaşdırılıb. Hərbi səfərin mərhələləri ayrılıb. | Gün və təqvimin son arxiv yoxlaması açıqdır. |
| O3④ | 119 | 1 | 2 | +1 | A219–227. Görünmə imkanı bərabər deyilsə 3/4 ilə ehtiyat dəyişdirilmir. | Şahid və müşahidə pəncərəsi qeydi tələb olunur. |
| O4② | 120 | 1 | 2 | +1 | H67–88. Beş namizəd üçün eyni meyar və atlı atış gecikərsə Cəbani giriş variantı var. | İlk tarixi kampaniya təsdiqlənməyib. |
| O5① | 121 | 1 | 2 | +1 | A293–303, H190–203. Bir davranış və bir fakt kartı üçün əmək və təkrar ayrıca toplanır. | Həftəlik tutum məlum deyil. |
| O5② | 121 | 0 | 2 | +2 | Eyni cədvəllər iki istiqamətdə tarif × saat, alış, hüquq və aylıq xərc modeli verir. | Faktiki xərci hesablamaq üçün tarif və ay sayı lazımdır. |
| O5③ | 121 | 1 | 1 | 0 | H166–173. Kateqoriya üzrə istifadə həddi var. Arxiv və nəşrlər geniş qruplaşdırılıb. | Konkret nəşr və fayl üçün lisenziya, müəllif, hüquq sahibi, təsvir və yayım sübutu birlikdə yoxdur. |
| O6④ | 122 | 1 | 2 | +1 | A207–213. 100→97, 91, 90, 2 s və həqiqi bağlanma üçün ayrılan qərar var. | Köhnə sorğu ilə yeni əmrin izi tələb olunur. |
| A1④ | 123 | 1 | 2 | +1 | A202–210. Növbə yaşı, iki keçid, 4 s, geri nöqtəsi və 0,25 m/2 s yoxlaması ayrılıb. | Səhv eynianlı ikili girişin xüsusi halı §5.3-də saxlanır. |
| A1⑤ | 123 | 1 | 2 | +1 | A144–157. Endirmədən çıxış, yeni niyyət, itki, buraxılış və azalma eyni sıradadır. | X01 və X04 lazımdır. |
| A2③ | 124 | 1 | 2 | +1 | A229–238. Tək seçilmiş səviyyə, dörd qonşu cüt, fərqli və eyni qərar nümunələri var. | M0 yalnız bir səviyyədir. |
| A2④ | 124 | 1 | 2 | +1 | A179–181,242–245. Hadisə, xəbərçi, şəxs və təsirin köhnəlməsi ayrılıb. | Köhnə yaddaşın bərpası sonrakı işdir. |
| A3① | 125 | 1 | 2 | +1 | H124–134. Doqquz keçid kartı, xüsusən K7–K9 Naxçıvan və 1949–1988 boşluğunu işləyir. | Bal əhatəyə aiddir. Bütün kartların mətninə ikinci fakt yoxlaması qalır. |
| A3② | 125 | 1 | 1 | 0 | H25–41. Əlyazma, Rumlu nəşrləri və ensiklopediya xətti ayrılıb. Şərur sayının müstəqil mənbəyə qədər izi tamamlanmayıb. | Farrokh-un 7 min iddiasını konkret ilkin sayımla bağlayan dəlil, B04/B06 asılılığının həlli açıqdır. |
| A4② | 126 | 1 | 2 | +1 | H140–162. İmtina, anonimlik, ayrı razılıq, geri götürmə, ikinci baxış və törəmələr var. | C20-də dəhliz və qeydin hüdudu §9.3 kimi ayrı yazılmalıdır. |

### 10.4. Bal ilə texniki qərarın ayrılması

D266–274-də çəkilər 23+22+16+12+12+7+4+3+1=100 edir. Çəkili cəmlər Unreal üçün 391, Unity üçün 401, Godot üçün 352-dir. Beşə böləndə 78,2, 80,2 və 70,4 alınır. Unity-nin 2 ballıq üstünlüyü cihaz meyarının bir qiymət pilləsindən kiçikdir. 22/5 = 4,4 bal. Unity 4-dən 3-ə düşsə 75,8 ilə Unreal-dan geri qalır. Cihazdan döyüşə 3⅓ faiz bəndi keçirildikdə 0,6×3⅓=2 üstünlüyü silir. Bu həssaslığa görə Unity ilk namizəddir. D295–302-dəki düzgünlük, eyni keyfiyyətdə cihaz, təkrar idxal və əmək ardıcıllığı saxlanır. Yalnız düzgün qayda üzərində təkrarlanan maneə alternativi müqayisəyə çıxarsın. Bir rəqəm təkbaşına mühərriki dəyişdirmir.

## 11. QA əməyinin və xərclərinin ayrıca uçotu

Cari sənəd işi üçün əlavə alış **0 AZN**, yeni aylıq xidmət **0 AZN**, Meshy sərfi **0 kreditdir**. Faktiki iş və təkrar saatları ölçülməyib. Texniki icranın vaxtını və iştirakçıların xərclərini sıfır qəbul etmirəm. Aşağıdakı 0 məbləğləri cari səlahiyyət daxilində əlavə alış və yeni abunə həddidir.

| QA işi | Plan iş saatı | Plan təkrar saatı | Faktiki iş saatı | Faktiki təkrar saatı | Tarif, AZN/saat | Bir dəfəlik əlavə xərc | Aylıq yeni xidmət | Hüquq və xarici xidmət | Faktiki nəticə |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Müstəqil cədvəl, sənəd fərqləri və seçmə mənbələr | açıq | açıq | açıq | açıq | açıq | 0 AZN | 0 AZN | 0 AZN | yoxlanmayıb |
| Bir qapı davranışının yenidən yoxlanması, A300-dəki ortaq iş | açıq | 1–2 təxmin | açıq | açıq | açıq | 0 AZN | 0 AZN | açıq | yoxlanmayıb |
| R01/R02 və mənfi cütün gələcək paket yoxlaması | açıq | açıq | açıq | açıq | açıq | 0 AZN | 0 AZN | açıq | yoxlanmayıb |
| Cihaz, 10 təkrar və istilik ölçməsinin təhlili | açıq | açıq | açıq | açıq | açıq | 0 AZN | 0 AZN | açıq | yoxlanmayıb |
| Beş nəfərlik gələcək müşahidə və izahların təhlili | açıq | açıq | açıq | açıq | açıq | 0 AZN | 0 AZN | açıq | yoxlanmayıb |

Həftə üzrə hər rolun əsas və təkrar saatını ayrı yaz, həmin rolun tarifi ilə vur. Alış, birdəfəlik hüquq və ay sayı ilə aylıq xidmət ayrıca toplanır. Təkrarın səbəbi və ilkin iş nömrəsi saxlanır. A301-dəki 3–6 ilkin + 2–4 təkrar = 5–10 insan-saatı nümunəsinə QA-nın 1–2 saatı daxildir. Onu ikinci dəfə toplama. H199-da 2,5–5 + 0,5–1,5 = 3–6,5 insan-saatı bir tarix kartının şərti nümunəsidir. Bunlar faktiki xərc deyil. Rəhbərin həftəlik tutumu və əmək tarifləri açıqdır.

## 12. Təhvil və son hökm

**Düzəltdim.** K315-dəki qadağanı ləğv etdim, 330/360 və tam itki seçimlərini sabitləşdirdim. K792-də TRİMS səhifəsini və C30-un iki nüsxəsinə verdiyim qiyməti düzəltdim. Kodların aldadıcı üst-üstə düşməsini, iki ayrı material sahibini və yaddaş üzrə fərqli imtina şərtlərini ayırdım.

**Fərziyyə qalır.** Ən kiçik sağ nömrə, Δ, 06 ünvanı, model gözləməsi, köhnə seçim sessiyası, dost zərəri, təkrarın dünya mənbəyi və cihaz hədləri M0-v1 üçün işçi seçimlərdir. Əsas üç qərar qüvvədədir.

| Növbəti istifadəçi | Verilən konkret cədvəl | Tələb olunan cavab |
|---|---|---|
| GD | §2 vəziyyət cədvəli, §3 uyğunluq və §4.1 mənfi cüt | Eyni hadisə sırası, 03→04 səlahiyyət dəyişikliyi, tək nəticə və tək təkrar üzrə iz |
| AI | §3.2–3.3, §4.1 və §8.5 | Gizli girişlərin olmadığı qərar izi, B güzgüsü və köhnə əmr rəddi |
| WG | §3 görünüş sütunu, §5.3 və §6.1–6.3 | Tək çevirmə sahibi, eyni idxal versiyası, kanal etalonu, görünüş və büdcə qeydləri |
| Tarix | §9.1–9.3 | Səhifə və əşya düzəlişləri, sayın sübut həddi, anım nüsxələrinin reyestri |
| Rəhbər və QA | Qərar səhifəsi, §7, §10–11 | Məhdud texniki başlanğıc, sonrakı 6+6 dəlilləri, əmək həddi və müşahidə forması |

**Məhdud ilk texniki addım üçün yazılı əsas var. Oynanılan 6+6 hələ qəbul olunmur.** Bu təhvil sənəd daxilindədir. Heç bir şəxsə və ya agentə mesaj göndərilməyib. Oyun kodu yazılmayıb, proqram quraşdırılmayıb, model yaradılmayıb, hesab əməliyyatı, sifariş, alış, xarici paylaşım və GitHub dəyişikliyi aparılmayıb.
