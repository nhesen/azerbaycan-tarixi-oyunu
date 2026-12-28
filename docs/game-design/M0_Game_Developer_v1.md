# M0-v1 · “Qala qapısı” üçün qərarlar və qəbul cədvəlləri

**Game Developer · 29 dekabr 2026 · 6-ya 6 · Yerli PC sınağı**

16 əsas hal üzrə 54 nəticə sətri ayrı başlanğıcları və ardıcıl anları əhatə edir. Bunlar kağız üzərində gözləntilərdir. Oyun, idxal, avadanlıq və istifadəçi sınağı aparılmayıb.

## 1. R01 və R02 üzrə əsas qərar cədvəli

| Status | Qərar | İlkin yer və audit | Səbəb və qəbul dəlili |
|---|---|---|---|
| **Sahib təsdiqləyib · R01a** | 330-da başlayan tək nəzarət 360-da pozulmayıbsa qalib A-dır. | D 377–383, K 304, 318–336, 430, R01 | 30 saniyə tamamlanıb. 329, 330, 331 və son andakı giriş üçün M0-02/03 qeydləri tutuşdurulsun. |
| **Sahib təsdiqləyib · R01b** | Bir ordu tükənəndə o biri dərhal qalibdir. İkisi eyni anda tükənəndə qalib yoxdur. | D 383, K 320, 325, 333, R01 | Son zərbələrin hansı ardıcıllıqla alındığı qalibi dəyişməsin. M0-06-da bir itki siyahısı və bir yekun tələb olunur. |
| **Sahib təsdiqləyib · R02** | Sağ əsgər komandanlığı alır. Yeni əmrlər mümkündür. Rəqib də planlaşdırmağa davam edir. | D 169–173, 335, K 309–316, R02 | **K 315-dəki əmr qadağası və planlayıcının dayanması qüvvədən düşüb.** M0-09/10/15/16-da hər sağ tərəfdə bir komandan və onun adından qəbul edilmiş yeni əmr yoxlanır. |
| **Ortaq işçi variant · M0-v1** | Ən kiçik sabit nömrə, bir saat, at və meydan həndəsəsi, yay, səlahiyyət və yekun ardıcıllığı aşağıdakı kimidir. | D 311–339, 375–383, K §7, §11 | Digər rollar eyni girişlərdən müstəqil nəticə çıxara bilsin. Qalan detalların statusu işçi variantdır. |
| **GD təklifi** | 20 ms addım, mikrosaniyə ilə vaxt etiketi, bərabər təmas sırası, paket və ölçmə hədləri. | D 339, 351–395, K §4, §8, Əlavə A | Qəbul üçün eyni versiyanın jurnalı, təkrar gediş və müstəqil QA rəyi lazımdır. |

**Oxu açarı.** Əvvəl K — `QA_Cross_Agent_Audit.md` (889 sətir), sonra D — `Game_Developer_Report.md` (421 sətir) açılıb. Q — `QA_Initial_Audit.md` 274–360, G — `World_Graphics_Report.md` 373–385, sınaq kodları və qrafika profili üçün tutuşdurulub. D və K rəqəmləri ilkin faylların sətirləridir. R nömrələri K §11 riskləridir. P0–P3 prioriteti bildirir. M0 və M1 yük mərhələləridir. Bu sənəd əvvəlki nüsxələrə toxunmur.

**M0 çərçivəsi.** Müasir Bakıdan ilhamlanan bədii məkan, bir qapı, dar piyada keçidi, geniş süvari yolu, bir meydan və yerli kompüter rəqibi. A və B-nin hərəsində 01 atlı sərkərdə, 02–04 üç piyada, 05 piyada oxçu, 06 süvari var. Cəmi 12 insan və 4 at. Bir istiqamətli zərbə, blok, iki əmr, əsgər dəyişmə, ox və təkrar başlanğıc kifayətdir. M1 ayrıca 48 insan və 14 atdır. Tarixi qalib təyin edilmir.

### 1.1. Hadisənin həll edildiyi an

| Sıra | Hansı qərar verilir? | Qəbul üçün saxlanan dəlil |
|---|---|---|
| 0 | Döyüş kimliyi və açıq vəziyyət yoxlanır. İlk mənbə hadisəsi qeyd olunur. Eyni döyüş, mənbə və niyyət nömrəsi yenidən gəlsə ilkin cavab qaytarılır. | İlk, təkrar, köhnə döyüş, yaxud bağlanmış döyüş. Təkrar üçün ikinci təsir yoxdur. |
| 1 | Hərəkət, sahə keçidləri, əvvəl uçuşa çıxmış oxların və aktiv zərbələrin etibarlı təmasları eyni vaxt qrupuna yığılır. | Əvvəlki vəziyyət, hərəkət parçası, vaxt, hücum və hədəflər. Mesajın gəlmə sırası üstünlük vermir. |
| 2 | Eyni anın bütün zərbələri həmin andan dərhal əvvəlki vəziyyətlə hesablanır. İtkilər birlikdə çıxılır. | Tam itki siyahısı və qalan döyüşə qadir insanlar. Son iki döyüşçü bir-birini vura bilər. |
| 3 | Hər tərəfdə komandan və səlahiyyət versiyası yenilənir. İdarə olunan şəxs itirilibsə cari sağ komandan seçilir. Sağ qalan şəxsdə etibarlı seçim işlənir. Kamera qərarı izləyir. | Əvvəlki və yeni komandan, versiya, idarəçi, kamera hədəfi. Uyğunluğu itirmiş şəxsə qayıdış yoxdur. |
| 4 | Eyni anda itki və ya açıq ləğv varsa ayrılmamış ox buraxılmır. Əvvəl qəbul olunmuş açıq buraxılış niyyəti yalnız adi keçidə görə silinmir. Sağ və səlahiyyətli müəllifin yeni əmri yoxlanır. | Bir buraxılışla bir ox və bir sursat azalması. Yeni əmr üçün cari komandan və versiya. Artıq qəbul edilmiş bölük əmri ayrıca yaşayır. |
| 5 | Eyni qatdakı sağ iştirakçılar birlikdə yenilənir. Boş və ya mübahisəli sahə vaxtı sıfırlayır. Boşluqsuz eyni tərəf əvəzlənməsi başlanğıcı saxlayır. | Keçən şəxslər, qat, əvvəlki və yeni iştirak, tək nəzarətin başlanğıcı və müddəti. |
| 6 | Əvvəl ikiqat tam itki, sonra birtərəfli tam itki, sonra 30 saniyəlik tək nəzarət, sonda 360 saniyə yoxlanır. İlk ödənən şərt yekundur. | Bir səbəb, bir nəticə, sıfır və ya bir bölgə dəyişikliyi. Eyni anda başqa şərt də doğrudursa yalnız diaqnostikada göstərilir. |
| 7 | Yekun kilidlənir. Sonrakı əmr, fiziki təmas, ekran açılışı və eyni döyüş üçün ikinci təkrar tələbi yeni yekun yaratmır. | Yekun kimliyi, bölgənin əvvəlki və son sahibi, yazı sayı, köhnə və yeni döyüşün əlaqəsi. |

Səlahiyyətli əmrin artıq qəbul edilməsi onun icrasına zəmanət vermir. Yol bağlananda əmr qüvvədə qalır, icra maneəsi ayrıca göstərilir. Əgər eyni anda yekun çıxırsa yeni hərəkət növbəsi növbəti döyüşə keçmir.

**Vaxt üzrə GD təklifi.** Bir sabit addım Δ = 0,020 s, saniyədə 50 addım. Addım nömrəsi ilə birlikdə addımdaxili vaxt tam mikrosaniyə ilə saxlanır. 30 s = 1 500 addım, 360 s = 18 000 addım = 360 000 000 mks. Hadisə sərhəddədirsə onu yalnız bir dəfə, sərhəddəki yeni qrupda emal edirik. Başlanğıc 0, son 360 daxil edilir. Son nöqtəni emal etmək üçün növbəti addımı gözləmirik. Eyni vaxt etiketi alan hadisələr bir qrupdur. Bu, qeyd dəqiqliyidir, fizikanın mikrosaniyə dəqiqliyinə zəmanət vermir.

