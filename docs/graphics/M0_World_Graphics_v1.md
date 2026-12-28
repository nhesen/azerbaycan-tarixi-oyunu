# M0 “Qala qapısı” · Məkan, idarəetmə və vizual qəbul

**World & Graphics · 29 dekabr 2026 · Ortaq işçi variant M0-v1 · Məkan WG-M0-01 v1**

[Məkan və iki yol](#bolme-1) · [16 halın 42 variantı](#bolme-2) · [Ekran və hərəkət](#bolme-3) · [İdxal və X07](#bolme-4) · [4 GB sınağı](#bolme-5) · [Resurs və xərc](#bolme-6) · [Tarixi dəlillər](#bolme-7) · [Audit düzəlişləri](#bolme-8)

**İlk təhvil.** GD (Game Developer) və AI (AI & History) eyni məkan üçün C1–C5 cədvəllərindən başlasın. C6–C8 hadisələrin gözlənilən nəticəsini və ekranda necə görünməsini göstərir. Bütün koordinatlar və ölçü hədləri bədii maket üçün təklifdir. Bakı küçəsi ölçülməyib. Sınaq səhnəsi, model, kod və paket hazırlanmayıb. İcra dəlili tələb edən bütün faktiki nəticələr “yoxlanmayıb” statusundadır.

| Sərhəd | Bu sənəddə tətbiqi |
|---|---|
| Sahibin təsdiqi | **R01a** — A 330-dan fasiləsiz təkdirsə və 360-da rəqib yoxdursa A qalibdir. **R01b** — tam itkidə dərhal sağ tərəf qalibdir, ikiqat tam itkidə qalib yoxdur. **R02** — sağ əsgər komandanlığı alır, yeni əmrlər mümkündür. Sərkərdənin itkisi təkbaşına məğlubiyyət yaratmır. |
| M0-v1 | Aşağıdakı vaxt, eyni an, varis nömrəsi, atış, nəzarət və idarəçi qaydaları müqayisə üçün işçi variantdır. Rəhbərin ayrıca təsdiqlədiyi üç qərar yuxarıdadır. |
| WG təklifi | Koordinatlar, hərəkət zərfi, kamera, nişanlar, ölçü toleransları, qənaət və yoxlama üsulu dəyişdirilə bilər. Dəyişəndə bütün əlaqəli cədvəllərin versiyası birlikdə artırılır. |
| Əhatə | M0 yerli kompüter rəqibi ilə 6-ya 6, 12 insan və 4 atdır. Hər piyada oxçu 8 oxla başlayır. M1 ayrıca 48 insan və 14 at yüküdür. P0–P3 risk prioritetləridir. |
| Xərc | Əlavə alış 0 AZN, aylıq yeni xidmət 0 AZN, Meshy 0 kredit. Əmək və təkrar saatları açıqdır. |

<a id="bolme-1"></a>

## 1. Bir qapı, iki marşrut

### C1 · Koordinatlar və həndəsə

Başlanğıc O = (0, 0, 0) qapının ortasında, döşəmədədir. Ölçü metrdir. +X sağa, şərqə, +Y A-dan B-yə, şimala, +Z yuxarıdır. Bunlar yerli istiqamətlərdir. Cədvəldə onluq ayırıcı nöqtə, koordinat ayırıcı vergüldür. İki koordinatla göstərilən mövqe L0 səthindədir. Düzbucaqlıların hədləri daxildir. Nəzarətdə sərhəd daxil, fiziki maneədə səthə toxunma təmas sayılır. Hərəkətdə aşağıdakı yan ehtiyatlar əlavə qorunur.

| Kod | Plan, X və Y | Hündürlük və qat | İstifadə |
|---|---|---|---|
| S0 | X [−8,20], Y [−26,30] | L0, Z=0 | Hərəkət döşəməsi. Maneələr çıxılır. Kənar xətt görünən sınaq sərhədidir, alternativ yol deyil |
| Q1 | X [−1.60,1.60], Y [−1,1] | L0. Altı boş, yuxarı örtük Z [3.40,4.50] | 3.20 m en, 2 m dərinlik. M0-da altı düz örtük, tağ bəzəyi yoxdur |
| D1, D2 | X [−8,−1.60] və [1.60,8], hər ikisi Y [−1,1] | Z [0,4.50] | Qapının iki yan divarı. Sol kənardan yan keçid yoxdur. Sağ ucun küncləri (8,−1) və (8,1) |
| D3 | X [−3,−0.75], Y [−6,−5] | Z [0,1.85] | Qısa divar. Daxili künc K=(−0.75,−5). Ox və kamera üçün ayrıca maneə |
| P1 | (0,−13) → (0,−7) → (0,−4) → (0,−2) → O → (0,3) → (0,6) | L0 | Piyada üçün mərkəz xətti. D3 yanında və oxçu arxada olanda növbə ilə açılır. Üçlü sıra yalnız düzəlmə sahəsindən sonra |
| G1 | X [8,20], Y [−22,23]. A üçün (14,−15) → (14,4), B üçün (14,21) → (14,14) | L0 | Enli yol. Hər istiqamət üçün nümunə mərkəz xəttidir. İki dəstə eyni xətti eyni vaxtda tuta bilməz |
| G2-A | Mərkəz (9,4), radius 5. (14,4) → (9,9), sonra (4,9) | L0 | Saat əqrəbinin əksinə dörddəbir dairə, çıxış qərbə |
| G2-B | Mərkəz (9,14), radius 5. (14,14) → (9,9), sonra (4,9) | L0 | Saat əqrəbi ilə dörddəbir dairə. Ortaq çıxışda qarşılıqlı sıxlığı yoxla |
| F0 | X [−5,5], Y [5,13], mərkəz (0,9) | Yalnız L0. Kökün dayandığı qat tələb olunur. Ayırma üçün Z [−0.10,0.10] proyeksiya zolağı | 10 × 8 m meydan. Xətt daxildir. Bayraq (0,9) M0-da toqquşmasız məqsəd nişanıdır |
| L1 | X [−2,2], Y [7,11] | Üst döşəmə Z=4.00, ayrı qat | Yalnız M0-05/X02 üçün ayrıca quruluş. Sınaq şəxsi yuxarıda başlayır. L0-a yol əlaqəsi və nəzarət payı yoxdur |

### C2 · Başlanğıc heyəti və sıra

| Nömrə | Rol | A, baxış +Y | B, baxış −Y | Fiziki istinad |
|---|---|---|---|---|
| 01 | Atlı sərkərdə | (−4,−18), A-at1 | (−4,25), B-at1 | Sürücü oturacağı |
| 02 | Piyada | (−1,−13) | (1,20) | Gövdə kökü |
| 03 | Piyada | (0,−13) | (0,20) | Gövdə kökü |
| 04 | Piyada | (1,−13) | (−1,20) | Gövdə kökü |
| 05 | Piyada oxçu | (2,−16) | (−2,22) | Gövdə kökü, hərəsində 8 ox |
| 06 | Süvari | (14,−15), A-at2 | (14,21), B-at2 | Sürücü oturacağı |

01–06 tərəfdaxili dəyişməz nömrələrdir. Başlanğıcda F0 boş, əvvəlki sahibi B-dir. A01 idarə olunur, B01 yerli rəqibin komandiridir. Hər bölük “Mövqeyi saxla” vəziyyətindədir. At mərkəzi ilə sürücünün yəhər nöqtəsi bu nümunədə üfüqi müstəvidə üst-üstə düşür. Hesabı sürücünün nöqtəsi müəyyən edir. Hərəkət edərkən təsadüfi vizual yırğalanma sərhədi dəyişməməlidir.

**Sıra.** A02–04 üçün Q1 qarşısında düzəlmə mərkəzləri (−1,−2), (0,−2), (1,−2), çıxışda (−1,3), (0,3), (1,3). B eyni xətləri tərs istiqamətdə istifadə edir. D3 yanından üç nəfərin eyni anda düz keçməsi fərz edilmir. Həmin kəsikdə mərkəzləri əvvəlcə X=0.10 və 1.10 olan iki sütuna yığmaq, üçüncü şəxsi növbədə saxlamaq təklif olunur. A05 atış nöqtəsindədirsə hərəkətçi onun tutduğu sahəni də çıxır. D3-dən sonra genişlənmə bitmədən Q1-ə üçlü giriş açılmır. C3 sınağı ayrıca sabit düzülüşdən başlayır. C2 başlanğıcı ilə sonrakı piyada düzülüşünü qarışdırma. A01 geniş yola çıxmaq üçün öz sırasının arxasından (−4,−21) → (14,−21) → (14,−15) istiqamətində hərəkət edə bilər. 06 irəliləyənədək aralıq saxlayır. Bu istinad nöqtələri arasında kəskin dönmə əvəzinə C4 radiusu saxlanılır.

### C3 · Eyni hədəfə iki atış və bir divar sınağı

Mövqelər C2-yə sınaq üçün dəyişiklikdir. B03 hədəf nöqtəsi T=(0,4,1.45), A03 qalxanının ön üzü Y=−4, X [−0.45,0.45], Z [0.45,1.75]. A02 və A04 bu sınaqda (−4,−3) və (4,−3) mövqelərində saxlanır. Başqa heç kəs xətti kəsmir. Oxçunun gövdəsinə görə çıxışın şərti fərqi (+0.15,+0.60,+1.45) m-dir. Yay eni və kiriş animasiyası ayrıca yoxlanır.

| Hal | A05 kökü → ox çıxışı | Kamera üçün sınaq nöqtəsi | Gözlənilən fiziki nəticə | Faktiki nəticə |
|---|---|---|---|---|
| C3-Q · Bağlı | (−0.15,−8.60) → (0,−8,1.45) | (0.40,−10,2.45) | X=0. Y=−4-də qalxan oxu kəsir. Nişangahda çarpaz işarə | yoxlanmayıb |
| C3-A · Açıq | (1.05,−8.60) → (1.20,−8,1.45) | (1.60,−10,2.45) | Y=−4-də X=0.80. Qalxanın kənarına 0.35 m qalır, ox Q1-dən T-yə yönəlir | yoxlanmayıb |
| C3-D · Divar | (−1.95,−8.60) → (−1.80,−8,1.45) | (−1.25,−10,2.65) | Y=−6-da X=−1.50. Ox D3-ə dəyir. C3-A-ya keçəndə açılır | yoxlanmayıb |

**Hesabın sərhədi.** Təkrar edilə bilən sınaq əyrisində u=(Y+8)/12, X=X₀(1−u), Z=1.45+0.60u(1−u), 0≤u≤1 götürülüb. Qalxanda Z≈1.583 m, D3-də Z≈1.533 m-dir. Açıq variantda Q1 boyunca X=0.50…0.30. Kamera–T düz xətti C3-Q-da qalxanın üstündə Z≈2.02 m, C3-D-də divarın ön kənarında Z≈2.31 m-dir. Kamera hədəfi görə bilər. Bu əyri fizika qanunu və ya hazır atış nəticəsi deyil. GD faktiki başlanğıc sürəti, uçuş yolu, oxun qalınlığı və ilk təması verməlidir. Həqiqi yol fərqlənərsə, eyni maneə sınağı üçün hədəf və ya duruş yenidən tənzimlənir. Dost qalxanına zərər qaydası burada seçilmir.

**Oxçunun əlavə məlumatı üçün nəzarət cütü.** Bu ayrıca duruşda A01 (−5.80,−3,2.60) göz nöqtəsindən, A05 isə C3-Q mövqeyində (−0.15,−8.60,1.65) göz nöqtəsindən G1-də (14,2,1.50) nöqtəsinə baxır. Baxış bucağı hədəfi əhatə edir. Y=−1-də A01 üçün X=2.12 olur və D2 xətti bağlayır. A05 üçün X≈10.00 olur və şüa D2-nin sağından keçir. D3 yanında da A05-in şüası X>0 tərəfindədir. Bir gedişdə bu nöqtədə B06, digərində boş yol göstərilir. A05 həmin görmə sahəsini müşahidə etmədən rəqibin yeri barədə xəbər yaranmır. Boş görünən kəsik bütün marşrutun təhlükəsizliyinə təminat vermir. Kamera ilə oynama bu məlumatı açmamalıdır.

### C4 · Keçid tutumu və təhlükəsiz boşluq

Düz sıranın tələbi **nB + (n−1)G + 2K**. B çiyin və avadanlıqla birlikdə hərəkət enidir, G iki insan arasındakı boşluq, K hər divarla aradakı ehtiyatdır. W bütün kəsiklərin ən dar **faydalı** enidir. Aşağı hədd divar çıxıntıları və qeyri-müəyyənlik çıxıldıqdan sonra qalır. Eyni ehtiyatı həm K-də, həm W-də iki dəfə çıxma.

| Sıra | B=0.80, G=0.20, K=0.15 hesabı | W=3.20 qalığı | W aşağı=3.10 qalığı | W aşağı=3.09 qalığı | Faktiki nəticə |
|---|---|---:|---:|---:|---|
| 2 | 1.60+0.20+0.30=2.10 | +1.10 | +1.00 | +0.99 | yoxlanmayıb |
| 3 | 2.40+0.40+0.30=3.10 | +0.10 | 0.00 | −0.01 | yoxlanmayıb |
| 4 | 3.20+0.60+0.30=4.10 | −0.90 | −1.00 | −1.01 | yoxlanmayıb |

**Ən pis hal.** Hər iki divarın mümkün çıxıntısı 0.05 m götürülsə, W aşağı=3.20−2×0.05=3.10 m. Nəzəri bərabərlikdə üçüncü adam sığır, hərəkət üçün sərbəst qalıq sıfırdır. B maksimum 0.82, G maksimum 0.20, K maksimum 0.15 götürülsə, 2/3/4 üçün tələb müvafiq olaraq 2.14/3.16/4.18 m olur. 3.10−3.16=−0.06 m. Bu halda iki nəfər keçir, üçüncü gözləyir. **WG ehtiyat təklifi** real hərəkətdə bərabərlikdə də iki sütuna enmək, üç sütunu yalnız bütün kəsiklərdə W aşağı ≥ 3.16+0.02=3.18 m, çıxış sərbəst və sıra düz olduqda qaytarmaqdır. 0.02 m yerli sabitləşmə payıdır. Bu siyasətlə nominal 3.20 keçər, 10 sm itki 2+1-ə endirər. Ölçü qeyri-müəyyəndirsə tutum təsdiqlənmir.

| Ayrı bədən və hərəkət sınağı | Şərti maksimal ölçü və ehtiyat | Qərar üçün yoxlama | Faktiki nəticə |
|---|---|---|---|
| Baş | Minici başlığı ilə 3.05 m + 0.20 m şaquli | Örtüyün ən aşağı nöqtəsi ≥3.25 m. Mərkəzlə yanaşı yana sürüşmüş baş da ölçülür | yoxlanmayıb |
| Çiyin | Piyada 0.82 m, atlı 1.00 m. Hər yanda 0.15 m | Tək keçid üçün müvafiq 1.12 və 1.30 m. Qalxan çıxırsa həqiqi zərf böyüyür | yoxlanmayıb |
| Üzəngi | Xaricdən xaricə 1.20 m, hər yanda 0.20 m | Eni ≥1.60 m, ayaq və qayış çıxıntısı daxil | yoxlanmayıb |
| Yəhər | En 0.95 m + 2×0.15, oturacaq Z=1.60 | ≥1.25 m en. Yük və oturuşu baş ölçüsünə ikinci dəfə əlavə etmə | yoxlanmayıb |
| At və dönmə | Plan üzrə uzunluq 2.60, en 1.20 m. Yavaş radius 3, sınaq sürətində 5, sürətli 7 m | R=5 üçün xarici künc radiusu √(5.60²+1.30²)+0.20≈5.95 m, iç tərəfdə 5−0.60−0.20=4.20 m. G2-də sürətli 7 m tələbi varsa yavaşıt və ya başqa yol seç. Giriş və çıxışda da bütün gövdəni yoxla | yoxlanmayıb |
| Yay və divar | Gərilən yayın ucundan divara ≥0.10 m, kiriş və barmaqlardan ≥0.08 m | Hər hərəkət anında ən yaxın məsafə. Oxun çıxışındakı ilkin kəsişmə ayrıca maneədir | yoxlanmayıb |

**Boş atın Q1-də təsiri.** Mərkəzi O, istiqaməti +Y, eni 1.20 m olan şərti boş at kəsiyi ortadan tutsa, hər yanda (3.20−1.20)/2=1.00 m qalır. 0.82+2×0.15=1.12 m tələb edən tək piyada bu iki ayrı boşluğu birləşdirə bilməz. Növbə və ya G1 seçilir. Atın meydan payı bu hesabdan asılı olmayaraq sıfırdır.

### C5 · GD ilə AI arasında səth və hadisə məlumatı

| Qat | Giriş və çıxış | Qadağan olunan səhv nəticə |
|---|---|---|
| Səth | Məkan versiyası, qat, sərhəd, hündürlük, maililik, döşəmə növü, bağlı qonşu səthlər | Üst keçiddəki adamı L0-a salmaq |
| Fiziki maneə | Obyekt nömrəsi, sabit və ya hərəkətli həcm, açılma vəziyyəti, Q1-də hər hündürlük üçün aşağı en həddi | Görünən fasadı bütöv maneə kimi götürüb tağı bağlamaq |
| Piyada yolu | Zərf, sıra tutumu, istiqamət, yana keçmə, çıxış sahəsi, gözləyən sıra və vaxt | Bir nəfərin qismən yolunu bütün dəstənin gəlişi saymaq |
| At yolu | Dönmə radiusu, sürət, baş və üzəngi boşluğu, boş atın cismi, çıxışda növbə | Boş atı yolu tutduğuna görə meydan iştirakçısı saymaq |
| Göz və xəbər | Göz nöqtəsi, istiqamət, maneə, şahid, vaxt, son görünmüş mövqe | Kamera qalxanda və ya gizli rəqib marşrutu dəyişəndə şahidsiz xəbər yaratmaq |
| Ox və təmas | Real yay çıxışı, zamanlı yol parçaları, başlanğıc kəsişməsi, ilk etibarlı dəymə | Nişangah görünür deyə oxu divardan keçirmək |
| Kamera | Seçilmiş insan, çiyin və baxış nöqtəsi. Aradakı divarda məsafəni qısalt, maneəni kəsib keçmə | Kameranın hərəkəti ilə komandanı, düzülüşü və ya atı dəyişmək |
| Nəzarət | Tərəf, şəxs, hərəkət boyunca giriş/çıxış vaxtı, uyğunluq, kök və ya sürücü proyeksiyası, qat | Bayraq parçası, dırnaq və ya kamera ilə meydanın sahibini təyin etmək |

**Yol cavabı.** Döyüş, komanda, bölük, əmr versiyası, sorğu, məkan və səth versiyası, profil, başlanğıc, tam son nöqtə, keçilə bilən sıra sayı və səbəb birlikdə verilir. Səbəblər “en çatmır”, “dönüş dar”, “çıxış dolu”, “qarşı axın”, “boş at”, “qismən yol”, “əmrlə dayanıb” kimi ayrılır. Maneə çıxdıqda yeni keçid versiyası və “çıxış sərbəstdir” siqnalı gedir. Tam yol təsdiqi olmayan cavabda son keçilən nöqtəni göstər, hədəfə çatma yazma. Yalnız qüvvədəki “İrəlilə” üçün yenidən hesablanır. Arada “Mövqeyi saxla” gəlibsə köhnə cavab yeritmir. X03 üçün 10.0/10.1 şərti yol dəyərinin növbələşməsində cari yol saxlanılsın, həqiqi bağlanmada dərhal yenidən qiymətləndirilsin. Eyni anda qarşılıqlı tələb varsa əvvəl gözləmə vaxtı, bərabərlikdə sabit sıra, növbəti buraxılışda qarşı istiqamət yoxlanılsın. Rəqib planına yalnız müşahidə edilmiş səbəb açılsın.

**İki ayrı qərar.** Birinci gedişdə dar girişdə qarşı tərəf görünür və sağ yol sərkərdənin açıq baxış sahəsindədir. Piyadaya “Mövqeyi saxla”, süvariyə geniş yoldan “İrəlilə” kifayət edir. İkinci gedişdə piyadanı saxlayan sərkərdə A05-ə keçir. Qalxan düz atışı bağlayır, sağda geniş yol boş görünür. Sərkərdəyə qayıdıb piyadanın əmrini saxlayır, A06-nı gözləmədən irəliləməyə keçirir. Alternativ müşahidədə sağ tərəf doludursa A06-nı saxlayıb piyada çıxışını seçə bilər. Təkcə görünən dəlil dəyişir. Ox buraxmaq hər iki gedişdə könüllüdür.

<a id="bolme-2"></a>

## 2. Bir döyüş saatı və ortaq nəticə cədvəli

### C6 · Eyni anda hansı məlumat əsasdır?

1. Bir sabit addımın müddəti **Δ** saniyədir. Konkret tezlik GD tərəfindən qeydə alınacaq. Hadisələr həqiqi simulyasiya anına görə sıralanır. Addım daxilində ayrıca vaxtı olan giriş və çıxış bir an kimi birləşdirilmir. Bərabər vaxtda bütün hərəkət və etibarlı təmaslar toplanır.
2. Zərbələr əvvəlki vəziyyətdən birlikdə hesablanır. İtkilər birlikdə tətbiq olunur. Yalnız əvvəlki komandir itirilibsə həmin tərəfin sağ, döyüşə qadir ən kiçik nömrəsi onu əvəz edir. Eyni ana düşən bütün itkilər çıxıldıqdan sonra varis bir dəfə seçilir. Boş tərəfə varis yoxdur.
3. Komandanlıq, idarəçi və kamera ayrılır. Sağ idarə olunan şəxs qalır. İtirilibsə sağ komandir seçilir. Növbəti buraxılışın etibarlılığı yoxlanır. Eyni andakı itki və ya ləğv buraxılmamış oxu dayandırır. Adi təhvil əvvəlcədən verilmiş etibarlı buraxılışı təkbaşına pozmur. Sonra meydan iştirakçıları yenilənir.
4. Qat və insan uyğun gəlirsə xətt daxil sayılır. Eyni tərəf vaxt boşluğu olmadan bir-birini əvəz edəndə sayğac davam edir. Meydan boşalırsa və ya iki tərəf birgədirsə sıfırlanır. Yeni tək sahib sıfırdan başlayır. Keçidin ara vaxtı 30 saniyə tamamlanması ilə toqquşarsa da əvvəl iştirak yenilənir.
5. **Hökm sırası** — ikiqat tam itki, birtərəfli tam itki, davam edən tək nəzarətin 30 saniyəsi, sonra 360 saniyə. Bir yekun və ən çox bir bölgə dəyişikliyi. Qalib yoxdursa sahib və rəng qalır. Qalib əvvəlki sahibdirsə yeni sahiblik yazısı yoxdur. Bitmiş döyüşə gələn sonrakı hadisələr rədd edilir.
6. Giriş, hazırlıq, açıq fasilə və yerli oyunda fokus itkisi döyüş vaxtını və nəzarət sayğacını saxlayır. Real vaxt davam edir. Seçim, kamera və adi keçid döyüşü saxlamır. Geri dönəndə köhnə düymə basışı təkrarlanmır.

**Hadisə qeydi üçün minimum sahələr.** Döyüş nömrəsi, simulyasiya vaxtı və addım daxilində an, real vaxt, giriş və hadisə nömrəsi, keçiddən əvvəl və sonra idarəçi, komandir, kamera hədəfi, at və sürücü, bölük, əmr versiyası, itki siyahısı, ox sahibi və sursat, L0 iştirakçıları, tək nəzarətin başlanğıcı, sıfırlama səbəbi, yekun səbəbi, əvvəlki və yeni sahib. Hər yeni əmr cari komandirin nömrəsi və səlahiyyət dövrü ilə yoxlanır. Ölən komandirin qüvvəyə minmiş əmri alıcıda qalır. Həmin şəxsdən sonradan gələn yeni əmr qəbul edilmir.

### C7 · M0-01–M0-16 üçün müqayisə

Hər sətir ayrıca başlanır. A və B işarələri tərəfdir. Başqa qeyd yoxdursa hər iki tərəfdə sağ adam var, meydan boşdur, bölgə B-dədir. **S** “Mövqeyi saxla”, **İ** “İrəlilə”, **son** yeni döyüş əmrlərinin bağlandığı yekundur. “Ox” sütununda qalan sursat / həmin atışdan yaranmış ox sayı göstərilir. Uçuş davam edirsə ayrıca yazılıb. “—” həmin hala aid olmayan sahədir. Aşağıdakılar kağız üzərində gözləntilərdir. Hər variantın faktiki nəticəsi ayrıca saxlanır.

#### C7a · Vaxt, sərhəd və yekun

| Kod | Giriş və sıra | Nəzarət vaxtı | Gözlənilən hökm və səbəb | İdarə | Əmr | Ox | Bölgə | Faktiki nəticə |
|---|---|---|---|---|---|---|---|---|
| M0-01 | 100 A tək → 129 B daxil → 135 B çıxır → 165 | 129-da 29→0, 135-də 0, 165-də 30 | A, fasiləsiz 30 | A01→— | S→son | — | B→A bir dəfə | yoxlanmayıb |
| M0-02a | 329 A tək → 359 | 30 | A 359-da. 360-a davam etmir | A01→— | S→son | — | B→A | yoxlanmayıb |
| M0-02b | 330 A tək → 360 rəqib yoxdur | 30 | A 360-da, R01a vaxtdan öndə | A01→— | S→son | — | B→A | yoxlanmayıb |
| M0-02c | 331 A tək → 360 | 29 | Qalibsiz, 361 yoxdur | A01→— | S→son | — | B qalır | yoxlanmayıb |
| M0-03a | 330 A → B 360−Δ-də daxil olub qalır | 30−Δ→0 | 360-da qalibsiz, birgə iştirak | A01→— | S→son | — | B qalır | yoxlanmayıb |
| M0-03b | 330 A → 360 B xəttə çatır → iştirak → hökm | 30 həddində 0 | Qalibsiz, həmin anda tək nəzarət pozulur | A01→— | S→son | — | B qalır | yoxlanmayıb |
| M0-03c | 330 A → 360 yekun → 360+Δ giriş niyyəti | 30 | A 360-da. Gec hadisə icra edilmir | A01→— | S→son | — | B→A | yoxlanmayıb |
| M0-04a | 100 A02 → 115 eyni anda A02 çıxır, A03 girir | 15 davam edir | Qalarsa A 130-da, boşluq yoxdur | A01 | S | — | 130-da B→A | yoxlanmayıb |
| M0-04b | 115 A02 çıxır → 115+Δ A03 girir | 15→0, yenidən 0 | Qalarsa A 145+Δ-də | A01 | S | — | həmin anda B→A | yoxlanmayıb |
| M0-04c | 115 A02 çıxır → meydan boş qalır | 15→0 | Digər hadisə yoxdursa 360-da qalibsiz | A01→— | S→son | — | B qalır | yoxlanmayıb |
| M0-05a | Boş A-at2 (0,9), L0, sürücü yoxdur | 0 | İnsan sayılmır | A01 | S | — | B qalır | yoxlanmayıb |
| M0-05b | Qadir yaralı A02 (0,9), L0 | 0→30 | Tək qalarsa giriş+30-da A, vaxt yetərsə | A01 | S | — | Qələbədə B→A | yoxlanmayıb |
| M0-05c | Sıradan çıxmış A03 (0,9) | 0 | Aktiv insan deyil | A01 | S | — | B qalır | yoxlanmayıb |
| M0-05d | A05 (0,9,4), L1 | 0 | Aşağı meydanda iştirak yoxdur | A01 | S | — | B qalır | yoxlanmayıb |
| M0-05e | A tək → B06 t₁-də girir → t₂-də çıxır, hər ikisi iki müşahidə arasındadır | t₁-də 0, t₂-də A yenidən 0 | Erkən yekun yoxdursa A yalnız t₂+30-da, vaxt yetərsə | A01 | S | — | Dərhal dəyişmir | yoxlanmayıb |
| M0-06a | 120 A02 tək → 150 B-nin son adamı itir → hökm | 30 həddinə çatır | A 150-də, səbəb R01b tam itki. İkinci qalib yazılmır | A01→— | S→son | — | B→A bir dəfə | yoxlanmayıb |
| M0-06b | 120 A tək → 150 hər iki son adam itir | iştirak 0 | İkiqat tam itki, qalib yoxdur | son adam→— | son | — | B qalır | yoxlanmayıb |
| M0-07a | 129 açıq fasilə → 5 real s → davam | Döyüş 129, pay 29, real 134 | A döyüş 130, real 135 | A01 | S, giriş təkrarsız | — | Yekunda B→A | yoxlanmayıb |
| M0-07b | 129 fokus itir → 5 real s → qayıdır | Döyüş 129, pay 29, real 134 | A döyüş 130, real 135 | A01 | S, giriş təkrarsız | — | Yekunda B→A | yoxlanmayıb |
| M0-07c | 129 adi seçim → 5 real s niyyəti | 29→30, yalnız 1 s keçir | A döyüş və real 130-da. Real 134-də yekun artıq sabitdir | A01 və ya qəbul edilibsə A05→— | S→son | — | B→A | yoxlanmayıb |

M0-04b və 04c də 100-də A02-nin tək nəzarətindən, M0-07 variantları 100-də A-nın tək nəzarətindən başlayır. M0-05a və 13b-də boş at ayrıca maneə kimi qurulur, sürücüsü meydanda iştirak etmir. M0-07-də başlanğıca qədər real və döyüş vaxtları eyni götürülür. M0-05e-də iki kənar nümunə girişin baş verdiyini göstərməyə bilər. **Kəsişmə üçün konkret yol** (−5.30,5.50) → (−4.50,4.70) olsun. Giriş addımın 0.375, çıxış 0.625 hissəsindədir. Kənar nöqtələrin heç biri içəridə deyil. Eyni həndəsəni sürət həddini pozmadan iki müşahidə aralığında və ya miqyaslanmış künc addımında təkrarla. Sürücünün yerə proyeksiyası əsasdır. Düz xətt olmayan hərəkətdə real ara parçaları yoxlanmalıdır.

#### C7b · İdarəetmə, komandanlıq, ox və yenidən başlama

| Kod | Giriş və sıra | Nəzarət vaxtı | Gözlənilən nəticə və səbəb | İdarə / komandir | Əmr | Ox | Bölgə | Faktiki nəticə |
|---|---|---|---|---|---|---|---|---|
| M0-08a | A01→A05 sorğusu → A05 itkisi → qəbul yoxlaması | 0 | Keçid rədd, sağ adam qalır | A01 / A01 | S | 8/0 | B | yoxlanmayıb |
| M0-08b | A05 → yaralı, qadir A01-ə qayıt | 0 | Mövcud yaralı komandirə keçir | A01 / A01 | S | 8/0 | B | yoxlanmayıb |
| M0-08c | A05 → fiziki yolu bağlı A01 | 0 | Yol bağlılığı idarəni bloklamır | A01 / A01 | S | 8/0 | B | yoxlanmayıb |
| M0-08d | A05 → A01 görünüşü gecikir → hazır olur | 0 | Təklif üzrə sağ A05 gözləyir, sonra tək təhvil | A05→A01 / A01 | S | 8/0 | B | yoxlanmayıb |
| M0-09a | A05 idarədə → A01 itir → sağları seç | 0 | A02 səlahiyyət alır, A05 qalır | A05 / A02 | S qalır, A02 dəyişə bilər | 8/0 | B | yoxlanmayıb |
| M0-09b | B05 idarə hədəfi → B01 itir | 0 | B02 varis, rəqib planı davam edir | B05 / B02 | S qalır, B02 dəyişə bilər | 8/0 | B | yoxlanmayıb |
| M0-10a | A05 idarədə itir, A01 sağ | 0 | A01-ə məcburi təhvil | A01 / A01 | S qalır | 8/0 | B | yoxlanmayıb |
| M0-10b | A01 və A05 birgə itir, yalnız A03/A04 qalır | 0 | İtkilər birlikdə → bir seçim | A03 / A03 | S, A03 verə bilər | 8/0 | B | yoxlanmayıb |
| M0-10c | A-nın son döyüşçüsü də itir, B sağ | 0 | B dərhal qalib, varis yoxdur | — / — | son | 8/0 | B, yeni yazı 0 | yoxlanmayıb |
| M0-11a | A05 gərir → A01-ə təhvil → ləğv | 0 | Avtomatik atəş yoxdur | A01 / A01 | S | 8/0 | B | yoxlanmayıb |
| M0-11b | Eyni başlanğıc → təhvil → açıq, etibarlı tamamlama | 0 | Tək buraxılış, sahibi A05 | A01 / A01 | S | 7/1 uçur | B | yoxlanmayıb |
| M0-12a | A05 itkisi t−Δ → t-də qayıdış və buraxılış istəyi | 0 | İtirilən atıcıdan buraxılış rədd, təhvil təkrarlanmır | A01 / A01 | S | 8/0 | B | yoxlanmayıb |
| M0-12b | t-də itki + qayıdış + əvvəlcədən verilmiş buraxılış | 0 | İtki əvvəl həll olunur, ox yoxdur | A01 / A01 | S | 8/0 | B | yoxlanmayıb |
| M0-12c | t-də adi təhvil + etibarlı buraxılış → t+Δ A05 itir | 0 | A05-in əvvəl buraxılmış oxu davam edir | A01 / A01 | S | 7/1, A05 | B | yoxlanmayıb |
| M0-13a | A06 itir → A-at2 Q1-də qalır | 0 | Cisminə görə növbə və ya dolanma, nəzarət payı 0 | A01 / A01 | S, İ gəlsə yolu yoxla | — | B | yoxlanmayıb |
| M0-13b | Boş atı (5,9)-a gətir, A və B atı ilə ayrı təkrar et | 0 | Sərhəddə fiziki həcm var, iştirak yoxdur | A01 / A01 | S | — | B | yoxlanmayıb |
| M0-13c | Atın özünü ayrıca itirmə cəhdi | — | M0-da bağlıdır. Piyadaya təhlükəsiz keçid ayrıca işdir | dəyişmir | S | — | B | yoxlanmayıb |
| M0-14 | 165 A qalib → yekunu 2 dəfə aç → təkrara 2 basış → köhnə əmr | 30→yeni döyüşdə 0 | 1 yekun, 1 yeni döyüş, gec əmr rədd | —→A01 / A01 | yeni S | hər 05-də 8/0 | B→A, bir yazı | yoxlanmayıb |
| M0-15a | A01+A02 itir → A03 → İ → köhnə A01 əmri → A03 itir | 0 | Birinci A03, ikinci A04. Qayıdış A04 | A05 / A04 | İ qalır, köhnə rədd | 8/0 | B | yoxlanmayıb |
| M0-15b | B01+B02 itir → B03 → İ → köhnə B01 əmri → B03 itir | 0 | Birinci B03, ikinci B04. Qayıdış B04 | B05 / B04 | İ qalır, köhnə rədd | 8/0 | B | yoxlanmayıb |
| M0-16a | Yalnız A05 sağ, B-də ≥2, A05 tək nəzarətdə | 10/30 | Səlahiyyət var, başqa alıcı yoxdur. Qayıt özü, sıçrayış 0 | A05 / A05 | S, ünvan yoxdur | 7/0 | B, hələ dəyişmir | yoxlanmayıb |
| M0-16b | A05 yanında A06 da sağ, eyni tərəf | 10/30 | A06 seçilir. A05 komandir və oxçu olaraq qalır | A05 / A05 | S→İ mümkündür | 7/0 | B, hələ dəyişmir | yoxlanmayıb |

**Oxunuş.** Ölmüş oxçunun “8” və ya “7” qeydi son sursat tarixçəsidir. Varisə ox köçürülmür. M0-11b-də tamamlanma təhvildən əvvəl oyunçunun açıq başladığı etibarlı buraxılışın davamıdır. Təhvildən sonra A01-in düyməsi ilə A05-ə uzaqdan yeni atış verilmir. Ləğv dəqiq buraxılış anına düşərsə C6 üzrə 8/0 qalır. M0-12c-də Δ ərzində oxun hələ heç nəyə dəymədiyi sınaq seçilir. M0-14-də 165-də A-nın 30 saniyəni tamamladığı qəbul edilir. Səbəb tam itki seçilərsə 30 yazısı tələb olunmaz, yekun sayı və təkrar davranışı eyni qalar. M0-15-də İ əmri sağ qalan 06-ya verilir ki, komandirin sonrakı itkisi ilə alıcının itkisi qarışmasın. M0-16-da 7 ox qalıb, əvvəlki oxun artıq uçuşda olmadığı fərz edilib. Vaxt yetərsə hər iki halda daha 20 s tək nəzarət qələbə verir. B variantında həmin tərəfin idarə hədəfi sınaq üçün izlənir. Yerli A oyunçusuna rəqibin kamerası və əmrləri açılmır.

**Açıq detallar və iki mümkün görünüş.** M0-08d halında məntiqi qəbul anı dəqiq seçilməyib. Sağ A05-i hədəf görünənə qədər saxlamaq və ya sağ A01-i dərhal onun sadə görünüşü ilə idarə etmək mümkündür. C7b birinci variantı göstərir. Əvvəlki adam itirilibsə yalnız sağ varis və onun sadə görüntüsü etibarlıdır. M0-07c-də seçim 130-dan əvvəl qəbul olunsa son oyun kadrı A05, hələ gözləyirsə A01-dir. Bunun üçün girişin qəbul vaxtı yazılmalıdır. M0-14-də yekun yazısı həmişə təkdir. Yeni cəhd eyni xəritənin davamıdırsa A saxlanır, ayrıca təmiz ssenari yüklənirsə B ilkin vəziyyət kimi qurulur. C7b eyni xəritədə bir yazını əsas götürür. Təkrar rejimi və yeni başlanğıcın sahiblik mənbəyi ayrıca dəqiqləşməlidir.

<a id="bolme-3"></a>

## 3. Oyunçu nə görür və hərəkət necə yoxlanır?

### C8 · Əvvəl və sonra görünən vəziyyət

Sol yuxarıda içi dolu üçbucaq və **“İdarə edirəm · A05”**, onun altında iki zolaq və **“Komandir · A03”** olsun. Sağda alıcı, qüvvədə olan əmr və **“Əmr ver”** yazısı qalır. Komandirlə idarəçi üst-üstə düşəndə eyni adamın yanında iki nişan görünür. Qayıdış düyməsində cari komandirin nömrəsi yazılır. Aradakı məsafə, itki, gecikmə və əmrin qəbul edilməsi ayrı mətnlərdir. Tərəflər A/B hərfi və bütöv/kəsik çərçivə ilə seçilir. Səs və rəng əlavə köməkdir.

Cədvəldə **şəxs/kamera** cütündə sol qiymət idarə olunan görünən adam, sağ qiymət kameranın izlədiyi adamdır. Əlavə müşahidə obyekti mötərizədədir. Nömrə həmin sətrin tərəfinə aiddir. **Y1, Y2** uyğun atın sürücüsünün yəhər nöqtəsidir. **P** piyada, **boş** sürücüsüz yəhər deməkdir. **05 hazır** mövcud ox çıxışıdır, ox hələ ayrılmayıb. “—” müvafiq nişan və ya çıxışın aktiv olmadığını göstərir. Dəyişməyən cüt üçün “qalır” hər iki anı bildirir. Bayraqda cari iştirakçı və 30 saniyəlik pay görünür. Bölgənin sahibi ayrıca göstərilir.

| Hal | Şəxs/kamera əvvəl → sonra | Yəhər və ya kök | Ox çıxışı | Nişangah | Bayraq | Qısa bildiriş | Faktiki nəticə |
|---|---|---|---|---|---|---|---|
| M0-05a | 01/01 qalır (boş at) | Y1 qalır, Y2 boş | — | — | 0→0 | At meydanı tutmur | yoxlanmayıb |
| M0-05b | 01/01 qalır (A02) | Y1, A02 P | — | — | 0→A sayır | Yaralı döyüşçü meydandadır | yoxlanmayıb |
| M0-05c | 01/01 qalır (A03) | Y1, A03 kökü sayılmır | — | — | 0→0 | Döyüşçü sıradan çıxıb | yoxlanmayıb |
| M0-05d | 01/01 qalır (A05) | Y1, A05 P üst qatda | — | — | 0→0 | Oxçu üst keçiddədir | yoxlanmayıb |
| M0-05e | A01/A01 qalır (B06) | A Y1, B Y2 xətti kəsir | — | — | A sayır→0→A 0 | Nəzarət kəsildi, sayım yeniləndi | yoxlanmayıb |
| M0-08a | 01/01→01/01 | Y1 qalır | 05→bağlı | —→— | 0→0 | Oxçu sıradan çıxdı | yoxlanmayıb |
| M0-08b | 05/05→01/01 | P→Y1 | 05→gözləyir | açıq→— | 0→0 | Yaralı komandirə qayıtdın | yoxlanmayıb |
| M0-08c | 05/05→01/01 | P→Y1 | 05→gözləyir | açıq→— | 0→0 | Yol bağlıdır, idarə keçdi | yoxlanmayıb |
| M0-08d | 05/05→05/05→01/01 | P→P→Y1 | 05→gözləyir | açıq→açıq→— | 0→0 | Komandir hazırlanır · Oxçudasan | yoxlanmayıb |
| M0-09a | A05/A05 qalır | P, Y1→boş, A02 P | 05 hazır qalır | qalır | 0→0 | Komandir A02 · Əmr verə bilərsən | yoxlanmayıb |
| M0-09b | B05/B05 qalır | P, Y1→boş, B02 P | 05 hazır qalır | qalır | 0→0 | Komandir B02 · Əmr açıqdır | yoxlanmayıb |
| M0-10a | 05/05→01/01 | P→Y1 | 05→bağlı | açıq→— | 0→0 | İdarə A01-ə keçdi | yoxlanmayıb |
| M0-10b | 05/05→03/03 | P→P, Y1 boş | 05→bağlı | açıq→— | 0→0 | Komandir A03 · A04-ə əmr ver | yoxlanmayıb |
| M0-10c | 05/05→—/son kadr | P→— | 05→bağlı | açıq→— | 0→yekun | B qalibdir · Döyüşçü qalmadı | yoxlanmayıb |
| M0-11a | 05/05→01/01 | P→Y1 | 05 hazır→endirilir | açıq→— | 0→0 | Gərmə ləğv edildi · 8 ox | yoxlanmayıb |
| M0-11b | 05/05→01/01 | P→Y1 | 05 hazır→1 ayrılır | açıq→— | 0→0 | A05 atdı · 7 ox | yoxlanmayıb |
| M0-12a | 05/05→01/01 artıq t−Δ-də | P→Y1 | 05→bağlı | açıq→— | 0→0 | Atışdan əvvəl itki · Ox çıxmadı | yoxlanmayıb |
| M0-12b | 05/05→01/01 | P→Y1 | 05→bağlı | açıq→— | 0→0 | Atış ləğv edildi · Ox çıxmadı | yoxlanmayıb |
| M0-12c | 05/05→01/01 | P→Y1 | 05→1 uçur, sonra itki | açıq→— | 0→0 | A05-in oxu uçuşdadır | yoxlanmayıb |
| M0-13a | 01/01 qalır (06) | Y1, Y2→boş | — | — | 0→0 | Qapıda boş at var | yoxlanmayıb |
| M0-13b | 01/01 qalır (at) | Y1, Y2 boş qalır | — | — | 0→0 | Yol daralıb · Nəzarət yoxdur | yoxlanmayıb |
| M0-13c | 01/01 qalır | Y1 dəyişmir | — | — | 0→0 | Atın ayrıca itkisi bağlıdır | yoxlanmayıb |
| M0-15a | A05/A05 qalır | P, Y1→boş, 03→04 P | 05 hazır qalır | qalır | 0→0 | A03 əmr verdi · İndi A04 · A06 irəliləyir | yoxlanmayıb |
| M0-15b | B05/B05 qalır | P, Y1→boş, 03→04 P | 05 hazır qalır | qalır | 0→0 | B03 əmr verdi · İndi B04 · B06 irəliləyir | yoxlanmayıb |
| M0-16a | A05/A05→A05/A05 | P qalır | 05, 7 ox qalır | dəyişmir | A 10→10 | Komandir sənsən · Başqa bölük yoxdur | yoxlanmayıb |
| M0-16b | A05/A05→A05/A05 | P, A06 Y2 qalır | 05, 7 ox qalır | dəyişmir | A 10→10 | Komandir sənsən · A06-ya əmr ver | yoxlanmayıb |

C8-də 08–12 üçün oxçuya baxışda nişan rejimi açıq götürülüb. “Gözləyir” həmin yayda yeni buraxılış hadisəsinin olmadığını bildirir. “Açıq” nişangahın göründüyünü bildirir. Hədəfə yol bağlıdırsa onun ortasında çarpaz nişan və **“Dost qalxanı”** və ya **“Divar”**, yol açıqdırsa boş halqa və **“Yol açıqdır”** görünür. Fiziki təmasdan qabaq dəymə göstərilmir. Hələ uçan oxun arxasınca kamera getmir. B güzgü sınaqlarının mətni yalnız həmin tərəfin yoxlama görünüşünə aiddir. M0-05e-də eyni göstərilən kadrın içində giriş-çıxış baş versə də sıfırlanma səbəbi qısa tarixçədə qalır.

**M0-15 ardıcıllığı.** “Komandir A03” → “A06 · İrəlilə” → “Köhnə əmr rədd edildi” → “Komandir A04 · Qayıt A04”. Hər mərhələdə idarə A05-dədir. Düymə yenidən buraxılıb basılmadan təhvil ikinci əmr yaratmır. M0-16-da qayıdış yazısı “Artıq komandirdəsən” olur. Tək qalan oxçuda alıcı seçimi bağlı, səbəb oxunaqlıdır. 06 varsa alıcı seçimi açıqdır. 10 saniyə iki hadisənin eyni anına aiddir, bundan sonra vaxt axır. Varislik heç kimə yeni insan, at, geyim, silah, can və sursat vermir.

### C9 · Hərəkət, dayaq və təmas

Dünya mövqeyini yalnız GD simulyasiyası yazır. Atın nömrəsi, sürücüsü, mövqeyi, sürəti, dönmə sürəti, yeriş növü və dövrün 0–1 arası mərhələsi təhvildən əvvəl və sonra yazılır. Eyni vaxtda bir sürücü və bir at əlaqəsi saxlanır. Eyni girişlə keçidsiz nəzarət gedişindəki anla müqayisə et. Keçidə görə sürət, yeriş mərhələsi və mövqe sıfırlanmamalıdır. Minicinin görünüşü yəhərə bağlanır. Kök animasiyası ikinci dəfə hərəkət yazmır. Keçid zamanı idarəsiz qalan sağ sərkərdə yalnız qüvvədəki əmri və yerli müdafiəni yerinə yetirir. Oyunçunun adından yeni strateji əmr yaratmır. Kamera yalnız qəbuldan sonra keçid edir.

Gələcək ölçmə üçün hər sabit addımın hadisə vaxtı, 60 nümunə/s skelet izi, yandan və oyunçu baxışından eyni vaxtlı görüntü saxlanılsın. 60 nümunə/s ölçmə sıxlığıdır. Göstərilən kadr vaxtı, klip tezliyi və Δ ayrıca saxlanır. Hər hərəkətdə ən az üç tam dövrü, sağ və sol tərəfi ölç. Ən böyük sapmanı, anını və bağlı olduğu nöqtəni qeyd et. Bu hədlər WG təklifidir.

| Ölçü | Necə hesablanır | İlkin qəbul sərhədi və yenidən baxış | Faktiki nəticə |
|---|---|---|---|
| Dırnaq | Dörd dırnağın hər birində sabit dayaq başlanğıcından qopmadan əvvələ qədər eyni təmas nöqtəsinin döşəmənin toxunan müstəvisində maksimum yerdəyişməsi. Şaquli boşluğu ayrıca ölç | Düz sabit səthdə ≤3 sm, normal istiqamətdə mütləq fərq ≤1 sm. Hədd aşılırsa dayaq işarəsi, sürət və fazanı araşdır | yoxlanmayıb |
| Çanaq–yəhər | Çanağı yəhərin yerli koordinatlarına çevir. Eyni yeriş, sürət və mərhələdə animatorun təsdiqlədiyi istinad hərəkətini çıx | Qalıq ≤3 sm, dövr boyu orta istiqamətli sürüşmə ≤1 sm. İstinad yoxdursa qəbul açıqdır. Təbii qalxıb-enməni çıxmadan qüsur yazma | yoxlanmayıb |
| Əl–cilov | Bağlı tutuşda sağ və sol ovuc nişanı ilə cilovun uyğun tutma nöqtəsi arasında 3D məsafə | ≤2 sm. Açıq tutuş ayrıca pəncərədir. Əl qapanıb, cilov boş görünürsə bağ və çəkilərə bax | yoxlanmayıb |
| Ayaq–üzəngi | Pəncənin nəzərdə tutulan dayaq yeri ilə üzəngi altlığı arasındakı yerli fərq | ≤2 sm, ayaq dəmirdən keçməməlidir. Üzəngi uzunluğu və diz bükülməsi yoxlanır | yoxlanmayıb |
| Barmaq–kiriş | Gərmə və saxlama zamanı barmağın tutuş nişanı ilə kirişin ox yeri arasında məsafə | ≤1 sm. Əl buraxandan sonra yenidən yapışma və ya erkən ayrılma düzəliş tələb edir | yoxlanmayıb |
| Oxun ayrılması | Nüvənin buraxılış anında eyni ox istinadının yaydakı son və sərbəst hərəkətdəki ilkin koordinatını eyni vaxta gətir. Ucu quyruqla qarışdırma | ≤2 sm və vizual fərq ≤1 nümunə, yəni 16.67 ms. Hadisə sayı, sahib, vaxt və sursat üçün məntiqi güzəşt sıfırdır | yoxlanmayıb |

**Həddin kağız üzərində yoxlanması.** Dırnaq üçün 2.9 / 3.0 / 3.1 sm və cilov üçün 1.9 / 2.0 / 2.1 sm nümunələrində birinci və ikinci qiymət həddə uyğundur, üçüncü geri qaytarılır. Bunlar ölçmə deyil. Qeyri-müəyyənlik həddi kəsirsə daha sıx nümunə ilə təkrar ölç. Yeriş, yortma, dayanmaya keçid, G2 döngəsi, eniş və yoxuş üçün ayrı sıra saxla. Meyil sınağı C1-in düz səthindən ayrı etalondur. Eyni mərhələdə hər dövr təkrarlanan 4 sm şaquli hərəkət istinadla eynidirsə qalıq 0-dır. Sabit 2 sm yan sürüşmə orta həddi pozur.

**Zərbə qərarı · R06, X04.** M0 üçün bir yerli istiqamət, məsələn sağdan zərbə seçilir. Başlanğıc, təhlükəli aralıq və bərpa GD hadisələri ilə bağlanır. Başlanmış istiqaməti kamera dəyişmir. Əvvəl ilkin kəsişməni, sonra sürətli fırlanmanı ara mövqelərlə yoxla. İlk etibarlı təmas əsasdır. Tam bərabərlikdə daş, aktiv uyğun blok, bədən sırası təklif olunur. Boş zərbə, daş və uyğun blokda bədən zərəri 0, gec və ya uyğun olmayan blokda yalnız bədənə həqiqi təmas varsa ən çox 1 zərər hadisəsi gözlənir. Hər hücum və hədəf cütü bir dəfə sayılır. Qan və səs olmadan “Boş”, “Daş”, “Blok”, “Dəydi” fərqlənir. Eyni hücumu yaxın, uzaq və kamera arxasında təkrarla. Görüntü detalını, sonra AI tezliyini ayrıca dəyiş. Eyni qəbul edilmiş girişlərdə buraxılış, ilk təmas, nəzarət və sursat izi dəyişərsə təhvili saxla. Faktiki nəticə — yoxlanmayıb.

<a id="bolme-4"></a>

## 4. C10 · Blender-dən mühərrikə təhvil kartı

**Namizəd yol.** İnsan və at üçün ayrıca Blender mənbəsi → ayrıca FBX → Unity 6000.0 daxili Model Importer → URP Lit. Yalnız mübadilə tələb edilərsə alternativ GLB → com.unity.cloud.gltfast 6.0.1 namizədi. GLB üçün ayrıca material və skelet müqayisəsi aparılır. Eyni nüsxəni iki marşrutdan səhnəyə qatma. Mühərrikin yekun seçimi və quraşdırılmış versiya açıqdır. Hər faylın adını, daxili nömrəsini, versiyasını, bütövlük göstəricisini, Blender və ixracçı buraxılışını, Unity düzəliş nömrəsini, URP, idxalçı versiyası və bütün seçimləri kartda saxla.

**Məkan və oxlar.** Mənbədə metrik sistem, 1 vahid = 1 m, +X sağa, +Y irəli, +Z yuxarı. Etalonun altı O, üstü (0,0,1), sağda (+1,0,0) üçbucaq, solda (−0.5,0,0) dairə, qabaqda (0,1,0) ox. Hədəfdə eyni nöqtələrin ümumi çevrilməsi (X,Z,Y) olmalıdır. Beləliklə sağ üçbucaq +X, yuxarı +Y, ön +Z olur. Bu, bütün yolun gözlənilən nəticəsidir. FBX ox çevirməsini ixracçı və idxalçı arasında sənədləşdir. Bake Axis Conversion seçimini yaz, üst obyektə ikinci korreksiya vurma. Miqyasın 0.01 və ya 100 dəfə dəyişməsi, güzgü, tərs normal və itən arxa səth qəbul edilmir.

**Skelet.** İnsan üçün Humanoid xəritəsində çanaq, ayaq, çiyin, əl, baş və tələb olunan sümükləri, başlanğıc duruşunu yoxla. At üçün Generic və açıq seçilmiş kök istifadə et. Hər skeletdə bir hərəkət kökü döşəmədədir. İnsan üçün çanaq onun övladıdır. Atın sürücüsü ayrıca skeletdir. Yəhər, üzəngi, cilov, qılınc, qalxan, yay və ox ayrılan hissələrdir. İdarəetmə sümükləri yerinə lazım olan deformasiya sümüklərini, kökü və bağ nöqtələrini saxla. Məhdudlaşdırıcıların nəticəsini klipə yaz. M0-da yerində kliplərdən istifadə et, əlavə kök yerdəyişməsini tətbiq etmə.

**Vaxt və detallılıq.** Mənbə və ixrac üçün ilkin 60 nümunə/s, klipin başlanğıcı və sonu saniyə ilə, təmas və buraxılış ayrıca nömrələnsin. Məsələn, sıfırdan başlayanda 18-ci indeks 0.300 s-dir. Sıxılma bu hadisəni başqa ana keçirirsə həmin klipi əvvəl sıxılmasız tutuşdur. Yaxın LOD0, orta LOD1, uzaq LOD2 və görünməyən vəziyyət ayrı baxılır. Yaxında barmaq, kiriş və cilov, ortada silah və qalxan, uzaqda tərəf, rol, istiqamət və təhlükə seçilməlidir. Seçim anında həmin adamın eyni vəziyyəti ilə daha dəqiq görünüş gəlir. Sadələşdirilmiş toqquşma həndəsəsi və təmas nöqtələri LOD ilə dəyişmir.

| Parametr | Gözlənilən / tələb | Mənbə ölçüsü | İlk idxal | Təmiz təkrar idxal | Faktiki nəticə |
|---|---|---|---|---|---|
| Fayl, versiya, proqramlar | Bir giriş, eyni seçimlər, fərqlər ayrıca | — | — | — | yoxlanmayıb |
| 1 m, döşəmə, miqyas | 1.000 m ±0.001 m, ayaqaltı 0, əlavə miqyas yoxdur | — | — | — | yoxlanmayıb |
| Sağ, sol, ön, üst | Üçbucaq +1, dairə −0.5, ön və üst düzgün, tərs üz yoxdur | — | — | — | yoxlanmayıb |
| İnsan / at | Ayrı köklər, uyğun Humanoid / Generic, istinad duruşu | — | — | — | yoxlanmayıb |
| Yəhər, iki üzəngi, iki cilov | Eyni tərəf, sahib və yerli koordinatlar, C9 | — | — | — | yoxlanmayıb |
| Əl, qın, silah, qalxan, yay, kiriş, ox | Nöqtə və istiqamət cütləri, C3 və C9 | — | — | — | yoxlanmayıb |
| Fiziki sərhəd | Q1 boşluğu, gövdə, dırnaq, zərbə və ox həcmində eyni ölçü | — | — | — | yoxlanmayıb |
| Klip, dövr, təmas | Müddət, tezlik, hadisə indeksi, bağlanma və ayrılma | — | — | — | yoxlanmayıb |
| LOD0/1/2, görünməyən | Kimlik, can, sürət, sursat, toqquşma dəyişmir | — | — | — | yoxlanmayıb |
| Kanal və işıq | X07 ədədi etalonları və eyni işıqda iki görünüş | — | — | — | yoxlanmayıb |

İkinci idxal eyni mənbədən təmiz sınaq nüsxəsində aparılsın. Sonra eyni obyekti yerində yenidən idxal edib materialın, bağların və parametr faylının çoxalmadığını təsdiqlə. Dəlilə iki görünüş, ölçü fərqi, hadisə qeydi və versiyaları əlavə et.

### X07 · Bir dəfə material çevirməsi

**Yeganə məsul WG-dir.** İdxalçının verdiyi materialı əvvəl ayrı kanallarda oxu. Hazır URP düzülüşü alınırsa “avtomatik, 1 çevirmə” qeyd et və əl ilə çevirməni burax. İdxalçı xam ORM saxlayırsa yalnız WG ilkin fayldan hədəf xəritəsini çıxarır. Çevrilmiş nüsxəni yenidən giriş kimi istifadə etmə. Hansı mərhələdə çevrildiyi görünmürsə idxal açıq qalır.

Etalonda amillər 1, xətti məlumat xəritəsində sRGB bağlı, sıxılma və rəng düzəlişi söndürülmüş olsun. glTF-də kölgələnmə (AO) ayrıca teksturanın R kanalından gələ bilər. Ortaq ORM üçün R=AO, G=kobudluq, B=metallıq. URP Lit üçün **R=metallıq, G=AO, B=0 (bu quruluşda istifadə edilmir), A=1−kobudluq**. Materialda eyni hədəf xəritəsini metallıq və kölgələnmə girişlərinə bağla. Hamarlıq mənbəyi metallıq xəritəsinin alfa kanalı olsun. Ayrı AO və ya başqa UV dəsti varsa birləşdirmədən əvvəl uyğunlaşdır. Əsas rəng və normal ayrıca saxlanır.

| Etalon | Giriş R,G,B | URP R,G,B,A gözləntisi | Ayırd edilən səhv | Faktiki nəticə |
|---|---|---|---|---|
| Qara | 0,0,0 | 0,0,0,1 | Hamarlıq tərsinə çevrilməyib | yoxlanmayıb |
| Ağ | 1,1,1 | 1,1,0,0 | İkinci çevirmə və ya itən alfa | yoxlanmayıb |
| Parça | 1,0.8,0 | 0,1,0,0.2 | Parça metal kimi parıldayır | yoxlanmayıb |
| Metal | 0.5,0.2,1 | 1,0.5,0,0.8 | AO, rəng məkanı və metallıq qarışır | yoxlanmayıb |

Hər kanal üçün ayrıca qara-ağ zolaq da ver. Üç girişdən yalnız biri dəyişəndə uyğun hədəf kanalı dəyişməlidir. Sıxılmamış 8 bit etalonda mərkəzi nümunələrin fərqi ≤1/255 təklif olunur. Ardınca eyni kamera, işıq, əks xəritəsi, ekspozisiya və əsas rənglə parça, metal və qabarıq mismarı yanaşı tutuşdur. Mismar içəri batmış kimi görünürsə normal xəritəsinin istiqamətini yoxla. Oyun sıxılmasını ayrıca aç. Ekran parlaqlığı kanal ölçüsü kimi götürülmür.

**Texniki mənbələr · baxış 29.12.2026.** [Unity 6000.0 Model, Bake Axis Conversion](https://docs.unity3d.com/6000.0/Documentation/Manual/FBXImporter-Model.html), [Rig, Animation Type](https://docs.unity3d.com/6000.0/Documentation/Manual/FBXImporter-Rig.html), [glTFast 6.0.1, giriş](https://docs.unity3d.com/Packages/com.unity.cloud.gltfast@6.0/manual/index.html), [Khronos glTF 2.0, Materials](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#materials) və [Unity 6000.0 URP, Channel-packed texture](https://docs.unity3d.com/6000.0/Documentation/Manual/urp/shaders-in-universalrp-channel-packed-texture.html). Bunlar hədəf parametrlərini əsaslandırır. Konkret quraşdırma və faylın uyğunluğu yoxlanmayıb.

<a id="bolme-5"></a>

## 5. RTX 3050 Ti 4 GB üçün sınaq planı

### C11 · Eyni şəraitdə görüntü və kadr vaxtı

Hədəf **V900-də sabit 30 FPS üçün namizəd** tapmaqdır. Bu cihazda nəticə məlum deyil. Əvvəl boş sahə, tək piyada, tək atlı və oxçu ilə baza xərcini ayır. Qəbul sınağında M0-ın 12 insanı və 4 atı birlikdə iştirak edir. Növbəti M1-in 48 insanı və 14 atı ayrıca ölçülür. İlkin G 348–363-dəki 451 min üçbucaq nümunəsi M1 paylanmasıdır. Buradan M0 sürəti və ya böyük ordunun tutumu çıxarıla bilməz.

| Sınaq | Ekran və mətn | Daxili 3D | Ox üzrə miqyas / sahə | Tək məqsəd | Faktiki nəticə |
|---|---|---|---|---|---|
| V1080 | 1920×1080 | 1920×1080 | 100% / 100% | 2 073 600 piksel baza | yoxlanmayıb |
| V900 | 1920×1080 | 1600×900 | 83.33% / 69.44% | 1 440 000 piksel, əsas namizəd | yoxlanmayıb |
| V720 | 1920×1080 | 1280×720 | 66.67% / 44.44% | 921 600 piksel, yükün səbəbini ayır | yoxlanmayıb |
| UI720 | 1280×720 | 1280×720 | çıxışa görə 100% / 100% | Həqiqi kiçik ekran, yalnız mətn və işarə | yoxlanmayıb |

**Birinci tur.** G 379–382-dəki orta variant hər üç V gedişində eynidir. Kölgə 35 m və 2 kaskad, ortaq 1024 və seçilmiş yaxın 2048 teksturalar, sadə saç, məhdud yaxın parça, az toz, əvvəlcədən hesablanmış işıq və yerli əks nümunəsi. Eyni model, LOD, baxış məsafəsi, baxış bucağı, ekspozisiya, hamarlama, böyütmə üsulu, ssenari toxumu və giriş vaxtları. Şüa izləmə, sıx həcmli duman, dinamik daxili ölçü, süni kadr, şaquli sinxronlaşdırma və FPS kilidi bağlıdır. Paketdən həqiqi piksel ölçüsünü və əməliyyat sisteminin miqyasını oxu. UI720 ayrıca keçirilir.

**İkinci tur.** V900 başlanğıc ayarlarına hər sınaqdan əvvəl qayıt. Növbə ilə yalnız kölgə məsafəsini 35→20 və 35→50 m, yalnız kaskadı 2→4, yalnız fon teksturasını 1024→512, yalnız yaxın teksturanı 2048→1024, yalnız tozu az→bağlı, yalnız parça effektini açıq→bağlı dəyiş. Fərdi nəticələrdən sonra qənaət tərkibini birlikdə ölç. Kölgə itəndə süvarinin istiqaməti, toz artanda qalxan kənarı, daxili ölçü azalanda kiriş, ox və nişangah itirsə variantı qəbul etmə.

| Döyüş saniyəsi | Eyni marşrutda iş | Qeyd | Faktiki nəticə |
|---|---|---|---|
| 0–15 | G1 geniş yoldan atlı baxışı, ilk əmr | Düymə → qəbul → ilk görünən cavab | yoxlanmayıb |
| 15–30 | Q1 altı, künc, 2+1 və açılma | Kamera məsafəsi, arxa səth, növbə | yoxlanmayıb |
| 30–45 | A05 çiyni, qalxan, yana addım, bir atış | İlk keçid, kiriş, 8→7, təmas | yoxlanmayıb |
| 45–60 | A01-ə dönüş, sıx meydan | Fazanın davamı, bayraq və əmr | yoxlanmayıb |
| 60–75 | Əks axın və yol dəyişməsi | Qismən yol, gec cavab, atın dönüşü | yoxlanmayıb |
| 75–90 | Uzaqda qalmış sağ A05-ə keçid, kamera dönüşü | LOD sıçrayışı, şəxs, sursat, ilk giriş | yoxlanmayıb |

**Normal qayda saxlanır.** Nümunə giriş planında 0–40 s meydan boş, 40-da A02, 50-də B02 daxil olur, ikisi də 90-a qədər döyüşə qadir qalır. Atış son adamı və meydandakı bu iki şəxsi hədəfləmir. Bütün rollar öz real yerlərinə hərəkət edir. Qəbul izi bu şərtləri pozarsa uğursuz gedişi ayrıca saxla, eyni başlanğıcı düzəldib bütün profilləri təkrarla. Yekunu söndürülmüş marşrut yalnız diaqnostikadır. 360 saniyə üçün iki tərəfin sağ və meydanda birgə qaldığı ayrıca qalibsiz gediş, normal yekun üçün M0-01 götürülür.

| Ayrı ölçü qrupu | Protokol | Saxlanacaq nəticə | Faktiki nəticə |
|---|---|---|---|
| Təzə proses | Hər profilin ilk açılışı. Keşin əvvəlki vəziyyətini yaz | İlk əmrin nömrəsi, qəbul anı, ilk keçiddə ən uzun kadr | yoxlanmayıb |
| İsinmə | Hər profil üzrə bir 90 s gediş | Növbəti üç gedişin statistikasına qatma | yoxlanmayıb |
| İsti 1, 2, 3 | Hər profilə azı üç tam gediş. Profil sırasını dövri dəyiş | Hər 15 s, 0–60, 60–90, 0–90 ayrıca. Hər gediş, ortanca və ən pis | yoxlanmayıb |
| Tam vaxt və qələbə | Qalibsiz 360 s və ayrıca A 165 s | Səbəb, yekun sayı, xəritə, gec əmrin rəddi | yoxlanmayıb |
| 10 təkrar başlanğıc | Eyni proses, eyni başlanğıc kadrı, eyni sabitləşmə vaxtı | İnsan, at, uçan ox, material, bufer, istifadə, büdcə və köhnə döyüş obyektləri | yoxlanmayıb |
| 20 dəqiqə yük | Eyni yükü ardıcıl döyüşlərlə saxla, sonra eyni 90 s | Temperatur, tezlik, enerji rejimi, ən pis keçid, uzun gedişdə eyni hədlər | yoxlanmayıb |

**Xam qeyd.** Cihaz, sürücü, enerji mənbəyi, proqram və paket versiyası, profil, gediş, zaman nişanı, kadr müddəti, CPU əsas axını, GPU, AI, fizika, animasiya vaxtı, yol növbəsi, aktiv və görünən obyekt sayı, temperatur, tezlik, yaddaş, düymə, əmr və keçid vaxtı saxlanır. CPU və GPU vaxtlarını toplayıb kadr müddəti yazma. Eyni başlanğıcdan ilk 60 saniyə ilə tam 90 saniyənin xam kadrlarını ayrıca hesabla. Pəncərəni kadrın başlanğıcına görə seç. Dərin profil, redaktorda iş, idxal və paket yığımı ayrı uçotdur.

**Dayanma meyarları · audit §8.3 üzrə təklif.**

- Hər isti V900 gedişində orta FPS = göstərilən kadr sayı / real saniyə ≥30, p95 ≤1000/30 ms, p99 ≤50 ms. Artan sırada 1-dən sayaraq yuxarı yuvarlaqlaşdırılmış 0.95N və 0.99N indekslərini götür. Hər keçidin ±1 saniyəsində heç bir kadr 50 ms-i keçməsin. İlk 60 və tam 90 üçün qərar ayrı verilir. Uzun hissədə pozuntu varsa qısa gediş onu örtmür. Qızmış cihaz da keçməlidir.
- Kağız nümunəsində 95×33 + 5×50 = 3385 ms. p95=33, p99=50, orta isə 100 000/3385≈29.54 FPS-dir. Orta hədd ödənmir. 60 FPS ayrıca seçimdir, orta ≥60 və p95 ≤1000/60 ms birlikdə lazımdır.
- İlk keçiddə >50 ms araşdırılır. >100 ms keçid kadrı, ilk etibarlı əmrin itməsi, dublikat əmr və ya ox, yanlış idarəçi, saxta nəzarət və ya iki yekun nümayişi saxlayır. Qəsdən rədd edilmiş köhnə əmr səbəbi ilə yazılır. İsti gedişdə hər hansı hədd pozularsa genişlənmə dayandırılır. Səbəb aradan qalxdıqdan sonra təzə və isti sıra yenidən aparılır.

### C12 · Yaddaş xəbərdarlığı və iki alternativ bölgü

[Microsoft DXGI, DXGI_QUERY_VIDEO_MEMORY_INFO, Budget və CurrentUsage](https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_4/ns-dxgi1_4-dxgi_query_video_memory_info) · baxış 29.12.2026. Yerli büdcə və cari istifadə eyni anda baytdan MiB-ə çevrilir. 4 GB yazısı prosesin həmin an sərbəst büdcəsini göstərmir. **85% yerli xəbərdarlıq təklifidir.** 3000 MiB büdcədə min(2800, 0.85×3000)=2550 MiB. G 400–408 planı 2800 MiB-dir. Fərq 250 MiB-dir. Düz 250 MiB qənaətdən sonra plan xəbərdarlıq həddinə bərabər olur. Həddən aşağı qalmaq üçün daha çox ehtiyat seçilir.

| Plan, MiB | Mühit | İnsan və at səthləri | Həndəsə, skelet | Kölgə, işıq | Görüntü buferi | Effekt, UI və müvəqqəti | Cəm / qənaət | Faktiki nəticə |
|---|---:|---:|---:|---:|---:|---:|---|---|
| G ilkin | 550 | 500 | 350 | 400 | 450 | 550 | 2800 / 0 | yoxlanmayıb |
| A · fon və paylaşma | 370 | 420 | 310 | 400 | 450 | 550 | 2500 / 300 | yoxlanmayıb |
| B · kölgə və effekt | 470 | 460 | 350 | 300 | 450 | 440 | 2470 / 330 | yoxlanmayıb |

**A** uzaq fasadı, təkrar geyimi və fon həndəsəsini azaldır. 50 MiB xəbərdarlıq ehtiyatı qalır. Əsas qapı konturu, meydan xətti, yaxın yəhər, qalxan və yay saxlanır. **B** fon və ortaq teksturadan sonra kölgə məsafəsi və artıq şəffaf tozu azaldır. 80 MiB ehtiyat qalır. Yaxın siluet, dırnağın yerə təması, cinahdan gələn təhlükə və əmrin mətni qorunur. UI hissəsini kəsmə. Bunlar plan tavanlarıdır. Hər iki variantda V900 sabitdir.

**Azaltma sırası.** Ortaq faylı təkrar sayma, həqiqi tekstura formatını, pillələri və keçid anındakı pik ayırmanı yoxla → fon və uzaq həndəsə → uzaq tekstura və paylaşma → kölgə → şəffaf effekt və müvəqqəti ayırma → ən sonda daxili ölçü. Hər addımdan sonra eyni bucaq, kadr və yaddaş izini tutuşdur. Yalnız V720 keçərsə V900 hədəfi açıq qalır.

**Dayanma.** Cari istifadə xəbərdarlığa çatanda yeni yük əlavə etmə. Eyni başlanğıca qayıtdıqdan sonra köhnə döyüş obyekti qalırsa və ya sabitləşmiş istifadə üç ardıcıl təkrarda artırsa səbəbi ayır. Keş üçün eyni isinməni təkrarla. Onuncu təkrara qədər artım dayanmırsa, büdcə aşılırsa və ya keçid donursa genişlənməni saxla. Həqiqi büdcə azalanda həddi yenidən hesabla. Başlanğıcda 12 insan, 4 at, hər oxçuda 8 ox və 0 uçan ox gözlənilir.

### C13 · Rəngsiz, səssiz və köməksiz sınaq

UI720 və 1080p-də açıq daş fonu və qapının kölgəsi üzərində “Əə Ğğ Iı İi Öö Şş Üü Çç”, “Mövqeyi saxla”, “Sərkərdəyə qayıt”, “Əmr veriləcək başqa bölük yoxdur” yoxlanılır. Kəsilmə, silahı örtmə, iki nişanın qarışması və yarımçıq vaxt göstəricisi qəbul edilmir. Beş yeni iştirakçıya ilk dəqiqədə kömək göstərilmir. Üç nəfər əvvəl keçidli, iki nəfər isə əvvəl yalnız əmrli gedişi görür. Sonra gedişlər dəyişir. Növbəti qrupda sıra çevrilir.

| Giriş | Qeyd ediləcək müşahidə | İlkin yenidən baxış meyarı | Faktiki nəticə |
|---|---|---|---|
| İlk 60 s | Məqsəd, tərəf, seçilən dəstə, ilk əmr, ilk səhv və vaxt | 4/5-dən azı məqsədi tapıb əmri köməksiz verirsə göstəricini dəyiş | yoxlanmayıb |
| C3-Q və geniş yol | Keçiddən əvvəlki niyyət, oxçudan real müşahidə, sonra dəyişən əmr və izah | 3/5-dən azında müşahidəyə bağlı konkret qərar dəyişikliyi varsa iki baxışın fərqini yenidən qur | yoxlanmayıb |
| M0-15/16 | İdarəçi, komandir, əmr hüququ, alıcı və qayıdış | Qarışıqlığın yarandığı ilk kadrı qeyd et, təkcə rənglə kömək etmə | yoxlanmayıb |
| İkinci cəhd | Könüllü təkrar, 29-da sıfırlanma, məğlubiyyət və qayıdış izahı | Təkrar istəyən yoxdursa giriş, səbəb mətni və mövqe itkisinin bədəlini araşdır | yoxlanmayıb |

Təlimat qərarın cavabını əvvəlcədən demir. Sabit təhlükə və eyni məlumatla müqayisə gedişi, sonra müşahidənin fərq yaratdığı gediş saxlanır. Atış tələb edilmir. Nəticələr kiçik dizayn sınağının siqnalıdır. Şəxsi məlumat toplamadan iştirakçı kodu və anonim qeyd kifayətdir.

<a id="bolme-6"></a>

## 6. Resurs, icazə və xərc

### C14 · M0 üçün minimum siyahı və dörd ayrı hüquq qərarı

Aşağıdakılar təhvil üçün planlaşdırılan resurslardır. Heç biri bu turda yaradılmayıb və ya götürülməyib. **WG** nəzərdə tutulan daxili müəllif qrupudur. Həqiqi müəllifin adı, yaradılma və ya əldəetmə tarixi, fayl versiyası və hüquq sənədinin daxili nömrəsi əsər yarananda hər fayl üçün ayrıca yazılacaq. **v1 / 29.12.26** hazırkı tələbin tarixidir. **Öz** komandanın sıfırdan işi üçün nəzərdə tutulmuş statusdur. Açıq lisenziya seçilməyib. **Şərtli** yalnız müəlliflik və layihədaxili istifadə hüququ sənədləşəndən sonra yerli sınaq üçündür. “Yox” hazırkı işdə icazə verilmədiyini bildirir.

| Resurs və say | Müəllif / mənbə | Versiya / tarix | Lisenziya, planlı dəyişiklik və istinad | Xam yayım | Oyunda | Generativ sistemə | Dəyişdirilmiş faylı paylaş | Faktiki nəticə |
|---|---|---|---|---|---|---|---|---|
| V01 · Döşəmə, qapı, iki yan və bir qısa divar, yollar | WG / C1 | v1 / 29.12.26 | Öz, sadə həcmlər, ayrıca toqquşma, V01 müəllif qeydi | Yox | Şərtli | Yox | Yox | yoxlanmayıb |
| V02 · F0 xətti, nişan, L1 sınaq lövhəsi | WG / C1, C8 | v1 / 29.12.26 | Öz, qat və xətt, V02 | Yox | Şərtli | Yox | Yox | yoxlanmayıb |
| V03 · Bir insan bazası və skelet, 12 şəxs | WG / C2 | v1 / 29.12.26 | Öz, sadə bədən hissələri və rol fərqləri, V03 | Yox | Şərtli | Yox | Yox | yoxlanmayıb |
| V04 · Bir at bazası və skelet, 4 at | WG / C2, C9 | v1 / 29.12.26 | Öz, hissəli həcm və dayaq nişanları, V04 | Yox | Şərtli | Yox | Yox | yoxlanmayıb |
| V05 · Yəhər, cüt üzəngi, cilov, dörd dəst | WG / C9 | v1 / 29.12.26 | Öz, bağ nöqtələri, V05 | Yox | Şərtli | Yox | Yox | yoxlanmayıb |
| V06 · Qılınc və qalxan nümunələri | WG / C3, C9 | v1 / 29.12.26 | Öz, tutacaq və blok həcmi, V06 | Yox | Şərtli | Yox | Yox | yoxlanmayıb |
| V07 · Yay, kiriş, ox, oxqabı, iki oxçu | WG / C3 | v1 / 29.12.26 | Öz, bir ox nümunəsi və şəxsi sursat uçotu, V07 | Yox | Şərtli | Yox | Yox | yoxlanmayıb |
| V08 · İnsan klipləri | WG / C9 | v1 / 29.12.26 | Öz, dayanma, addım, oturuş, zərbə, blok, gərmə, saxlama, ləğv, buraxma, itki, V08 | Yox | Şərtli | Yox | Yox | yoxlanmayıb |
| V09 · At və minici uyğunluğu | WG / C9 | v1 / 29.12.26 | Öz, duruş, addım, yortma, dönmə, yavaşıma, dayanma, V09 | Yox | Şərtli | Yox | Yox | yoxlanmayıb |
| V10 · Daş, parça, dəri, metal, ağ-qara etalon və işıq | WG / C10 | v1 / 29.12.26 | Öz, rəqəmli səthlər, bir günəş və sadə fon, V10 | Yox | Şərtli | Yox | Yox | yoxlanmayıb |
| V11 · Hərf cizgiləri, rol, əmr, ox, nəticə, qayıdış və təkrar işarələri | WG / C8, C13 | v1 / 29.12.26 | Öz, Azərbaycan əlifbası və rəqəmlər üçün ilkin əl cizgiləri, V11 | Yox | Şərtli | Yox | Yox | yoxlanmayıb |
| V12 · Xarici model, hazır klip, şrift, foto və ya mağaza paketi | Müəllif və konkret fayl məlum deyil | Redaksiya və tarix açıq | Hüquq və dəyişiklik açıq, istinad çatmır. Uyğun V01–V11 əvəzi qalır | Yox | Yox | Yox | Yox | yoxlanmayıb |

V12 minimuma daxil deyil. Kənar model üçün V01 və ya V03–V07, naməlum klip üçün V08–V09, foto və tekstura üçün V10, lisenziyası aydın olmayan şrift üçün V11 işlədilir. Hər gələcək fayl üzrə tam ad, mənbə ünvanı və ya daxili yaradılma qeydi, versiya, tarix, əldəetmə yolu, lisenziya nüsxəsi, daxil olan hər komponentin hüququ, kommersiya dairəsi, dəyişiklik, tələb olunan müəllif mətni, mənşə nişanı və dörd qərarın dəlili saxlanır. Yaradılmış əsər üçün açıq yayım ayrıca qərara bağlıdır. Mağaza və ya hazır animasiya faylı həmin icazəni avtomatik almır.

[Unity Asset Store qaydaları, 04.12.2024, §3.8 və Əlavə 1 §§2.2.1, 2.2.1.1(g)](https://unity.com/legal/as-terms) · baxış 29.12.2026. Standart faylın məhsul daxilində istifadəsi ayrıca xam yayım icazəsi vermir. Təchizatçının və ya Unity-nin tələb edilən açıq razılığı olmadan faylı və onun təsvirini generativ girişə göndərmə. Xüsusi lisenziya və məhdud paketlər ayrıca yoxlanır.

**Təmiz təhvil sınağı · R11/X08.** İcazə sənədini, imzanı, şəxsi məlumatı, giriş məlumatını, hesab görüntüsünü və məhdud xam modeli qapalı saxla. Açıq qeyddə yalnız status və daxili istinad olsun. Fayl siyahısı, tarixçə, Git LFS, önizləmə, ehtiyat arxivi və buraxılış paketi ayrı yoxlanılsın. Sınaq siyahısında icazəsi geri çəkilmiş bir mənbənin iki təkrar nəşrini tək mənşəyə bağla. Ondan istifadə edən faylları, önizləməni və nüsxələri buraxılışdan çıxar. Təmiz nüsxə yalnız V01–V11 ilə açılmalıdır. Faktiki nəticə — yoxlanmayıb.

### C15 · Meshy üzrə sərhəd

**M0-da istifadə yoxdur.** G 243-dəki müşahidə əvvəlki hesab vəziyyətinə aiddir. Cari hesab, plan, giriş, bölgə, qalıq və alış ekranı yoxlanmayıb. Aşağıda yalnız açıq sənədlərdən istifadə olunub. Bütün keçidlərə baxış tarixi 29.12.2026-dır.

| Ayrı məsələ | Açılmış ilkin mətn və qərar |
|---|---|
| Müqavilə tarixi | [Terms of Service, əsas mətnin başlığı](https://www.meshy.ai/terms-of-use) 01.01.2027 yenilənmə tarixi göstərir. 29.12.2026-da qüvvədə olan redaksiyanı bununla təsdiqləmək olmur. Hesabın qəbul etdiyi həmin tarixə aid nüsxə çatmır. Aşağıdakı yardım məlumatları yekun icazə sayılmır. |
| Model və tekstura | [Kommersiya istifadəsi, Free və ödənişli planlar](https://help.meshy.ai/en/articles/16102098-can-i-use-meshy-assets-commercially) Free üçün CC BY 4.0 və istinadı, ödənişli məxfi iş üçün qanuni giriş materialının vacibliyini göstərir. Giriş fotosu, qalereya seçimi, istehsal günü və satış hüququ ayrıca yoxlanmalıdır. |
| Klip və skelet | [Animation Library, Motion, bölmələr 1–4](https://help.meshy.ai/en/articles/900000394-animation-library-motion-and-ai-identifiers-what-your-license-covers) hazır kitabxana animasiyası və avtomatik skeletin Meshy personajına bağlılığını və ayrıca yayım məhdudiyyətini göstərir. Öz sorğusu ilə Motion Swift ayrı kateqoriyadır. Motion Prime üçün Avropa İttifaqı, Böyük Britaniya və Cənubi Koreya üzrə mövcudluq və yayım məhdudiyyətini ayrıca yoxla. Öz insan və at kliplərimiz V08–09 qalır. |
| Endirmə | [Free plan, Downloads](https://help.meshy.ai/en/articles/15696428-what-is-included-on-the-free-plan) uyğun teksturasız Meshy 6 Lite üçün ayda ən çox 10 endirmə imkanını təsvir edir. Teksturalı Lite, adi Meshy 6/7 və 3D Agent üçün eyni hüquq fərz edilmir. Kreditin olması konkret faylı endirməyə sübut deyil. |
| Mənşə nişanı | [AI identifiers, §2.4 izahı və FAQ 7](https://help.meshy.ai/en/articles/900000394-animation-library-motion-and-ai-identifiers-what-your-license-covers) üzrə XMP daxil olmaqla maşınla oxunan işarələri qəsdən silmə və dəyişmə. Adi format çevirməsində sahə itərsə ilkin faylı qapalı saxla, vasitəni, versiyanı, tarixi və itən sahəni qeyd et. |
| Veb | [Veb qiymətləri, rigging və animation](https://docs.meshy.ai/en/webapp/pricing) ilə [əməliyyat üzrə yardım cədvəli](https://help.meshy.ai/en/articles/10000507-how-many-credits-does-each-generation-task-cost) arasında müvafiq 0/0 və 5/3 kredit fərqi var. Tarif, alət, giriş növü və konkret əməliyyat ekranı tutuşdurulmadan büdcə təsdiqlənmir. |
| API | [API Pricing, giriş və dayandırılma qeydi](https://docs.meshy.ai/en/api/pricing) Pro və yuxarı plan kreditlərini göstərir. meshy-7 üçün 3D generasiyanın dayandırılması 31.12.2026, meshy-6 üçün 28.01.2027 kimi elan edilib. Birinci tarix tekstura modelinə aid edilməyib. API tarixlərini veb tətbiqə köçürmə. |

**Yeganə gələcək namizəd G 535-dəki M01 bükülmüş yük kisəsidir.** Yaxın planda əhəmiyyətli qırış və ağız bağının əllə düzəldilməsi ölçülmüş vaxt itkisi yaradarsa yenidən hesabla. Eyni nəticə üçün bir qəbul edilmiş kisəyə düşən əl vaxtı = həcm + ağız və dib + qırış + səth + uzaq detal + idxal + düzəliş. Alternativ vaxt = icazə yoxlaması + hazırlıq + bütün rədd edilmiş cəhdlərə sərf olunan əmək + seçim + təmizləmə + eyni keyfiyyət yoxlamaları + təkrar iş. Gözləmə müddətini əməkdən ayrı yaz. Hər yolun ümumi saatını qəbul olunmuş sayına böl. Sıfır qəbulda vahid maya dəyəri naməlum qalır. Yalnız müsbət vaxt fərqi, həmin fərqin tariflə dəyərinin əlavə xərcdən çox olması, hüquq və endirmənin təsdiqi və ayrıca xərc razılığı yenidən baxışa əsas verir. Hazırda saat, tarif və qənaət məlum deyil.

### C16 · WG əmək və əlavə xərc uçotu

| İş | Mövcud / plan iş saatı | Faktiki iş saatı | Təkrar iş saatı / rədd sayı | Əmək tarifi | Bir dəfəlik əlavə xərc | Aylıq yeni xidmət |
|---|---|---|---|---|---:|---:|
| Sənəd, sxem və audit | açıq / açıq | vaxt qeydi yoxdur | açıq / açıq | açıq | 0 AZN | 0 AZN |
| Mənbə və hüquq yoxlaması | açıq / açıq | vaxt qeydi yoxdur | açıq / açıq | açıq | 0 AZN | 0 AZN |
| Gələcək həndəsə, insan, at və bağlar | açıq / açıq | başlanmayıb | açıq / açıq | açıq | 0 AZN | 0 AZN |
| Gələcək klip, idxal, səth və UI | açıq / açıq | başlanmayıb | açıq / açıq | açıq | 0 AZN | 0 AZN |
| Gələcək cihaz və oyunçu sınaqları | açıq / açıq | başlanmayıb | açıq / açıq | açıq | 0 AZN | 0 AZN |

M0 üçün əlavə alış və xidmət tavanı sıfırdır. Meshy xərci 0 kreditdir. Həftəlik uçotda ilk iş saatı ilə təkrar işi ayrı topla. Hüquq yoxlaması üçün sərf olunan əmək həmin sətrə bir dəfə yazılır. Faktiki vaxt və tarif olmadan ümumi əmək dəyəri hesablanmır.

<a id="bolme-7"></a>

## 7. Bakı və tarixi bərpa üçün açıq dəlillər

### C17 · Real məkana keçməzdən əvvəl

Bütün xarici istinadlara baxış tarixi 29.12.2026-dır. Tarixi iddianın əminlik səviyyəsi ilə mənbəyə girişin uğurlu olması ayrı saxlanır. M0-da şəhər məlumatı idxal edilmir.

| İlkin qeyd və audit | Dəqiqləşmiş mövqe və səbəb | Qəbul üçün qalan dəlil |
|---|---|---|
| G 28–60 · B.1, B.5, R14 | [Overture, Attribution, Buildings](https://docs.overturemaps.org/attribution/) OSM mənşəyini paylaşa bilər. Üst-üstə düşən iki kontur müstəqil ölçü sayılmır. [OSMF, Computer games and simulations](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines#Computer_games_and_simulations) üzrə menyu və ya titrlərdə oxunaqlı müəllif və ətraflı lisenziya məlumatı planlaşdır. [ODbL 1.0 §§4.3–4.7](https://opendatacommons.org/licenses/odbl/1-0/) üzrə törəmə baza və ondan hazırlanan ictimai məhsulun öhdəliklərini ayır. | Obyekt nömrəsi, buraxılış, tarix, ilkin təchizatçı, yüksəklik üsulu, həyət və keçid boşluğu. Tətbiq olunarsa törəmə baza və ya onu bərpa edən dəyişiklik, əlavə və üsul maşınla oxunaqlı, onlayn pulsuz təklif edilməlidir. Oyun kodunu ayrıca qiymətləndir. |
| G 35–53, 66–75 · B.1, R05/R14 | [Copernicus DEM, 2023_1, GLO-30](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) tikililəri də əks etdirən səth modelidir, yüksəklik EGM2008-ə bağlıdır. [USGS SRTM 1 Arc-Second, Product Specifications](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-digital-elevation-shuttle-radar-topography-mission-srtm-1) EGM96 istifadə edir. Üfüqi UTM 39N seçimi bu şaquli fərqi aradan qaldırmır. | Eyni şaquli istinada çevirmə, yerli sıfır, tarix və müstəqil yoxlama nöqtələrində qalıq xəta. [QGIS 3.44, Georeferencer](https://docs.qgis.org/3.44/en/docs/user_manual/managing_data_source/georeferencer.html) üzrə bağlama nöqtələri ilə ayrıca yoxlama nöqtələrini ayır. Şəbəkəni sıxlaşdırmaq qapı enini, səki və pilləni ölçmür. |
| G 79–89 · B.1, R14 | [UNESCO 958, təsvir](https://whc.unesco.org/en/list/958/) XII əsr divarlarına aiddir. İki müdafiə xətti ilə yanaşı iki tağı ayır. [Qoruq, Qala divarları](https://icherisheher.gov.az/monuments/show/qala-divarlari) XIX əsrin ortalarını göstərir. [Qoruğun elmi toplusu, çap s.129–130](https://icherisheher.gov.az/uploads/literature/pdf/icerisehertarixde_tarix-iceriseherde1544605536.pdf#page=130) 1886 qərarı və 1887 istifadəyə verilmə tarixini təqdim edir. Eyni qurumun iki mətni arasındakı fərq qalır. | Bakı Şəhər Dumasının ilkin qərarı, tarixli plan, yerində ölçü və müxtəlif hündürlüklərdə en kəsikləri çatmır. Müasir qoşa görünüş 1501-ci ilə köçürülmür. M0 tək bədii qapıdır. Şərur ssenarisi üçün ayrıca coğrafiya və atlı atış sınağı nəzərdə tutulur. |
| G 146–148 · B.2, O2 | [Milli Azərbaycan Tarixi Muzeyi, Azərbaycan müdafiə silahları, çap s.71, inv. 371](https://www.azhistorymuseum.gov.az/uploads/books/files/2021/03/azhistorymuseum.gov.az_863_Azrbaycanin_mudafi_silahlari_Defence_w.pdf#page=71) üzrə uzunluq azərbaycanca 70 sm, ingiliscə 80 sm-dir. Eyni inventarın iki dilidir. 75 sm orta qiyməti ölçü kimi götürmək olmaz. | İnventar kartı, başlanğıc və son ölçü nöqtələri və muzeyin dəqiqləşdirməsi çatmır. Hələlik yalnız quruluş istinadı. M0 sadə geyimdən istifadə edəcək. |

İki yerli PDF-in birbaşa ünvanında giriş çətinliyi oldu. Qapı və zireh üçün yuxarıdakı səhifələrin mətni axtarışda açılan indekslənmiş PDF-dən yoxlandı. İlkin arxiv qərarı və inventar kartı əldə edilməyib. Şəkil, kommersiya çəkilişi, məkan və müasir fasad üzrə istifadə icazəsi açıqdır. Hər dövr üçün mövcud qalıq, sonrakı bərpa, tarixi fərziyyə və oyun məqsədli dəyişiklik ayrı saxlanmalıdır. Tarix, görünüş, toqquşma, yol, göz və ox qatlarının versiyası tutuşmayanda həmin məkan qəbul olunmur. Müasir at ölçüsü tarixi qoşunun cinsini sübut etmir.

### C18 · Audit Əlavə B.6-da natamam qalan altı istinad

Nömrələr auditdəki 117 ünvanın sırasıdır. Baxış 29.12.2026. Beş Blender səhifəsi birbaşa axtarışdan tam oxunmadığı üçün rəsmi təlimatda brauzerlə açıldı. London Xartiyası üçün ilkin PDF-in indekslənmiş mətninə baxıldı. Altı istinad üzrə aidiyyəti mətn əlçatandır. Bu cədvəl bütün 117 ünvanın yenidən yoxlanması iddiası daşımır.

| № / G sətri | İlkin mənbə və açılan hissə | Status və tətbiq həddi |
|---|---|---|
| 30 / 98 | [Blender 5.0, Instance on Points](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/instances/instance_on_points.html) | Mətn açıldı. Eyni həndəsənin təkrar istifadəsi mümkündür. Mühərrikdə yaddaş və çəkiliş sayı ayrıca ölçüləcək. |
| 31 / 105 | [London Charter 2.1, s.8, prinsip 4, Documentation](https://londoncharter.org/fileadmin/templates/main/docs/london_charter_2_1_en.pdf#page=8) | Müvafiq mətn oxundu. Mənbə, üsul, interpretasiya və qeyri-müəyyənliyin izini saxla. Bu sənəd Bakının həndəsi ölçüsünü vermir. |
| 39 / 135 | [Blender 5.2 LTS, Armature Deform, With Automatic Weights](https://docs.blender.org/manual/en/5.2/animation/armatures/skinning/parenting.html) | Mətn açıldı. Avtomatik çəkilər ilkin mərhələdir. Çiyin, barmaq, diz və budda düzəliş ehtiyacı C9 ilə yoxlanır. |
| 51 / 193 | [Blender 5.3, Rigify Basics, metarigs](https://docs.blender.org/manual/en/5.3/addons/rigify/basics.html) | Mətn açıldı. Basic Human üz və barmaq detalları üçün kifayət etmir. Horse başlanğıc şablonudur. Kiriş və yəhər uyğunluğu ayrıca tələbdir. |
| 56 / 220 | [Blender 4.5 LTS, License](https://docs.blender.org/manual/en/4.5/getting_started/about/license.html) | Mətn açıldı. Proqramın GPL şərtləri ilə müəllifin öz bədii işini ayır. İdxal olunan xarici komponentin hüququ ayrıca qalır. |
| 87 / 309 | [Blender, glTF 2.0, Materials və Export](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) | Mətn açıldı. Dəyişən latest ünvanında baxış zamanı 5.3 göstərilirdi. Kanal və tekstura ixracı barədə izah var. URP-yə keçidi C10/X07 təsdiqləməlidir. |

Bu versiyalar istinad edilən təlimatların versiyalarıdır. Layihədə bir neçə Blender versiyasının quraşdırıldığı mənasına gəlmir.

<a id="bolme-8"></a>

## 8. Auditdəki düzəlişlərin izi

İş ardıcıllığı üzrə əvvəl **QA_Cross_Agent_Audit.md**, sonra **World_Graphics_Report.md** tam oxunub. G ilkin World & Graphics sənədinin sətirləridir. Audit nömrələri həmin auditin bölmə və sətirləridir. 29.12.2026 tarixli M0 məktubundakı R01a, R01b və R02 uyğunsuz köhnə təklifləri əvəz edir. M0 kodları tutuşdurmaq üçündür. İlkin sınaq kodları qalır.

### C19 · §3.2 üzrə çıxılmış doqquz bal

İlkin audit 56+35=91 baldır. O1 və O3-də itki yoxdur. Cədvəldə hər sətir ayrıca bir balın səbəbidir. Audit sütunundakı nömrələr sətir nömrələridir. Yazılı düzəlişin verilməsi balın avtomatik bərpası deyil. Yeni qiyməti müstəqil QA müəyyən edir.

| İtki və ilkin yer | Audit | Düzəldilmiş ifadə və səbəb | Harada, qəbul üçün hansı iş qalıb |
|---|---|---|---|
| O2③ −1 · G 79–89, 146–148, 230–259 | Sətir 101, R11, B.4 | Gələcək tarixli şərt cari hüququ təsdiqləmir. Hesab görüntüsü köhnədir. | C15, C17. Həmin günə qüvvədə olan müqavilə və konkret nəticənin hüquq dəlili çatmır. |
| O4② −1 · G 117–135, 214–259, 373–384 | Sətir 103, R07, B.3 | İlk turda yalnız daxili piksel dəyişir. Qarışıq ayarlar səbəbi gizlədirdi. | C11. Faktiki bufer ölçüsü, parametr siyahısı və hər profilin xam kadr sırası lazımdır. |
| O5③ −1 · G 113, 243–290, 548 | Sətir 104, R11, B.4–5 | Generativ giriş icazəsi, dəyişmiş nüsxə və XMP ayrıca yazılır. Oyun lisenziyası bütün istifadələri həll etmir. | C14–C15. Fayl üzrə imza, icazə və mənşə qeydi, X08 təmiz nüsxə sınağı qalır. |
| O6⑤ −1 · G 208, 575–584, 617–623 | Sətir 105, R02, §7.1 | Rəhbər qaydanı seçir, M0-v1 buraxılış və ləğvi ayırır, GD icra edir, WG göstərir. Təhvil özü ox yaratmır. | C6–C9. X01-də t−Δ, t, t+Δ üçün giriş, ox, sursat və kamera üzrə eyni zamanlı qeyd lazımdır. |
| W1② −1 · G 28–113, 584 | Sətir 106, R05/R14, B.1 | Aşağı en həddi ən böyük tələblə müqayisə olunur. 10 sm fərq avadanlıqla itə bilər. | C1–C5, C17. Ən dar kəsik, əks axın, dayanma və açılma izi. Tarixi iddia üçün ayrıca yerli ölçü. |
| W2⑤ −1 · G 117–208, 590–596 | Sətir 107, R06, §4.2 | Dırnaq, yəhər, əl, kiriş və ox bir zaman xəttində yoxlanır. Yəhər qalığı təbii hərəkətdən ayrılır. | C9. Faza nümunələri, təsdiqli istinad, ölçülər, hər iki kamera və GD hadisəsi lazımdır. |
| W3③ −1 · G 212–290, 309, 617 | Sətir 108, R12, B.2 | WG bir çevirməyə cavabdehdir. ORM-ni birbaşa URP kimi oxumaq metallığı və hamarlığı dəyişə bilər. | C10/X07. Hər iki idxalın kanal qiymətləri, şəkilləri, seçimləri və material sayı lazımdır. |
| W4④ −1 · G 326–425, 598–599 | Sətir 109, R08, B.3 | 2800 planı 2550 həddini 250 MiB aşır. Azaltma sırası və iki tavan hesablanıb. | C12. Faktiki büdcə, pik, on təkrar, qorunan təhlükə və giriş qeydi qalır. |
| W4⑤ −1 · G 326–425, 598–599 | Sətir 109, R07, §8.3 | İlk keçid, 60 və 90 saniyə, isti və qızmış gediş ayrı qərar alır. Orta sürət təkbaşına kifayət etmir. | C11–C13. İlk düymə, 50/100 ms sərhədləri, üç isti və qızmış gedişin xam izi lazımdır. |

### C20 · Ortaq mübahisələr, əvvəlki kodlar və qəbul dəlili

| İlkin yer → audit | M0-v1 düzəlişi və səbəbi | Əlaqəli kodlar və gələcək dəlil | Faktiki nəticə |
|---|---|---|---|
| G 603–613 → §7.2, sətir 485, R01 P0 | R01a/b və C6 tətbiq olunur. 360-da əvvəl iştirak, sonra yekun. Təkrar ekran ikinci nəticə yaratmır. | GD-08/09/10, WG-13/17, AH-12, AI-11/12/13, QA-07/08/09/10/12, X02/X06. C7a, M0-14, nəticə yazısından əvvəl və sonra bərpa nüsxəsi | yoxlanmayıb |
| G 208, 562, 596 → §7.1, sətir 315, R02 P0 | Yeni əmrləri bağlamaq və rəqibin planını dayandırmaq təklifi ləğv olunub. Sağ adam varis olur. İdarəçi, komandir və kamera ayrıca izlənir. | GD-06/07, WG-07/10, AH-04/05, AI-05/06, QA-03/04, X01/X05. C7b və C8-də hər iki tərəfin eyni an qeydi | yoxlanmayıb |
| G 556–570, 598 → §12.3, R03 | Tək əmrlə həll və müşahidə ilə dəyişən əmr müqayisə edilir. Məcburi atış süni üstünlük verərdi. | QA-16, C3, C8, C13. Beş anonim müşahidə, səbəb, ilkin səhv və təkrar niyyəti | yoxlanmayıb |
| G 355–363, 593 → §9, R04 | Kamera və gizli yol xərcindən xəbər yaranmır. Müşahidə yoxdursa gizli sol/sağ fərqi qərarı dəyişməməlidir. | GD-11, AH-01/02/03/10, AI-01/02/04. Eyni xəbər, fərqli gizli mövqe, sonra həqiqi şahid və vaxt qeydi | yoxlanmayıb |
| G 584, 591–592 → §4.3, R05 | Bir nəfərin keçməsi bölüyün çatması üçün yetərsizdir. Eyni əmr və yol versiyası tələb olunur. | GD-02, WG-05/06, AH-06/07, AI-08/09/10, QA-06/20, X03. 2+1 növbəsi, həqiqi bağlanma və gec cavab | yoxlanmayıb |
| G 199–208, 593–595 → §4.2, R06 | M0-da tək istiqamət kifayətdir. Animasiya detalı təmas və sursatı dəyişə bilməz. | WG-08, AH-12, AI-19, QA-04/07, GD-15 qismən, X04. Hadisə və video, boş, daş, blok, dəymə | yoxlanmayıb |
| G 309, 427, 617 → §4.3, B.2, R10/R12 | Unity və URP müqayisə namizədidir. Unreal FBX izahı Unity-də uyğunluğu sübut etmir. | WG-09/14, X07, C10. Dəqiq proqram versiyası, təmiz idxal, 1 m, kanal və bağların fərqi | yoxlanmayıb |
| G 348–363, 581, 599 → §8.2, R13 | 24+24 M1-dir. M0-ın 16 hərəkətli bədənindən 62-yə nəticə köçürülmür. | GD-12, WG-14/15, AH-11/19, AI-18, QA-14. M1-də ayrıca görünən, fərdi hesablanan, təmasda və atlı sayları, eyni dar yol | yoxlanmayıb |
| G 79–113, 166–185, 554 → B.1–2, R14/R15 | Tək bədii giriş saxlanır. Tarixi yer, qoşun və cins üçün ayrıca dövr dəlili tələb olunur. | GD-13, WG-02/03, AH-15–18, AI-03. C17, tarixli plan və hər qatda eyni versiya | yoxlanmayıb |
| G 243–290, 548 → B.4–5, §12, R11/R18 | Məhdud materialın icazəsi və əmək ayrıca izlənir. Sıfır alış əmək saatlarını göstərmir. | WG-18, AH-15/20, AI-20, QA-24, X08. C14–C16 və təmiz nüsxə. Anım materialı M0-a daxil deyil | yoxlanmayıb |

**Qəbul qeydi.** Hər gələcək gedişdə ssenari, məkan, paket versiyası, cihaz və profil, başlanğıc, Δ, giriş, gözlənti, faktiki nəticə, ilk fərqlənən an, video və ya hadisə qeydi, məsul, düzəliş və eyni halın təkrarı saxlanır. Bir neçə kodun eyni cədvəldə olması onları ayrı icra edilmiş sınaqlara çevirmir.

**Növbəti təhvil.** GD üçün C1–C4 ölçü və atış nöqtələrini, C6–C7 yekun və idarə ardıcıllığını, C9–C10 hərəkət və idxalı müəyyən edir. AI & History üçün C5 səth, tıxac və açılma siqnalını, C17 tarixi sərhədi verir. QA üçün C7 və C8 eyni hadisənin məntiq və ekran tərəflərini, C11–C13 isə gələcək sınaq protokolunu verir. Hazırkı təhvil yalnız bu sənəddir.
