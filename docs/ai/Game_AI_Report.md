# Azərbaycan tarixi oyunu üçün süni intellekt

**AI & History · 29 dekabr 2026 · Texniki araşdırma və dizayn tövsiyəsi**

[Layihə](https://github.com/nhesen/azerbaycan-tarixi-oyunu) · [Oxunmuş README](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/main/README.md) · [Tarixi araşdırma](../history/Azerbaijan_History_Report.md)

> **Tövsiyə.** İlk döyüşdə sərkərdə mümkün planların faydasını müqayisə etsin, bölük seçilən əmri mərhələlərlə icra etsin, əsgər isə öz hərəkətinin hansı mərhələdə olduğunu saxlasın. Bütün səviyyələr üçün ortaq tələb qərarın həmin anda əldə olan məlumatla izah edilə bilməsidir.

**Hesabatın həcmi.** 13 mövzu, gələcək yoxlama üçün 20 sınaq nümunəsi və 25 texniki mənbə.

**Status.** GitHub-da açıq repozitoriyanın əsas budağı olan `main` və README oxundu. Oxunan README faylının Git identifikatoru `0ef46438348bb8cdbfaf9d34fc12d7de163cf0d3`-dür. Bu, faylın məzmununu tanıdır. Layihə konsepsiya mərhələsindədir. Mühərrik, ilk səhnə, sayğac sərhədləri və AI parametrləri seçilməyib. Aşağıdakı həllər təklifdir. Kod, işlək versiya, təlim və performans ölçməsi yoxdur. Mötərizədə T nömrələri sondakı mənbələrə aiddir.

**Oxu xəritəsi.** 1–4-cü bölmələr qərarın necə yarandığını, 5–7-ci bölmələr ordunun necə hərəkət etdiyini, 8–11-ci bölmələr uyğunlaşma və şəxsi münasibətləri, 12–13-cü bölmələr hesablama xərci və öyrənmə üsullarını izah edir. 14–16-cı bölmələrdə gələcək sınaqlar, seçimlər və istinadlar var.

## 1. Oyunçu nə görəcək? NPC davranışı

NPC kompüterin idarə etdiyi personajdır. Bu layihədə eyni oxçu bir an NPC, növbəti an oyunçunun idarə etdiyi personaj ola bilər. Ona görə üç şey ayrı saxlanmalıdır. **Kimdir? Kim idarə edir? Hansı əmr qüvvədədir?**

Bədii “Qala qapısı” seçilərsə, hər orduda 1 sərkərdə, 11 piyada, 6 oxçu və 6 süvari var. İki sərkərdə də atlıdırsa 48 insan və 14 at alınır. Oyunçu bir personajı götürəndə insan sayı sabit qalır. At və süvari hərəkətdə əlaqəli cütdür. Onları eyni mövqedə bir-birindən yayınmağa çalışan iki müstəqil döyüşçü kimi hesablamaq tıxac yarada bilər.

**Bir qərarın izahı.** Qarşı tərəfin piyadası geniş küçədə iki atlı görür. Döngədə divar baxışı kəsir. Xəbər sərkərdəyə çatanda atlıların son göründüyü yer məlumdur. Sərkərdə qapıdakı dəstəni çıxarsa dar keçidi zəiflədəcək. O, ehtiyatın bir hissəsini kəsişməyə göndərir. Atlılar başqa yol seçərsə, oyunçu səhv ehtimalın yaratdığı boşluqdan istifadə edə bilər. Nəticə ekranında müşahidə və əmr göstərilə bilər. “Buna görə qalib gəldin” qənaəti üçün səbəb ayrıca yoxlanmalıdır.

### 1.1. Mühərrikdən qərara gedən məlumat

| Məlumat | Kimə açıqdır | İstifadə sərhədi |
|---|---|---|
| Dünyanın tam vəziyyəti | Fizika, qayda və sınaq alətləri | Hədəf gizlənəndə onun həqiqi koordinatı rəqibin planına birbaşa ötürülmür |
| Görmə | Müvafiq göz nöqtəsi olan personaj | Baxış istiqaməti, məsafə, maneə və son müşahidə vaxtı nəzərə alınır |
| Səs | Səsi ala bilən personaj | Məsələn, nal səsi ehtimal olunan sahəni göstərir. Səsin özü şəxsin kimliyini açıqlamır |
| Xəbər | Xəbəri almış bölük və ya sərkərdə | Göndərən, müşahidənin vaxtı, çatma anı və dəqiqlik saxlanır |
| Son məlum mövqe | Əvvəllər məlumat almış tərəf | Yeni müşahidə olmadıqca gizli hədəflə birlikdə hərəkət etmir |
| Ehtimal | Qərar verən tərəf | Son istiqamət və keçmiş seçimlərdən yaranır. Yeni dəlil ehtimalı dəyişə bilər |
| Saat və meydan göstəricisi | Yalnız qayda ilə icazə verilən tərəflər | İctimai məlumat seçilərsə hər iki tərəfə eyni qayda tətbiq olunur |
| Kamera, siçan və seçilməmiş əmr | Oyunçu | Kameranın yüksəlməsi əsgərin görmə məsafəsini artırmır |

Görmə, eşitmə və yaddaşdakı məlumatın köhnəlməsi üçün tətbiq nümunələri T05–T06-da verilir. Buradakı xəbər ötürmə qaydası layihə təklifidir. Bir xəbəri üç əsgərin təkrar etməsi üç müstəqil müşahidə yaratmır. Əvvəlki xəbər gec çatarsa daha təzə müşahidəni silməməlidir.

Tarixi və müasir variantda ordular eyni qala bilər. Sonradan tikilmiş bina yolu və baxışı kəsirsə, cari səhnənin həndəsəsi əsasdır. Bir məkanın keçilə bilməsi, görünməsi və oraya oxun çatması üç ayrı sualdır. Məsələn, oxçu hədəfi görür, amma qabağından keçən yoldaşı atış xəttini bağlayır.

### 1.2. Personajı təhvil alma

| An | Təklif edilən davranış | Qorunan məlumat |
|---|---|---|
| Oyunçu oxçunu seçir | Əlçatanlıq və canlılıq yenidən yoxlanır. İdarəetmə bir qərar anında ötürülür | Şəxs, mövqe, sürət, silah, oxlar, bölük |
| Yay gərilib, ox hələ buraxılmayıb | Oyunçu gərməni davam etdirə və ya yayı endirə bilər. Köhnə AI əmri sonradan özbaşına atəş açmır | Ox xərci hələ yoxdur |
| Ox artıq buraxılıb | Oxun uçuşu davam edir. Eyni atış yenidən işə düşmür | Bir ox, bir buraxılma hadisəsi |
| Oyunçu oxçudadır | Sərkərdə üçün ilkin təklif təhlükədən qorunmaq və mövqeyə yaxın qalmaqdır. Yeni strateji əmr vermir | Piyadanın əvvəlki əmri və rəqibin yaddaşı |
| Geri dönüş | Oxçu real vəziyyətindən cari bölük əmrinə qoşulur. Kamera sərkərdənin indiki mövqeyinə keçir | Yaralar, qalan oxlar, yer və gedən hərəkət |
| Hədəf bu arada sıradan çıxıb | Keçid dayandırılır və səbəb göstərilir. Geri dönüş mümkün deyilsə ayrıca təsdiqlənmiş davam qaydası lazımdır | Heç kim yenidən yaradılmır |

Animasiya komandası oxun həqiqətən ayrıldığı anı göstərməlidir. Proqramçı həmin hadisənin iki dəfə işlənməsinin qarşısını alır. Buraxılmanı artıq animasiya başlamış saymaq oyunçunun nəzarət hissini azalda bilər. Bayraqdarla davam etmək açıq seçimdir.

## 2. Behavior Trees — davranış ağacları

Davranış ağacı tapşırığı kiçik qərarlara bölür. **Ardıcıllıq** addımları sıra ilə yoxlayır, uğursuz addımda dayanır. **Seçici** bir yol alınmadıqda digərini yoxlayır. Addım uğurlu, uğursuz və ya davam edən ola bilər. Əsgərin qapıya getməsi bir neçə saniyə çəkirsə bu müddətdə nəticəsi “davam edir” qalır. Ağacın hansı şərtləri yenidən yoxladığı və başladığı işi nə zaman dayandırdığı konkret tətbiqdən asılıdır. (T01–T03)

**“Keçidi saxla” üçün nümunə.**

1. Əmr qüvvədədirmi və bölük hələ onu icra edə bilirmi?
2. Yeni üstün əmr gəlibsə köhnə hərəkəti təhlükəsiz keçid anında bitir. Hərəkətə dair köhnə cavablar sonradan yeni əmri dəyişməsin.
3. Keçidə çatılmayıbsa yer ayır, keçilə bilən marşrutu izlə. Ön sıra sıxlaşıbsa arxa sıra qısa müddət gözləyə bilər.
4. Mümkün yol yoxdursa “Keçid bağlıdır” xəbərini ver. Yeni məlumat gələnədək hər kadrda eyni axtarışı təkrarlama.
5. Mövqedəsənsə girişi qoru. Yaxın təhlükə bitəndə tapşırığın sahəsinə qayıt. “Saxla” əmri yerə çatanda bitmir.

**Üstünlük.** Piyada və oxçu “yaxın təhlükədən qorun” hissəsini paylaşa bilər. **Risk.** Hər kiçik xəbər yuxarı budağı işə salarsa oxçu yayı dəfələrlə gərib endirər. Yalnız əmr dəyişikliyi, real təhlükə və ya hədəfin itməsi kimi səbəblər davam edən işi kəsməlidir. Böyük ağacda qərarın səbəbi itirsə, son seçilmiş budaq və imtina səbəbi görünməlidir.

## 3. Finite State Machines — sonlu vəziyyət maşınları

Bu üsul personajın hazırda hansı vəziyyətdə olduğunu və hansı hadisənin onu növbəti vəziyyətə keçirəcəyini müəyyən edir. Oxçunun silah vəziyyətləri üçün uyğundur. (T01, T04)

| Cari vəziyyət | Keçid səbəbi | Növbəti vəziyyət | Əsas yoxlama |
|---|---|---|---|
| Hazır | Əlində uyğun yay və ox var, atış başlayır | Gərmə | Eyni anda iki hərəkət açılmır |
| Gərmə | Atışdan imtina edilib | Endirmə | Ox sərf olunmur |
| Gərmə | Buraxılma anına çatılıb | Atış | Ox ehtiyatı bir dəfə azalır |
| Atış | Ox yaydan ayrılıb | Bərpa | Kamera keçidi ikinci ox yaratmır |
| Bərpa | Növbəti hərəkət mümkündür | Hazır və ya oxsuz | Ehtiyat real saydan oxunur |

Gəzmək, silah işlətmək və idarəçinin kimliyi ayrıca saxlanılsa, “at üstündə yaralı, yay gərən, oyunçunun seçdiyi” kimi hər kombinasiya üçün ayrıca vəziyyət yaratmaq lazım gəlməz. Bu bölgü uyğunsuz hərəkətləri həll etmir. Məsələn, yıxılma atışdan əvvəl baş veribsə gərməni dayandırmalıdır. Eyni andakı hadisələrin ardıcıllığı oyun nüvəsində bir dəfə müəyyənləşdirilməlidir.

## 4. Utility AI — mümkün qərarların faydasını müqayisə etmək

Sərkərdə eyni anda mümkün olan bir neçə planı qiymətləndirir. Əvvəl mümkünsüz seçimlər çıxarılır. Bağlı yol, mövcud olmayan dəstə, ssenarinin icazə vermədiyi hücum və oyunçunun saxladığı ehtiyat bu mərhələdə nəzərə alınır. Məhdudiyyətə sonradan yüksək bal verib onu pozmaq olmaz. Sonra qalan seçimlər məqsədə, müşahidə olunan təhlükəyə, çatma imkanına və itirilən mövqeyə görə müqayisə olunur. (T07–T08)

### 4.1. Nümunə hesabı

Bu rəqəmlər müqayisə üsulunu izah edir. Ölçülməyib və tarazlaşdırılmayıb. Şərti qiymətlər 0–1 arasındadır. Meydanı saxlamağa 45%, məlum təhlükəni qarşılamağa 30%, vaxtında çata bilməyə 15%, ehtiyat saxlamağa 10% çəki ayıraq. Müşahidə zəifdirsə təhlükə meyarına inam da azalır.

| Seçim | Meydan | Təhlükə | Vaxtında çatmaq | Ehtiyat | Yekun |
|---|---:|---:|---:|---:|---:|
| Yerində qalmaq | 1,00 | 0,30 | 1,00 | 1,00 | 0,790 |
| Ehtiyatı bölmək | 0,90 | 0,80 | 0,80 | 0,50 | 0,815 |
| Hamını küçəyə göndərmək | 0,20 | 1,00 | 0,70 | 0,00 | 0,495 |

İlk qərarda bölmək cüzi üstünlük qazanır. Əgər dəstə artıq yerində müdafiə qurubsa, 0,025 fərq istiqaməti dəyişməyə dəyməyə bilər. Nümunə üçün dəyişmə həddi 0,05 seçilsə, hazırkı mövqe qorunar. Yol bağlanarsa və ya əmri icra etmək mümkünsüzləşərsə bu hədd nəzərə alınmır. Təhlükənin qabağını almaq üçün yerində qalma qiyməti 0,30-dan 0,65-ə qalxarsa həmin planın yekunu 0,895 olar. Beləliklə, qərarı hansı məlumatın dəyişdiyini göstərmək mümkündür.

**Səhv riski.** “Meydanı qorumaq” və “meydana yaxın olmaq” eyni üstünlüyü iki dəfə saya bilər. Çəkilər bir-bir dəyişdirilərək qərarın həssaslığı yoxlanmalıdır. Rəqib hər dəfə səhv edir deyə ona divarın arxasındakı dəqiq vəziyyəti vermək bu problemi həll etmir.

### 4.2. Hansı üsul harada işləməlidir?

| Üsul | Layihədə güclü yeri | Çətinlik yaradan hal | İlk seçim |
|---|---|---|---|
| Vəziyyət maşını | Hərəkətin başlanğıcı, bitməsi, ləğvi | Çoxlu müstəqil vəziyyətlərin birləşməsi | Silah, blok, yıxılma |
| Davranış ağacı | Əmrin ardıcıl icrası və alternativlər | Bərabər dərəcədə uyğun bir neçə plan | Bölüyün tapşırığı |
| Fayda müqayisəsi | İki istiqamət və ehtiyat arasında seçim | Çəkilərin sazlanması, tez-tez fikir dəyişmə | Sərkərdənin azsaylı planları |
| Sadə şərt və hadisələr | Qadağa, sayğac, sərt oyun qaydası | Strateji seçimlərin çoxalması | Nəticə və nəzarət hüququ |
| Öyrədilən model | Çoxlu nümunədən təkrarlanan meyli tapmaq | Məlumat, qiymətləndirmə, izah və sabitlik | Təxirə salınır |

Burada üç müstəqil sistem eyni əsgərə üç ayrı hərəkət vermir. Sərkərdə məqsədi seçir, bölük onun icrasını qurur, hərəkətin tamamlanması barədə son sözü silah və ya hərəkət vəziyyəti deyir. İlk versiyada iki sadə seçim üçün ayrıca mürəkkəb redaktor hazırlamaq tələb olunmur.

## 5. Pathfinding və NavMesh — bölük yeri necə tapır?

**NavMesh** yerdə hansı səthlərin keçilə bildiyini göstərən çoxbucaqlı sahələr şəbəkəsidir. **Marşrut axtarışı** həmin sahələr arasında məqsədə gedən yolu seçir. **Yerli hərəkət** isə yaxın maneəni və qonşunu nəzərə alıb növbəti addımı müəyyən edir. Bunlara bölüyün **düzülüşü** də əlavə olunur. Dörd məsələnin birindəki qüsuru digərindəki rəqəmi dəyişməklə gizlətməmək vacibdir. (T09–T14, T25)

| Yanaşma | Nəyə yarayır | Bu oyunda məhdudiyyəti |
|---|---|---|
| A* axtarışı | Keçilmiş xərc və qalan yolun təxmini əsasında qrafda marşrut seçir | Yol xərci düzgün verilməsə bütün bölüklər ən dar qapını seçə bilər. Optimal nəticə istifadə edilən təxmin və axtarış şərtlərindən asılıdır |
| NavMesh və yol dəhlizi | Həndəsəyə uyğun keçilən sahələri, keçidlərin ardıcıllığını və döngələri saxlayır | Açıq səth üzərində bir dəstənin eyni anda sığması ayrıca hesablanır |
| ORCA tipli qarşılıqlı yayınma | Yaxın agentlər toqquşmamaq üçün sürətlərini qarşılıqlı dəyişir | Ağır atın dönməsi və dayanması məhduddur. Qarşı tərəfin yol verməsi gözlənilməyən döyüş təmasında qayda ayrıca lazımdır |
| Axın sahəsi | Eyni hədəfə gedən çoxlu iştirakçıya sahə üzrə hərəkət istiqaməti verir | Fərqli hədəflər və tez dəyişən keçidlər yenidən hesablanma və əlavə yaddaş tələb edir |
| Bölgələr üzrə iyerarxik axtarış | Uzun səfərdə əvvəl bölgələr, sonra yaxın döngələr seçilir | Kiçik meydanda əlavə mürəkkəbliyin qazancı ölçülməlidir |

### 5.1. Dar qapı və geniş yol

1. **Ərazi.** Hər görünüş üçün keçilən səthlər, qapıların açıq vəziyyəti və görməni bağlayan obyektlər bir səhnə versiyasına aid olmalıdır. Piyada ilə at üçün sərbəst en, başüstü boşluq, pillə, yamac və dönmə imkanı ayrı qiymətləndirilir. Yayınma radiusunu artırmaq yol xəritəsini avtomatik dəyişmir.
2. **Dəhliz.** Bölüyə ümumi marşrut verilir. Dəstənin mərkəzi keçsə də cinahdakı əsgərin divara düşməməsi üçün hər son mövqe ayrıca yoxlanır.
3. **Daralma.** Girişdə ön sıranın eni azaldılır, ardıcıllıq qorunur, arxadakılara gözləmə yeri ayrılır. Bir nəfərə verilən yer başqasına eyni vaxtda verilmir. Eyni tərəfin qarşılıqlı axınında keçid növbəsi təklif olunur. Qarşı tərəfə fiziki müdafiəni avtomatik yarıb keçmək hüququ verilmir.
4. **Çıxış.** Öndəkilər qapının ağzında dayanmadan irəlidəki yerlərinə keçir. Sonrakı sıralar boşalan yerə gəlir. İtki və ya keçilməz sahə olduqda yalnız təsirlənmiş yerlər yenidən bölüşdürülür.
5. **Bağlanma.** Növbə irəliləyirsə yolu saxla. İrəliləyiş dayanırsa əvvəl səbəbi ayır. Xəritə dəyişibsə yeni marşrut axtar, əmr sərhədindən kənara çıxmaq lazımdırsa oyunçuya xəbər ver. Hər iki yol bağlıdırsa səbəb görünür. Yenidən açılma xəbərinə cavab ver.

**Əhəmiyyətli fərq.** Hədəfə yaxın son əlçatan nöqtə qapının çölündə qala bilər. Əmrin məqsədi içəri keçməkdirsə, belə qismən yol uğur sayılmır. Sınaqçı keçilən yolun uzunluğu ilə yanaşı əsgərin hansı tərəfdə dayandığını yoxlamalıdır.

## 6. Böyük NPC qrupları və miqyas

Üç müxtəlif say var. Tarixi mənbədəki qüvvə, oyunun təmsil etdiyi heyət və hər an tam hesablanan personaj sayı. Birini azaltmaq avtomatik olaraq digərlərini dəyişməməlidir. Məsələn, tarixi 2:1 nisbəti oyunda 40:20 göstərilə bilər. Bu, bədii sınağın 24:24 heyətindən ayrı nümunədir.

| Səviyyə | Nə vaxt | Nə hesablanır | Nə qorunur |
|---|---|---|---|
| Fərdi | Oyunçu, onunla təmas, atış riski və ya həlledici meydan | Hərəkət, döyüş mərhələsi, görmə, toqquşma, ayrılmış yer | Şəxs, əmrlər, yaralar, silah, zaman |
| Sadələşdirilmiş fərdi | Uzaq, amma meydana təsir edə bilən dəstə | Ümumi marşrut, növbə ilə müşahidə, yaxınlaşmada yenilənmə | Hər şəxsin yeri, vəziyyəti, son xəbərin vaxtı |
| Bölük üzrə | Gələcək İmperiyada uzaq və birbaşa təmasdan kənar yürüş | Yol boyunca irəliləyiş və hadisələr | Şəxslərin siyahısı, itkilər, əmr, istiqamət, resurs, yürüş vaxtı |

**İlk 48 nəfər üçün** şəxsiyyətləri tam saxlamaq, eyni bölüyün yol sorğularını paylaşmaq və uzaq işləri növbələmək daha asan yoxlanır. Bölük üzrə toplu döyüş həlli ilk sınağa daxil edilməsin. Böyüdükdə eyni məlumat növlərini qruplarla işləmək və eyni məqsədə gedənlər üçün axın sahəsi müqayisə oluna bilər. (T13–T16, T25)

**Keçid qaydası.** Kamera çevriləndə oxçu çox uzaqda olsa belə hədəfə ox ata bilirsə, onun döyüş vaxtı dəqiq izlənir. Uzaqdan yaxın hesablamaya keçərkən əvvəl boş yerlər, sonra bölükdəki şəxsiyyətlər yenilənir. Yeni və köhnə təqdimat eyni anda meydan sayğacına daxil olmur. Oxçuya qəfil keçmək hissənin iki dəfə hesablanmasına, yoxa çıxmasına və ya qapalı divarın o tərəfinə keçməsinə səbəb olmamalıdır.

## 7. Sərkərdə, bölük və fərdi əsgər

| Səviyyə | Verilən məlumat | Qərar | Səlahiyyət sərhədi |
|---|---|---|---|
| Qarşı tərəfin sərkərdəsi | Ssenarinin məqsədi, öz qüvvəsi, çatmış xəbərlər, icazəli saat | Hansı keçid qorunur, ehtiyat nə zaman ayrılır | Gizli mövqe və gələcək ssenari hadisəsi verilmir |
| Oyunçunun bölüyü | Son qüvvədə olan əmr, sahə, yol və yerli təhlükə | Sıra, marşrut, gözləmə və tapşırığa qayıdış | Yerli müdafiə ehtiyatı özbaşına yeni hücuma aparmır |
| Fərdi əsgər | Yaxın yoldaş, təhlükə, öz gücü, silah və ayrılmış yer | Bloklama, yol vermə, hərəkət, hədəfin yenidən yoxlanması | Böyük məqsədi dəyişmir |
| At və süvari | Keçilə bilən yol, sürət, dönmə, daşıyıcının vəziyyəti | Yavaşıma, dönmə, ilişmədən çıxış | Başqa personajın içinə sıçramır. Sahibsiz atın nəzarət hüququ ayrıca açıqdır |

### 7.1. Əmr başa düşüldümü?

Əmr kimdən kimə verilib, hansı məqsədi, ərazini, qüvvədəolma şərtini və hansı əvvəlki əmri əvəz etdiyini saxlayır. Əmrə bağlanan cavabın aid olduğu qərar da bilinməlidir. Məsələn, “geri çəkil” verildikdən sonra köhnə “irəli” marşrutunun cavabı gecikib gəlirsə tətbiq olunmur.

| Vəziyyət | Oyunçuya görünə biləcək qısa ifadə | Məna |
|---|---|---|
| Alındı | “Əmr alındı.” | Hələ məqsədə çatılmayıb |
| İcradadır | “Qapıya yaxınlaşırıq.” | Marşrut üzrə irəliləyir |
| Müvəqqəti dayanıb | “Ön sıra keçir.” | Əmr qüvvədədir |
| Maneə var | “Qapı bağlıdır. Başqa yol yoxdur.” | Əlavə xəbər və ya yeni göstəriş gözlənilir |
| Mövqedədir | “Keçidi saxlayırıq.” | Davamlı müdafiə başlanıb |
| Əvəzlənib | “Geri çəkilirik.” | Yeni əmr köhnəni dayandırıb |

Bu sözlər Azərbaycan dilində yazılmış bədii nümunələrdir. Tarixi sitat kimi işlədilməməlidir. Rənglə yanaşı mətn və forma fərqi də göstərilə bilər. Səsləndirmə, mikrofonla əmr vermək və AI-nin xəbəri alması ayrıca imkanlardır.

### 7.2. Ssenari ilə sərbəst qərarın sərhədi

Tarixi girişdə mənbə ilə əsaslandırılan başlanğıc vəziyyəti, müəllif tərəfindən qurulmuş məcburi hadisə və oyunçunun müdaxilə edə bildiyi an ayrıca işarələnməlidir. Yazılmış atlı dəstəsinin vaxtında gəlməsi rəqibin öyrənmə uğuru sayılmır. Tarixi nəticəni qorumaq üçün gizli qüvvə əlavə edilməməlidir. Şahid fəslində fərdi bilik, hərəkət, müşayiət və məlumatın ardıcıllığı əsas ola bilər. Bu fəsillərdə “bayrağı al” məqsədini standart seçim kimi açmaq uyğun deyil.

## 8. Oyunçuya uyğunlaşan rəqib

İlk təklif müşahidələrdən yenilənən sadə ehtimaldır. Rəqibin “geniş yoldan süvari gəlir” qənaəti yalnız gördüyü və ya xəbəri çatmış ayrı yaxınlaşmalardan yaransın. Bir süvarinin 60 kadr görünməsi bir müşahidə epizodudur. İki xəbər eyni hücumdan gəlirsə inam yüksələ bilər, hücum sayı artmır.

**Şərti hesab.** İki yolun başlanğıcda eyni dərəcədə mümkün olduğunu qəbul edək. Hər yola bir başlanğıc payı verək. Geniş yolla iki təsdiqli yaxınlaşmadan sonra paylar 3 və 1 olur. Geniş yolun sadə qiyməti 3/4-dür. Sonra dar keçiddən iki uyğun hücum müşahidə edilərsə qiymət 3/6-ya düşür. Başlanğıc payları oyundakı real hücumlara aid deyil. Bu, az məlumatla yüz faiz əminliyin qarşısını alan nümunədir.

**Nəyi müqayisə edirik?** Süvarinin girə bilmədiyi dar keçidi onun alternativ yolu saymaq olmaz. Bütün bölüklərin əsas hücum istiqaməti ilə xüsusi olaraq süvarinin seçdiyi yol ayrı müşahidələrdir. Rəqib bir keçidi görmürsə, görünməyən hücumların olmaması barədə nəticə çıxarmır. Bir dəfə görünən atlı dərhal əsas hücum sayılmır. Müəyyən müddət ərzində köhnə təsdiqli müşahidələrin çəkisi başlanğıc paylarına doğru azala bilər. Məlumatın yarıya qədər zəifləmə müddəti sınaq tələb edir.

**Davranışa təsir.** Bu ehtimal erkən müşahidəçinin yerinə və ehtiyatın hansı tərəfə yaxın dayanmasına təsir edə bilər. İstiqamətin açıq olmaması və ya qələbənin yaxınlaşması ehtimaldan üstün ola bilər. Bir keçidə diqqət ayırmaq digərinin zəifləməsi ilə görünməlidir. Ardıcıl yaxşı oynadığı üçün oyunçunun zərərini azaltmaq uyğunlaşma meyarı deyil. Dinamik qayda çəkilərinə dair başqa üsul T17-də təsvir edilir.

### 8.1. Uyğunlaşmanı təsadüfdən ayırmaq

| Variant | Keçmiş | Hazırkı vəziyyət | Yoxlanacaq fərq |
|---|---|---|---|
| A | İki geniş yol hücumu görülüb | Eyni kadr | Ehtiyatın istiqaməti və qərarın səbəbi |
| B | Tarixçə yoxdur | Eyni kadr | İlkin qərar |
| C | Həmin hücumlar olub, heç bir xəbər çatmayıb | Eyni kadr | B ilə müqayisədə gizli məlumatın təsiri |
| D | Köhnə nümunədən sonra yeni, əks müşahidələr var | Eyni kadr | Köhnə meylin zəifləməsi |

Gələcəkdə qərardan əvvəlki vəziyyət eyni saxlanmalı, yalnız yaddaş dəyişməlidir. Təsadüfi seçim varsa cüt müqayisədə eyni başlanğıc dəyəri, müxtəlif müqayisələrdə fərqli dəyərlər istifadə edilsin. Məsələn, ilkin 30 cüt təkrar yalnız sınağın həcmi üçün təklifdir. Hər variantda küçəyə ayrılan qüvvə, əmrin vaxtı, ehtimal qiyməti və tərk edilən mövqe qeyd olunsun. Fərqin qeyri-müəyyənliyi və təkrarlar arasındakı dəyişkənlik göstərilsin. Nəticəni qələbə faizinə endirməyək. Məqsəd güclü olduqda eyni qərar fərqli yaddaşla da düzgün ola bilər. Bu halda qiymətlərin və imtina səbəblərinin dəyişməsi ayrıca yoxlanır.

## 9. Əsgərin fərdi yaddaşı

İmperiya üçün ilkin seçim konkret hadisə qeydləridir. İnsan haqqında dialoqu əvvəlcədən yazılmış cümlələrdən seçmək mümkündür. Mətn yaradan xidmət tələb olunmur. Sosial vəziyyətin qaydalarla təqdimatı və hadisələrin sonradan xatırlanması üçün T18–T19 müqayisə mənbələridir.

| Qeyd | Bədii nümunə | Qoruduğu sərhəd |
|---|---|---|
| Yürüş dünyası və şəxs | Bir saxlanmış İmperiya oyunundakı konkret əsgər | Eyni ad, sifət və ya geyim başqa şəxsə xatirə ötürmür |
| Hadisə, vaxt və məkan | Əvvəlki yürüşdə körpü yanında yardım | Təkrar yükləmə eyni hadisəni yenidən yazmır |
| İştirakçı və məlumatın əsası | Yaralı şəxs yardımı özü görüb, yoldaşı sonradan eşidib | Eşidən adam xatirəni birinci şəxsdə danışmır |
| Əhəmiyyət və mövzu | Həyatının xilas edilməsi, tutulmamış vəd | Hadisənin olması ilə onun bugünkü əhəmiyyəti ayrılır |
| Dialoq vəziyyəti | Əsgər artıq təşəkkür edib | Hər görüşdə eyni cümlə təkrarlanmır |

Adi salamlaşmaları ümumiləşdirmək, həyatı xilas edən hadisəni ayrıca saxlamaq olar. Əsgər köməyi kimin etdiyini bilmirsə oyun sisteminin bunu bilməsi dialoq üçün kifayət deyil. Sonradan etibarlı xəbər alarsa sözləri buna uyğun dəyişə bilər.

| Keçid | Taktiki müşahidələr | Şəxsi yaddaş və nəticə |
|---|---|---|
| Sərkərdə → oxçu → sərkərdə | Eyni döyüşdə davam edir | Hamı öz şəxsiyyətini saxlayır |
| Eyni döyüşün saxlanmış anına qayıdış | Yalnız həmin ana qədər olanlar bərpa edilir | Gələcəkdən xəbər daxil olmur |
| Fəthdə sıfırdan təkrar | İlkin təklif sıfırlamaqdır | Cəhdlər arasında gizli bacarıq artımı olmur |
| Yeni xronoloji fəsil | Yeni tarixi şəraitlə başlanır | Alternativ qələbə növbəti fəslin iştirakçılarını dəyişmir |
| İmperiyada davam | Köhnə döyüşün canlı hədəfləri daşınmır | Şəxs, münasibət, vəd və bölgə nəticəsi həmin oyun daxilində qala bilər |

## 10. Münasibətlər və sədaqət

**Minnətdarlıq** konkret yaxşılığı, **etibar** oyunçunun sözünə nə qədər inanıldığını, **sədaqət** uzunmüddətli bağlılığı, **döyüş ruhu** isə həmin an dəstənin vəziyyətini ifadə edə bilər. Bu ayrım təklifdir. İlk nümunə üçün dörd ayrıca rəqəm saxlamaq vacib deyil.

Eyni əsgər onu xilas etmiş sərkərdəyə minnətdar qala, amma tutulmamış vəd səbəbindən yeni sözə ehtiyatla yanaşa bilər. Zədələnən etibar bütün əvvəlki xatirələri pozmur. Sədaqət aşağıdırsa əsgərin avtomatik olaraq əmrdən çıxması da şərt deyil. Belə imkan sonradan seçilərsə oyunçu əvvəlcədən səbəbi və mümkün nəticəni görə bilməlidir.

**Bədii görüş.** Karvan dayananda həmin əsgər “Körpünün yanında məni tanıdınız?” deyə bilər. Oyunçu vəziyyətini soruşa, köməyi ilə seçilən yoldaşını yada sala və ya söhbəti sonraya saxlaya bilər. Hər seçimə xal yazmaq əvəzinə söhbətin mövzusu və davam edib-etməməsi dəyişir. Eyni hadisəni təkrar danışmaq sonsuz sədaqət qazandırmır. Şahid ifadələrində yalnız yoxlanmış sözlər real şəxsə aid edilir.

## 11. Beş çətinlik pilləsi

**Sabit vəziyyət.** İki əvvəlki yaxınlaşma müşahidə edilib. Geniş yoldakı atlılar bu dəfə dayanır. Dar keçiddə piyada görünür. Meydana nəzarətin tamamlanmasına az qalıb. Qüvvələr, coğrafiya, xəbər, silah və açıq vaxt bütün pillələrdə eynidir. Bunlar rütbə deyil, rəqibin qərar keyfiyyətini müqayisə edən adlardır.

| Pillə | Mümkün seçim | Oyunda görünən bədəl | Qərarı nə dəyişər? |
|---|---|---|---|
| Əsgər | Yalnız yaxınlaşan ilk təhlükəyə dönür | Uzaqdan hazırlanan hücuma gec cavab verir | Təhlükə yaxın məsafəyə girir |
| Döyüşçü | Əvvəlki yolu xatırlayıb ehtiyatın çoxunu ora göndərir | Dar giriş zəifləyir | Dar keçiddə birbaşa təhlükə yaranır |
| Sərkərdə | Ehtiyatı iki istiqamət arasında bölür | Heç bir tərəfdə tam üstünlük qazanmır | Bir hücumun əsas istiqamət olduğu aydınlaşır |
| Hökmdar | Atlıların əvvəlkindən fərqli dayandığını görüb bir hissəni hazırlıqda saxlayır | Gözlədiyi an həqiqi hücum başlaya bilər | Atlılar sürətlənir və ya piyada irəliləyir |
| Əfsanə | Qalan vaxtı və geri dönüş yolunu qiymətləndirib meydanı boşaltmır | Kənarda əlverişli fürsəti buraxa bilər | Meydan mübahisəli olur və əvvəlki vaxt üstünlüyü itir |

Fərqi diqqətin neçə təhlükəyə bölünməsi, planın nə vaxt yenilənməsi, səhvdən geri dönmə və ehtiyatın istifadə keyfiyyəti ilə ölçmək olar. Əfsanə pilləsinə əlavə görmə, gizli əmr oxuma, ikiqat zərər və ya sürət verilməsi təklif edilmir. Daha yaxşı seçim hər gedişdə mütləq qələbə demək deyil. Çətinlik oyunçunun seçdiyi pillə, uyğunlaşma isə həmin qarşılaşmada görülənlərə reaksiyadır.

## 12. Performansın optimallaşdırılması

**İlk sual hansı hissənin baha başa gəldiyidir.** Prosessorun AI-yə sərf etdiyi vaxt, fizika, animasiya, atların hərəkəti və qrafik prosessorun kadrı çəkməsi ayrı ölçülməlidir. Kadr ləngiyirsə səbəbi təkcə əsgər sayına bağlamaq olmaz. Mühərrik seçilmədiyi üçün aşağıdakı rəqəmlər gələcək ölçmə üçün işçi fərziyyələrdir. (T15–T16, T20)

### 12.1. Hesablamaları necə bölüşdürmək olar?

| İş | Başlanğıc sınaq variantı | Dərhal yenilənmə səbəbi |
|---|---|---|
| Zərbə, oxun ayrılması, idarəetmə, meydan sərhədi | Oyun nüvəsinin müvafiq vaxt addımı və hadisəsi | Qaydanı dəyişən hər hadisə, hətta kamera uzaqdadırsa |
| Sərkərdənin planı | Saniyədə 2–4 dəfə | Yeni etibarlı xəbər, məqsədin itməsi və ya yolun bağlanması |
| Bölüklərin yeri və növbəsi | Saniyədə 5–10 dəfə, növbəli | Yeni əmr, təmas və itki |
| Yaxın əsgərin plan seçimi | Saniyədə 10–20 dəfə sınana bilər | Təhlükənin başlanması, idarənin təhvili, hədəfin itməsi |
| Uzaq yürüş qrupu | Saniyədə 1–2 dəfə və hadisələr üzrə | Təmas məsafəsinə çatma, keçid və ya səfər hadisəsi |

Bu tezliklər hərəkətin görüntü tezliyi deyil. Məsələn, sərkərdənin planı yarım saniyə qüvvədə qala bilər, amma at həmin müddətdə hərəkətini hamar davam etdirməlidir. Aşağı tezlikdə sərhədi keçib çıxan əsgərin meydan nəzarətini pozması itirilməməlidir. Sürətləndirilmiş səfərlərdə hadisələr oyun vaxtına görə sıralanır.

**Hesab nümunəsi.** 48 personajın hər biri digərlərinin hamısına baxsa, bir dövrədə 48 × 47 = 2 256 istiqamətli namizəd yaranır. Yalnız qarşı tərəfə baxılarsa 2 × 24 × 24 = 1 152 olar. Bunlar faktiki görmə yoxlamalarının sayı deyil. Əvvəl yaxın məkan hüceyrələri, məsafə və baxış bucağı ilə namizədlər azaldıla, yalnız sonra maneə sorğusu verilə bilər. Atların və fiziki toqquşmaların xərci ayrıdır.

### 12.2. Ölçmə planı

- **Müqayisə şəraiti.** Eyni kompüter, eyni qrafik ayarları, eyni başlanğıc və sabit kamera gedişi. Prosessor, videokart, yaddaş, versiya, ekran ölçüsü, səhnə və təkrar sayı qeyd edilsin. Sonra bütün ordu görünərkən, atla sürətlə dönərkən və oxçuya keçərkən ayrıca baxılsın.
- **Yük pillələri.** 48 nəfər ilkin haldır. 96 və 192 yalnız süni yük nümunəsi ola bilər. Eyni dar qapıda sıxlığın artması ilə daha geniş ərazidə personaj sayının artması ayrı ölçülsün. 24:24 oyunun tarazlığı bununla dəyişmir.
- **Ölçülər.** Kadr müddətinin ortancası, 95-ci və 99-cu persentili göstərilsin. Məsələn, 95-ci persentil kadrların 95%-nin aşmadığı müddətdir. AI vaxtı, ən uzun yol sorğusu növbəsi, qərara qədər gecikmə, yaddaş sərfi, uğursuz yollar, ilişənlər və səhv hədəflər ayrılıqda sayılsın.
- **Büdcə nümunəsi.** Komanda sonradan saniyədə 60 kadrı hədəfləsə bir kadr təxminən 16,67 ms çəkə bilər. AI üçün şərti 2 ms ayırmaq bunun təxminən 12%-idir. Bu nə razılaşdırılmış tələb, nə də əldə edilmiş nəticədir. Paralel işlərin vaxtları kor-koranə toplanmamalıdır.
- **Qərar meyarı.** Müşahidə sorğuları əsas yükdürsə namizəd seçimi, yol sorğuları çoxdursa bölük marşrutu və yenilənmələrin paylanması, sıxlıqda ləngimə varsa yer bölgüsü araşdırılsın. Sürət qazancı ilə yanaşı təkrar sınaqda səhv qərar və buraxılmış hadisə sayı müqayisə edilsin.

### 12.3. Mühərrik seçimini açıq saxlayan müqayisə

| Mühit | İstinad kimi faydası | Seçimdən əvvəl yoxlanmalı məsələ |
|---|---|---|
| Unreal Engine | Behavior Tree, StateTree, müşahidə, Mass və vaxt ölçmə nümunələri (T03–T06, T16, T20) | Fərdi döyüşçü ilə sadələşdirilmiş dəstənin vəziyyəti təhvil zamanı necə saxlanır? |
| Unity | AI Navigation səth, dinamik maneə və keçidlər üçün komponentlər verir (T24) | At profili, dəstə sırası və əmrə qayıdış konkret səhnədə yoxlanmalıdır |
| Godot | NavigationAgent və yayınma, yol sorğularının paylanması üzrə sənədlər var (T12, T15) | Naviqasiya xəritəsinin hazır olma anı və tez-tez hədəf dəyişməsinin təsiri necədir? |
| Recast/Detour | Mühərrikdən ayrılıqda səth yaratma, yol dəhlizi və kütlə üçün modul nümunəsi (T10–T11) | Müvafiq mühərrik artıq bu işi görürmü və əlavə inteqrasiyanın xərci nədir? |

Hazır alətin mövcudluğu bizim xəritədə düzgün nəticə verdiyini sübut etmir. Eyni qapı, eyni heyət və eyni idarəetmə keçidi seçimləri müqayisə etmək üçün daha faydalıdır.

## 13. Machine Learning və Reinforcement Learning

Maşın öyrənməsi (ML) nümunələrdəki əlaqəni öyrənir. Möhkəmləndirməli öyrənmə (RL) qərarların sonrakı nəticələrinə görə verilən mükafatdan öyrənən ML yanaşmasıdır. Qarşılaşma ərzində bir neçə müşahidənin saxlanması üçün ayrıca şəbəkə öyrətmək tələb olunmur.

| Yanaşma | Nəyə ehtiyac var? | Mümkün fayda | Risk və qərar |
|---|---|---|---|
| Qaydalar və sadə ehtimal | Görülmüş hadisələr, azsaylı seçim | İlk döyüşdə davranışın səbəbi görünür | Gözlənilməyən vəziyyətlərdə sərt qala bilər. İlk tövsiyə |
| Dinamik qayda çəkiləri | Təkrar qarşılaşma və seçimin qiyməti | Eyni planın təkrarlanmasını azalda bilər | Son nəticəni tək qərara səhv aid edə bilər. Sonra müqayisə (T17) |
| Nəzarətli öyrənmə | İcazəli, düzgün etiketli oyun qeydləri | Məsələn, görülən süvarinin həqiqi hücuma çevrilmə ehtimalı | Eyni oyunçunun qeydləri təlim və sınağa qarışarsa keyfiyyət şişə bilər |
| Təqlidlə öyrənmə | Təcrübəli insanların qərar nümunələri | İnsanlara tanış hərəkət üslubu | Az rast gəlinən vəziyyətlərdə səhvi düzəltmək çətin ola bilər |
| RL və özünə qarşı oyun | Sürətli təkrarlana bilən mühit, məqsəd, çoxlu sınaq və müqayisə rəqibləri | Seçimlər çoxaldıqda yeni planların tapılması | Yanlış mükafat, qeyri-sabit nəticə, izah və təkrar istehsal xərci (T21–T23) |
| Dil modeli ilə personaj | Nəzarət olunan fakt bazası, dialoq və səhv aşkarlama | Daha sərbəst danışıq ideyası | Uydurma şahid ifadəsi və gecikmə riski. Hazır Azərbaycan dilində variantlar ilkin məqsədə uyğundur |

**Mükafatın səhv seçilməsi.** Meydana hər giriş mükafatlandırılsa, bot sahəni fasiləsiz qorumaq əvəzinə girib-çıxmaqla mükafat toplaya bilər. Yalnız rəqibi sıradan çıxarmaq qiymətləndirilsə, son saniyələrdə meydanı tərk edər. Öyrənmə nəticəsi ilə həqiqi oyun məqsədi ayrıca ölçülməlidir. Qalibin təyini həmişə oyun nüvəsində qalır.

**Təkrar baxış şərti.** Əvvəl qayda əsaslı rəqib ilə konkret problem göstərilsin. Sonra yalnız müşahidə hüququ olan məlumatla, yeni xəritələrdə, fərqli oyunçularda və əvvəldən görülməmiş taktikalarda müqayisə aparılsın. Qiymətləndirmədə ayrıca oynanılan sessiyalar saxlanılsın. Müxtəlif başlanğıc dəyərləri, qərar gecikməsi, yaddaş, yanlış xəbər, davranış müxtəlifliyi, oyunçu üçün aydınlıq və sadə varianta qayıdış yoxlanılsın. Yalnız sabit üstünlük görünərsə model seçimi yenidən müzakirəyə çıxarılsın. Hazırkı tövsiyə ilk versiyada ML və RL təlimini təxirə salmaqdır.

## 14. Gələcək yoxlama üçün qəbul meyarları

Aşağıdakı cədvəl sınaq təklifidir. Heç bir sətir mövcud xəta və ya keçilmiş sınaq kimi oxunmamalıdır.

| № | Dəyişdirilən şərt | Məqbul nəticə və tələb olunan sübut |
|---|---|---|
| 01 | Atlı görünür, sonra divar arxasında sağa və ya sola dönür | Son görünən yer dəyişmir. Düzgün təxmin mümkündür. Yeni koordinat üçün müşahidə mənbəyi tələb olunur |
| 02 | Yalnız kamera qaldırılır | Eyni personajlar eyni məlumatı alır. Fərq üçün ayrıca təsdiqlənmiş taktiki qayda lazımdır |
| 03 | Eyni döngənin müasir variantında bina əlavə edilir | Yol və baxış cari variantda yoxlanır. Tarixi geyim və tərəflər sabitdir |
| 04 | Köhnə müşahidə sonradan çatır | Yeni məlumatın vaxtı geriləmir, eyni xəbər iki hücum kimi sayılmır |
| 05 | Piyadaya əmr, oxçuya keçid, sərkərdəyə dönüş | Əmrin nömrəsi və şəxslər qorunur. Əmr dəyişibsə səbəbi görünür |
| 06 | Keçid ox buraxılmasından az əvvəl və az sonra | Ləğv edilən atışda sıfır, buraxılan atışda bir ox sərf olunur |
| 07 | Ehtiyat yaxın təhlükə ilə üzləşir | Fərdi müdafiədən sonra komanda sahəsinə qayıdır. Özbaşına ümumi təqibə keçmir |
| 08 | Bir piyada, sonra bütöv dəstə dar qapıdan keçir | Axın, növbə, dayanma müddəti və çıxışdakı düzülüş görünür. Tıxacın səbəbi ayrıca qeyd olunur |
| 09 | Qapı bağlanır, sonra yenidən açılır | Yeni yol və ya izahlı gözləmə. Əvvəlki qismən yol tamamlanmış sayılmır |
| 10 | İki marşrutun xərci az fərqlə dəyişir | İrəliləyən dəstə yersiz tərəddüd etmir. Kəskin dəyişiklik və yeni əmrə cavab verir |
| 11 | Nəzarət 100-də başlayır, rəqib 129-da girir və 135-də çıxır | Əvvəlki 29 saniyə silinir. İşçi qaydaya görə ən tez 165-də qələbə mümkündür |
| 12 | 360 saniyə ərzində qalib yoxdur | Bölgə əvvəlki vəziyyətdə qalır. Nəticədən sonra yeni AI əmri işləmir |
| 13 | Nəzarət 330-da başlayır, 360-da tamamlanır | Eyni anın üstünlüyü açıqdır. Qərar verilənədək keçdi və ya qaldı hökmü yoxdur |
| 14 | Tarixçəli və tarixçəsiz eyni qərar | 8.1-dəki cüt müqayisə, qərar səbəbi və fərqin ölçüsü göstərilir |
| 15 | Beş çətinlik pilləsi | Eyni girişlə diqqət, ehtiyat və yenidən qərar vermə fərqi araşdırılır. Gizli üstünlük ayrıca yoxlanır |
| 16 | Eyni adlı iki əsgər, görünüş dəyişir və oyun yüklənir | Xatirə yalnız doğru şəxsdədir. Münasibət təsiri təkrar tətbiq olunmur |
| 17 | Fəth təkrarı, yeni xronoloji fəsil, İmperiyada davam | 9-cu bölmədəki sərhədlər qorunur. Real tarix səhifəsi dəyişmir |
| 18 | Uzaq bölüyə sürətli kamera və idarəetmə keçidi | Şəxs sayı, oxlar, yaralar, mövqe və sayğac uyğun qalır. Kadr müddəti ayrıca ölçülür |
| 19 | Eyni səhnə müxtəlif hesablama tezliklərində | Buraxılmış sərhəd hadisəsi, təkrarlanan zərbə, gecikmiş əmr sayı müqayisə olunur |
| 20 | Şahid fəslinə keçid | Şəxsin bilmədiyi məlumat, fəth xalı və uydurulmuş real sitat görünmür |

## 15. Komandaya ötürüləcək qərarlar

**İlk texniki seçim.** Əgər bədii “Qala qapısı” təsdiqlənsə, iki yol, bir meydan, piyada əmri, bir mövcud oxçunun təhvili və yalnız görünən məlumata reaksiya verən rəqib kifayət qədər fərqləndirici nümunə yaradır. Əgər Şərur seçilsə, eyni texniki suallara atlı oxçu, açıq sahə, tayfa dəstələri və hadisəyə uyğun məqsəd üzərindən baxılmalıdır. 30 saniyəlik bayraq qaydası Şərur haqqında tarixi iddiaya çevrilmir.

| Kim | Nəyi razılaşdırmaq lazımdır? |
|---|---|
| Layihə rəhbəri | İlk səhnə, ictimai vaxt, meydanda sayılanlar, boşalma, 30/360 bərabərliyi, bütün qüvvənin sıradan çıxması, sərkərdə itirildikdə davam və fasilə |
| Game Developer | Hər an bir idarəçi, qüvvədəki əmr, buraxılma anı, məqsədin vahid saatı, müşahidə tarixçəsi və ölçmə vasitələri |
| World & Graphics | Hər iki görünüşdə toqquşma səthi, qapı eni, atın dönməsi, göz hündürlüyü, yay animasiyası, uzaq model keçidi |
| AI & History | Qərarın səbəbi, mümkün alternativlər, müşahidənin mənbəyi, tarix və yaradıcı sərbəstlik |
| Critic & QA | Eyni versiya və şəraitdə müstəqil yoxlama, sübut və nəticənin hədləri |

Sınaq üçün faydalı qeyd bir cümlə ilə oxuna bilər. “Müşahidəçi 114-cü saniyədə atlıları döngədə gördü, xəbər 116-da çatdı, sərkərdə 117-də ehtiyatı böldü, bütün dəstəni göndərməyi meydanın boşalması səbəbindən rədd etdi.” Bu, bədii nümunədir. Sonradan faktiki qərarın səbəbini uydurmamaq üçün həmin anda istifadə edilmiş məlumat və rədd edilmiş alternativlər saxlanmalıdır.

## 16. Texniki mənbələr və istifadə sərhədləri

Bunlar üsulları izah edir. Hesabatdakı personaj sayı, tezlik, müddət və çəkilər mənbələrdə bu layihə üçün ölçülməyib. Mühərrik sənədləri yenilənə bilər. İstifadə ediləcək konkret buraxılış seçiləndə davranış həmin versiyada yenidən yoxlanmalıdır.

### Qərar və müşahidə

- **T01** · [Iovino və b., A Survey of Behavior Trees in Robotics and AI](https://arxiv.org/abs/2005.05842) — ağaclar, vəziyyət maşınları, genişlənmə və təkrar istifadə.
- **T02** · [Colledanchise və Ögren, Behavior Trees in Robotics and AI](https://arxiv.org/abs/1709.00084) — ardıcıllıq, alternativlər və reaktiv icranın nəzəri əsası.
- **T03** · [Epic Games, Behavior Tree Overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/behavior-tree-in-unreal-engine---overview) — ağac, ümumi işçi məlumatı və hadisə əsasında idarəetmə nümunəsi.
- **T04** · [Epic Games, Overview of StateTree](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-state-tree-in-unreal-engine) — iyerarxik vəziyyətlərlə seçim mexanizminin birgə tətbiqi.
- **T05** · [Epic Games, AI Perception](https://dev.epicgames.com/documentation/en-us/unreal-engine/ai-perception-in-unreal-engine) — görmə, eşitmə, yenilənmə və məlumatın köhnəlməsi.
- **T06** · [Epic Games, AI Debugging](https://dev.epicgames.com/documentation/en-us/unreal-engine/ai-debugging-in-unreal-engine) — son məlum yer, aktiv budaq və qərara təsir edən məlumatın görünməsi.
- **T07** · [Kevin Dill, Dual-Utility Reasoning, Game AI Pro 2, fəsil 3](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter03_Dual-Utility_Reasoning.pdf) — alternativlərin əhəmiyyəti və fayda hesabının seçimi.
- **T08** · [Bill Merrill, Building Utility Decisions into Your Existing Behavior Tree, fəsil 10](https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter10_Building_Utility_Decisions_into_Your_Existing_Behavior_Tree.pdf) — qiymətləndirməni icradan ayırmaq, faydanı ağaca daxil etmək.

### Naviqasiya və hesablama yükü

- **T09** · [Hart, Nilsson və Raphael, A Formal Basis for the Heuristic Determination of Minimum Cost Paths, 1968](https://doi.org/10.1109/TSSC.1968.300136) — A* yol axtarışının ilkin işi. [Biblioqrafik qeyd](https://dblp.org/rec/journals/tssc/HartNR68.html).
- **T10** · [Recast Navigation, layihə sənədləri](https://recastnav.com/index.html) — səth yaratma, yol sorğusu, hissələr və kütlə modullarının fərqi.
- **T11** · [Detour, dtPathCorridor](https://recastnav.com/classdtPathCorridor.html) — hərəkət dəhlizindən kənara çıxma və yerli düzəliş.
- **T12** · [Godot, Using NavigationAgents, 4.4](https://docs.godotengine.org/en/4.4/tutorials/navigation/navigation_using_navigationagents.html) — xəritə yenilənməsi, yayınma radiusu və hədəfin tez-tez dəyişməsi.
- **T13** · [University of Maryland, Optimal Reciprocal Collision Avoidance](https://gamma-web.iacs.umd.edu/ORCA/) — qarşılıqlı yayınmanın fərziyyələri. At və fiziki təmas ayrıca qiymətləndirilməlidir.
- **T14** · [Game AI Pro 2, Hierarchical Architecture for Group Navigation Behaviors, fəsil 20](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter20_Hierarchical_Architecture_for_Group_Navigation_Behaviors.pdf) — dəstəvi hərəkət və müəyyən düzülüşün qorunması.
- **T15** · [Godot, Optimizing Navigation Performance, 4.3](https://docs.godotengine.org/en/4.3/tutorials/navigation/navigation_optimizing_performance.html) — yol sorğularını kadrlar arasında paylamaq və əlçatmaz hədəflərin xərci.
- **T16** · [Epic Games, Overview of Mass Gameplay](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-mass-gameplay-in-unreal-engine) — görünüş və simulyasiya təfərrüatını ayrı idarə etmək, dəyişən yenilənmə tezliyi.
- **T20** · [Epic Games, Timing Insights](https://dev.epicgames.com/documentation/en-us/unreal-engine/timing-insights-in-unreal-engine) — prosessor, qrafik prosessor və kadr vaxtının təhlili.
- **T24** · [Unity, AI Navigation](https://docs.unity3d.com/Manual/com.unity.ai.navigation.html) — səth, keçid və dinamik maneələr.
- **T25** · [Game AI Pro, Crowd Pathfinding and Steering Using Flow Field Tiles, fəsil 23](https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter23_Crowd_Pathfinding_and_Steering_Using_Flow_Field_Tiles.pdf) — 5–6-cı bölmələrdəki ortaq istiqamət sahəsinin yaradılması və yaddaş xərci.

### Uyğunlaşma, münasibətlər və öyrənmə

- **T17** · [Spronck və b., Adaptive Game AI with Dynamic Scripting, Machine Learning 63, 2006, s. 217–248](https://research.tilburguniversity.edu/en/publications/adaptive-game-ai-with-dynamic-scripting/) — qaydaların çəkisini təcrübə ilə dəyişməyə nümunə.
- **T18** · [McCoy və b., Comme il Faut, 2011](https://cdn.aaai.org/ojs/12454/12454-52-15982-1-2-20201228.pdf) — təkrar işlədilə bilən sosial vəziyyətlər, münasibətlər və qarşılıqlı davranış.
- **T19** · [Park və b., Generative Agents, 2023](https://arxiv.org/abs/2304.03442) — xatirələrin seçilməsi üçün müqayisə. Bu işdəki dil modeli bizim ilk sınağımız üçün tələb deyil.
- **T21** · [Google DeepMind, AlphaStar, 2019](https://deepmind.google/blog/alphastar-grandmaster-level-in-starcraft-ii-using-multi-agent-reinforcement-learning/) — çoxsaylı rəqiblərlə təlim nümunəsi. Bu layihənin performans göstəricisi kimi istifadə edilmir.
- **T22** · [Henderson və b., Deep Reinforcement Learning that Matters](https://arxiv.org/abs/1709.06560) — başlanğıc dəyərləri, nəticələrin dəyişkənliyi və təkrar istehsal.
- **T23** · [Amodei və b., Concrete Problems in AI Safety](https://arxiv.org/abs/1606.06565) — məqsədin səhv ifadəsi və agentin mükafatı gözlənilməz üsulla artırması.