- Nəzarət başlanğıcı addımın ortasındadırsa son tarix də həmin payla hesablanır. Hər parçanı ən erkən hərəkət, təmas, 30 saniyəlik son tarix və ya 360 sərhədində bölürük. Giriş, hazırlıq, fasilə və fokus itkisi simulyasiyanı saxlayır. Seçim, keçid və kamera vaxt aparır.
- Sərhəd içəridir. Piyadanın gövdə kökü, atlının yəhərdəki sürücü nöqtəsi yerə proyeksiya olunur. Qat ayrıca müqayisə edilir. Çıxış vaxtı xəttdən xaricə keçidin anıdır. Həmin anın bütün giriş və çıxışları birlikdə hesablanır. Xəttə toxunan döyüşə qadir rəqib tək nəzarəti pozur.
- Addımın iki ucuna baxmaq kifayət etmir. Hərəkət parçasının meydanla ilk və son kəsişmələri tapılır. Dönüşdə yol ara hissələrə ayrılır. Məsələn, B atlısı 110,004-də girib 110,016-da çıxırsa 110,000 və 110,020-də çöldə görünsə də A-nın əvvəlki müddəti silinir. Yuvarlaqlaşdırmada iki hadisə birləşərsə ilkin kəsişmə payları da saxlanır və sərhəd nümunəsi daha incə bölgüdə təkrarlanır.
- 120 ms-lik bir ləngimə nümunəsində altı 20 ms addımı sıra ilə işləmək lazımdır. Çatdırılmayan hissə növbədə qalır, vaxt irəli atılmır. 359,960-dan başlayıb 360-ı keçən kadrda yalnız 360 daxil olmaqla hadisələr işlənir. Real vaxt, simulyasiya vaxtı, fasilə və yığılan gecikmə ayrıca yazılır. Unity-nin [maximumDeltaTime, 6000.7](https://docs.unity.com/en-us/engine/6000.7/script-reference/unityengine/time/maximumdeltatime) məhdudiyyəti səbəbindən bunu təkcə kadr müddətinə həvalə etmək olmaz.

### 1.2. Cədvəllərin işarələri

Hər əsas hal və ayrıca variant yeni başlanğıcdır. Oxlarla bağlanan sətirlər eyni gedişin ardıcıl anlarıdır. Hər iki tərəfin ilk səlahiyyət versiyası v1-dir. **K** sütununda A/B üzrə komandan sayı, məsələn 1/1, və cari komandanlar göstərilir. **İ** insanın idarə etdiyi şəxs, **Baxış** kamera hədəfidir. B kompüterdirsə “B baxışı” yalnız güzgü sınağında insan B-ni oynayanda tətbiq edilir. Nəticə anındakı son etibarlı hədəf yazılır, yekundan sonra döyüş girişi bağlanır. B tərəfdə ayrıca insan yoxdursa bölük qərarını cari B komandanının səlahiyyəti ilə yerli kompüter verir.

**S1** bölüyün əvvəl qəbul etdiyi “Mövqeyi saxla”, **İ2** onu əvəz edən “İrəlilə” əmridir. Əmr tarixçəsində ilk müəllif qalır. Hər yeni əmrin müəllifi həmin anın səlahiyyətli komandanıdır. **B=** əvvəlki sahib B və rəng qalır, **B→A** bir dəyişiklikdir. **Davam** həmin anda qalib olmadığını bildirir. “—” aid olmayan sahədir. Sursat sütununda oxçunun ehtiyatı və həmin buraxılışdan yaranan ox sayı göstərilir. Atış olmayan gedişdə əlavə sərf yoxdur.

### 1.3. R01 · Meydan, son an və fasilə

Aşağıdakı sətirlərdə xüsusi qeyd yoxdursa komandanlar A01/B01, idarə və baxış A01, əmr S1-dir. M0-06 üçün son sağ şəxslərin kimlikləri ayrıca şərti seçilib. Hər sətir nəzəri gözləntidir.

| Kod və giriş | Eyni anın sırası və nəzarət | Yekun, bölgə | K · İ / baxış | Əmr · ox | Oyunçuya səbəb | Faktiki nəticə |
|---|---|---|---|---|---|---|
| M0-01a · A 100-dən, B 129-da girir | İştirak → 29 s silinir → 0 | Davam, B= | 1/1 · A01/A01 | S1 · — | “Rəqib meydana girdi.” | yoxlanmayıb |
| M0-01b · sonra B 135-də çıxır | Tək A → yeni başlanğıc 135, 0 s | Davam, B= | 1/1 · A01/A01 | S1 · — | “Meydan yenidən sizdədir.” | yoxlanmayıb |
| M0-01c · A 165-də qalır | 165 − 135 = 30 s → nəzarət | A, B→A | 1/1 · A01/A01 | S1 · — | “Meydan 30 saniyə saxlanıldı.” | yoxlanmayıb |
| M0-02a · başlanğıc 329 | 359-da 30 s → yekun. 360 emal olunmur. | A, B→A | 1/1 · A01/A01 | S1 · — | “359-cu saniyədə qalib gəldiniz.” | yoxlanmayıb |
| M0-02b · başlanğıc 330 | 360-da A tək → 30 s → R01a vaxtdan əvvəl | A, B→A | 1/1 · A01/A01 | S1 · — | “Son anda 30 saniyə tamamlandı.” | yoxlanmayıb |
| M0-02c · başlanğıc 331 | 360-da 29 s → vaxt. 361 yoxdur. | Qalibsiz, B= | 1/1 · A01/A01 | S1 · — | “Vaxt bitdi. Bir saniyə çatmadı.” | yoxlanmayıb |
| M0-03a · A 330-dan, B 359,980-də | Giriş → 29,980 silinir → 360-da 0 | Qalibsiz, B= | 1/1 · A01/A01 | S1 · — | “Rəqib son anda girdi.” | yoxlanmayıb |
| M0-03b · B düz 360-da xəttə çatır | İştirak → əvvəlki müddət silinir → 0 → vaxt | Qalibsiz, B= | 1/1 · A01/A01 | S1 · — | “Sərhəddə rəqib var. Vaxt bitdi.” | yoxlanmayıb |
| M0-03c · B 360,020-yə planlanıb | 360-da 30 s → yekun. Sonrakı giriş tətbiq olunmur. | A, B→A | 1/1 · A01/A01 | S1 · — | “Qələbə rəqib çatmamış qeydə alındı.” | yoxlanmayıb |
| M0-04a · A02 100-dən, 115-də A03 ilə əvəz | Eyni anda çıxış və giriş → A 15 s saxlayır → 130-da 30 | A, B→A | 1/1 · A01/A01 | S1 · — | “Nəzarət kəsilmədi.” | yoxlanmayıb |
| M0-04b · A03 115,020-də girir | 115-də boşluq → 0 → 115,020-də yeni başlanğıc → 145,020-də 30 | A, B→A | 1/1 · A01/A01 | S1 · — | “Meydan boşaldı. Vaxt yenidən başladı.” | yoxlanmayıb |
| M0-04c · 115-dən tam boş qalır | 15 s → 0 → 360-da 0 | Qalibsiz, B= | 1/1 · A01/A01 | S1 · — | “Meydanı heç kim saxlamadı.” | yoxlanmayıb |
| M0-05a · tək sürücüsüz at | İnsan yoxdur → 0 | Davam, B= | 1/1 · A01/A01 | S1 · — | “Sürücüsüz at sayılmır.” | yoxlanmayıb |
| M0-05b · tək döyüşə qadir yaralı A02 | Eyni qat → A 0-dan sayır. 30 s maneəsiz qalsa qalibdir. | İndi davam, B=. Şərt ödənərsə B→A | 1/1 · A01/A01 | S1 · — | “Yaralı əsgər mövqeyi saxlayır.” | yoxlanmayıb |
| M0-05c · tək sıradan çıxmış A02 | İtki → iştirak yoxdur → 0 | Davam, B= | 1/1 · A01/A01 | S1 · — | “Əsgər döyüşdən çıxıb.” | yoxlanmayıb |
| M0-05d · tək A05 üst keçiddə | Qat fərqlidir → aşağı meydan 0 | Davam, B= | 1/1 · A01/A01 | S1 · — | “Oxçu yuxarı keçiddədir.” | yoxlanmayıb |
| M0-05e · A 100-dən, B06 aradan keçir | 110,004 giriş → 10,004 silinir. 110,016 çıxış → A 0. 110,020-də 0,004 s | Davam, B=. Pozulmasa 140,016-da A | 1/1 · A01/A01 | S1 · — | “Atlı nəzarəti kəsdi.” | yoxlanmayıb |
| M0-06a · A 120-dən, son B01 150-də itirilir | İtki → B boş → A 30 s. R01b əvvəl həll olunur. | Tək yekun A, B→A | 1/0 · A01/A01 | A S1, B dayanır · — | “Rəqibin döyüşçüsü qalmadı.” | yoxlanmayıb |
| M0-06b · son A01 və B01 150-də itirilir | Birgə zərər → iki tərəf boş → iştirak 0 → R01b | Qalibsiz, B= | 0/0 · —/— | Hər iki tərəf dayanır · — | “Hər iki ordu tükəndi.” | yoxlanmayıb |
| M0-07a · 129-da 5 real saniyə fasilə | Döyüş 129, nəzarət 29, real 134. Davamdan 1 s sonra 130/30 | A, real 135, B→A | 1/1 · A01/A01 | S1 · — | “Fasilə bitdi. Bir saniyə qaldı.” | yoxlanmayıb |
| M0-07b · 129-da 5 real saniyə fokus itir | Eyni dayanma 129/29 → real 134-də bərpa → köhnə basış silinir → 130/30 | A, real 135, B→A | 1/1 · A01/A01 | S1 · — | “Pəncərə aktivdir. Döyüş davam edir.” | yoxlanmayıb |
| M0-07c · 129-da adi seçim 5 s açılmalı idi | Vaxt gedir → 130/30-da yekun. 134-də daha 4 s döyüş yoxdur. | A, real 130, B→A | 1/1 · A01/A01¹ | S1 · — | “Seçim zamanı meydanı saxladınız.” | yoxlanmayıb |

¹ M0-07 üçün ilk 129 saniyə ərzində başqa fasilə yoxdur. Seçim yalnız pəncərənin sonunda təsdiqlənirsə yekuna qədər A01 qalır. 129-da artıq A05-ə keçid qəbul olunubsa idarə və baxış A05 olur. Hər iki halda qələbə 130-dadır. Açıq detal seçim menyusunun hansı anda təsdiq yaratmasıdır.

### 1.4. R02 · Komandan, idarəçi, kamera, əmr və sursat

Hər tərəfdə 01 sağ və döyüşə qadirdirsə ilkin komandandır. Komandan itiriləndə həmin anın bütün itkilərindən sonra qalan ən kiçik sabit nömrə bir dəfə seçilir. Hər təhvildə həmin tərəfin səlahiyyət versiyası bir artır. 01 və 02 birlikdə itiriləndə 03 birbaşa v2 alır. Ölən komandana etibarlı səlahiyyət qalmır. Sağ insan yoxdursa versiya bağlanır, varis yoxdur. Bir insanın komandan olması peşəsini, sağlamlığını, silahını, atını və sursatını dəyişmir.

Komandan sütununda iki tərəfin sayı və kimliyi yazılıb. v qeyd edilməyibsə ilk komandan v1-dir. **S1 qalır** əmrin aid olduğu bölükdə sağ icraçı olduqca qüvvədə olmasıdır. Hədəf bölük tam itirilirsə əmr tarixçədə bağlanır. Yeni əmr yalnız sağ və səlahiyyətli müəllifdən qəbul edilir. Aşağıda xüsusi qeyd yoxdursa meydan boşdur, nəzarət 0, döyüş davam edir, xəritədə B qalır.

| Kod və giriş | Eyni andakı sıra | K sayı · komandan A / B | İdarə | Baxış | Bölük əmri | Ehtiyat / yaranan ox | Nəzarət · nəticə · bölgə | Oyunçuya səbəb | Faktiki nəticə |
|---|---|---|---|---|---|---|---|---|---|
| M0-08a · A05 qəbuldan əvvəl itir | İtki → seçim rəddi | 1/1 · A01/B01 | A01 | A01 | S1 qalır | — | 0 · davam · B= | “Oxçu döyüşdən çıxıb.” | yoxlanmayıb |
| M0-08b · A05-dən yaralı A01-ə | Qabiliyyət var → təhvil → kamera | 1/1 · A01/B01 | A01 | A01 | S1 qalır | — | 0 · davam · B= | “Yaralı sərkərdə idarədədir.” | yoxlanmayıb |
| M0-08c · A01 sağ, fiziki yol bağlı | Cari hədəf etibarlı → məsafə qət etmədən keçid | 1/1 · A01/B01 | A01 | A01-in cari yeri | S1 qalır | — | 0 · davam · B= | “Komandanın mövqeyinə qayıtdınız.” | yoxlanmayıb |
| M0-08d · A01-in modeli gecikir | A05 sağ qalır → hazır olanda hədəf yenidən yoxlanır | 1/1 · A01/B01 | A05 → A01 | A05 → A01 | S1 qalır | — | 0 · davam · B= | “Görüntü hazırlanır. Oxçu idarədədir.” | yoxlanmayıb |
| M0-08e · bu vaxt A05 də itir | İtki → sağ komandana təcili təhvil → müvəqqəti kamera nöqtəsi | 1/1 · A01/B01 | A01 | A01-in cari dayağı | S1 qalır | — | 0 · davam · B= | “İdarə komandana keçdi.” | yoxlanmayıb |
| M0-09a · A05 idarədə, A01 itir | İtki → A02 v2 → sağ A05 saxlanır | 1/1 · A02 v2/B01 | A05 | A05 | S1 qalır, yenisini A02 verir | 8 / 0 | 0 · davam · B= | “Komandan A02-dir. Oxçu sizdədir.” | yoxlanmayıb |
| M0-09b · B05 idarədə, B01 itir | Eyni seçim B-də → planlayıcı davam edir | 1/1 · A01/B02 v2 | B05 | B05 | S1 qalır, yenisini B02 verir | 8 / 0 | 0 · davam · B= | “Komandan B02-dir. Əmrlər açıqdır.” | yoxlanmayıb |
| M0-09c · hər iki 01 eyni anda itir | İki itki → hər tərəfə ayrıca bir seçim | 1/1 · A02 v2/B02 v2 | A05 | A05 | Hər iki S1 qalır, 02-lər səlahiyyətlidir | 8 / 0 | 0 · davam · B= | “Hər iki tərəfdə komandan dəyişdi.” | yoxlanmayıb |
| M0-09d · A04 idarədə, A05 seçimi və A01 itkisi eyni an | A02 seçilir → sağ A04-ün qüvvədə olan seçimi A05-ə keçir | 1/1 · A02 v2/B01 | A05 | A05 | S1, yeni əmr A02-dən | 8 / 0 | 0 · davam · B= | “Oxçu seçildi. Komandan A02-dir.” | yoxlanmayıb |
| M0-09e · A01 idarədəykən özü itir və A05 seçilir | İtki → məcburi təhvil → köhnə idarə sessiyasının seçimi silinir² | 1/1 · A02 v2/B01 | A02 | A02 | S1 qalır | 8 / 0 | 0 · davam · B= | “Komandan dəyişdi. Oxçunu yenidən seçin.” | yoxlanmayıb |
| M0-10a · idarədəki A05 itir | İtki → sağ A01-ə qayıdış | 1/1 · A01/B01 | A01 | A01 | S1 qalır | 8 / 0 | 0 · davam · B= | “Oxçu itirildi. Sərkərdə idarədədir.” | yoxlanmayıb |
| M0-10b · A01 və A05 itir, A03/A04 qalır | Bütün itkilər → A03 v2 → təhvil | 1/1 · A03 v2/B01 | A03 | A03 | Sağ piyadalarda S1 qalır | 8 / 0 | 0 · davam · B= | “Komandanlığı A03 aldı.” | yoxlanmayıb |
| M0-10c · A-da heç kim qalmır | İtki → varis yoxdur → R01b | 0/1 · —/B01 | — | Yekun | A əmri bağlanır | 8 / 0 | 0 · B qalib · B=, 0 yazı | “Döyüşçünüz qalmadı.” | yoxlanmayıb |
| M0-11a · gərmə, A05-dən A01-ə keçid, ləğv | Keçid atəş yaratmır → endirmə → hazır | 1/1 · A01/B01 | A01 | A01 | S1 qalır | 8 / 0 | 0 · davam · B= | “Atış ləğv olundu.” | yoxlanmayıb |
| M0-11b · eyni giriş, etibarlı buraxılış tamamlanır | Açıq niyyət → adi təhvil → bir buraxılış | 1/1 · A01/B01 | A01 | A01 | S1 qalır | 7 / 1, A05 | 0 · davam · B= | “Bir ox atıldı. 7 qaldı.” | yoxlanmayıb |
| M0-11c · ləğv buraxılışla eyni anda | Ləğv → buraxılış rəddi | 1/1 · A01/B01 | A05 | A05 | S1 qalır | 8 / 0 | 0 · davam · B= | “Ox buraxılmadı.” | yoxlanmayıb |
| M0-12a · A05 itkisi t−Δ, qayıdış və buraxılış t | Əvvəl avtomatik A01 → köhnə niyyət rədd | 1/1 · A01/B01 | A01 | A01 | S1 qalır | 8 / 0, sahib — | 0 · davam · B= | “Oxçu atışdan əvvəl itirildi.” | yoxlanmayıb |
| M0-12b · üçü də t | İtki → A01 → artıq həmin hədəf → buraxılış rədd | 1/1 · A01/B01 | A01 | A01 | S1 qalır | 8 / 0, sahib — | 0 · davam · B= | “Ox ayrılmadan atış dayandı.” | yoxlanmayıb |
| M0-12c · qayıdış və buraxılış t, itki t+Δ | Təhvil və etibarlı buraxılış → sonrakı itki uçuşu silmir | 1/1 · A01/B01 | A01 | A01 | S1 qalır | 7 / 1, A05 | 0 · davam · B= | “Ox artıq uçuşdadır.” | yoxlanmayıb |
| M0-13a · A06 itir, at darvazada qalır | Əlaqə kəsilir → at fiziki maneə → yol yoxlanır | 1/1 · A01/B01 | A01 | A01 | S1 qalır | — | 0 · davam · B= | “Keçiddə sürücüsüz at var.” | yoxlanmayıb |
| M0-13b · boş at A və ya B tərəfində xəttə qoyulur | Hər iki halda fiziki həcm qalır → 0 iştirak | 1/1 · A01/B01 | A01 | A01 | S1 qalır | — | 0 · davam · B= | “At meydanı tutmur.” | yoxlanmayıb |
| M0-13c · atın ayrıca itirilməsi istənir | M0 məhdudiyyəti → hadisə tətbiq olunmur | 1/1 · A01/B01 | A01 | A01 | S1 qalır | — | 0 · davam · B= | “Atın ayrıca itirilməsi bu sınaqda bağlıdır.” | yoxlanmayıb |
| M0-14a · 165-də A qalib, ekran iki dəfə | Nəticə bir dəfə → bölgə bir dəfə → ekran yalnız oxuyur | 1/1 · A01/B01 | A01 → — | Yekun | Köhnə əmrlər bağlanır | — | 30 s³ · A · B→A, 1 yazı | “Bölgə A-ya keçdi.” | yoxlanmayıb |
| M0-14b · sonra iki təkrar və köhnə əmr | İlk tələb → yeni döyüş. İkinci tələb eyni döyüşü göstərir. Köhnə əmr rədd | 1/1 · A01/B01, yeni v1 | A01 | A01 | Yeni S1, köhnə təsirsiz | Hər 05 üçün 8 / 0 | 0 · yeni döyüş 1 · A=³ | “Döyüş yenidən başladı.” | yoxlanmayıb |

M0-13-də sürücü kimi A06 götürülüb. Sürücü A01 olarsa sahibsiz atın fiziki və meydan nəticəsi eynidir. Əlavə olaraq komandan A02 v2 olur, A01 idarədə idisə idarə və baxış A02-yə keçir. A05 idarədə idisə onda qalır.

² **GD-nin sərhəd təklifi.** R02 idarə olunan şəxs itəndə sağ komandana keçidi tələb edir. Eyni andakı əl seçiminin sonradan işlənib-işlənməməsi ayrıca müəyyən edilməyib. Burada itirilmiş idarə sessiyasının seçimi rədd olunur, nəticə A02-dir. Əgər seçim şəxsə bağlı olmadan növbədə saxlanılsa, məcburi keçiddən sonra A05 alınar. Bir düymənin iki keçid yaratmaması üçün ilk variantı təklif edirəm. Bu, A05-in artıq etibarlı buraxılış niyyətini adi keçiddə ləğv etmir.

³ M0-14-də qələbə səbəbi ayrıca verilməyib. Cədvəldə 135–165 nəzarəti götürülüb. Son rəqib itkisi ilə də qələbə mümkündür, həmin halda 30 s tələb olunmur. Hər ikisində bir yekun, bir sahib dəyişikliyi və bir yeni döyüş var. Eyni Fəth xəritəsində sahib A qalır. Müstəqil sınaq nüsxəsi B başlanğıcına qaytarılarsa bunu ayrıca ssenari sıfırlaması kimi işarələ, ikinci bölgə yazısı yaratma.

### 1.5. M0-15 və M0-16 · Varislik zənciri

Burada S1 və İ2 sağ qalanlara ünvanlanmış bölük əmrləridir. M0-15 nümunəsində əmri 06 süvarisinin dəstəsinə veririk. Qayıdış sütunu düymənin göstərdiyi hədəfdir, düymə basılmayınca kamera dəyişmir.

| Kod və ardıcıllıq | K sayı · komandan A/B | İdarə | Kamera | Qayıdış | Əmr və müəllif | Ehtiyat / ox | Nəzarət · nəticə · bölgə | Oyunçuya səbəb | Faktiki nəticə |
|---|---|---|---|---|---|---|---|---|---|
| M0-15a · A01+A02 itir → bir seçim | 1/1 · A03 v2/B01 | A05 | A05 | A03 | A01-in S1-i qalır | 8 / 0 | 0 · davam · B= | “Komandan A03 oldu.” | yoxlanmayıb |
| M0-15b · yeni əmr → köhnə A01 v1 gecikir | 1/1 · A03 v2/B01 | A05 | A05 | A03 | A03-dən İ2 qəbul, gecikmiş yeni əmr rədd | 8 / 0 | 0 · davam · B= | “İrəlilə qəbul edildi. Köhnə əmr keçərsizdir.” | yoxlanmayıb |
| M0-15c · A03 də itir → A04 | 1/1 · A04 v3/B01 | A05 | A05 | A04 | A03-ün İ2-si qalır. Yenisi A04-dən | 8 / 0 | 0 · davam · B= | “A04 komandan oldu. Süvari irəliləyir.” | yoxlanmayıb |
| M0-15d · B01+B02 itir → bir seçim | 1/1 · A01/B03 v2 | B05 | B05 | B03 | B01-in S1-i qalır | 8 / 0 | 0 · davam · B= | “Komandan B03 oldu.” | yoxlanmayıb |
| M0-15e · yeni əmr → B01 v1 gecikir | 1/1 · A01/B03 v2 | B05 | B05 | B03 | B03-dən İ2 qəbul, gecikmiş yeni əmr rədd | 8 / 0 | 0 · davam · B= | “Köhnə əmr rədd olundu.” | yoxlanmayıb |
| M0-15f · B03 də itir → B04 | 1/1 · A01/B04 v3 | B05 | B05 | B04 | B03-ün İ2-si qalır. Yenisi B04-dən | 8 / 0 | 0 · davam · B= | “B04 komandan oldu. Süvari irəliləyir.” | yoxlanmayıb |
| M0-16a · A05 tək sağ, B-də azı iki insan | 1/1 · A05 / cari B | A05 | A05 | A05, yerində | Başqa dəstə yoxdur. Menyu səbəb göstərir. | 7 / 0 | A 10 s · davam · B= | “Komandan sizsiniz. Əmr veriləcək başqa dəstə yoxdur.” | yoxlanmayıb |
| M0-16b · A05 və A06 sağ, B-də azı iki insan | 1/1 · A05 / cari B | A05 | A05 | A05, yerində | A06 seçilə bilir. S1 dəyişənədək qalır, İ2 verilə bilər. | 7 / 0 | A 10 s · davam · B= | “Süvari əmr gözləyir.” | yoxlanmayıb |

M0-16-da A05 həm oxçu, həm də komandan kimi qalır. A06 sağdırsa əvvəlki əmri və öz atı saxlanır. Qayıdış ikinci surət və kamera sıçrayışı yaratmır. Oxçunun silahı, 7 oxu və 10 saniyəsi qorunur. A06-nın sağ olması onu avtomatik meydana gətirmir. Müdaxilə olmasa 20 saniyə sonra nəzarət tamamlanar, bir şərtlə ki, 360-a ən azı 20 saniyə qalsın. İtkilərin əvvəlki ardıcıllığı verilmədiyi üçün A05-in konkret versiyası uydurulmur. 01–04 birgə itirilsə v2, növbə ilə komandan olduqdan sonra itirilsələr v5 mümkündür.

## 2. M0 üçün vahid hadisə qeydi

### 2.1. Hansı məlumatı kim dəyişir?

D 313–339, K 311–348, 639–650. Hər sətir yalnız öz hadisəsinə aid əlavə sahələri daşıyır. Kimliklərə döyüş nömrəsi daxildir. A05 başqa döyüşdə eyni sursat yazısına bağlanmır. **Tam qeyd QA üçündür.** Rəqib yalnız son sütunda icazə verilən hissəni ayrıca surət kimi alır.

| Hadisə | Tək yazan hissə | Zəruri sahələr | Rəqib planlayıcısına açıq |
|---|---|---|---|
| Hamısı | Hadisə sıralayıcısı | Döyüş, addım, addımdaxili mks, həmin andakı mərhələ və sıra, hadisə növü, hadisə kimliyi, ilkin səbəb, qəbul və ya rədd | Öz xəbərlərinin vaxtı və yerli nömrəsi. Qlobal sıra gizli hadisə sayını açmır. |
| Başlanğıc, fasilə, təkrar | Döyüş dövrü | Valideyn döyüş, yeni döyüş, qayda, xəritə və ssenari versiyası, başlanğıc seçimi, simulyasiya və real vaxt, dayanma səbəbi | Ümumi qayda, açıq xəritə variantı, döyüş saatı |
| Hərəkət və at | Hərəkət sistemi | Tərəf, şəxs, at, sürücü, əvvəl/sonra yer və qat, sürət, yeriş fazası, xəritə versiyası | Öz qüvvəsi. Rəqib yalnız etibarlı müşahidə ilə |
| Zərbə və təmas | Təmas sistemi | Hücum, silah, atan/vuran şəxs, varsa ox, namizəd səth və hədəf, vaxt, nöqtə, müdafiə vəziyyəti, seçilən təmas | Yalnız hiss olunan nəticə və razılaşdırılmış səs |
| Yara və itki | Sağlamlıq sistemi | Şəxs, səbəb olan təmas, əvvəlki və son döyüş qabiliyyəti, birgə itki qrupu | Öz itkiləri, təsdiqlənmiş rəqib müşahidəsi |
| Varislik | Komandanlıq | Tərəf, köhnə və cari komandan, səlahiyyətin əvvəlki və yeni versiyası | Öz komandanı və səlahiyyəti |
| Təhvil | İdarəetmə | İdarəçi insan/bot, əvvəlki və yeni şəxs, sessiya, seçim kimliyi, rədd səbəbi | Botun öz səlahiyyəti. İnsan seçimi gizli qalır. |
| Kamera | Görüntü | Hədəf, bağ nöqtəsi, hazırlıq, ilk görünən və idarə edilən kadr | Heç nə |
| Əmr | Bölük əmrləri | Tərəf, bölük, müəllif, səlahiyyət versiyası, niyyət, əmr nömrəsi və versiyası, növ, məqsəd, status | Öz bölüyü, əmri və nəticəsi |
| Yol | Naviqasiya | Sorğu, bölük, əmr və versiyası, xəritə, keçid versiyası, profil, son nöqtə, tam/qismən/bağlı, növbə | Öz sorğusunun icazəli nəticəsi. Gizli dəstənin yeri və qiymətə gizli töhfəsi yoxdur. |
| Yay və buraxılış | Silah sistemi | Şəxs, silah, gərmə kimliyi, buraxılış niyyəti, əvvəl/sonra vəziyyət və sursat, atış, ox, ilkin sahib, çıxış nöqtəsi | Öz sursatı, yalnız müşahidə edilmiş yad atış |
| Uçuş | Mərmi hərəkəti | Ox, dəyişməyən ilkin sahibə istinad, yol, ilk təmas və ya uçuş sonu | Görünən hadisə həddində |
| Meydan | Nəzarət sistemi | Meydan, qat, daxil/çıxanlar, A/B payları, tək tərəf, başlanğıc, müddət, sıfırlama səbəbi | Təklif üzrə hamıya açıq status, tərəf, vaxt. Say və şəxs gizli qalır. |
| Qərar | Rəqibin qərar sistemi | Müşahidəçi, ilkin xəbər, müşahidə/ötürmə/qəbul vaxtı, oxunmuş girişlər, seçimlər, rədd səbəbi, qərar vaxtı | Öz icazəli xəbər yaddaşı. QA müqayisəsi oxunmur. |
| Yekun | Nəticə sistemi | Döyüşə tək yekun kimliyi, vaxt, qalib və ya qalibsiz, bir əsas səbəb | Açıq yekun |
| Bölgə yazısı | Bölgə yaddaşı | Dünya, bölgə, yekun, əvvəl/sonra sahib və rəng, yazı sayı | Paylaşılmış sahiblik nəticəsi |

**İlk qəbul və təkrar.** D 331–339, K 342–348, 450. Eyni vəziyyətdə bir düymənin basılması bir niyyət yaradır. Buraxılmayınca təkrar siqnal yeni niyyət sayılmır. Əvvəl döyüş kimliyi və açıq olma şərti, sonra ilkin mənbə və niyyətin təkrar olub-olmaması yoxlanır. Əsl təkrar əvvəldən çıxmış cavabı alır, əmr ikinci dəfə icra olunmur. İlk dəfə gələn köhnə komandan əmri isə yeni sorğudur və cari səlahiyyət yoxlamasında rədd edilir. Qəbuldan sonra komandanın itirilməsi bölük əmrini ləğv etmir.

| Təsir | Təkrarı kəsən açar | Yoxlama |
|---|---|---|
| İdarə və əmr | Döyüş + mənbə sessiyası + niyyət | Eyni basışla bir təhvil, hər yeni etibarlı əmrdə bölük versiyası bir artır |
| Buraxılış | Döyüş + oxçu + gərmə dövrü + buraxılış kimliyi | Bir qərarla ox yaradılır və sursat azalır. Eyni gərmədən ikinci buraxılış olmur. |
| Zərər | Döyüş + hücum + hədəf | Başqa sümük, ikinci kadr və eyni təmas bildirişi əlavə zərər vermir. |
| Yekun və bölgə | Döyüş + yekun növü üçün vahid yer, bölgə üçün dünya + bölgə + yekun | Səbəblər ayrıca yekun açmır. Eyni sahibdirsə dəyişiklik 0. Yazıdan əvvəl və sonra bərpa surəti müqayisə olunur. |
| Təkrar başlanğıc | Bağlanmış döyüş + təkrar əməliyyatı | İki ayrı basış da eyni valideyn üçün yalnız bir yeni döyüş alır. Yeni döyüşün öz təkrarı ayrıca mümkündür. |

### 2.2. Şərti jurnal nümunələri

**M0-12 · X01, AI-06, GD-06/07, AH-05, QA-03/04.** Nümunə dəsti 12, hər variant üçün ayrıca döyüş kimliyi 12a, 12b və 12c, xəritə q1, A01 v1, S1, meydan boş. t = 40,000 s, addım 2000, pay 0. Oxun ilk 20 ms ərzində maneəyə dəymədiyi fərz olunur. Bunlar əl ilə hesablanmış nümunələrdir.

| Gediş və an | Əvvəl | Eyni anın sıra qeydi | Sonra | Faktiki nəticə |
|---|---|---|---|---|
| 12a · 1999, sonra 2000 | A05 sağ, insan A05-də, yay Y8 gərilib, 8 ox | 01 itki → 02 A01 idarədə → növbəti addımda B8 niyyəti etibarsız | A05 sıradan çıxıb, son ehtiyat 8, uçuş 0, kamera A01 | yoxlanmayıb |
| 12b · 2000 | A05 sağ, insan A05-də, Y8, 8 ox | 01 itki → 02 A01-ə bir təhvil → 03 artıq A01-də qayıdış təsirsiz → 04 B8 rədd | A01 idarədə, A05 son ehtiyat 8, ox kimliyi ayrılmayıb | yoxlanmayıb |
| 12c · 2000 | A05 sağ, insan A05-də, Y8, açıq B8, 8 ox | 01 A01-ə adi keçid → 02 B8 qəbul, O8 yaranır və 8→7 → 03 eyni B8 təkrar | A05 sağ, O8-in sahibi A05, uçuş 1, kamera A01, ehtiyat 7 | yoxlanmayıb |
| 12c · 2001 | O8 uçur, A05-in 7 oxu var | 01 A05 itirilir → 02 O8 əvvəlki istiqamətdə davam edir | 7, O8 sahibi A05, bir uçuş, yeni ox 0, A01 idarədə | yoxlanmayıb |

Endirmə bitəndə şəxs itirilibsə silah hərəkəti bitir. Sağdırsa silah yoxdursa “Silahsız”, ox yoxdursa “Oxsuz”, hər ikisi varsa “Hazır” seçilir. İdarəçi dəyişməsi avtomatik atəş yaratmır. Ox yarandıqdan sonra ləğv onu geri qaytarmır. Görüntü uzaqda dayansa belə döyüş qeydi dəyişmir. D 165, 336, K 212, 320, 645.

**M0-15 · GD-06/07, AH-04, AI-05, QA-05/06.** Şərti döyüş 15, xəritə q1, bölük A06, insanın idarəsi və kamera bütün sətirlərdə A05, 8 ox, nəzarət 0. Addımlardakı vaxtlar yalnız nümunədir.

| Addım və sıra | Əvvəl | Hadisə | Sonra | Faktiki nəticə |
|---|---|---|---|---|
| 2500 · 01–02 | A01 v1, A06-da S1, qayıdış A01 | A01 və A02 birgə çıxır → sağ siyahı 03–06 | A03 v2, S1-in müəllifi A01, qayıdış A03. A02 səlahiyyət almır. | yoxlanmayıb |
| 2501 · 01 | A03 v2, əmr 1 | N21 ilk dəfə, A03 v2 sağ, “İrəlilə” | İ2, müəllif A03 v2, əmr 2 | yoxlanmayıb |
| 2501 · 02 | İ2 qüvvədədir | N21 yenidən çatır | İlk cavab qaytarılır, əmr 2 olaraq qalır | yoxlanmayıb |
| 2502 · 01 | A03 v2, İ2 | İlk dəfə gələn N19, müəllif A01 v1 | Rədd. Müəllif itirilib və v1 köhnədir. İ2 saxlanır. | yoxlanmayıb |
| 2503 · 01–02 | A03 v2, İ2 | A03 itir → bir seçim | A04 v3, İ2 müəllifi A03 olaraq qalır, qayıdış A04, baxış A05 | yoxlanmayıb |

B güzgüsündə N21 və N19 nömrələri öz döyüşündə yenidən işlədilə bilər. B03 v2 → B04 v3 ardıcıllığı və B05-in baxışı §1.5 ilə eyni çıxmalıdır.

### 2.3. R06 · İlk etibarlı təmas

D 148–165, 325–327, K 159–165, 490, 643–645. M0-da bir zərbə istiqaməti var. İstiqamət hücum başlananda döyüşçüyə görə sabitlənir. Kamera dönüşü onu dəyişmir. Təmas vaxtı klipin göstərilməsindən ayrı saxlanır. [Unity 6000.7 SphereCast, Notes](https://docs.unity.com/en-us/engine/6000.7/script-reference/unityengine/physics/spherecast) ilkin kəsişməni qaçıra bildiyindən başlanğıc həcmi ayrıca yoxlanır.

| Şərti giriş | Gözlənilən ilk həll | Qəbul dəlili | Faktiki nəticə |
|---|---|---|---|
| Təhlükəli vaxt başlayanda qılınc daşla kəsişir, bədən 3 ms sonra | İlk anda daş, bədən zərəri 0 | Başlanğıc həcmi, vaxt, dayanma səsi | yoxlanmayıb |
| Bədən 4 ms, daş 6 ms | Bədən əvvəl, bir zərər. Daş üstünlüyü yalnız tam bərabərlik üçündür. | İki namizədin vaxtı və seçilən təmas | yoxlanmayıb |
| Daş, uyğun aktiv blok və bədən eyni vaxtda | GD sınaq təklifi ilə daş → uyğun aktiv müdafiə → bədən. Burada daş qalibdir. | Tək təsir, daş səsi, bədən zərəri 0 | yoxlanmayıb |
| Blok və bədən bərabərdir, daş yoxdur | Uyğun və aktivdirsə blok. Gec, passiv və ya səhv istiqamətdədirsə bədən. | Üç ayrı gediş, vəziyyət və təmas kadrı | yoxlanmayıb |
| Sürətli döngədə ucun başlanğıcı və sonu hədəfdən kənardadır | Qövs ara pozalara bölünür, uc və gövdə boyunca həcm yoxlanır. İlk orta təmas qəbul edilir. | Bölünmə sıxlığı ikiqat artırılanda eyni ilk səth və nəticə | yoxlanmayıb |
| H17 hücumu B03-ün iki sümüyünə, ardınca ikinci kadrda yenə dəyir | H17 + B03 üçün bir zərər. Yeni H18 ayrıca mümkündür. | Təmas namizədləri çox, sağlamlıq dəyişikliyi bir | yoxlanmayıb |
| Kamera hədəfi görür, oxun qarşısında daş və ya dost qalxanı var | Ox yaydan çıxır, ilk səthdə dayanır. M0 üçün dost qalxanı maneədir, dost zərəri ayrıca qərardır. | Yaydan yol, bir ox sərfi, maneənin kimliyi, yandan video | yoxlanmayıb |

Atın dünyadakı mövqeyini yalnız hərəkət sistemi dəyişir. Yol sistemi istiqamət istəyir, animasiya yeriş fazasını göstərir, süvari yəhəri izləyir. Atlıdan oxçuya keçiddə atın sürəti və fazası sıfırlanmır. Sürücüsüz atın insan payı sıfırdır. Öz atına qoşulmuş sürücü ikinci dəfə hərəkət etmir. Eyni anda bir ata ən çox bir sürücü bağlanır.

### 2.4. Yol və rəqibə icazəli məlumat

D 182–190, K §5.2–5.4, 488–489, 646–647. [Unity 6000.7 CalculatePath, Returns və Remarks](https://docs.unity.com/en-us/engine/6000.7/script-reference/unityengine/ai/navmeshagent/calculatepath) qismən yolda da müsbət cavab verə bilir. Sorğunun açarı döyüş, tərəf, bölük, əmr nömrəsi və versiyası, xəritə və keçid versiyası, profil və sorğu nömrəsidir. Gec cavabın vaxtı yeni əmri köhnəltmir.

| Hadisə | GD qərarı | AI-yə verilən | WG və QA üçün dəlil | Faktiki nəticə |
|---|---|---|---|---|
| Tam yol | Son nöqtə tələb olunan qat, sahə və doğru tərəfdədirsə izlənir. Çatmaq ayrıca təsdiq olunur. | Cari əmr, yol, çıxış və növbə | Başlanğıc, son nöqtə, keçid eni, marşrut | yoxlanmayıb |
| Qismən yol | “Çatdı” yazılmır. Təhlükəsiz son mövqedə dayan və qanuni alternativ istə. | Qismən, çata bilən son nöqtə, məlum maneə | Yolun kəsildiyi kənar, profil, qat və həndəsə | yoxlanmayıb |
| Köhnə yol cavabı | Məsələn, İ2 sorğusu gec gəlib, bölük artıq 3-cü “Mövqeyi saxla” əmrindədirsə cavab atılır. | Köhnə cavab rədd edildi, cari əmr qalır | İki sorğu və iki əmr versiyası, gecikmə | yoxlanmayıb |
| Qapı bağlanır və ya at tıxayır | Keçid versiyası artırılır, etibarsız yol dayandırılır, növbə yenilənir. Açılanda yalnız cari əmrə görə yeni yol. | Görülən bağlanma, əlçatan alternativ və ya izahlı gözləmə | Boş en, hündürlük, dönmə, toqquşma, bağlanma anı | yoxlanmayıb |

Növbə giriş vaxtına, eyni anda isə sabit kimliyə görə qurula bilər. Əvvəl girmiş dost qrup çıxışı boşaldır. İtki, geri çağırılma və ya yeni əmr yer ayırmasını silir. Düşmən müdafiəsi avtomatik yol vermir. İlkin diaqnostikada açıq və əmrli yolda 2 oyun saniyəsinə 0,25 m-dən az irəliləyiş qeyd olunur. Blok, mövqe saxlama və qanuni növbə ayrılır. İki nəticəsiz təkrar seçimdən sonra səbəb göstərilir və yeni hadisə gözlənilir.

**AI üçün əks-sınaq.** Gizli solda və sağda əsgərin yerini dəyiş, görünən vəziyyəti, ilkin xəbəri, təsadüf ardıcıllığını, səsi və digər şahidləri eyni saxla. Sonra yalnız kameranı dəyiş. Nəhayət ayrıca gedişdə həqiqi ikinci şahid əlavə et. Qərar yalnız xəbər çatdıqdan sonra dəyişə bilər. Gizli canlı hədəfə istinad, gizli yol qiyməti, oyunçunun menyusu və QA-nın tam qeydi planlayıcıya getmir. Eyni xəbər iki ötürücü ilə gəlsə bir dəfə sayılır. Köhnə xəbər yenisini əvəz etmir. İki davranışın oxşarlığı sızmanın yoxluğunu sübut etmir. İcazə siyahısı, faktiki oxunan sahələr və ilk fərq birlikdə yoxlanır.

K 205–212-dəki nümunədə 0,815 − 0,790 = 0,025. Dəyişmə üçün fərq ciddi şəkildə 0,05-dən böyük götürülərsə 0,025 və düz 0,05-də əvvəlki plan saxlanır. 0,05-də dəyişmək ayrıca alternativdir. Çəkinin 0,025 / 0,60 ≈ 4,17 faiz bəndi dəyişməsi üstünlüyü silir. Bağlı yol və itirilmiş bölük əvvəl çıxarılır. Məlum olmayan təhlükə sıfır təhlükə sayılmır. Bu, AI qərarının inteqrasiya nümunəsidir, oyunçu üçün əlavə əmr yaratmır.

## 3. Mühərrik üçün qısa qərar vərəqi

**İlk namizəd Unity 6.7 LTS + URP + C# olaraq qalır.** Bu seçim yalnız eyni səhnədə yoxlamaya başlamaq üçündür. Redaktor, Windows modulu və paketlər quraşdırılmayıb. Faktiki manifest, kilid faylı və işlək yığım yoxdur. D 15, 29–64, 409–419 və K §4.1, R10, Əlavə A.1–A.4 üzrə düzəliş aşağıdadır.

**Bu sənəddəki bütün xarici mənbələrə baxış tarixi 29.12.2026-dır.** Keçidlərin yanındakı versiya, səhifə və maddələr həmin baxışa aiddir. Sənəddə buraxılışın olması eyni paket birləşməsinin bizim cihazda işlədiyini təsdiqləmir.

### 3.1. Gələcək manifest üçün namizəd siyahısı

| Hissə və ilkin mənbə | Versiya və tətbiq şərti | M0 statusu | Faktiki nəticə |
|---|---|---|---|
| [Unity 6.7 LTS](https://unity.com/blog/unity-6.7-lts-is-now-available) · [redaktor, 17.12.2026](https://unity.com/releases/editor/whats-new/6000.7.1f1) | **6000.7.1f1**, Windows x64. Həmin buraxılışın “Known Issues” siyahısına görə seçilmiş, izlənə bilən baza | Vacib | yoxlanmayıb |
| [Windows tələbləri, 6000.7](https://docs.unity.com/en-us/engine/6000.7/manual/get-started/install-and-upgrade/getting-started-installing-unity/system-requirements) · [PC yığımı](https://docs.unity.com/en-us/engine/6000.7/manual/platform-specific/windows/standalone-binaries) | Təklif Windows 11 x64, DX11, istehsalçının dəstəklədiyi sürücü. Redaktor üçün x64 sətirində Windows 10 21H1, 19043 və ya yeni, SSE2 göstərilir. Faktiki Windows quruluşu və sürücü qeyd olunmalıdır. | Vacib | yoxlanmayıb |
| [İcra mühiti, 6000.7](https://docs.unity.com/en-us/engine/6000.7/manual/programming-environment/scripting-backends/intro) · [CoreCLR müqayisəsi](https://docs.unity.com/en-us/engine/6000.7/manual/programming-environment/scripting-backends/coreclr) | Windows Build Support (Mono), x64, C#. Redaktorun Mono mühiti ilə ayrıca oyun paketinin seçimi ayrıca yazılır. Eksperimental CoreCLR və IL2CPP bu ilk müqayisəyə daxil edilmir. | Mono vacib, qalanları sonra | yoxlanmayıb |
| [URP, 6000.7](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-core/com-unity-render-pipelines-universal) · [17.7.0 API](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@17.7/api/index.html) | `com.unity.render-pipelines.universal` **17.7.0**. Eyni işıq, material və daxili ölçü profili | Vacib | yoxlanmayıb |
| [AI Navigation, Version information](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-safe/com-unity-ai-navigation) | `com.unity.ai.navigation` **2.0.17**. Piyada və at yolları üçün tam M0-da istifadə təklifi. İlk tək piyada nümunəsinə tələb edilmir. | Tam M0 üçün vacib | yoxlanmayıb |
| [Cinemachine, 6000.7](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-core/com-unity-cinemachine) · [paket səhifəsi](https://docs.unity3d.com/Packages/com.unity.cinemachine@6.7/manual/index.html) | `com.unity.cinemachine` **6.7.0**. Keçid və maneə davranışı sadə kameradan üstün olarsa saxlanır. | Seçimli | yoxlanmayıb |
| [Animation Rigging, 6000.7](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-core/com-unity-animation-rigging) · [paket səhifəsi](https://docs.unity3d.com/Packages/com.unity.animation.rigging@6.7/manual/index.html) | `com.unity.animation.rigging` **6.7.0**. Əl, cilov və üzəngi bağları kliplə qəbul həddini ödəmədikdə sınanır. | Seçimli | yoxlanmayıb |
| [Test Framework, 6000.7](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-core/com-unity-test-framework) · [1.9.1 dəyişiklik tarixçəsi](https://docs.unity3d.com/Packages/com.unity.test-framework@1.9/changelog/CHANGELOG.html) | `com.unity.test-framework` **1.9.1**. Redaktor və oyun rejimində qayda, təhvil və təkrar yoxlamaları. Son istifadəçiyə ayrıca quraşdırma tələb edən vasitə kimi verilmir. | Yoxlama üçün vacib | yoxlanmayıb |
| [Şəbəkə keçidi, 6000.7](https://docs.unity.com/en-us/engine/6000.7/manual/upgrade-guides/upgrade-guide-unity67) · [GameObjects](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-safe/com-unity-netcode-gameobjects) · [Unity Netcode](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-safe/com-unity-netcode) | `com.unity.netcode.gameobjects` 3.3.1 və `com.unity.netcode` 7.3.0 cari sənəd siyahılarıdır. 3.0.0 keçidi üçün Entities 7.0.0 asılılığı göstərilir. 3.3.1-in faktiki asılılıq ağacı gələcək kilid faylında yoxlanacaq. | Sonraya saxlanır, M0-a daxil edilmir | yoxlanmayıb |

Əsas paketlərin 6000.7 səhifələri redaktora bağlı tək versiya göstərir. Cədvəldəki altversiyalar keçid verilən paket sənədlərindən götürülüb. Bu rəqəmləri redaktorun həll etdiyi asılılıqların üstünə məcburi yazmaq olmaz. Quraşdırma icazəsi veriləndə redaktor buraxılışı, faktiki modul, `manifest.json`, `packages-lock.json`, paket mənbəyi və təmiz açılış qeydi tutuşdurulmalıdır. Fərq varsa səbəbi və yeni uyğunluq sınağı yazılmalıdır. Şəbəkə paketlərindən birinin digərini gətirməsi iki idarəçi tələb etmir.

### 3.2. 6000.7.1f1-də məlum risklərin tətbiqi

| Buraxılış qeydi | M0-da hansı halda aiddir? | Qəbul və geri dönüş | Faktiki nəticə |
|---|---|---|---|
| [UUM-166252](https://issuetracker.unity.com/issues/28788) · [Known Issues, Content Directory](https://unity.com/releases/editor/whats-new/6000.7.1f1) | Redaktor oyun rejiminə girərkən yüklənən məzmun qovluğunun əsas resursu URP Global Settings-ə istinad edirsə hesabat yaratmadan bağlana bilər. M0 sadə səhnəsində bu əlaqəni planlaşdırmırıq. URP-nin tək mövcudluğu şərti təsdiqləmir. | Asılılıq əlaqəsini yoxla. Təmiz istifadəçi profilində eyni səhnəni aç, oyun rejiminə gir, çıx, yenidən gir. Prosesin bağlanması, redaktor jurnalı və ilk giriş saxlanır. Problemli əlaqəni ayırıb müqayisə et. | yoxlanmayıb |
| [UUM-164737](https://issuetracker.unity.com/issues/28469) · [Known Issues, CoreCLR](https://unity.com/releases/editor/whats-new/6000.7.1f1) | `ModelImporter.clipAnimations` ilə saxlanarkən klipin xüsusi əyriləri itə bilər. M0-da avtomatik yenidən yazma planlaşdırılmır. Redaktor idxalı ilə Windows oyun paketinin Mono seçimi ayrı olduğundan tək Mono seçimi riski bağlamır. | Xüsusi əyrisi məlum klipin ilkin idxalı, saxlanması və təkrar idxalında ad, açar sayı, vaxt, qiymət, təmas və bağlar tutuşdurulsun. Fərq yaranarsa mənbəni saxla, avtomatik yazmanı kənarlaşdır, eyni nümunəni təkrarla. | yoxlanmayıb |

**Giriş həddi.** Hər iki nömrə rəsmi buraxılışın məlum problemlərində var. Xəta izləyicisində birbaşa 28788 ünvanı ilk sorğuda açılmadı. Buraxılışdan keçidlə hər iki qeydin başlığı göründü, tam təkrar addımları, təsirlənən bütün versiyalar və düzəliş statusu görünmədi. [6000.7.2f1](https://unity.com/releases/editor/whats-new/6000.7.2f1) və [6000.7.3f1](https://unity.com/releases/editor/whats-new/6000.7.3f1) ünvanları üzrə təsdiqlənən buraxılış mətni alınmadı. Bu məlumatdan buraxılışların mövcudluğu və ya qüsurların aradan qalxması barədə nəticə çıxarılmır. URP və test paketi üçün ümumi 6.7 ünvanı açılmadığından redaktorun öz səhifəsindən yönləndirilən 17.7 və 1.9 sənədləri götürülüb.

### 3.3. On beş mövzunun doqquz çəkiyə bölünməsi

D 46–64-dəki hər mövzunu yalnız bir meyara yazıram. Cədvəl əvvəlki mühakiməni izlənən edir. Ballar müxtəlif cihazlarda ölçülmüş nəticələr deyil. 5 güclü hazır dəstək, 4 əlverişli yol, 3 əlavə inteqrasiya işi, 2 ilkin yüksək risk, 1 ciddi maneədir. Komandanın konkret mühərriklə təcrübəsi məlum deyil.

| D mövzusu → meyar | Çəki | UE 5.9 · bal və əsas | Unity 6.7 · bal və əsas | Godot 4.8 · bal və əsas |
|---|---:|---|---|---|
| 4, 5, 6 → at, skelet, qılınc | 23 | 5 · skelet və hücum qatları birlikdə güclüdür | 4 · insan və at ayrılır, təmasları birləşdirmək lazımdır | 3 · əl-ayaq, yəhər və zərbə uyğunluğu üçün əlavə iş gözlənir |
| 15 → Victus-da yaddaş və tənzimləmə | 22 | 2 · 4 GB, redaktorun qrafik yaddaş tövsiyəsindən aşağıdır | 4 · URP-də işıq, kölgə və ölçü ayrı azaldıla bilər | 4 · sadə səth və statik işıqla başlamaq mümkündür |
| 2, 3, 8 → ordu, say, yol | 16 | 4 · Mass səviyyələri var, fərdi təhvil hazırlanır | 4 · ilk fərdi komponentlər, ölçmədən sonra qruplaşdırma | 3 · qrup hesabı ilə fərdi keçid əlavə işdir |
| 1 → realistik görüntü | 12 | 5 · yüksək detallı daş və dinamik işıq | 4 · URP-də işıq və materialı məqsədli qurmaq lazımdır | 3 · eyni yaxın plan üçün əlavə vizual iş fərz edilir |
| 13, 14 → agent və Git | 12 | 3 · ikili səhnə dəyişikliklərinin birləşməsi çətindir | 4 · C# və mətn səhnələri, istinadların qorunması lazımdır | 5 · mətn səhnələrini və qaydaları ayrıca nəzərdən keçirmək rahatdır |
| 7 → böyük xəritə | 7 | 5 · hazır məkan bölgüsü | 4 · hissələrin yüklənməsi üzərinə öz idarəçimiz lazımdır | 3 · bölgə və keçid idarəsinin daha çoxu komandaya düşür |
| 10, 11 → idxal və material bazarı | 4 | 5 · FBX və hazır dəstlər | 5 · FBX və mövcud alət çeşidi | 3 · GLB əlverişlidir, uyğun hazır dəstlərin əvəzlənməsi riski var |
| 12 → kommersiya | 3 | 4 · satışa bağlı ödəniş riski | 3 · maliyyələşmə ilə istifadəçi abunəsi erkən yarana bilər | 5 · mühərrik abunəsi və royalti yoxdur |
| 9 → onlayn imkan | 1 | 5 · server səlahiyyəti və məlumat seçimi | 4 · dəstək var, asılılıq keçidi yoxlanmalıdır | 3 · ordu üzrə şəbəkə məlumatı ayrıca qurulur |

Görüntü balı yalnız eyni səhnədə vizual nəticəyə, cihaz balı həmin keyfiyyətdə işə və yaddaşa aiddir. İdxal balı ilk faylın qəbulunu əhatə edir, hücum klipinin keyfiyyəti döyüşdə qalır. Ordu balı simulyasiya və yolu, Git balı dəyişikliklərin birləşdirilməsini əhatə edir. D 140-dakı Door407 və V Rising materialları Unity tərəfindən təqdim olunub. İki müstəqil Victus ölçməsi kimi hesablanmır.

**Cihaz üzrə etirazı qəbul edirəm.** HP Victus üçün 32 GB sistem RAM-ı və 4 GB RTX 3050 Ti videoyaddaşı istifadəçinin verdiyi məlumatdır. [Epic 5.9, Recommended Hardware](https://dev.epicgames.com/documentation/en-us/unreal-engine/hardware-and-software-specifications-for-unreal-engine) 32 GB RAM və 8 GB və ya çox qrafik yaddaşı tövsiyə edir. [Unity 6000.7](https://docs.unity.com/en-us/engine/6000.7/manual/get-started/install-and-upgrade/getting-started-installing-unity/system-requirements) və [Godot 4.8](https://docs.godotengine.org/en/4.8/about/system_requirements.html) üzrə 8 GB redaktorun sistem yaddaşı göstəricisidir. Bunlar eyni ölçü deyil. 2/4/4 yalnız ilkin risk fərziyyəsidir. Godot və Unity-nin 4 GB-da UE-dən daha sürətli işləyəcəyi təsdiqlənməyib.

| Tək dəyişiklik | UE | Unity | Godot | Şərh |
|---|---:|---:|---:|---|
| Baza, hasillər 391 / 401 / 352, bölən 5 | 78,2 | 80,2 | 70,4 | Unity 2 bal öndə |
| UE cihaz 2→3 | 82,6 | 80,2 | 70,4 | UE 2,4 bal öndə |
| UE cihaz 2→1 | 73,8 | 80,2 | 70,4 | Unity öndə |
| Unity cihaz 4→3 | 78,2 | 75,8 | 70,4 | UE 2,4 bal öndə |
| Unity cihaz 4→5 | 78,2 | 84,6 | 70,4 | Unity öndə |
| Godot cihaz 4→3 / 4→5 | 78,2 | 80,2 | 66,0 / 74,8 | Lider dəyişmir |
| Cihazdan döyüşə dəqiq 3⅓ faiz bəndi | 80,2 | 80,2 | 69,733… | UE və Unity bərabərdir |
| Cihazdan döyüşə 4 faiz bəndi | 80,6 | 80,2 | 69,6 | UE 0,4 bal öndə |

Bir cihaz balının təsiri 22 / 5 = 4,4-dür. Unity-nin cihaz üstünlüyü 8,8, qalan meyarlarda fərqi −6,8-dir. Cihazdan döyüşə x faiz bəndi köçürüldükdə UE 0,6x qazanır, Unity dəyişmir, Godot 0,2x itirir. 2 / 0,6 = 3⅓. Tam bərabərlikdə yuvarlaqlaşdırma ilə qalib seçilmir.

### 3.4. Qərar ardıcıllığı

1. **Düzgünlük.** R01/R02, silah, əmr, kamera və təkrar nəticədə kritik pozuntu olmamalıdır. Ortaq qayda səhvi aşkar edilərsə əvvəl həmin qayda düzəldilir.
2. **Hədəf cihaz.** §4-dəki eyni keyfiyyətlə V900, ilk keçid, isti və qızmış gedişlər, yaddaş və giriş yoxlanır. Redaktorun istifadəsi PC paketindən ayrı ölçülür.
3. **Təkrar idxal.** Eyni insan, at, silah və etalon material iki idxalda eyni ölçü, bağ, əyri, səth və təmas verir.
4. **Əmək.** Eyni əməkdaş, eyni mənbə, əvvəl razılaşdırılan bərabər saat tavanı. Aktiv iş, gözləmə və təkrar iş ayrıca yazılır. Keçməyən mərhələni yüksək bal kompensasiya etmir.

**Unreal sınağını açan konkret dəlil.** Məsələn, ortaq qaydalar düzgün olduğu halda eyni V900 keyfiyyətində bir darvaza, atlı, oxçu və qalxanla ilk keçid girişi itirir və ya 100 ms-dən uzun kadr təkrarlanır. Eyni saat büdcəsində materialın əvvəlcədən hazırlanması və kamera düzəlişindən sonra da problem təmiz yığımda təkrar yaranırsa həmin kiçik səhnə UE-də sınansın. Alternativ səbəb təkrar idxalda vacib təmas əyrisinin davamlı itməsidir. Tam keçid üçün UE-nin də eyni M0 meyarlarını ödəməsi və §5-dəki yenidən işin əsaslandırılması tələb olunur.

**Godot şərti.** Komanda üçün dəyişdirilə bilən açıq mühərrik zəruri olarsa və ya 36 aylıq müqavilə xərci təsdiqlənən həddi aşarsa, eyni kiçik səhnə Godot-da müqayisəyə çıxarıla bilər. Hüquq üstünlüyü əmr, at, təkrar idxal, cihaz və əmək hədlərini ləğv etmir. Heç bir alternativ sınağı hələ keçirilməyib.

## 4. İnteqrasiya və ölçmə

### 4.1. İlk texniki addım və sonrakı M0 paketinin sərhədi

**İcazədən sonra ilk addım yalnız boş səhnə, bir piyada, bir “Mövqeyi saxla” əmri, saat və yenidən başlanğıcdır.** Səhnə ayrıca lokal açılmalı, bir qəbul qeydi yaratmalı, saatı göstərməli, təkrarda bir piyada və sıfır vaxtla yeni döyüş açmalıdır. Bu addım tək tərəfli texniki yoxlamadır. İkinci ordunun yaradılmaması tam itki ssenarisi kimi qiymətləndirilmir. At, oxçu, süni rəqib, böyük xəritə və 6-ya 6 həmin addımın qəbuluna daxil deyil. D 419, K §12.2, 536.

**Tam M0 üçün gələcək təhvil.** GD [Windows 6000.7 yığım sənədinə](https://docs.unity.com/en-us/engine/6000.7/manual/platform-specific/windows/standalone-binaries) uyğun olaraq x64 icra faylını, uyğun `_Data` qovluğunu, `UnityPlayer.dll` və yığımın yaratdığı bütün zəruri Mono və digər müşayiət fayllarını birlikdə yoxlayacaq. Tək icra faylı ilə təhvil verilmir. Təmiz Windows istifadəçi profilində internet və redaktor olmadan açılış, ilk idarə olunan kadr, Azərbaycan hərfləri, giriş, çıxış və təkrar başlanğıc QA-01 üzrə yoxlanır. Çatışmayan ilkin asılılıq varsa adı və ilk xəta qeyd edilir. Heç bir yeni proqram bu turda quraşdırılmayıb.

GD adi ölçmə paketini diaqnostik yığımdan ayırır. Hər ikisinin mənbə və sazlama fərqləri göstərilir. Versiya, qayda, xəritə, model və klip nömrəsi, material çevirməsi, paket siyahısı, giriş ssenarisi, dayanma səbəbləri, məlum məhdudiyyətlər və son işlək nüsxəyə qayıdış qaydası əlavə olunur. M0 xidmətdən, şəbəkədən və Meshy hesabından asılı olmadan açılmalıdır. Bu sənəd yığımın təsviridir.

### 4.2. WG, AI və QA üçün qəbul cədvəli

| Təhvil və istinad | Nə alınır? | Kim nəyi qəbul edir? | İmtina və dəlil | Faktiki nəticə |
|---|---|---|---|---|
| WG → GD/AI · D 226–239, K 173–177 | Metr, başlanğıc nöqtəsi, ön və yuxarı istiqamət, sağ-sol nişanı, 1 m etalon, xəritə və qat versiyası, qapı, dar yol, geniş yol, meydan çoxbucaqlısı | WG ölçür. GD yer, fiziki həcm, kamera, göz və yay xəttini yoxlayır. AI eyni versiyada keçid alır. | Eyni nöqtə səhv qatda, qapalı başlanğıc və ya ikiqat ölçü çevrilməsi varsa geri qaytarılır. | yoxlanmayıb |
| WG → GD/AI · K 234–235, 489 | Ən dar boş en və hündürlük, pillə, yamac, dönüş sahəsi, piyada və atlı profillərinin eni, hündürlüyü, yan ehtiyatı, dönmə radiusu | Profil eni + iki yan ehtiyat boş enə sığmalıdır. Hündürlük də ehtiyatla sığmalı, pillə/yamac profili və dönmə yolu keçilməlidir. | Hər ölçü üçün həddən 1 sm az, tam hədd və 1 sm çox etalon. Bərabərlikdə düz keçid üçün qəbul təklif olunur. Dönüş və əks axın ayrıca yoxlanır. Əsl hədlər WG ölçüsünü gözləyir. | yoxlanmayıb |
| WG → GD · D 152–156, K B.2 | İnsan, at, yəhər, cilov, üzəngi, qılınc, qalxan, yay, ox çıxışı, kök sümüyü və fiziki sərhəd | [Rig, 6000.7](https://docs.unity.com/en-us/engine/6000.7/manual/assets-and-media/asset-types/models/importing/fbximporter-rig) üzrə uyğun insan Humanoid, at Generic namizədidir. [Hərəkət komponentlərinin birləşdirilməsi](https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/MixingComponents.html) nəzərə alınır. Mövqeyi GD-nin hərəkət sistemi yazır. | Təkrar idxalda yön, ölçü, kök, bağ nöqtələri və bir sürücü şərti dəyişməməlidir. | yoxlanmayıb |
| WG → GD → QA · K 159–165, 698–701 | Klip kimliyi, tezlik, uzunluq, dayaq intervalları, hazırlıq, zərbə, blok, buraxılış və bərpa vaxtı saniyə ilə, xüsusi əyrilər | WG klipi verir. GD simulyasiya vaxtı ilə tutuşdurur və səsi həmin hadisəyə bağlayır. QA yandan video ilə müstəqil yoxlayır. | Düz yolda sabit dayaqda üfüqi dırnaq sürüşməsi >3 sm, əl–cilov fərqi >2 sm olarsa baxışa qaytarmaq təklifidir. Şaquli sapma, çanaq diapazonu, yamac və dönüş ayrıca. | yoxlanmayıb |
| WG → GD · K 175, 496, 700, X07 | Mənbə materialı, kanal təsviri, ağ-qara etalon, metal və parça | **Son çevirmənin sahibi GD-dir.** İdxalçı çeviribsə GD yalnız təsdiqləyir. WG mənbəni dəyişməz saxlayır. | Eyni işıqda ilkin və təkrar idxal. Kanal səhvi, ikinci çevirmə və ya itmiş tekstura qəbul edilmir. | yoxlanmayıb |
| AI → GD · D 182–190, K 214–237, 524 | İcazəli giriş siyahısı, oxunan sahələr, xəbər vaxtları, öz bölüyü, əmr və versiya, sorğu, xəritə versiyası, yolun statusu və səbəbi | AI müşahidə və qərarı izah edir. GD cari səlahiyyəti və əmr uyğunluğunu yoxlayıb hərəkətə ötürür. | Gizli yer, köhnə cavab, səhv qat, qismən yolu uğur sayma, eyni hadisənin iki dəfə təsiri geri qaytarılır. | yoxlanmayıb |
| GD → QA → rəhbər · K 515–528 | Paket, bütün versiyalar, marşrut, hadisə və xam kadr qeydləri, məlum qüsurlar | GD yığımı və geri dönüşü, QA müstəqil təkrarı və müşahidəni, rəhbər qərar və xərc həddini təsdiqləyir. | Başqa versiyanın videosu, icazəsiz fayl və ölçülməmiş uğur qəbul edilmir. | yoxlanmayıb |

**Material nümunəsi.** [glTF 2.0, §§3.9.2–3.9.3](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#materials) üzrə örtülmə eyni teksturaya bağlanıbsa R örtülmə, G kobudluq, B metallıq daşıyır. [URP Lit, 6000.7, kanal cədvəli](https://docs.unity.com/en-us/engine/6000.7/manual/materials-and-shaders/built-in/shaders-in-universalrp/channel-packed-texture) üçün R metallıq, G örtülmə, A hamarlıqdır. Vahid amillərlə A = 1 − kobudluq. Məsələn, mənbə (0,2, 0,8, 1,0) dəyərlərindən çıxışda R = 1, G = 0,2, A = 0,2 gözlənilir. Örtülmə ayrıdırsa öz mənbəsindən götürülür. İstifadə olunan əmsallar və xətti rəng rejimi sənədləşdirilir. FBX ilk yoxlama namizədidir. GLB seçilərsə idxalçı və versiya ayrıca göstərilir.

**Hüquq sərhədi.** Mənşə, dəyişmə, oyun daxilində yayım, xam paylaşma və agentə ötürmə ayrıca qeyd edilir. Materialı gətirən tərəf mənbəni, rəhbər hüquq qərarını, QA təmiz nüsxəni yoxlayır. Naməlum resursun yerinə öz sadə əvəzedicimiz nəzərdə tutulur. Həqiqi qapı ölçüsü, tarixi geyim və at cinsi bu texniki nümunədən çıxarılmır.

### 4.3. Vahid profil və gediş cədvəli

D 351–395, K 300–301, §8.1–8.3, G 373–385. Aşağıdakı hədlər **sınaq təklifidir**. Onlar qəbul olunmuş məhsul tələbi və ölçülmüş nəticə kimi göstərilmir.

| Profil və ya mərhələ | Çıxış / daxili ölçü və ya vaxt | Sabit şərt və qeydə alınacaq fərq | Faktiki nəticə |
|---|---|---|---|
| V1080 | 1920×1080 / 1920×1080 | 100% piksel, başlanğıc müqayisəsi | yoxlanmayıb |
| V900 | 1920×1080 / 1600×900 | Ox üzrə 83,33%, sahə 69,44%. İlkin cihaz namizədi. | yoxlanmayıb |
| V720 | 1920×1080 / 1280×720 | Ox üzrə 66,67%, sahə 44,44%. Yalnız diaqnostika, V900-ü əvəz etmir. | yoxlanmayıb |
| UI720 | 1280×720 / 1280×720 | Həqiqi 720p çıxış. Əə Ğğ Iı İi Öö Şş Üü Çç, uzun əmr, nişangah, səssiz və rəngsiz baxış | yoxlanmayıb |
| İlk açılış və ilk keçid | Hər profilə təzə proses | Keşin vəziyyəti ayrıca. İlk basış, qəbul, idarə olunan kadr, ən uzun kadr və keçid pəncərəsi | yoxlanmayıb |
| İlk 60 s | 0–15 geniş yol, 15–30 tağ, 30–45 oxçunun çiyni və atış, 45–60 sərkərdəyə dönüş və sıx meydan | G ilə ortaq birinci hissə. Atış yalnız ölçmə marşrutundadır. | yoxlanmayıb |
| Tam 90 s | İlk 60 + 60–75 qarşılıqlı keçid və yol dəyişməsi, 75–90 uzaq öz oxçusuna keçid və kamera dönüşü | İlk 60 və bütün 90 eyni gedişdən ayrıca hesablanır. Erkən qələbə verməyən yerləşmə. | yoxlanmayıb |
| İsinmə və isti təkrarlar | Hər profilə bir isinmə, sonra 3 ayrı 90 s | Profil sırası dəyişdirilir. Hər isti gediş, ortanca və ən pis ayrıca göstərilir. İlk açılış qarışdırılmır. | yoxlanmayıb |
| Tam 360 s | Ayrı qalibsiz gediş | Tam itki və 30 s tək nəzarət yaranmır. Sahib və rəng qalır. Normal qələbə ayrıca gedişdədir. | yoxlanmayıb |
| Yaddaş və istilik | 10 təkrar başlanğıc, təxminən 20 dəqiqə yük, sonra eyni marşrut | Aktiv obyektlər, yerli yaddaş, temperatur, tezlik, kadr və giriş. Qızmış nəticə ayrıca. | yoxlanmayıb |
| İkinci qrafika turu | G profilləri, kölgə 20/35/50 m | Kaskad, tekstura, işıq, toz və parça dəyişir. Birinci turla birləşdirilmir. | yoxlanmayıb |

İlk üç profildə yalnız daxili piksel sayı dəyişir. Əsas G profili üçün 35 m, iki kölgə kaskadı, ortaq 1024 və seçilmiş yaxın 2048 teksturalar, az toz, eyni işıq saxlanılır. Model, klip, kamera bucağı, hamarlama, giriş vaxtı və təsadüf toxumu eynidir. Dinamik ölçü, süni kadr, şaquli sinxronlaşma və kadr limiti bağlıdır. Faktiki ölçü yığımdan oxunur. Tağ kölgəsində silah, çiyin baxışında kiriş və qalxan, döngədə yəhər və dırnaq seçilməlidir. Oyun qaydası söndürülmüş gediş yalnız diaqnostikadır.

| Ölçü | Təklif olunan qəbul və dayanma qaydası | Faktiki nəticə |
|---|---|---|
| Düzgünlük | Təkrarlanan itmiş giriş, səhv əmr, iki ox, yanlış varis, saxta nəzarət və ya ikinci nəticə təhvili saxlayır. | yoxlanmayıb |
| V900 isti | Hər üç gedişdə orta ≥30 FPS, p95 ≤1000/30 ms, p99 ≤50 ms. Hər keçidin əvvəl və sonrakı 1 saniyəsində 50 ms-dən uzun kadr olmamalıdır. | yoxlanmayıb |
| İlk keçid və giriş | 50 ms-dən uzun kadr araşdırılır. İtmiş etibarlı giriş və ya 100 ms-dən uzun keçid kadrı nümayişi saxlayır. 100 ms kadr həddidir. Düymədən ekrana tam gecikmə üçün təsdiqli ayrıca hədd yoxdur. | yoxlanmayıb |
| Yüksək hədəf | Orta ≥60 FPS və p95 ≤1000/60 ms ayrıca göstərilir. 30 FPS qərarını avtomatik əvəz etmir. | yoxlanmayıb |
| Yaddaş | Xəbərdarlıq həddi 2800 MiB ilə cari yerli büdcənin 85%-indən kiçiyidir. Büdcə 3000 MiB olsa hədd 2550 MiB-dir. Daimi artım, büdcə aşımı və donma birlikdədirsə genişlənmə dayanır. | yoxlanmayıb |

Orta FPS = göstərilən kadr sayı / real saniyə. Kadr vaxtlarını kiçikdən böyüyə düz, p95 və p99 üçün 0,95 × N və 0,99 × N sıra nömrələrini yuxarı yuvarlaqlaşdır. Paralel CPU və GPU vaxtlarını toplama. Düymə → qəbul → ilk təsir → ilk görünən kadr vaxtlarını ayrıca saxla. [Microsoft DXGI, Budget və CurrentUsage](https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_4/ns-dxgi1_4-dxgi_query_video_memory_info) üzrə faktiki yerli istifadə və sistemin ayırdığı büdcə yazılır. Eyni sayda təkrarda əvvəl artıq obyektlər, sonra fon, uzaq tekstura, kölgə, şəffaflıq, sonda daxili ölçü araşdırılır.

### 4.4. Ayrı yük pillələri

D 104–140, 369, K §8.2, R13. “Fərdi” sütunu həmin anda tam qərar və dəqiq təmas hesabı olan insan sayıdır. Qarışıq rejimdə də fərdi kimlik itmir. At sütunu plan sayıdır. Görünən insan/at, faktiki fərdi say, həqiqi təmasda olan unikal insan, aktiv hücum, yol və fizika sorğuları ölçüləcək. “—” ölçülməmiş xanadır, sıfır deyil.

| Pillə | İnsan, tərəflər | At planı | Görünən insan/at | Fərdi | Təmasda | Aktiv hücum | Yol / fizika sorğusu | Faktiki nəticə |
|---|---|---:|---|---|---|---|---|---|
| İlkin addım | 0 → 1 | 0 | — | — | — | — | — | yoxlanmayıb |
| M0 | 6+6 | 4 | — | — | — | — | — | yoxlanmayıb |
| M1 | 24+24 | 14 | — | — | — | — | — | yoxlanmayıb |
| Süni 50 | 25+25 | 14 | — | — | — | — | — | yoxlanmayıb |
| Aralıq 96 | 48+48 | 28 | — | — | — | — | — | yoxlanmayıb |
| Süni 100 | 50+50 | 28 | — | — | — | — | — | yoxlanmayıb |
| Aralıq 192 | 96+96 | 56 | — | — | — | — | — | yoxlanmayıb |
| Süni 500 | 250+250 | 140 | — | — | — | — | — | yoxlanmayıb |
| Süni 1000 | 500+500 | 280 | — | — | — | — | — | yoxlanmayıb |
| Süni 1500 | 750+750 | 420 | — | — | — | — | — | yoxlanmayıb |
| Süni 2000 | 1000+1000 | 560 | — | — | — | — | — | yoxlanmayıb |

M0-da hər tərəfə 1 atlı komandan, 3 piyada, 1 piyada oxçu, 1 süvari verilir. M1-də nisbət 1/11/6/6-dır. 50-də hər tərəfə bir piyada artır. 50 və onun qatlarında hər 25 nəfər üçün 7 at, 12 piyada, 6 oxçu və 7 atlı götürülür. Hər tərəfdə atlılardan yalnız biri komandan, qalanları süvaridir. 96 və 192 üçün M1-in iki və dörd nüsxəsində əlavə sərkərdə modelləri sıravi atlı sayılır.

**Təklif olunan sabit müqayisə.** Hər süni pillədə geniş meydan və eyni enli dar qapı, əvvəl atsız, sonra planlı at sayı ilə yoxlanılır. Geniş sınaqda başlanğıc üçün hər insana 4 m², dar sınaqda eyni qapı və eyni sıraya giriş sxemi götürülə bilər. Fiziki həcm imkan vermirsə ölçü yenidən seçilib bütün müqayisələrdə sabitlənir. Aktiv gedişdə hər tərəfdən ən yaxın 6 uyğun döyüşçüyə eyni an hücum niyyəti verilir. Bu, 12 faktiki təmas demək deyil. M0 bu süni məcburiyyətdən ayrıdır.

- **Tam fərdi.** Hər insan ayrıca plan və təmasla işləyir. Hərəkətsiz və aktiv gedişlər ayrıdır.
- **Qarışıq.** İlk 48 yaxın insan dəqiq, qalanlar qrup səviyyəsində izlənir. İdarədəki şəxs, onun təhdidləri, meydan iştirakçıları və uçan oxun mümkün hədəfləri mütləq dəqiqdir. 48 aşılarsa faktiki say yazılır. M0-da 12, M1-də 48 insan fərdi izlənir.
- **Görüntü.** Eyni modellər və animasiya, məhdud AI. Yalnız qrafik yükü göstərir. Sorğu sayı, növbə uzunluğu, uğursuz yol və real təmas ayrıca sayılır.

48 insan üçün 1128 istiqamətsiz cüt və 2256 istiqamətli namizəd var. Bunlar real sorğu sayı deyil. İlk pozulan meyarda yük artımı saxlanır. M0-dan M1-ə və ya 1000 nəfərə performans vədi çıxarılmır.

### 4.5. QA üçün boş qeyd vərəqi

| Paket / qayda / xəritə / klip | Cihaz, sürücü, güc, RAM, VRAM, disk | Profil / keş / təkrar | Kod, başlanğıc, toxum və addımlar | Gözlənti | Faktiki nəticə |
|---|---|---|---|---|---|
| — | — | — | — | — | yoxlanmayıb |

| Gediş kimliyi | İlk 60 / tam 90 / ayrıca 360 | N, real s, orta FPS | p95 / p99 / ən uzun kadr, ms | Keçid ±1 s / ilk giriş | CPU / GPU / AI / fizika / animasiya | Yaddaş, temperatur, tezlik | Faktiki nəticə |
|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | yoxlanmayıb |

| Sınaq / hadisə | Addım / mks / sıra | Əvvəl → sonra | İlk fərq, səbəb və təsir | Xam jurnal / video / nasazlıq | Məsul, düzəliş versiyası, eyni və qonşu təkrar | Faktiki nəticə |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | yoxlanmayıb |

### 4.6. Taktiki fayda və kodların uyğunluğu

**Yalnız əmrli gediş.** Dar keçid sərkərdənin mövqeyindən görünür. Piyadalar “Mövqeyi saxla” ilə yaxınlaşmanı kəsir. Açıq meydanda imkan yarananda süvariyə “İrəlilə” kifayətdir. Oxçuya keçid və atış tələb olunmur.

**Oxçu baxışının faydalı olduğu gediş.** Piyadalar əvvəl mövqeyi saxlayır. Oxçu çiyin səviyyəsindən dost qalxanının atış yolunu tutduğunu və geniş yolun açıq qaldığını görə bilir. Oyunçu sərkərdəyə qayıdıb piyadaları keçiddə saxlaya, geniş yoldakı süvariyə “İrəlilə” verə bilər. Alternativ olaraq təhlükəsiz anda piyadanı irəli çıxarıb atış xəttini aça bilər. Hansı əmrin dəyişdiyi və səbəbi qeyd olunur. Sınaq düzgün cavabı əvvəlcədən oyunçuya demir.

QA üçün ilkin təklif K 549–555 üzrə 5 yeni iştirakçının köməksiz ilk dəqiqəsidir. Üç nəfərə əvvəl keçidli, iki nəfərə əvvəl əmrli gediş verilir. Növbəti qrupda sıra çevrilir. Ən azı 4/5 məqsədi tapıb ilk əmri versin, 3/5 oxçunun gördüyü konkret məlumata əsasən dəyişdirdiyi əmri izah etsin. Könüllü təkrar, ilk səhv və “niyə” cavabı ayrılır. Bunlar dizayn siqnalıdır. İştirakçı müşahidəsi **yoxlanmayıb**.

| Cari cədvəl | Saxlanılan ilkin kodlar · Q 274–360, K §9 | Ayrı dəlil |
|---|---|---|
| M0-01–04, 06–07 | GD-08/09/10/15, WG-13/17, AH-12, AI-11/12/13/19, QA-02/07/08/09/11 | Sərhəd vaxtı, sayğac, bir yekun |
| M0-05 və 13 | WG-05/06/10/13, AH-06/12, AI-08, QA-10, X02, X05 | Qat, kəsişmə və boş at |
| M0-08–10, 15–16 | GD-03/06/07, WG-07, AH-04/05, AI-05, QA-03/05/14 | Komandan, geri dönüş, kamera, gec əmr |
| M0-11/12 və R06 | GD-04/06/07, WG-08/09, AH-05, AI-06/19, QA-03/04, X01, X04 | Ox sahibinin, təmasın və sursatın tək qeydi |
| M0-14 | GD-01/10/15, WG-17, AH-14, AI-12/17, QA-12/13, X06 | Nəticə, təkrar, köhnə hadisənin rəddi |
| §2.4 və keçid | GD-02/11, WG-05/06, AH-01/02/03/06/07/10, AI-01/02/04/08/09/10, QA-06/20, X03 | Gizli cüt, xəbər, yol və növbə |
| §4.1–4.5 | GD-05/12/16, WG-10/11/12/14/15/16, AI-18, QA-01/13/14/15/16/17/23, X07 | İdxal, kadr, fiziki bağlar, dil və hüquq |
| §4.6 | GD-06, WG-07, AH-04, AI-05, QA-18/19 | Əmrin əvvəlki və sonrakı halı, qərarın səbəbi |

Bu əlaqələr ilkin nömrələri dəyişmir və hər koda ayrıca keçid hökmü vermir. AI-13 son an, AH-13 şəxsi yaddaş, X08 isə hüquqla bağlı ayrıca yoxlamadır. Tarixi, anım və kampaniya sınaqları M0-a keçirilməyib.

## 5. Qalan itkilər və açıq asılılıqlar

### 5.1. Audit §3.1 üzrə çıxılmış 12 balın izi

K 83–94 ilkin qiyməti **88/100** göstərir. O1-də itki yoxdur. Aşağıdakı sətirlərin hər biri bir bal itkisinə cavabdır. Sənəd düzəlişi avtomatik bal bərpası və ya işləklik təsdiqi vermir.

| İtki | D-də yer · K-də bənd | Düzəliş və səbəb | Qəbul dəlili və ya açıq asılılıq | Faktiki nəticə |
|---|---|---|---|---|
| O2④ | D 15, 70–84, 112–140, 253–261 · K 84, A.1 | §3.1–3.2 konkret redaktor, paket altversiyası, rəsmi səhifə və iki riskin tətbiq şərtini göstərir. | Sənəd nömrələri məlumdur. Faktiki asılılıq siyahısı, təmiz açılış və idxal lazımdır. | yoxlanmayıb |
| O2⑤ | D 140, 253–261 · K 84, 634, 656 | Unity nümunələri bir istehsalçı xəttidir. Dəqiq 200 000 üçün qüvvədəki §1.1 əsasdır. | §5.2 müqavilə bəndi, tətbiq günü yenilənmə və real maliyyə statusu | yoxlanmayıb |
| O3④ | D 190 · K 85, §5.3, R04 | İki gediş sızmanı təkbaşına müəyyən etmir. Səs, yaddaş və başqa şahid də qərarı izah edə bilər. | §2.4-də gizli sol/sağ, kamera, şahid və faktiki oxunan girişlər | yoxlanmayıb |
| O4② | D 29–64, 409–417 · K 86, A.2–3, R10 | §3.3 mövzuları bir dəfə sayır, RAM və VRAM-ı ayırır. 2/4/4 fərziyyədir. | ±1 və 3⅓ hesabı, eyni keyfiyyətdə cihaz protokolu | yoxlanmayıb |
| O5② | D 247–309, 391, 411–417 · K 87, A.5, R18 | §5.2 illik abunə ilə ömürlük gəlir payını eyni 36 aya gətirir. | Həftəlik saat, maliyyə, saxlama və hüquq xərci | yoxlanmayıb |
| O6④ | D 349–395, 419 · K 88, §4.1, R07 | §3.4-də düzgünlük → cihaz → təkrar idxal → əmək. Yaxşı orta sürət itmiş girişi örtmür. | §4.3-də hər ayrı gediş və eyni keyfiyyət dəlili | yoxlanmayıb |
| O6⑤ | D 333–339, 419 · K 88, §12.1, R12 | §4.2-də klip WG-yə, paket və ölçmə GD-yə, təkrar QA-ya, qərar rəhbərə ayrılıb. | Eyni versiyanın dörd təhvil qeydi | yoxlanmayıb |
| G1⑤ | D 46–84, 220–245, 411–417 · K 89, 660, R10 | §5.3-də daşınan mənbə və yenidən görülən mühərrik işi ayrılır. | Eyni kiçik səhnənin təkrar idxalı, hər işin saatı | yoxlanmayıb |
| G2② | D 102–140, 355–369 · K 90, §8.2, R13 | §4.4 eyni at payını, sıxlığı, hücum niyyətini, fərdi və qarışıq rejimləri sabitləyir. | Faktiki görünən, aktiv, təmas və sorğu sayları | yoxlanmayıb |
| G3② | D 142–165, 325–327 · K 91, 161, R06 | §2.3 ilk vaxtı, tam bərabərlikdə daş → uyğun aktiv blok → bədən sırasını ayırır. | Başlanğıc kəsişməsi, qövs, tək zərər, video və jurnal | yoxlanmayıb |
| G3⑤ | D 335–339, 377–383 · K 91, §7, R01/R02 | §1–2 eyni vaxtı, itki qrupunu, tək buraxılışı və təkrarın kəsildiyi yeri göstərir. | AI və QA-nın eyni nəticəsi, sonra eyni paketin sərhəd sınaqları | yoxlanmayıb |
| G4③ | D 175–218, 347–358 · K 92, 649, R20 | §3.1 Netcode 3.0.0 keçid asılılığı ilə cari siyahıları ayırır. M0 lokal qalır. | Şəbəkəsiz açılış, gələcəkdə faktiki paket ağacı | yoxlanmayıb |

### 5.2. Maliyyə sərhədi və eyni 36 aylıq xərc

**Unity.** [Editor Software Terms, 16.11.2026, §1.1 və §2.2](https://unity.com/legal/editor-terms-of-service/software) üzrə hər istifadə tarixində geriyə son 12 ayın müqavilə göstəricisi götürülür. Oyun üçün digər şərtlər ödənirsə düz **200 000 ABŞ dolları** Personal həddini aşmır. Hədd aşılarkən uyğun ödənişli plana keçmək lazımdır. 25 milyon dollar və yuxarı Enterprise həddidir. [Pro məhsul səhifəsinin təqdimatı və sual-cavabı](https://unity.com/products/unity-pro) sərhədi fərqli ifadə edir. Hesablamada müqavilə əsasdır. Öz məhsulunu hazırlayan hüquqi şəxsin ümumi gəlir və maliyyələşməsi ilə fərdin Unity istifadəsinə bağlı məbləği fərqli hesablana bilər. Üçüncü tərəfə xidmət ayrıca yoxlanır. Unity 6 üzrə şərtlər ödənəndə ayrıca quraşdırma haqqı və royalti yoxdur. Dörd çat avtomatik dörd ödənişli istifadəçi yaratmır.

**Unreal.** [Epic EULA, §3(a), Royalty Addendum §§2–4](https://www.unrealengine.com/eula/unreal) əsasında gəlir payı tətbiq olunan bu oyun üçün redaktor yeri haqqı götürülmür. Məhsulun ömürlük ilk 1 milyon dolları, 10 000 dollardan az ümumi gəlirli təqvim rübləri və uyğun digər istisnalar müqaviləyə görə ayrıca nəzərə alınır. Standart dərəcə 5%, uyğun “Launch Everywhere with Epic Release” dövrü üçün 3,5%-dir. Eyni gəlirin iki dəfə çıxılmaması, əvvəlki dövrün yığılmış gəliri və yayımdan əvvəl buraxılış forması yoxlanır. Mağaza komissiyasını çıxıb xalis qazancı əsas götürmək düzgün olmaz.

**Godot.** [Mühərrikin MIT lisenziyası, “License” və “Third-party components”](https://godotengine.org/license/) üzrə mühərrik üçün abunə və satış payı sıfırdır. Müəllif, lisenziya, üçüncü tərəf bildirişləri və ayrı resurs hüquqları qalır.

**Hesablama qaydası.** Üç mühərrik üçün eyni başlanğıc tarixi, 36 ay, eyni satış və maliyyələşmə qrafiki, faktiki istifadəçi sayı, eyni keyfiyyət və eyni təhvil götürülür. Son 12 aylıq Unity hesabına lazım olan əvvəlki aylar və Epic üçün məhsulun əvvəlki ömürlük gəliri ayrıca daxil edilir. Valyutalar yalnız eyni tarixli sənədləşdirilmiş məzənnə ilə birləşdirilir. Saat və tarif məlum olmayanda cəmi açıq qalır.

| 36 aylıq dəyişən | Unity | Unreal | Godot |
|---|---|---|---|
| İlkin və davamlı əmək | U üzrə əsas saat × rol tarifi | E üzrə əsas saat × rol tarifi | G üzrə əsas saat × rol tarifi |
| Redaktor abunəsi | 36 ayda tələb olunan müqavilə dövrləri üzrə istifadəçi sayı × həmin dövrün plan qiyməti | Bu oyun istifadəsi üçün 0 | 0 |
| Gəlir payı | Unity 6 şərtləri daxilində 0 | Rüblər üzrə uyğun gəlir × tətbiq olunan dərəcə, istisna və kreditlər nəzərə alınır | 0 |
| Saxlama, ötürmə, xidmət | U-nun aylıq faktiki istifadəsi × müvafiq tarif | E-nin aylıq faktiki istifadəsi × tarif | G-nin aylıq faktiki istifadəsi × tarif |
| Təkrar idxal və rədd edilən iş | U üzrə düzəliş və yenidən idxal saatı × tarif | E üzrə eyni iş | G üzrə eyni iş |
| Keçid | U-ya köç olarsa çevirmə saatı və ayrıca nağd xərc | E-yə köç olarsa eyni maddələr | G-yə köç olarsa eyni maddələr |
| Yenidən yoxlama | U üzrə təkrar sınaq və QA saatı × tarif | E üzrə eyni iş | G üzrə eyni iş |
| Bir dəfəlik vasitə və hüquq | U üçün təsdiqlənmiş alınma və istifadə haqqı | E üçün ayrıca | G üçün ayrıca |
| Faktiki üçillik məbləğ | Açıq | Açıq | Açıq |

Hər mühərrikin cəmi həmin sütunun ilk səkkiz sətrinin cəmidir. Hər iş saatı yalnız bir sətrə düşür. İllik müqavilə aylıq hissələrlə ödənirsə illik məbləğ ikinci dəfə əlavə olunmur. Birbaşa başlanğıcda keçid sətri 0, sonradan keçiddə yalnız əlavə köç işidir. Hər iki ssenaridə artıq görülmüş ortaq iş yalnız bir dəfə sayılır.

**GD-nin həftəlik əmək və xərc vərəqi.** Bu tur üçün əlavə alış limiti **0 AZN**, Meshy **0 kredit**. Heç bir sifariş və ya xidmət aktivləşdirilməyib. Boş məbləğlər gələcək qiymətin sıfır olması demək deyil.

| GD işi | Plan iş saatı | Faktiki iş saatı | Təkrar iş saatı | Saatlıq tarif | Bir dəfəlik xərc | Aylıq xidmət | Faktiki nəticə |
|---|---|---|---|---|---|---|---|
| Qayda təhvili və inteqrasiya | — | — | — | — | — | — | yoxlanmayıb |
| Windows yığımı və açılış | — | — | — | — | — | — | yoxlanmayıb |
| Model, klip, material və təkrar idxal | — | — | — | — | — | — | yoxlanmayıb |
| Cihaz ölçməsi, düzəliş və QA təkrarı | — | — | — | — | — | — | yoxlanmayıb |
| Şərti alternativə keçid | — | — | — | — | — | — | yoxlanmayıb |

### 5.3. Köçürülə bilən və yenidən qurulacaq hissələr

| Saxlanacaq mənbə | Yeni mühərrikdə yenidən iş | Qəbul sübutu |
|---|---|---|
| Qərar cədvəlləri, sabit kimliklər, giriş vaxtları, gözlənilən hadisələr | İdarəçi, giriş, saat, yaddaş və fizika əlaqələri. C# modullarının başqa mühərrikdə avtomatik işləməsi nəzərdə tutulmur. | Eyni M0-01–16, xüsusilə 12 və 15 |
| Hüququ uyğun mənbə modelləri, 1 m etalon, kliplər, sümük və təmas siyahısı | Skelet uyğunlaşdırması, animasiya qrafı, yəhər, əl, ayaq, silah və toqquşma həcmləri | İki idxal və yandan ölçmə |
| Əsas səth xəritələri, kanal mənası, işıq nümunələri | URP materialı, başqa mühərrikin səth proqramı, kölgə və görüntü sazlamaları | X07 və eyni baxışlar |
| Yol hədləri, meydan həndəsəsi, kamera marşrutu | Yol səthi, növbə, kamera maneəsi, redaktor səhnəsi, PC paketi və ölçmə vasitələri | Eyni darvaza, girişlər, profil və saat cədvəli |

### 5.4. Yekun vəziyyət və növbəti təhvil

- **R01 · P0.** R01a və R01b yazılı təsdiqlənib. §1.3 üzrə GD gözləntiləri hazırdır. AI və QA ilə müstəqil tutuşdurma qalır.
- **R02 · P0.** Varis yeni əmrlər verə bilir. §1.4–1.5 və §2.2 idarə, sursat, kamera və səlahiyyəti ayırır. Eyni andakı əl seçimi üçün ² qeydi işçi təklifdir.
- **R06 · P1.** İlk etibarlı təmas qaydası §2.3-dədir. Bərabər təmas sırası və faktiki klip dəlili gözlənilir.
- **R10 · P1.** Redaktor və paket namizədləri §3-dədir. Faktiki kilid, hədəf cihaz, təkrar idxal və əmək ölçülməyib.
- **R12 · P1.** §4.2-də material çevirməsi GD-yə, mənbə və klip WG-yə ayrılıb. Ölçülmüş etalon və iki idxal gözlənilir.
- **R18 · P1.** §5.2-də 36 aylıq dəyişənlər ayrılıb. Mövcud saat, tarif, maliyyə və xərc tavanını rəhbər müəyyənləşdirməlidir.
- **Qalan asılılıqlar.** R03–R05 üçün taktiki fayda, müşahidə və yol, R07–R08 üçün eyni cihaz ölçməsi, R11 üçün hüquq siyahısı, R13 üçün ayrıca yük, R19 üçün yaddaş təkrarı və R20 üçün gələcək şəbəkə qərarı qalır. Bu sənəddən heç bir sınağın keçdiyi nəticəsi çıxmır.
- **Növbəti tutuşdurma.** Critic & QA üçün §1.3–1.5 əsas nəticə cədvəlləri, §2.2 şərti jurnal və §4.5 boş icra vərəqi ayrılıb. AI üçün §2.4, WG üçün §4.2 ortaq müqayisə nöqtələridir. Heç bir agentə mesaj göndərilməyib.
