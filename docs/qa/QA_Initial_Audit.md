# Azərbaycan tarixi oyunu — ilkin müstəqil audit

**Critic & QA · 29 dekabr 2026 · Konsepsiya mərhələsi · PC**

**Tövsiyəm — kiçik döyüş nümunəsinə keçmək olar. Tam şəhər, bütün dövrlər və böyük ordu üçün istehsal büdcəsi ayırmaq hələ tezdir.** Oyunçu atlı sərkərdə kimi piyadalarını keçiddə saxlasın. Sonra öz oxçusuna keçib atış xəttini hansı qalxanın bağladığını görsün. Sərkərdəyə qayıdanda həmin dəstəyə yeni əmr verə bilsin. İkinci cəhddə oyunçu özü fərqli qərar vermək istəyirsə, konsepsiyanın davamına əsasımız olacaq.

| Ən vacib qərar | İlkin rəy | Bu rəyi hansı dəlil dəyişər? |
|---|---|---|
| Əsas mexanika | Kiçik səhnədə sınağa dəyər | Yeni oyunçu eyni nəticəni daha rahat təkcə əmrlə alırsa, keçidin məqsədini yenidən qurmaq lazımdır. |
| 48 nəfər və şərti 14 at | İlk tam yük nümunəsi üçün namizəddir | Hədəf noutbukda sıxlıq və personaj keçidi zamanı ölçülən gecikmə, itən əmrlər və yaddaş təzyiqi. |
| 500–1000 aktiv əsgər | İndidən vəd edilməsin | Eyni səhnədə davranışı qoruyan, təkrar oluna bilən fərqli yük sınaqları. |
| Real Bakının iki görünüşü | Bir məhəllənin iki yolu ilə başlamaq daha əsaslıdır | İkinci görünüş yeni qərar doğurursa, dövr və təsvir hüquqları əsaslandırılırsa genişləndirin. |
| Açıq GitHub deposu | Məhdud xam materialı paylaşmaq üçün uyğun yer deyil | Hər faylın açıq yenidən yayım hüququ və mənbə qeydi. |

**Əhatə.** [GitHub deposu](https://github.com/nhesen/azerbaycan-tarixi-oyunu) açıqdır. Əsas qol `main`, oxuduğum [dəyişiklik qeydi](https://github.com/nhesen/azerbaycan-tarixi-oyunu/commit/fc4e3f70a3f4f0c4a000c798a8c0e909288cf693) `fc4e3f70a3f4f0c4a000c798a8c0e909288cf693`, [README-nin həmin versiyası](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/fc4e3f70a3f4f0c4a000c798a8c0e909288cf693/README.md) konsepsiya mərhələsini təsvir edir. Depoya oxuma girişi təsdiqlənib. GitHub-da heç nə dəyişdirilməyib.

**Dəlilin sərhədi.** Layihə sahibinin `04_Critic_QA_AZ(1).txt` sənədindəki 50 mövzu və 54 ssenari, README və aşağıda keçid verilən açıq mənbələr nəzərdən keçirilib. İşlək oyun təqdim edilməyib. **Oyun sınağı 0, cihaz ölçməsi 0, müşahidə edilmiş oyunçu sessiyası 0.** Digər üç agentin gələcək hesabatları qiymətləndirilməyib. Buradakı risklər proqnozdur. Heç biri aşkarlanmış oyun xətası kimi qeydə alınmır. Bütün yeni saylar, sınaq qaydaları və hədlər ayrıca təsdiq gözləyən QA təklifləridir.

[1. Mümkünlük](#1-texniki-mümkünlük) · [2. Həcm](#2-həddindən-artıq-böyük-hissələr) · [3. Texniki risklər](#3-ən-böyük-texniki-risklər) · [4. Maliyyə](#4-maliyyə-riskləri-və-xərci-dayandırmaq-qaydası)

[5. Tarixi dəqiqlik](#5-tarixi-dəqiqlik-və-həssas-hadisələr) · [6. Lisenziyalar](#6-müəllif-hüquqları-3d-materiallar-və-açıq-depo) · [7. RTX 3050 Ti](#7-rtx-3050-ti-laptop-4-gb-üçün-real-məhdudiyyətlər) · [8. Oyunçu marağı](#8-oyunçu-niyə-tez-bezə-bilər)

[9. Rəqiblər](#9-rəqiblər-və-oyunçunun-alternativləri) · [10. İlk prototip](#10-prototipdə-nə-qalsın) · [11. 78 yoxlama](#11-əvvəlki-54-ssenarinin-auditi-və-24-əlavə-yoxlama) · [12. 100 ballıq sistem](#12-digər-üç-agentin-hesabatları-üçün-100-ballıq-sistem)

## 1. Texniki mümkünlük

İdeyanın texniki cəhətdən ən inandırıcı hissəsi bir qarşılaşmada dəstə idarəçiliyini şəxsi döyüşlə birləşdirməkdir. Riskli fərziyyə odur ki, bu kiçik qarşılaşmanı çoxlu dövrü və minlərlə əsgəri əhatə edən açıq dünyaya asanlıqla genişləndirmək olacaq. Mühərrikin buna uyğun alətlərinin olması komandanın vaxtını, məzmun istehsalını və konkret cihazın gücünü təsdiqləmir.

| Miqyas | Qiymət və əsaslandırma | Davam üçün dəlil |
|---|---|---|
| Sərkərdə, bir oxçu, bir dəstə, kompüter rəqibi | Texniki baxımdan əsaslıdır. [Epic-in personaj idarəsini dəyişmə nümunəsi](https://dev.epicgames.com/documentation/en-us/unreal-engine/possessing-pawns-in-unreal-engine) belə keçidin bir mühərrikdə necə qurula bildiyini göstərir. | Eyni oxçuya qayıdanda sursat, sağlamlıq, mövqe və komanda əlaqəsi qorunur. |
| Bir qapı, dar yol, geniş küçə, bir məqsəd | Məhdud həcmdə hazırlamaq mümkündür. Bir neçə addımlıq ölçü xətası belə bölüyün bütün taktikasını dəyişə bilər. | Tək piyada, atlı və dəstə özlərinə uyğun yolu tapa bilir. Hər iki tərəf məqsədə çata bilir. |
| 24-ə qarşı 24 | Sınağa yararlı hədəfdir. Sıxlıqda naviqasiya, insan və at animasiyası, kölgə və döyüş eyni vaxtda işləyəcək. | Müstəqil işləyən oyun paketində tam heyət və ilk oxçu keçidi ölçülür. |
| 50, 100, 500, 1000 və daha çox insan | Hər pillənin ayrıca sübutu lazımdır. 48-dən 50-yə keçid böyük miqyasın göstəricisi deyil. | Eyni qaydalarla görünən, tam hesablanan və sadələşdirilmiş döyüşçüləri ayrıca sayın. Atları ayrıca göstərin. |
| Bir hadisənin iki şəhər görünüşü | Mümkündür. Yollar, görmə xətləri, maneələr və başlanğıc mövqeləri hər variantda dəyişə bilər. | Hər görünüş üçün keçid xəritəsi, ssenari uyğunluğu və müqayisəli oyunçu qərarı. |
| Tam İmperiya, açıq dünya və onlayn oyun | Komanda tutumu, büdcə və işlək mexanika olmadan qrafik və keyfiyyət vədi əsaslandırılmır. | Əvvəl iki ardıcıl qarşılaşmada bir qərarın düzgün saxlanması. Onlayn hissə ayrıca sınaq mövzusudur. |

**Mühərrik məsələsi.** Unreal Engine, Unity və Godot arasında bu audit qalib seçmir. Eyni hərəkət marşrutu, adam və at sayı, işıq səviyyəsi, idarəetmə keçidi və nəticə şərti olmadan müxtəlif tanıtım videolarının müqayisəsi yanıltıcıdır. Əvvəl sənədlərlə namizədləri daraltmaq, sonra əsas namizəddə ən riskli səhnəni qurmaq daha qənaətlidir. İkinci mühərrikdə eyni kiçik nümunə yalnız ilk nəticənin seçimi dəyişə biləcəyi halda dəyərlidir.

## 2. Həddindən artıq böyük hissələr

| Hazırkı istək | Nə üçün böyüyür? | Daha kiçik qərar və genişlənmə şərti |
|---|---|---|
| Azərbaycan, sonra bütün Qafqaz | Ölkə üzrə yol miqyası ilə qapıdan keçən atın ölçüsü ayrıdır. Bir xəritədə hər ikisini dəqiq saxlamaq çox baha ola bilər. | İlk döyüş yerli ölçüdə qalsın. Uzaq səfəri əvvəl iki nöqtə arasındakı seçimlə yoxlayın. |
| Qədim dövrdən 1995-ə qədər tam əhatə | Qılınc, yay, atlı dəstə və XX əsr silahları üçün fərqli hərəkət, səs, qorunma, süni intellekt və mənbələr tələb olunur. | Bir dövrün bir döyüş üslubunu işlək edin. Növbəti dövrə keçməzdən əvvəl hansı hissələrin həqiqətən təkrar istifadə olunduğunu ölçün. |
| Eyni yerin tarixi və müasir variantı | Küçələr dəyişdikdə eyni məqsəd əlçatmaz ola və tərəflərdən biri böyük üstünlük qazana bilər. | Bir görünüşlə başlayın. İkincidə yalnız iki marşrutun fərqini qurub nəticəni əsaslandırın. |
| Hökmdar, sərkərdə, sıravi əsgər və istənilən əsgərə keçid | Başlanğıc rolun səlahiyyəti, döyüş içində müvəqqəti idarə və ölümdən sonrakı keçid ayrı qaydalardır. | İlk nümunədə bir sərkərdə və mövcud bir oxçu kifayətdir. Sonra iki oxçu ilə kimlik və seçim sınağı aparın. |
| İmperiya, diplomatiya, iqtisadiyyat və şəxsi yaddaş | Hər yeni saxlanan qərar əvvəlki yaddaşların uyğunluğunu və başqa rejimlərə qarışma ehtimalını artırır. | Bir qərar, bir əsgər, iki yürüş və ayrıca yaddaşla başlayın. |
| Öyrənən rəqib, beş çətinlik, səsli əmr, onlayn rejim | Davranışın səbəbini ayırmaq çətinləşir. Şəbəkə kimin idarə etdiyini və zamanın kimdə hesablandığını da dəyişir. | Əvvəl qərarı izah edilən bir rəqib və yazılı əmr. Taktiki yaddaş yalnız rəqibin gördüyü hadisələrə əsaslansın. |

Bir nümunə həcm problemini göstərir. İki görünüş, üç rol və beş çətinlik birlikdə aktivləşsə, tək bir hadisədə 30 başlanğıc kombinasiyası yaranar. İki tərəfin hər biri seçilə bilsə, bu 60-a çatar. Bu hesab bütün seçimlərin təsdiqləndiyini göstərmir. Hər fəsil üçün mənalı kombinasiyaların siyahısı hazırlanmalıdır.

**Sənin prioritet sıralamana iradım.** Döyüş və animasiyanı birinci saxlamaq məntiqlidir. Tarixi dəqiqliyi beşinci yerdə görüb əsas məkan və avadanlıq qərarlarını yalnız modellər hazır olandan sonra yoxlamaq baha səhv olar. Tarixi iddia ediləcək obyektə başlamazdan əvvəl dövr, istinad və istifadə hüququ üçün qısa yoxlama lazımdır. Bədii sınaq bu araşdırmanın tamamlanmasını gözləmədən irəliləyə bilər.

## 3. Ən böyük texniki risklər

**A** ilk oynanılan qarşılaşmanın nəticəsini və ya idarəsini poza bilər. **B** ilk genişlənmədən əvvəl araşdırılmalıdır. **C** əlaqəli funksiya seçilənə qədər sonraya qala bilər. Bunlar araşdırma prioritetləridir. Ehtimal faizi və ya real xəta ağırlığı ölçülməyib. GD proqramçını, WG vizual dünyanı, AH süni intellekt və tarixi göstərir.

| Sıra | Risk və oyunçuya təsiri | Təklif edilən həll | Tələb olunan dəlil |
|---|---|---|---|
| A1 · GD/AH | Oxçuya keçəndə iki idarəçi eyni adama əmr verir. Sursat, sağlamlıq və əmr səhv adama keçə bilər. | Hər döyüşçünün dəyişməz kimliyi, hər an bir aktiv idarəçisi olsun. Keçiddə əvvəlki əmrin aqibətini qeyd edin. | Seçimdən əvvəl, açar anda və qayıdışda hər iki şəxsin kimliyi, idarəçisi, atış və sursat qeydi. |
| A2 · GD/WG/AH | Meydanın görünən sərhədi, sayğac, rəqibin qərarı və qələbə hesabı ayrılır. Yanlış tərəf bölgə alır. | Vahid döyüş saatı və nəzarət vəziyyəti. Nəticə bir dəfə təsdiqlənsin. Görünən nişan və xəritə eyni vəziyyəti göstərsin. | Sərhəd və mərkəz təkrarı, hər iki tərəfin yerləri, sayğac, qərar anı və bölgə sahibi. GD-08–10, WG-13/17, AH-12. |
| A3 · GD/AH/WG | Dar keçiddə hamı bir nöqtəni seçir. Bölük sıxlaşır, ehtiyat çatmır və düzgün verilmiş əmr işləmir kimi görünür. | Dəstəyə sıranın enini dəyişmək imkanı, ayrı dayanma yerləri, maneə üçün aydın cavab. Yol sorğularını vaxt üzrə bölün. | Eyni yerdən tək adam və bölük, birinci dayanan döyüşçü, yol sorğularının vaxtı və faktiki irəliləyiş. |
| A4 · GD/WG | At və oxçu fərqli hündürlükdədir. Kamera hədəfi görür, ox isə daşa dəyir. Oyunçu silahın səhv işlədiyini düşünür. | Oxun çıxdığı nöqtəni əsas götürün. Maneə olduqda bunu nişanda göstərin. Kamera oyunçunun istiqamətini saxlasın. | Yan görüntü, oxun yaydan çıxdığı yer, dəymə səthi, səddin bir addım kənarında təkrar. |
| A5 · GD/WG | Qalxan vaxtında qalxmış görünür, lakin zərər iki dəfə hesablana bilər. | Hücumun bir kimliyi, zərər verilən an və təsdiqlənmiş hədəf siyahısı olsun. Eyni hücumun eyni hədəfə təkrar zərəri yalnız qayda icazə verirsə mümkündür. | Yavaş və sürətli kadr rejimində giriş, təmas, səs, sağlamlıq və zərər hadisələri. |
| A6 · WG/GD | Oxçuya keçid yeni geyimləri, yayı və yaxın səthləri birdən yükləyir. Bu anda ilk müdafiə əmri itə bilər. | Ortaq materiallar, seçilə bilən yaxın personajların əvvəlcədən hazırlanması, uzaq görüntünün sadələşdirilməsi. | İlk və təkrar keçid, ən uzun kadr, yaddaş büdcəsi, əmrin qəbul və icra vaxtı. |
| B1 · GD/AH | Uzaqdakı əsgər sadələşdiriləndə döyüşdən də yox olur. Kameranı çevirmək qələbəyə təsir edir. | Görünüş, döyüş vəziyyəti və hesablamanın yenilənmə tezliyi ayrı saxlanılsın. Meydan və atış üçün mühüm personajlar qorunsun. | Eyni başlanğıc və qərarlarla kamera yaxın və uzaq. Nəzarət, itki və əmr qeydləri. |
| B2 · AH/GD | Rəqib divar arxasındakı real mövqeni bilirsə cinah manevrinin faydası itir. Keçmiş müşahidə ilə yeni xəbərin qarışması da mümkündür. | Rəqib üçün məlum yer, müşahidəçi, vaxt, xəbər və ehtimalı ayırın. | Son görünən nöqtədən gizli sol və sağ seçim, digər şahid və səs nəzarəti, qərarın giriş məlumatı. Bir uğurlu təxmin sübut deyil. |
| B3 · GD/AH | Yeni qarşılaşmaya əvvəlkinin əmri, yaddaşı və tarixi nəticəsi keçir. | Qarşılaşma, İmperiya yaddaşı və tarix məlumatı ayrı saxlanılsın. Köhnə döyüşün gecikmiş hadisəsi yeni döyüşə tətbiq edilməsin. | Eyni hadisənin təkrarı, başqa rejim və geri yükləmə boyunca kimliklər və xəritə. |
| C1 · GD | Onlayn keçiddə iki oyunçu eyni əsgəri seçə, gecikən əmr bitmiş oyunun nəticəsini dəyişə bilər. | İndilik lokal əmrləri kimlik və vaxtla qeyd edin. Server quruculuğunu ayrıca qərara saxlayın. | Gələcəkdə eyni əsgərin paralel seçimi, gecikmiş əmr və yenidən qoşulma sınaqları. |

[Godot naviqasiya sənədi](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_optimizing_performance.html) yeni yol sorğularını eyni kadra yığmamağı tövsiyə edir. [Epic Mass Gameplay](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-mass-gameplay-in-unreal-engine) görüntü və simulyasiya üçün ayrı detal səviyyələrini təsvir edir. [Epic-in animasiya büdcəsi](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-budget-allocator-in-unreal-engine) çoxlu hərəkətli skeletin prosessor yükünü məhdudlaşdırmaq üsuludur. Bu sənədlər həll istiqamətini dəstəkləyir. Bizim döyüşümüzün sürətini göstərmir.

**Miqyas üçün sadə hesab.** Hər insanı hər başqa insanla bir dəfə müqayisə edən sadəlövh üsulda cütlərin sayı n × (n − 1) / 2 olur. 48 insanda 1 128, 100-də 4 950, 500-də 124 750, 1 000-də 499 500 cüt yaranır. Bu hesab yalnız sadə üsulun necə böyüdüyünü göstərir. Yaxın qonşuları məkan üzrə seçmək, bölük səviyyəsində istiqamət vermək və görmə hesabını bölmək üçün əsasdır. 1 000 sadələşdirilmiş uzaq insanla 1 000 müstəqil yaxın döyüşçünü eyni nəticə kimi göstərmək olmaz.

**Minimum diaqnostika.** Sonradan problem təkrar edilə bilsin deyə hər sınaq qeydi versiya, səhnə, döyüş nömrəsi, oyun vaxtı, real vaxt, personaj və bölük kimliyi, idarəçi, əmr, sursatın əvvəlki və yeni dəyəri, nəzarət edən tərəf, qələbə səbəbi saxlasın. Süni intellektdə mənbə və son müşahidə vaxtı da lazımdır. Real şəxsin məlumatını və hesab açarlarını bu qeydlərə yazmayın.

## 4. Maliyyə riskləri və xərci dayandırmaq qaydası

**Ən ciddi maliyyə riski hazır işləri yenidən görməkdir.** Bir atlı modelin yaradılması, endirilməsi, təmizlənməsi, sümüklərinin qurulması, yəhərlə uyğunlaşdırılması və oyunda döyüşə hazır olması ayrı işlərdir. Birinci əməliyyatın ucuzluğu sonuncunun ucuzluğunu göstərmir. Komandanın real iş saatı, əmək haqqı, büdcəsi və seçilmiş satış kanalı məlum deyil. Tam layihə üçün qiymət və tarix vermək əsaslı olmaz.

| Risk | Pul və vaxt necə itir? | Qərar |
|---|---|---|
| Modellərin vaxtından əvvəl alınması | Fayl endirilmir, skelet uyğun gəlmir, parça və silah bədənə girir, yenidən sifariş tələb olunur. | Kütləvi alışdan əvvəl bir yəhərli at, süvari və bir oxçu tam prosesdən keçsin. Qəbul edilməyən variantların xərcini də sayın. |
| Tam şəhərin erkən hazırlanması | Yol eni dəyişəndə model, toqquşma, animasiya, işıq və süni intellekt yolları yenilənir. | Əvvəl sadə ölçü maketində iki yol üzrə qərar fərqini yoxlayın. |
| Dörd çatın eyni işi təkrarlaması | Mühərrik, ölçü vahidi və fayl formatı fərqli seçilərsə hazır görünən işlər birləşmir. | Bir qəbul siyahısı, bir inteqrasiya məsulu, hər model üçün müəllif və texniki vəziyyət. Agent sayını iş saatı zəmanəti saymayın. |
| Səs, tərcümə və arxiv | Dəyişən dialoqu yenidən səsləndirmək, yanlış istinadla qurulan səhnəni sökmək və istifadəyə icazə almaq gecikmə yaradır. | Azərbaycan dilində müvəqqəti mətnlə sınaq. Təsdiqlənən mətn və hüquqdan sonra səsyazma. |
| Avadanlıq və xidmətlər | Ölçməsiz kompüter yeniləməsi, aylıq 3D xidmətləri, saxlama, server və trafik sabit xərc yaradır. | Əvvəl sürəti hansı hissənin məhdudlaşdırdığını ölçün. Lokal prototipə server büdcəsi ayırmayın. Hər aylıq xidmət üçün cavabdeh şəxsi, xərc limitini və dayandırma tarixini müəyyən edin. |
| İctimai yayım | Xam faylın lisenziyası pozularsa geri toplamaq, yenidən hazırlamaq və yayıma gecikmək lazım gələ bilər. | Açıq depoya yalnız yenidən paylaşılmasına icazə verilən material daxil olsun. Nümayiş videosu və mağaza şəkillərini də yoxlayın. |

### Müqayisə edilə bilən xərc modeli

İki cədvəl saxlayın. Birincidə pul çıxışı, ikincidə ödənişsiz əmək daxil olmaqla saatlar olsun. Eyni əmək xərcini iki dəfə toplamayın.

- **Bir qəbul edilmiş modelin maya dəyəri** = bütün cəhdlərə çəkilən pul, təmizləmə, animasiya, inteqrasiya və yoxlama əməyinin cəmi / qəbul edilən model sayı. Heç biri keçməyibsə maya dəyərini sıfır yazmaq olmaz.
- **Şərti həssaslıq hesabı.** Yalnız planlama nümunəsi olaraq 10 cəhdə 60 AZN birbaşa xərc və 12 saat × 10 AZN şərti əmək dəyəri götürək. Cəm 180 AZN-dir. Altısı qəbul edilsə hər biri 30 AZN, üçü qəbul edilsə 60 AZN edir. Bunlar platforma qiyməti, real maaş və ya təsdiqlənmiş büdcə deyil.
- **Özünüödəmə həddi** = sabit xərclər / bir satışdan faktiki qalan müsbət məbləğ, yuxarı tam ədədə yuvarlaqlaşdırılır. Endirim, geri qaytarma, vergi, mağaza tutulması, mühərrik ödənişi və dəyişən xidmət xərci ayrıca nəzərə alınsın. Satış qiyməti və kanal seçilmədiyi üçün satış sayı proqnozu vermirəm.

### Mühərrik və mağaza üzrə maliyyə sərhədləri

| Seçim | Rəsmi şərtlərdən audit üçün vacib hissə |
|---|---|
| [Unreal Engine](https://www.unrealengine.com/license) | Standart oyun modelində məhsula aid ömürlük ümumi gəlirin 1 milyon ABŞ dollarını keçən hissəsinə əsas dərəcə 5%-dir. Epic Games Store gəliri üzrə istisna göstərilir. Tətbiq edilən müqaviləni, digər istisnaları və bildirişi ayrıca yoxlayın. |
| [Unity Editor şərtləri, §1.1](https://unity.com/legal/editor-terms-of-service/software) | Unity Personal üçün son 12 ayın müqavilədə müəyyən edilən maliyyə göstəricisi 200 000 ABŞ dollarını keçməməlidir. Şirkət, fərdi şəxs və sifarişçi üçün hesablama fərqlənə bilər. Bu hədd oyun satışından tutulma faizi deyil. |
| [Godot](https://godotengine.org/license/) | MIT lisenziyası ilə kommersiya istifadəsi mümkündür. Mühərriklə birlikdə müəlliflik və lisenziya bildirişlərini, daxil edilən üçüncü tərəf komponentlərinin şərtlərini qoruyun. |
| [Steam Direct](https://partner.steamgames.com/doc/gettingstarted/appfee) | Steam seçilərsə hər yeni tətbiq üçün 100 ABŞ dolları və ya ekvivalenti. Ödəniş geri qaytarılmır. Məhsul 1 000 ABŞ dolları düzəliş edilmiş ümumi gəlir həddinə çatdıqdan sonra qaydaya uyğun ödənişdə əvəzləşdirilir. |

Bu rəqəmləri eyni tipli qiymət kimi müqayisə etmək səhvdir. Müqavilələr dəyişə bilər. İlk kiçik nümunə üçün tövsiyəm mövcud cihaz, öz sadə modellərimiz və hüququ aydın pulsuz materiallarla başlamaqdır. Bu audit heç bir alışa icazə vermir.

## 5. Tarixi dəqiqlik və həssas hadisələr

**Konkret Bakı nümunəsi.** [UNESCO](https://whc.unesco.org/en/list/958/) İçərişəhərin XII əsr müdafiə divarlarının mühüm hissəsinin qorunduğunu təsvir edir. [Qoruq İdarəsi](https://icherisheher.gov.az/activity/restorations/parnye-vorota) Qoşa Qala qapılarında 2019-cu ildə başlanmış bərpanı və əvvəlki müdaxilələri göstərir. [«Azərbaycan» qəzetindəki 4 fevral 2020-ci il məqaləsi, səh. 10](https://www.elibrary.az/docs/qazet/qzt2020_585.pdf) XIX əsrdə xarici divarın sökülməsi və Zülfüqar xan qapısının Şamaxı qapısının yanına köçürülməsindən bəhs edir.

Bu üç məlumatı birləşdirib «bugünkü iki tağ XII əsrdə də belə olub» nəticəsinə gəlmək olmaz. Qəzetdəki məlumat ilkin tikinti planını əvəz etmir. Qoşa Qala seçilərsə, müasir variantda bugünkü görünüşü bədii qarşılaşmanın fonu kimi verin. Orta əsrlərin konkret bir ilini göstərmək üçün həmin dövrə aid ayrıca plan, təsvir və ya arxeoloji əsas tapın. Yoxdursa, tağların sayı və keçidin eni daxil olmaqla bərpanı ehtimal kimi göstərin. Bu fərq süvarinin keçə biləcəyi yolları birbaşa dəyişir.

| Səhv fərziyyə | Oyunçu üçün nəticə | Yoxlama və həll |
|---|---|---|
| 50 keçid 50 müstəqil dəlildir | Eyni səhv çoxsaylı mənbələrlə təsdiqlənmiş görünür. | Hər iddianı ilkin mətnə qədər izləyin. Eyni salnamədən götürülmüş üç yazı həmin rəqəm üçün bir müstəqil ilkin xəttdir. Fərqli şərhləri ayrıca saxlayın. |
| Bir ordunun bütün yürüşdəki sayı həmin gün döyüşənlərin sayıdır | Qüvvə nisbəti və qoşun növləri yanlış olur. | Mənbənin dediyi say, döyüşə aid hesabi seçim və ekrandakı say üç ayrı sahə olsun. Mübahisəli rəqəmlərdə aralığı və seçimin səbəbini göstərin. |
| Sonrakı portret, müasir bayraq və ya Qarabağ atı bütün dövrlərə uyğundur | Personajın kimliyi və dövr barədə yanlış təsəvvür yaranır. | Təsvirin hazırlanma vaxtı, müəllifi, məqsədi və həmin hadisəyə uyğunluğu qeyd edilsin. Müasir tanıma işarəsi tarixi gerb kimi göstərilməsin. |
| Bugünkü küçə, ad və hava keçmişi sübut edir | Oyunçu bədii görünüşü gerçək məkan bərpası sanır. | Dövr, ad variantı, təqvim, koordinatın dəqiqliyi və dəyişmiş yol ayrıca sənədləşsin. Duman və işıqlandırma etibarlı məlumat yoxdursa bədii seçimdir. |
| Oyundakı qalib tarixi qalibdir | Ensiklopediya və sonrakı kampaniya saxtalaşa bilər. | Oyun nəticəsi və tarixi fakt ayrı sahələrdə. Xronoloji fəsil öz tarixi başlanğıcı ilə, İmperiya öz yaddaşı ilə açılır. Bədii sınağa tarixi qalib yazılmır. |
| 1995 hər son hadisənin bitmə tarixidir | Müharibə və kampaniyanın xronologiyası qarışır. | 1995 layihənin yuxarı sərhədidir. Son kampaniya Birinci Qarabağ müharibəsidir. 2016, 2020 və 2023 əhatədən kənardır. Hər hadisənin öz tarixini ayrıca əsaslandırın. |
| 20 Yanvarda eyni fəth qaydaları işləyər | Şahid təcrübəsi ərazi uğrunda yarış kimi təqdim oluna bilər. | Fəth xalını, qələbə nişanını və təsadüfi məğlubiyyət replikalarını bu fəsildən ayırın. Şahidin görmə imkanını, sitatı, tərcüməni və səhnələşdirməni yoxlayın. İnsanlara zərər verə biləcək təhrif həll edilənədək fəslin nümayişini saxlamağı tövsiyə edirəm. |

**Sayın kiçildilməsinə şərti nümunə.** AH-18-dəki 8 000 və 4 000 döyüşçü üçün 60 yer 40 və 20 kimi bölünür. İlk tərəfin 2 000 süvarisi 40 × 2 000 / 8 000 = 10 yer alır. Bu təlim hesabını konkret hadisənin arxiv rəqəmi və ya «Qala qapısı»ndakı bərabər heyət kimi istifadə etmək olmaz. Kiçik qruplar yuvarlaqlaşdırmada silinirsə bunu gizlətməyin.

**Tarixi iddia üçün qeyd.** Hadisə və obyekt → ekranda deyilən dəqiq fikir → əsər, nəşr, səhifə və ya vaxt → ilkin mənbə ailəsi → zidd dəlil → tərcümə → etibar səviyyəsi → oyun üçün edilən dəyişiklik → istifadə hüququ. Ekranda «sənədləşib», «mübahisəlidir», «ehtimal olunan bərpa», «bədii səhnə» anlayışları fərqləndirilsin. [London Charter, 4.4–4.6](https://londoncharter.org/principles/documentation.html) rəqəmsal bərpanın dəlilini və qeyri-müəyyənliyini sənədləşdirməyə əsas verir. [Oral History Association](https://oralhistory.org/informed-consent/) şahidin məlumatlı razılığı ilə müəlliflik hüququnun ayrı məsələlər olduğunu izah edir.

## 6. Müəllif hüquqları, 3D materiallar və açıq depo

Bu bölmə ilkin hüquqi riskləri müəyyənləşdirir. Konkret müqavilə və mübahisəli kommersiya istifadəsi üzrə yerli hüquqşünasın rəyini əvəz etmir. Aşağıdakı xidmətlərin açıq sənədləri araşdırılıb. Hesablar, şəxsi lisenziyalar və faktiki layihə materialları yoxlanılmayıb.

**İlk düzəldiləcək fərziyyə.** «Kommersiya oyununda işlədə bilərəm» və «mənbə faylını açıq GitHub-da istənilən adama verə bilərəm» ayrı hüquqlardır. [GitHub-un qaydaları](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) açıq depoda baxış və nüsxə çıxarma imkanını izah edir. Açıq görünüş avtomatik açıq mənbə lisenziyası vermir. Sonradan gizlətmək artıq götürülmüş nüsxələri aradan qaldırmır.

| Material | Real məhdudiyyət və qərar |
|---|---|
| Tarixi fakt, kitab, foto, plan | [Azərbaycanın müəlliflik hüququ qanunu, m. 5–7, 19–20](https://frameworks.e-qanun.az/4/c_f_4167.html) üzrə hadisə və fakt barədə məlumatı konkret müəllif mətnindən, tərcümədən, fotoşəkildən, xəritədən və rəsmdən ayırın. Mənbəni göstərmək bütöv əsəri oyuna köçürməyə ümumi icazə vermir. |
| Bakının müasir memarlığı | Eyni qanunun 20-ci maddəsində açıq məkan istisnası əsərin təsviri əsas obyekt olduqda və ya surət kommersiya məqsədilə istifadə edildikdə məhduddur. Özünüz çəkdiyiniz fotonun hüququndan ayrıca qorunan bina dizaynını, heykəli, bərpa layihəsini və lövhələri yoxlayın. Şübhəli müasir fasadı özgün ümumiləşdirilmiş variantla əvəz edin. |
| Arxiv, şahid, üz və səs | [Milli arxiv fondu haqqında qanun, m. 16](https://frameworks.e-qanun.az/4/c_f_4769.html) və [Fərdi məlumatlar haqqında qanun, m. 8–9, 13–14](https://frameworks.e-qanun.az/19/c_f_19675.html). Arxivdə oxumaq, kommersiya yayımı, kimliyi müəyyənləşdirən üz və səsin işlənməsi, xarici xidmətə ötürülməsi üçün əsaslar ayrı yoxlanır. İcazə qeydlərini açıq depoda saxlamayın. |
| Naxış, aşıq sənəti, musiqi və ifa | [Folklorun qorunması, m. 6–9](https://frameworks.e-qanun.az/2/f_2195.html) üzrə forma, mənbə, xalq və ya yer, istisnalar, ərazi və istifadəçi nəzərə alınmalıdır. Ənənəvi nümunə ilə yeni aranjiman, ifa, yazı və foto fərqlidir. Yeni musiqi üçün oyun, treyler, montaj və yayım hüquqlarını yazılı razılaşdırın. |
| [Fab Standard](https://www.fab.com/eula) | Materialı layihəyə daxil etməklə kommersiya yayımı və həmin layihənin əməkdaşları ilə məhdud paylaşım mümkündür. Müstəqil xam yayım qadağandır. Reference-Only mənbə faylı vermir. Konkret məhsulda CC və ya başqa şərt olub-olmadığını ayrıca oxuyun. |
| [Unity Asset Store, Əlavə 1, §2](https://unity.com/legal/as-terms) | Standart, məhdud və xüsusi şərtləri, istifadəçi sayını, podratçını və məhsula inteqrasiyanı ayırın. Xam paketi açıq depoya qoymayın. Açıq razılıq olmadan mağazadan alınan modeli generativ xidmətə giriş kimi ötürməyin. |
| [Meshy-nin kommersiya izahı](https://help.meshy.ai/en/articles/16102098-can-i-use-meshy-assets-commercially) və [model hüquqları](https://help.meshy.ai/en/articles/10137554-what-is-the-ownership-of-the-generated-models) | Yardım səhifələri pulsuz model üçün CC BY 4.0 və Meshy-yə istinad, ödənişli hesabda məxfi model seçimini izah edir. Giriş şəklinin hüququ, yaradılma tarixi və Community-də paylaşım ayrıca nəzərə alınır. Təqdim olunan konkret modelin hüququ təsdiqlənməyib. |
| [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) və [Poly Haven](https://polyhaven.com/license) | CC BY üçün müəllif, mənbə, lisenziya linki, verilmiş bildirişlər və dəyişiklik qeydi saxlanır. Əlavə hüquqi qadağalar qoymayın. Poly Haven-in endirilən CC0 materialları sadə prototip üçün uyğun ola bilər. Saytın nümunə renderlərinə eyni icazəni şamil etməyin. |
| [Adobe Mixamo](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) | İnsan animasiyaları oyunlarda istifadə edilə bilər. Avtomatik skelet qurulması ikiayaqlı insanabənzər modellər üçündür. At üçün ayrıca həll tələb olunur. [Adobe icma izahı](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400?lang=en) xam faylların paylanmasını məhdudlaşdırır. Faktiki müqavilə üstün tutulmalıdır. |
| OpenStreetMap | [OSMF oyunlar üçün istinad](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) menyu və ya titr kimi görünən yeri qəbul edir. «© OpenStreetMap contributors» və [lisenziya keçidi](https://www.openstreetmap.org/copyright) saxlanılsın. [ODbL §4.4–4.6](https://opendatacommons.org/licenses/odbl/1-0/) üzrə törəmə bazanın və ondan hazırlanan açıq məhsulun paylaşma və məlumatı təqdim etmə öhdəliyi təhlil edilsin. Oyun kodunun hamısına avtomatik tətbiq olunmur. |
| Xəritə təsvirləri və peyk | [OSM standart xəritə serveri](https://operations.osmfoundation.org/policies/tiles/) kütləvi endirmə və oflayn paketləmə üçün deyil. İcazəli məlumat çıxarışı və ya ayrıca provayder seçin. [Google qaydaları](https://about.google/brand-resource-center/products-and-services/geo-guidelines/) Earth, Earth Pro və Earth Studio çıxışından 3D model bərpasını qadağan edir. Görüntünün əlçatanlığı onun teksturaya çevrilməsinə icazə vermir. |
| Kod, alətlər və rəqib materialı | Öz koduna aid şərt üçüncü tərəf paketlərinə avtomatik keçmir. [Epic EULA, §5](https://www.unrealengine.com/eula/unreal) mühərrik kodunun və alətlərinin yayımına xüsusi şərtlər qoyur. Rəqibdən dizayn sualını götürün. Xəritəni, interfeysi, səhnəni, modeli, musiqini və yazını özünüz yaradın və ya uyğun hüquq alın. |

**Tarix uyğunsuzluğu.** Baxılmış [Meshy müqavilə səhifəsi](https://www.meshy.ai/terms-of-use) son yenilənmə kimi 1 yanvar 2027-ni göstərdi. Bu tarix audit tarixindən sonradır. Onu 29 dekabr 2026-da qüvvədə olan müqavilə kimi qəbul etmədim. Yeni model üçün həmin gün qüvvədə olan şərtin surətini və seçimləri saxlamaq lazımdır. Köhnə kredit qeydi nə endirilmiş faylı, nə də yeni xərc icazəsini sübut edir.

**Materialın qəbul qaydası.** Hər model, şrift, tekstura, xəritə, səs və kod paketi üçün müəllif, mənbə URL-i, faylın versiyası, alınma tarixi, müqavilə, plan və qəbzə özəl istinad, giriş materialı, kommersiya, dəyişdirmə, xam yayım, generativ xidmət, tələb olunan kredit mətni, cavabdeh şəxs və əvəzedici material qeyd olunsun. Məlum olmayan sahə «açıqdır» kimi qalsın.

1. **Açıq paylaşım** yalnız öz materialımız və ya xam yayım hüququ aydın olan fayl üçün. Lisenziya və müəllif qeydi yanında saxlanılsın.
2. **Məhdud istifadə** yalnız müvafiq hüquqlu əməkdaşların çıxışı olan yerdə. Açıq kod eyni ölçülü sadə əvəzedici ilə açıla bilsin.
3. **Hüququ təsdiqlənməyib** müşahidə və araşdırma qeydi saxlanılsın, fayl yayım paketindən çıxarılsın. Git LFS böyük fayl saxlama üsuludur, ona yayım hüququ vermir.
4. **Steam seçilərsə** [Content Survey, bölmə 2–3](https://partner.steamgames.com/doc/gettingstarted/contentsurvey) üzrə oyunçuya çatan əvvəlcədən yaradılmış generativ məzmun, varsa oyun vaxtı generasiya və yetkin məzmun ayrıca nəzərdən keçirilsin. Adi taktiki rəqiblə generativ məzmunu qarışdırmayın.

## 7. RTX 3050 Ti Laptop 4 GB üçün real məhdudiyyətlər

**Nəticə.** Bu noutbuku ilk nümunəni ölçmək üçün saxlamaq məqsədəuyğundur. Hazırda cihazı dəyişməyə də, tam qarşılaşmanın axıcı işləyəcəyini vəd etməyə də əsas yoxdur. RTX 3050 Ti 4 GB audit üçün istinad cihazıdır. Yekun minimum sistem tələbi seçilməyib.

- [NVIDIA-nın noutbuk cədvəli](https://www.nvidia.com/en-us/geforce/laptops/compare/30-series/) bu model üçün 4 GB GDDR6 və 35–80 W güc aralığı göstərir. Konkret noutbukun güc limiti, prosessoru, soyutma vəziyyəti və sürücüsü bu auditdə ölçülməyib.
- [Epic-in UE5 tərtibat tövsiyəsi](https://dev.epicgames.com/documentation/en-us/unreal-engine/hardware-and-software-specifications-for-unreal-engine) 32 GB sistem yaddaşı və ən azı 8 GB qrafik yaddaşdır. 4 GB aşağı qalır. Tövsiyə redaktorla hazırlığa aiddir. Buradan ayrıca paketlənmiş oyunun minimum tələbini çıxarmaq olmaz.
- **VRAM** videokartın öz yaddaşıdır. Sistem operativ yaddaşının böyük olması videokartdakı 4 GB həddini aradan qaldırmır. [Microsoft DXGI](https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_4/ns-dxgi1_4-dxgi_query_video_memory_info) tətbiqin cari istifadəsinin ona ayrılan büdcəni aşdıqda ləngimə yarana biləcəyini bildirir. Bütün nominal yaddaşı teksturaya ayırmaq olmaz.
- [Unity-nin ölçmə sənədi](https://docs.unity.com/en-us/engine/6000.0/manual/analysis/profiler/profiling-applications/profiling-collect-data-introduction) redaktorun özünün sürət və yaddaş ölçmələrinə qarışdığını izah edir. Redaktordakı nəticə və ayrıca açılan oyun paketi ayrı sətirlərdə göstərilməlidir.

### Bir material qərarının yaddaşa təsiri

[Epic-in sıxılmış DXT5 tekstura cədvəli](https://dev.epicgames.com/documentation/unreal-engine/texture-format-support-and-settings-in-unreal-engine?lang=en-US) uzaq görüntü üçün kiçildilmiş səviyyələr də daxil olmaqla bu ölçüləri göstərir. Fərz edək ki, 48 insanın hərəsində üç müxtəlif, tam yüklənmiş, heç kimlə paylaşılmayan səth şəkli var.

| Ölçü | Bir şəkil | 48 × 3 şəkil | Hesabın mənası |
|---|---:|---:|---|
| 4096 × 4096 | 22 369 776 bayt | təxminən 3,00 GiB | Təkcə insan səthləri nominal yaddaşın böyük hissəsini tuta bilər. |
| 2048 × 2048 | 5 592 560 bayt | təxminən 0,75 GiB | Enin və hündürlüyün yarıya enməsi bu nümunədə təxminən dörd dəfə az yer tutur. |

1 GiB = 1 073 741 824 bayt. **Bu hesab hipotetikdir.** Atlar, şəhər, kölgələr, ekran buferləri, həndəsə və digər proqramlar daxil deyil. Eyni geyimin paylaşılması, faktiki format və tələbə görə yükləmə nəticəni dəyişir. Bir ekrandakı adam sayını eyni materialın yaddaş surətlərinin sayı hesab etməyin.

**İlk qrafika təklifi.** Əsgərlər ortaq geyim materialları işlətsin. Üz, əl, silah və qapı üçün detal yalnız yaxınlıqda artsın. Uzaq modellərdə detal azalsın, bayrağın konturu və tərəf nişanı qorunsun. Bahalı dinamik işıqlandırma və əksolunmaları ilk müqayisədə söndürün. [Epic-in Lumen bələdçisi](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-performance-guide-for-unreal-engine) işıq keyfiyyəti ilə yükün ayrıca tənzimlənməsini göstərir. Sonra hər dəfə bir ayarı artırın. At ayaqlarının sürüşməsini, yayın gec görünməsini və zərbə anını yenidən yoxlayın.

### Gələcək ölçmə protokolu

1. Eyni oyun paketi, enerji rejimi, elektrik bağlantısı, ekran ölçüsü, sürücü, kamera yolu, ssenari, təsadüfi qərarların başlanğıc dəyəri və giriş ardıcıllığı qeyd edilsin. Vahid saat və kadr məhdudlaşdırıcısı barədə məlumat saxlanılsın.
2. Boş küçə → kiçik dəstə → dayanmış 48 insan və faktiki atlar → hərəkətli heyət → dar qapıda sıxlıq → uzaq oxçuya ilk və təkrar keçid. 14 at yalnız 12 süvari ilə 2 sərkərdənin hərəsinin ayrıca atı varsa alınır. Səhnədə olan, görünən və tam hesablanan saylar ayrıdır.
3. **Təklif edilən başlanğıc müqayisə** 1920 × 1080 və 1280 × 720, hər şərt üçün ən azı üç təkrar. Eyni müddətli marşrutu saxlayın. İlk açılışı və əvvəlcədən yüklənmiş təkrarı ayırın. Daha uzun gedişdə temperaturu və sürət azalmasını izləyin.
4. Prosessorun (CPU) və qrafik prosessorun (GPU) kadr vaxtını, video yaddaş istifadəsini və büdcəsini, ən uzun dayanmanı, əmrin qeyd və icra vaxtını toplayın. Median tipik kadrı, p95 və p99 isə kadrların müvafiq olaraq 95% və 99%-nin aşmadığı müddəti göstərir. Nadir dayanmanı orta FPS gizlədə bilər.
5. 60 kadr/s üçün 16,67 ms, 30 kadr/s üçün 33,33 ms riyazi vaxt büdcəsidir. Bunlar təsdiqlənmiş qəbul həddi deyil. Hədəf seçilməyibsə rəqəmləri və oyunçuya təsiri olduğu kimi göstərin.

| Əlamət | İlk araşdırma | Yanlış nəticədən necə qaçmalı? |
|---|---|---|
| Qətnamə azalanda kadr vaxtı xeyli yaxşılaşır | Ekran, işıq, kölgə, qrafik effektlər | GPU vaxtını və kadr həddini ayrıca təsdiqləyin. |
| Qətnamə azalsa da tıxac qalır | Naviqasiya, animasiya və qərar hesabı | CPU vaxtını, yükləmə gözləməsini və eyni anda sorğu sayını tutuşdurun. |
| İlk keçid ağır, ikincisi rahatdır | Fayl yüklənməsi, materialın ilk hazırlanması, yaddaş | Eyni marşrutla təmiz açılış və təkrar. İlk keçidin problemini orta rəqəmdə itirməyin. |
| FPS yaxşıdır, əmrlər itir | Fokus, idarəçi, əmr növbəsi, animasiya | Düymənin basılması ilə oyunun əmri qəbul və icra etməsi ayrıca qeyd olunsun. |

## 8. Oyunçu niyə tez bezə bilər?

Aşağıdakılar oyunçu davranışı barədə sınağa açıq ehtimallardır. Hələ heç bir oyunçu bu layihədə müşahidə edilməyib.

| Mexanika və problem | Mümkün dəyişiklik | Qərarı dəyişəcək müşahidə |
|---|---|---|
| Hər döyüşdə eyni bayraq ətrafında 30 saniyə gözləmək | Meydan birinci nümunədə qalsın. Girişlərin və ehtiyatın vaxtını dəyişin. Yeni məqsədi yalnız təkrar eyniliyi görünəndə sınayın. | Son saniyələrdə oyunçu yeni qərar verir, yoxsa sayğaca baxır? |
| Tək rəqibin 29 saniyəni təkrar silməsi | Sərhəd, daxil olan şəxs və sıfırlanma səbəbi görünsün. Ayrıca müqayisədə dayanma və ya tədricən azalma variantını sınamaq olar. | Giriş-çıxışla vaxtı uzatmaq döyüşdən daha sərfəlidirmi? İlkin qaydanı xəbərsiz dəyişməyin. |
| 6 dəqiqə gözləmə və geri dönüş imkansızlığı | Tez təkrar və qalan vaxtda 30 saniyə toplamağın mümkünlüyü aydın olsun. | Son 30 saniyədə tək qələbə yolu bağlanırsa oyunçu niyə davam etdiyini anlayırmı? |
| Oxçuya keçid hər dəfə daha sərfəlidir, yaxud heç vaxt lazım olmur | Bir vəziyyətdə şəxsi dəqiq atışa, digərində mövqeni dəyişmə əmrinə üstünlük verən səhnə qurun. | Keçid yalnız sursat, təhlükədən qaçış və əlavə baxış üçün istifadə edilirmi? Keçməyən şəxsin səbəbini də soruşun. |
| At, kamera, müdafiə və əmr eyni anda diqqət tələb edir | İki ilkin əmrlə başlayın, seçilən dəstəni və qəbul cavabını göstərin. Düymələrin dəyişdirilməsini planlayın. | Yeni oyunçu hədəfi bilir, amma səhv dəstəyə əmr verir və ya menyu bağlananda vururmu? |
| Eyni geniş yoldan süvari hücumu həmişə qazanır | Rəqibin müdafiə seçimi digər keçiddə fürsət yaratsın. Başlanğıc tərəflərini dəyişin. | Üstünlük seçilən taktikadan, başlanğıc məsafəsindən, yoxsa ilişən rəqibdən gəlir? |
| Məğlubiyyətin səbəbi anlaşılmır | Nəticədə son nəzarət dəyişikliyini və əsas əmrin aqibətini qısa göstərin. | Oyunçu köməksiz hansı qərarını dəyişəcəyini deyə bilirmi? |
| Giriş, səfər və uzun tarixi mətn təkrar sınağı ləngidir | İlk gedişdə qısa kontekst, təkrarda sürətli keçid, istəyə görə geniş ensiklopediya. | Yenidən oynama seçimi ilə ilk mənalı əmrin arasındakı vaxtı və yarımçıq çıxışı saxlayın. |

**Sərt iradım.** Tək qələbə yolu fasiləsiz 30 saniyədirsə, meydanı yalnız 331-ci saniyədə əldə edən tərəf ən tez 361-də tamamlaya bilər. 360 saniyəlik döyüşdə bu mümkün deyil. Lakin həmin tərəf rəqibin qələbəsini poza və əvvəlki sahibin bölgəni qorumasına kömək edə bilər. Oyunun bu fərqi izah etməsi vacibdir. Qələbə əlçatmaz oldu deyə oyunu avtomatik bitirmək müdafiə qərarını oğurlaya bilər.

**Kiçik oyunçu araşdırması təklifi.** İlk mərhələdə beş yeni iştirakçı ilə başlamaq, Bakı ilə tanışlığı və taktiki oyun təcrübəsini qeyd etmək olar. Bu say bazar barədə statistik nəticə vermir. İlk dəqiqədə kənardan izah vermədən məqsəd, seçilən dəstə və ilk tərəddüd qeydə alınsın. Sonra biri keçidli, biri yalnız əmrli olmaqla eyni qısa vəziyyəti fərqli ardıcıllıqla göstərin. İlk tanışlıq üstünlüyünü azaltmaq üçün hansının əvvəl gələcəyini növbələşdirin. Sonda əlavə mükafat vermədən təkrar oynamaq seçimi təqdim edin.

İştirakçı özü təkrar istəyibmi, planını niyə dəyişib, oxçu olarkən nə öyrənib, sərkərdəsinə nə baş verdiyini anlayıbmı? Nəticədə adam sayını, uğursuzluq səbəbini və müşahidəni yazın. Beş nəfərdə görünən davranışı bütün oyunçulara aid etməyin. [XAG 103](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103) və [XAG 107](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107) əsasında rəngdən asılı olmayan işarələr və dəyişdirilə bilən idarəetmə əlavə yoxlama mövzusudur.

## 9. Rəqiblər və oyunçunun alternativləri

Rəsmi tərtibatçı və mağaza səhifələrində təqdim olunan mexanikaları müqayisə etdim. Bu araşdırmada həmin oyunları şəxsən sınaqdan keçirməmişəm. Satış, real keyfiyyət və bazar payı barədə nəticə çıxarmıram. Aşağıdakı nümunələrin bəzisi yalnız bir xüsusiyyət üzrə müqayisə üçündür.

| Oyun və yaxınlıq | Rəsmi təsvirin dəstəklədiyi ortaq cəhət | Bizim üçün sərt sual |
|---|---|---|
| [Eyes of War](https://store.steampowered.com/app/2343930/Eyes_Of_War/) · ən yaxın mexaniki nümunə | Orta əsr real vaxt strategiyası, ordu qurmaq, üçüncü şəxs görünüşündə ayrı döyüşçülərə keçmək. | Oyunçunun oxçuya keçib geri qayıtmasını zəruri və yadda qalan edən hansı yerli taktiki qərardır? |
| [Mount & Blade II: Bannerlord](https://store.steampowered.com/app/261550/Mount__Blade_II_Bannerlord/) · birbaşa | Orduya rəhbərlik, şəxsi istiqamətli döyüş və yürüşlər. | Kiçik döyüşdə blok, hərəkət və əmr eyni anda başa düşülürmü? Böyük dünya bunun zəifliyini gizlətməsin. |
| [Enlisted](https://enlisted.net/en/about/squads/) · idarəetmə analoqu | Sağ qalan əsgərlər arasında keçid və qalan dəstənin süni intellektlə əmrləri izləməsi. | Oxçudaykən əvvəlki sərkərdənin təhlükədə olduğunu və hansı əmrin hələ qüvvədə qaldığını necə anlayıram? |
| [Men of War](https://store.steampowered.com/app/7830) · taktiki analoq | Fərdi döyüş vahidinin hərəkətlərini birbaşa idarə etmək. | Hər atışı özüm etməli olsam, bölük idarəsinin nə faydası qalır? |
| [Shieldwall](https://store.steampowered.com/app/1216320/Shieldwall/) · sadəlik analoqu | Bir personajı idarə edərkən dəstənin düzülüşünü dəyişmək. | İki əmrlə iki fərqli taktika alınırmı? Alınmırsa daha çox menyu əlavə etməyin. |
| [The Last DeadEnd](https://store.steampowered.com/app/843250) · yerli məkan analoqu | Bakının İçərişəhəri və oyun boyunca genişlənən ensiklopediya. | Şəhər tanınmaqdan əlavə hansı qərarı dəyişir? Bakını tanımayan adam keçidi tapa bilirmi? |
| [Age of Empires II: The Mountain Royals](https://www.ageofempires.com/games/aoeiide/the-mountain-royals/) · mövzu analoqu | İsmayıl və Səfəvilərlə bağlı kampaniya. | Yerli dil, mənbə fərqləri və döyüşün şəxsi baxışı nə əlavə edir? Rəqibin ssenarisi tarixi istinad sayılmır. |

**Bazar mövqeyi barədə nəticə.** Əsgər dəyişməsini, İçərişəhər məkanını və İsmayıl mövzusunu ayrılıqda bazarda ilk kimi tanıtmaq düzgün olmaz. Bu müqayisə eyni kombinasiyanın heç yerdə olmadığını da sübut etmir.

Sınağa dəyən təqdimat cümləsi belədir. **“Bakıda tanıdığın keçidi sərkərdə kimi müdafiə et. Oxçunun yerindən öz qalxanlarının atış xəttini bağladığını gör və ordunun düzülüşünü dəyiş.”** Bunu oyunun özündə göstərmək mümkün olandan sonra tanıtımda istifadə etmək olar.

## 10. Prototipdə nə qalsın?

«Qala qapısı» hələ təklifdir. İlk real tarixi qarşılaşma seçilərsə, həmin hadisənin öz məqsədi, tərəfləri, mənbələri və uyğun sayı əsas götürülməlidir. Aşağıdakı mərhələlər təqvim və ya büdcə öhdəliyi yaratmır.

| Mərhələ | Məhdud tərkib | Növbəti mərhələyə keçid üçün sübut |
|---|---|---|
| P0 · Əsas qərar | Sadə maketdə bir qapı, dar və geniş yol. Hər tərəfə şərti 1 sərkərdə, 3 piyada, 1 oxçu, 1 süvari. Cəmi 12 nəfər. Sərkərdə atlıdır. Sadə hərəkət, bir hücum və blok, «saxla» və «keç», bir mövcud oxçu, bir kompüter rəqibi, Azərbaycan dilində mətn, bir məqsəd, dərhal yenidən başlama. | Oyunçu əmri verir, fərqli atış xəttini görür, bir ox buraxır, qayıdır, əmri dəyişir və nəticəni anlayır. Eyni oxçuya qayıdanda başqa hadisə yoxdursa 8-dən 7 qalır. |
| P1 · Tam bədii qarşılaşma | Seçilərsə 24 + 24. Hər tərəfə 1 sərkərdə, 11 piyada, 6 oxçu, 6 süvari. Sadə düzülüş, şərti 14 at, meydan, vaxt, nəticə və bölgə. | Hər iki tərəf, qələbə, qalibsiz son, təkrar döyüş, sıxlıq və cihaz profili yoxlanır. P0 nəticəsi 48 nəfərə avtomatik şamil edilmir. |
| P2 · Təqdimat nümunəsi | Sahibi və mənbəyi məlum bir küçə, atlı hərəkətinin düzəlişi, səslər, qısa giriş, bir vizual keyfiyyət müqayisəsi. | Görüntü təkmilləşdikdən sonra əmrlər, zərbə anı, keçid və cihaz nəticəsi qorunur. Yayıma daxil olan materialın hüququ aydındır. |
| P3 · Növbəti istiqamət | Ya ikinci görünüş, ya ikinci tarixi hadisə, ya da iki yürüş arasında saxlanılan bir qərar. | Tək dəyişiklik oyunçunun qərarını ölçülə bilən şəkildə zənginləşdirir və yeni istehsal xərcini əsaslandırır. |

**İlk prototipdən çıxarmağı təklif edirəm.** Tam Bakı və Qafqaz xəritəsi, bütün binalara giriş, geniş iqtisadiyyat, vergi, diplomatiya, varis sistemi, şəxsi əsgər yaddaşı, bütün dövrlər, 20 Yanvarın tam fəsli, sərbəst dialoq, mikrofonla əmrlər, beş çətinlik pilləsi, öyrədilən model, onlayn server, reytinq, minlik ordu, geyim redaktoru, daimi dağıntı, tam səsləndirmə və uzun kino səhnələri. Bunların olmaması P0 qüsuru sayılmamalıdır.

**Çıxarılmamalı hissələr.** Bir mövcud əsgərə keçid, əmrin davamı, atlı və piyada baxış fərqi, nəticəni anlamaq, eyni vəziyyəti yenidən sınamaq və səbəbi araşdırmağa kifayət edən qeydlər. Atı tam çıxarmaq riski ucuzlaşdırır, amma atlı kameranın əsas fərqini gizlədir. Ona görə sadə atlı maketi saxlayardım.

**Genişlənməni nə vaxt saxlamaq lazımdır?** Təkrarlanan yanlış qələbə, idarənin tam itməsi və ya sursatın keçidlə bərpası təsdiqlənərsə, problemi gizlədən nümayiş qurmayın. Həmin mexanikanın düzəlişini yenidən yoxlayın. İştirakçılar oxçunun gördüyünü anlayır, amma bununla bağlı heç bir qərar verə bilmirlərsə, əvvəlcə səhnədə əmrin real təsirini artırın. Bu, istifadə rahatlığı ilə oyun dizaynını ayırmağa kömək edər.

### «Qala qapısı» seçilərsə, nəticəni təyin edən qərarlar

| Açıq məsələ | İlkin QA təklifi və səbəb |
|---|---|
| Kim meydanın içindədir? | Döyüşə qadir insanın yerə proyeksiyası, atlı üçün əvvəlcədən seçilmiş vahid sürücü nöqtəsi. Sahibsiz at, ox və sıradan çıxan döyüşçü sayılmasın. Sərhədi oyunçuya göstərin. |
| Tək oxçu və ya sərkərdə kifayətdirmi? | İlk sınaqda bütün döyüşə qadir insanları eyni qayda ilə saymaq sadədir. Tək atlının təkrar daxilolma üstünlüyünü ayrıca ölçün. |
| Meydan boşalırsa nə baş verir? | Fasiləsizlik üçün sıfırlama. Rəqib daxil olanda da müddət sıfırlanır. Hər iki tərəf içəridə ikən müddət yığılmır. |
| 30-cu saniyədə rəqib daxil olur və ya 360 tamamlanır | Sınaq təklifi olaraq eyni andakı iştirakçı dəyişikliklərini, sonra nəzarət şərtini, sonda ümumi vaxtı hesablayın. Beləliklə, maneəsiz 330–360 qələbə verər, tamamlanma anında rəqib daxil olsa verməz. Alternativ vaxt üstünlüyü seçilə bilər. Təsdiqədək nəticə açıqdır. |
| Giriş, hazırlıq, fasilə və seçim | Giriş, hazırlıq və aydın fasilədə hər iki döyüş saatını saxlayın. Adi personaj keçidində dünya davam etsin. Seçim menyusunda vaxt ayrıca qayda tələb edir. |
| Sərkərdə yıxılır və ya bütün heyət itirilir | Sınaqda sərkərdənin yoxluğu üçün aydın geri dönüş seçimi və ya həmin cəhdi yenidən başlatmaq imkanı göstərin. Tam məhvolma ayrıca qələbə şərti seçilərsə nəticədə səbəbi göstərin. Bayraqdar hələ təklifdir. |

**Hesab yoxlaması, işləyən oyun sınağı deyil.** Birinci tərəf 100-də tək qalır, 129-da rəqib gəlir, 29 saniyə silinir. 135-də rəqib çıxır. Yeni 30 saniyə 165-də tamamlanır. 330 + 30 = 360 üçün prioritet təsdiqlənməlidir. Qalibsiz 360-da bölgənin əvvəlki sahibi və rəngi qalır.

## 11. Əvvəlki 54 ssenarinin auditi və 24 əlavə yoxlama

**16 GD + 18 WG + 20 AH = 54 mövcud ssenari.** Hamısı saxlanılır. Aşağıdakı cədvəl hər birinin əhatə etdiyi sahəni və gələcək icra zamanı hansı dəlilin çatışmaya biləcəyini göstərir. Bunlar əvvəlki sənəddəki addımları əvəz etmir. Yeni QA nömrələri köhnə nömrələri dəyişmir.

### 11.1. Mövcud ssenarilərin əhatəsi

| Kod | Qorunan yoxlama | İcra zamanı dəqiqləşdiriləcək məqam |
|---|---|---|
| GD-01 | Döyüşü yenidən açmaq | Heyət, əlavə at, havadakı ox və köhnə idarəçini ayrı sayın. |
| GD-02 | Düzülüş üçün yer çatmır | Dəstənin niyə sıxlaşdığını və seçilən nöqtəni göstərin. |
| GD-03 | Kamera və hərəkət istiqaməti | Dönmə vaxtı ilə səhv istiqaməti ayırın. |
| GD-04 | İstiqamətli müdafiə | Zərbə, səs, blok və sağlamlıq qeydlərini tutuşdurun. |
| GD-05 | Atla qapıya yaxınlaşmaq | Eyni daş, iki sürət və kamera bucağı. |
| GD-06 | Oxçuya keçib qayıtmaq | Eyni şəxs, 8 → 7, bir real atış və qüvvədə qalan əmr. |
| GD-07 | Seçilən əsgər əlçatmaz olur | İdarəni itirmə ilə hələ seçilməmiş geri dönüş qaydasını ayırın. |
| GD-08 | 29-cu saniyədə rəqib | Sərhəd və mərkəz üzrə iki təkrar, əvvəlki vaxt silinməlidir. |
| GD-09 | 30 saniyə tamamlanır | Tək nəticə, düzgün tərəf, yalnız uyğun bölgə. |
| GD-10 | 360 saniyədə qalib yoxdur | Əvvəlki sahib, rəng və növbəti cəhdin təmiz vəziyyəti. |
| GD-11 | Rəqibin məlumatı | Müşahidəçini və ona çatmış xəbəri ayırın. |
| GD-12 | Uzaqdakı bölük | Kameranın mövqeyi ilə nəzarət hesabının münasibətini yoxlayın. |
| GD-13 | İki görünüş | Eyni dövr, silah və məqsəd. Keçidlər fərqli ola bilər. |
| GD-14 | Tarixi nəticə və yaddaş | Xronoloji fəsli eyni hadisənin İmperiya yaddaşından ayırın. |
| GD-15 | Keçid, fasilə, yenidən başlama | Hər addımın vaxtı, təkrarlanan əmr və saatın davranışı. |
| GD-16 | Ayarlar və əmrlər | Azərbaycan hərfləri, azaldılmış qan təsviri və menyu zamanı hücum. |
| WG-01 | Küçənin tanınması | İki istiqamət, üç nişan və şəhəri tanımayan iştirakçı. |
| WG-02 | İki zaman | Eyni nöqtə, abidənin yeri ilə görünüşün tarixi ayrıdır. |
| WG-03 | Müasir şəhər | Gündəlik nəqliyyat və piyada axını ilə tarixi iştirakçıları ayırın. |
| WG-04 | Girişdən idarəyə | Son kadr, idarə olunan ilk kadr və ilk əmr. |
| WG-05 | Qapıdan iki istiqamətdə keçid | Arxa səth, künc və görünməyən maneə. |
| WG-06 | Dar və geniş yol | İlk dayanan şəxs, arxa sıxlıq və əmr. |
| WG-07 | Baxış dəyişikliyi | Qalxanın bağladığı xətt və kameranın modelə girməsi ayrı müşahidələrdir. |
| WG-08 | Sədd və ox | Kameranın gördüyü yer və oxun real başlanğıcını yanaşı göstərin. |
| WG-09 | Zərbə və müdafiə | Boş zərbə, blok, təmas və hesablanan zərər. |
| WG-10 | At hərəkəti | Dırnaq, yəhər, üzəngi, cilov və səthi eyni anda izləyin. |
| WG-11 | Siluet və tərəf | Bayraqsız, tozlu və kölgəli vəziyyətdə tanıma. |
| WG-12 | İşıq keçidi | İki istiqamətdə silahın və təhlükənin itmə müddəti. |
| WG-13 | Nəzarət sərhədi | Daş xətt, hesablanan mövqe və sayğac eyni kadrda olsun. |
| WG-14 | Məsafə və detal | İlk keçid, təkrar keçid, yayın və bayrağın görünməsi. |
| WG-15 | Tam qarşılaşma | İnsan və at sayını, cihazı və ən ləng hissəni ayrıca qeyd edin. |
| WG-16 | Azərbaycan dili və interfeys | Uzun mətn, ekran ölçüsü, əsas hərflər və görünməyən təhlükə. |
| WG-17 | Nəticə xəritəsi | Əvvəlki və sonrakı sahibi, rəng və nəticə mətni. |
| WG-18 | Həssas fəsil | Eyni kadr, müşayiət edən mətn və istinad. |
| AH-01 | Görünən və gizli atlı | Divar, görmə bucağı, səs və digər müşahidəçi. |
| AH-02 | Son görünən nöqtə | Gizli sol və sağ seçimlərdə qərar anının məlumatı. |
| AH-03 | Kamera üstünlüyü | Yalnız kameranı dəyişin, personajın baxışını sabit saxlayın. |
| AH-04 | Əmrin davamı | Bir nəfərin yerdəyişməsi ilə bölüyün məqsədini ayırın. |
| AH-05 | Oxçunun idarəçisi | Yarımçıq gərilmə, həqiqətən buraxılmış ox və silinmiş sursat. |
| AH-06 | Qapıda tıxac | Tək və çoxlu döyüşçüdə ilk dayanma səbəbi. |
| AH-07 | Bağlanan yol | Yeni əmr, yolun açılması və köhnə istiqamətə qayıtma. |
| AH-08 | Ehtiyat | Özünümüdafiə və tapşırığın ləğvi ayrı hadisələrdir. |
| AH-09 | Uyğunlaşma və təsadüf | Keçmiş müşahidə dəyişsin, qüvvə, vaxt və yorğunluq eyni qalsın. |
| AH-10 | Köhnə müşahidə | Rəqibin yeni xəbəri həqiqətən aldığını göstərin. |
| AH-11 | Beş çətinlik pilləsi | Qərar keyfiyyəti, gizli güc fərqi və məlumat üstünlüyü ayrıca ölçülsün. |
| AH-12 | Meydan və vaxt | Botun əmr anı ilə əvvəlki animasiyanın bitməsini ayırın. |
| AH-13 | Əsgər kimliyi | Eyni adlı iki insandan yalnız hadisəni yaşayan şəxsdə uyğun xatirə. |
| AH-14 | Yaddaş sərhədi | Fəth, İmperiya və xronoloji gedişdə ayrı məlumat sahələri. |
| AH-15 | Mənbə müstəqilliyi | İlkin xətti, nəşri, səhifəni və faktiki oxunmuş hissəni qeyd edin. |
| AH-16 | Tarixlər | Yazılma, hadisə, xəbərin çatması və təqvim çevirməsi. |
| AH-17 | Eyni adlı məkanlar | Relyef, yol və çayla yoxlayın, sübutdan artıq dəqiqlik verməyin. |
| AH-18 | Say və miqyas | Yürüş, gün, nisbət və sərkərdənin iki dəfə sayılmaması. |
| AH-19 | Tarix və alternativ nəticə | Ekran, ensiklopediya və növbəti fəsildə bir-birinə zidd yazılar axtarın. |
| AH-20 | Şahid və müəllif | Orijinal ifadə, tərcümə, bədii əlavə və lazımsız qələbə işarəsi. |

**Ortaq hadisələri birləşdirin.** GD-06 + WG-07 + AH-04/05 bir keçidin müxtəlif dəlilləridir. GD-08/09 + WG-13/17 + AH-12 eyni meydan hadisəsini izləyə bilər. GD-14 + AH-19 yaddaş və tarixi nəticəyə iki tərəfdən baxır. Eyni videodan yararlanmaq olar. Ayrı müşahidə üçün ayrıca hökm yazın. Səbəblər ayrılana qədər bir uğursuz hadisəni bir neçə böyük xəta kimi saymayın.

### 11.2. Əlavə 24 ssenari

Hər sətirdə əvvəlcə şərait və addım, sonra qəbul meyarı və ya qərar sualı, sonda tələb edilən dəlil var. **Qayda açıqdırsa**, faktiki davranış yazılır, doğru variant sahibin əvəzinə seçilmir. P0 və P1 əvvəlki bölmədəki mərhələlərdir. «Yayım» ictimai təqdimatdan əvvəli, «Sonra» uyğun sistem yarandığı zamanı bildirir.

| Yeni kod · vaxt · məsul | Şərait və təkrarlama | Gözlənti və ya qərar | Lazım olan sübut |
|---|---|---|---|
| QA-01 · P0 · GD | Ayrı istifadəçi profilində, redaktor quraşdırılmamış uyğun PC-də oyun paketini açın. Lokal səhnəni internetsiz başladın. | Lokal prototip açılır, giriş və resurs çatışmazlığı varsa səbəb göstərilir. Əlavə proqram tələb olunursa siyahıda olmalıdır. | Paket versiyası, mühit, başlanğıc qeydi və ilk oynanılan kadr. |
| QA-02 · P0 · GD | Atı döndərərkən və yayı gərərkən ayrı-ayrılıqda Alt+Tab edin. Düyməni başqa pəncərədə buraxıb qayıdın. | Düymə ilişmir, icazəsiz atış və hücum yaranmır. Vaxtın dayanması ayrıca qərardır. | Düymə, fokus, saat və atış qeydi. |
| QA-03 · P0 · GD/WG | Oxçuya keçmək üçün basılan düyməni keçid bitənədək saxlayın. Sonra bir dəfə buraxın. | Eyni fiziki basma əlavə keçid, atış və menyu əmri yaratmır. | Giriş hadisəsi, idarəçi kimliyi və kamera videosu. |
| QA-04 · P0 · GD/AH | Ox havada ikən sərkərdəyə qayıdın. Eyni atışı idarəni dəyişmədən təkrarlayın. | Sabit hədəfə yönələn ox keçidə görə itmir, eyni təmas təkrar sayılmır, oxun sahibi və zərər düzgün qalır. Başqa atış yoxdursa bir ox silinir. | Oxun kimliyi, sahib, hədəf, sursat və təmas anı. |
| QA-05 · P0 · GD/AH | Təhlükədəki sərkərdədən oxçuya keçin. Sərkərdə idarəsiz ikən yaralansın və ya sıradan çıxsın. Geri qayıdın. | Keçid sağlamlığı bərpa etmir, itki səbəbsiz ləğv olunmur. Dönüş qaydası açıqdır. İdarə boşluqda qalmamalıdır. | Hər iki personajın vəziyyəti, təhlükə və geri dönüş seçimi. |
| QA-06 · P0 · AH/GD | Bölüyə əvvəl «keç», dərhal sonra «saxla» əmri verin. İlk yol hesablaması gec bitsin. | Son qəbul edilmiş uyğun əmri köhnə yol cavabı səssizcə ləğv etmir. Əmr növbəsi seçilərsə sıra görünür. | Əmr nömrələri, yol sorğusu və real istiqamət. |
| QA-07 · P1 · GD | Maneəsiz və 29-cu saniyədə kəsilən gedişi müxtəlif kadr hədlərində və qısa ləngimə ilə təkrarlayın. | Eyni oyun vaxtında eyni hadisə sırası eyni nəticəni verir. Bir uzun kadr qələbəni iki dəfə yaratmır. | Kadr müddəti, oyun vaxtı və nəticənin zamanları. |
| QA-08 · P1 · GD/AH | Rəqibin daxil olmasını 30 saniyədən bir hesablama addımı əvvəl, dəqiq həmin anda və bir addım sonra qurun. | Əvvəlki giriş nəzarəti pozur, bitmiş qələbəni sonrakı giriş geri almır. Bərabər an üçün prioritet seçilməlidir. | Dəqiq vaxt, iştirakçı siyahısı, hadisələrin sırası. |
| QA-09 · P1 · GD | Nəzarətə 329, 330 və 331-ci saniyələrdə başlayın. Hər dəfə başqa qələbə səbəblərini ayırın. | Müvafiq olaraq 359-da qələbə, 360-da açıq prioritet, 361-ə uzanmadan qalibsiz son. | Hər üç gedişin nəticəsi və xəritə. |
| QA-10 · P1 · GD/WG | Meydanı boşaldın. Sonra tək at, yaralı, sıradan çıxmış şəxs, atlı və bir oxçunu növbə ilə sərhədə gətirin. | Hər növ üçün təsdiqlənmiş iştirak qaydası və sərhəd nişanı uyğun olmalıdır. Qayda yoxdursa qərar gözlənilir. | Növ, sürücü nöqtəsi, sayılan iştirakçılar və göstərici. |
| QA-11 · P1 · GD | Son rəqibin sıradan çıxmasını meydan qələbəsi ilə eyni ana gətirin. Sonra başqa sıra ilə təkrarlayın. | Seçilən üstünlük üzrə yalnız bir yekun və bir bölgə dəyişikliyi. Məhvolma qaydası açıqdır. | Qələbə səbəbləri və bölgəyə yazılan dəyişiklik sayı. |
| QA-12 · P1 · GD | Nəticədən dərhal sonra iki dəfə yenidən başlama əmri verin. Köhnə oxun təması və gecikmiş hadisənin vaxtı yeni döyüşə düşsün. | Bir yeni döyüş açılır. Əvvəlki döyüşün oxu, səsi və gecikmiş nəticəsi yeni vəziyyəti dəyişmir. | Köhnə və yeni qarşılaşma kimlikləri, heyət və hadisə qeydi. |
| QA-13 · P1 · GD/WG | Eyni səhnəni təklif olaraq 10 dəfə yenidən başladın. Hər dəfə eyni sakit nöqtəyə qayıdıb yaddaşı və obyekt sayını ölçün. | Köhnə heyət və idarəçilər yığılmır. Sabitləşən yaddaş ehtiyatı ilə hər cəhddə davamlı artımı ayırın. | Hər gediş üzrə RAM, VRAM, aktiv obyekt və dayanma vaxtı. |
| QA-14 · P1 · WG/GD | İlk yükləmədə uzaq oxçuya keçən anda bir müdafiə və ya atış əmri verin. Yenidən yüklənmiş səhnədə təkrarlayın. | İcazəli əmr bir dəfə düzgün şəxsə çatır. Məşğul olduqda imtina səbəbi görünür. | Düymə, ilk idarə olunan kadr, qəbul və icra vaxtı. |
| QA-15 · P1 · WG/GD | Eyni qısa marşrutu soyuq başlanğıcda və təklif olaraq 20 dəqiqəlik davamlı yükdən sonra təkrarlayın. | İsinmə ilə pisləşməni göstərin. Əvvəlcədən razılaşılmış hədd yoxdursa FPS-ə müsbət və ya mənfi qiymət verməyin. | Enerji rejimi, temperatur, tezlik, p95/p99 və itən əmrlər. |
| QA-16 · P0 · WG/GD | Səsi kəsin, rəngsiz görüntüdə dost, rəqib, aktiv dəstə və meydanın mübahisəli vəziyyətini seçin. Sonra yalnız səsi bərpa edin. | Vacib məlumat tək səs və ya tək rəngdən asılı qalmır. Forma, nişan və mətn kömək edir. | Eyni kadrlar, səhv seçimlər və çatmayan siqnallar. |
| QA-17 · P1 · GD/WG | Düymə dəyişmə aktivdirsə bir əmri başqa düyməyə verin. Toqquşan təyin edin, oyunu bağlayıb açın. | Ziddiyyət göstərilir. Yeni yarlıq təlimatda da görünür. Əsas idarəetməni bərpa etmək olur. | Əvvəlki və yeni ayarlar, ekrandakı yazı, icra edilən əmr. |
| QA-18 · P0 · QA/GD | Layihə sənədini görməyən iştirakçıya səhnəni verin. İlk dəqiqədə kömək etmədən məqsədi, tərəfi və ilk əmri müşahidə edin. | İştirakçının özü nəyi anladığını qeyd edin. Müəllifin oyun qaydasını bilməsi istifadə rahatlığı sübutu deyil. | İlk hərəkət vaxtı, yanlış seçim, kömək və anonim izah. |
| QA-19 · P0 · QA/AH | Eyni vəziyyətin keçidli və yalnız əmrli variantlarını verin. Sıralamanı dəyişin, məcbur etmədən təkrar imkanı verin. | Keçidin hansı yeni qərarı yaratdığı aydınlaşır. Maraq və təkrar davranışı ayrı yazılır. | İştirakçı sayı, plan dəyişikliyi, keçid səbəbi və könüllü təkrar. |
| QA-20 · P1 · AH/GD | Eyni tərəfləri dəyişərək bir neçə başlanğıcda dar yol, geniş yol və qısa giriş-çıxış taktikasını müqayisə edin. | Yol üstünlüyü, başlanğıc məsafəsi və nəzarəti təkrar sıfırlama üstünlüyü ayrılır. Bir qələbə balans sübutu sayılmır. | Yolda keçən vaxt, ilk təmas, müdaxilə sayı, nəticə və eyni saxlanmış şərtlər. |
| QA-21 · Sonra · GD/AH | Ayrı sınaq yaddaşında sürətlənmiş yürüşü təhlükə ərəfəsində dayandırın. Eyni gedişi adi sürətdə izləyin. | Qəbul edilmiş dayanma qaydası ilə heç bir mühüm qarşılaşma xəbərsiz ötürülmür və ya iki dəfə başlamır. | Dünya vaxtı, xəbərdarlıq və qarşılaşma kimliyi. |
| QA-22 · Sonra · GD | Yalnız surətdə əvvəlki versiyanın yaddaşını açın. Natamam və uyğun olmayan sınaq nüsxəsini də sınayın. | Ya düzgün çevrilir, ya da səbəb aydın göstərilir. Əvvəlki sağlam qeyd dəyişmir. | İlkin və son surətin vəziyyəti, versiya, bərpa mesajı. |
| QA-23 · Yayım · WG/GD | Təmiz qovluqda açıq paketlə material siyahısını tutuşdurun. Bir hüquq qeydi olmayan sınaq elementi ilə nəzarətin işləyib-işləmədiyinə baxın. | Üçüncü tərəfin məhdud xam faylı açıq paylaşıma çıxmır. Hüququ bilinməyən obyekt əvəz edilir və ya kənarda qalır. | Mənbə siyahısı, daxil edilmiş fayllar, lisenziya və kredit mətni. |
| QA-24 · Yayım · AH/WG | Sınaq nüsxəsində şahid materialının icazəsini yalnız mətnlə məhdudlaşdırın. Səs, subtitr, önizləmə, treyler və ensiklopediyanı ayrıca nəzərdən keçirin. | Mətn icazəsi digər formalara daşınmır. Əvəzlənən və ya geri çəkilən materialın icazəsiz surəti başqa ekranda qalmır. | Şəxsi məlumat çıxarılmış icazə göstəricisi, istifadə yerləri və son paket siyahısı. |

**Yeni ümumi əhatə 78 ssenaridir.** İlkin 54 və əlavə 24 ssenarinin heç biri işlək oyun üzərində icra edilməyib. Bu say 78 tapılmış xəta və ya hər versiya üçün məcburi 78 yoxlama demək deyil. Funksiya hazır olduqca ona uyğun sətirlər seçilir.

**İlk oyun paketində seçim.** Əvvəl QA-01 və kömək göstərmədən QA-18. Sonra GD-03–07, WG-07/08, AH-04/05 və QA-02–06 ilə idarəetmə və döyüşün davamı. Meydan hazırdırsa GD-08–10, WG-13/17, AH-12 və QA-07–12. Tam heyətə keçəndə WG-15 və QA-13–15. Sadə səhnədə olmayan funksiyalar ayrıca saxlanılır. Testdən əvvəl yeni oyunçunun ilk təəssüratını qorumaq üçün texniki yoxlamanı başqa profildə aparın.

**Hesabat intizamı.** Hər yoxlamaya «keçdi», «keçmədi», «maneə var», «yoxlanmayıb» və ya «bu versiyaya aid deyil» vəziyyəti verilsin. Nəticəsi məlum olanların sayı ilə mərhələyə aid bütün ssenarilərin sayı ayrı verilsin. Xəta üçün təsir və təcililik ayrıca əsaslandırılsın. Proqramçının düzəliş qeydi alındıqda yeni versiyada əvvəlki addımları, sərhəd variantlarını və düzəlişdən əvvəl də düzgün işləyən yolu yenidən sınayın. Bir dəfə təkrarlanmayan xəta avtomatik bağlanmır.

## 12. Digər üç agentin hesabatları üçün 100 ballıq sistem

**Hər hesabat ayrıca 100 bal üzərindən qiymətləndirilsin.** Bu bal araşdırmanın qərar verməyə yararlılığını göstərir. Oyun keyfiyyəti, işin tamamlanma faizi və nümayiş icazəsi ayrıca qiymətləndirilir. Araşdırma mərhələsində işlək oyun tələb edilmir. Düzgün qeyd olunmuş məlumatsızlıq, şərti hesab və gələcək sınaq planı dürüst dəlil sayılır. Ölçülməmiş performans təsdiqlənmiş nəticə kimi təqdim edilə bilməz.

**Hesab qaydası.** 6 ortaq və yalnız aidiyyəti agentin 4 xüsusi sətri qiymətləndirilir. Hər sətirdə 5 ayrıca bənd var. Hər bəndə 0, 1 və ya 2 bal verilir. 10 sətir × 5 bənd × 2 bal = 100 bal.

| Bal | Bəndin qiymətləndirilməsi |
|---:|---|
| 0 | Yoxdur, qərara aid deyil, göstərilən mənbə iddianın əksini deyir və ya tələb olunan əsas tam çatışmır. |
| 1 | Mövzu var, amma vacib şərt, dəqiq yer, hesab addımı və ya layihəyə tətbiq izahı natamamdır. Nəyin çatmadığı yazılır. |
| 2 | Bənd aydın cavablanıb və yoxlanıla bilir. Faktın mənbə yeri, hesabın girişləri, təklifin səbəbi və ya sınağın hərəkət və qərar meyarı mövcuddur. |

Hər bənd üçün hesabatdakı bölmə, cədvəl, səhifə və ya mənbə keçidi göstərilsin. Bir bənd bir neçə element tələb edirsə hamısı olmadan tam bal verilməsin. Məsələn, üç mühərrikdən ikisini eyni meyarla müqayisə edən hesabat həmin bənd üzrə ən çox 1 bal alır. Link sayı, faylın uzunluğu və təqdimatın görünüşü ayrıca bal qazandırmır.

### 12.1. Bütün agentlər üçün eyni 60 bal

| Kod · maksimum | ① | ② | ③ | ④ | ⑤ |
|---|---|---|---|---|---|
| O1 · 10 | Tapşırığın bəndlərinə uyğun bölmə xəritəsi | Əhatə və istisnalar | Qərar və təklif ayrılıb | Layihəyə uyğun konkret nümunə | Açıq qərarlar və təsirləri |
| O2 · 10 | Əsas iddiaya izlənən mənbə | İlkin və ya rəsmi mənbə | Tarix və ya versiya | Səhifə, maddə və ya dəqiq bölmə | Müstəqillik və ziddiyyət təhlili |
| O3 · 10 | Fakt və ehtimal ayrılıb | Nəticə ilə plan ayrılıb | Rəqəmlər təkrar hesablana bilir | Əks sübut və məhdudiyyət var | Tövsiyəni dəyişəcək sübut göstərilib |
| O4 · 10 | Ən az iki real alternativ | Eyni meyarlarla müqayisə | Əsas seçim və səbəbi | Seçimin itkiləri | Daha sadə ehtiyat variantı |
| O5 · 10 | Əmək və vaxt amili | Birbaşa və davamlı xərc | Hüquq və yayım | Texniki asılılıq | Xərc və ya risk artanda dayanma şərti |
| O6 · 10 | İlk kiçik addım | Lazım olan giriş materialı | Gələcək təkrar addımları | Ölçülən və ya müşahidə olunan qərar meyarı | Digər agentə təhvil və məsuliyyət |

İddiaların yoxlanması üçün sabit qayda təklif edirəm. Əvvəl mühərrik seçimini, xərci, lisenziyanı, həssas tarixi fikri və əsas texniki iddianı dəyişən **bütün** mənbələr açılsın. Qalan mənbələri hesabat sırası ilə nömrələyib ilkini, sonuncunu və hər beşincini yoxlayın. Təkrarlanan keçidləri ayrıca müstəqil mənbə saymayın. Bir ciddi uyğunsuzluq çıxarsa həmin mövzunun istinadlarını tam yoxlayın. Faktiki yoxlanmış sayı və açılmayanları ayrıca bildirin.

### 12.2. Game Developer üçün əlavə 40 bal

| Kod · maksimum | ① | ② | ③ | ④ | ⑤ |
|---|---|---|---|---|---|
| G1 · 10 | UE, Unity və Godot eyni cədvəldə | Versiya və qrafik yanaşma | Qrafika və alət fərqi | Hazır paketlər və Blender/Meshy idxalı | Öyrənmə, inteqrasiya və mühərrik dəyişmə riski |
| G2 · 10 | 48 və 50 ssenarilərinin fərqi | 100, 500, 1000+ üçün fərziyyə və hədlər | Tam hesablanan və görünən say | CPU, yol və animasiya | 4 GB, kadr vaxtı və paketdə sınaq planı |
| G3 · 10 | At və süvari uyğunluğu | İstiqamətli döyüş və təmas | İdarəçi və oxçu kimliyi | Əmrin davamı və kameranın qayıdışı | Vaxt, nəticə və təkrar başlanğıc |
| G4 · 10 | Açıq xəritənin hissələrlə yüklənməsi | Süni intellekt və yol seçimi | Lokal oyunla onlayn asılılıqların ayrılması | Eyni kiçik nümunədə mühərrik qərarı | Şərtli yekun seçim və keçid yolu |

### 12.3. World & Graphics üçün əlavə 40 bal

| Kod · maksimum | ① | ② | ③ | ④ | ⑤ |
|---|---|---|---|---|---|
| W1 · 10 | Bakı məlumatının mənşəyi | Relyef, hündürlük və miqyas | İki görünüşün yol fərqi | Qalanın yer və dövr dəlili | İstinad, törəmə baza və təsvir hüquqları |
| W2 · 10 | İnsan ölçüsü və siluet | Dövrə uyğun silah və zireh | Qarabağ atı üçün morfoloji istinad | İnsan və at skeleti, yəhər və cilov | Piyada, atlı və oxçunun hərəkət uyğunluğu |
| W3 · 10 | Blender, Meshy və alternativlər | Şəkil, önizləmə, endirmə və idxal fərqi | Təmizləmə və ölçü vahidi | Faktiki plan, kredit, endirmə və lisenziya riskləri | Xam fayl və oyun paketi üçün ayrı paylaşım |
| W4 · 10 | Yaxın və uzaq detal | Tekstura və material paylaşımı | İşıq, kölgə və təhlükənin seçilməsi | 48 insan, şərti at sayı və 4 GB planı | Təkrar olunan kamera marşrutu və ilk keçid |

### 12.4. AI & History üçün əlavə 40 bal

Bu sahədə süni intellektə 20, tarixə 20 xüsusi bal ayrılır. Birinin güclü olması digərinin ciddi boşluğunu gizlətməməlidir.

| Kod · maksimum | ① | ② | ③ | ④ | ⑤ |
|---|---|---|---|---|---|
| A1 · 10 | Görmə, eşitmə və başqa şahid | Son mövqe və qeyri-müəyyənlik | Əmr, ehtiyat və fərdi davranış | Dar keçid, tıxac və yenidən yol seçimi | İnsana təhvil, ox və əmr davamlılığı |
| A2 · 10 | Uyğunlaşma üçün müqayisəli sınaq | Uyğunlaşmanın rəqib üçün bədəli | Beş pillənin qərar fərqi | Taktiki və şəxsi yaddaşın sərhədi | Hesablama yükü və qərarın izahı |
| A3 · 10 | Qədim dövrdən 1995-ə əhatə və boşluqlar | Tələb olunan mənbə sayı, unikal əsərlər və ilkin xətlər | Hadisə, tarix, yer və təqvim | Ordu miqyası, silah və rəmz | Ziddiyyət, tərcümə və etibar qeydi |
| A4 · 10 | Dövlət, şəxs, xalq hərəkatı və mədəniyyət əlaqəsi | 20 Yanvar və şahid etikası | Birinci Qarabağ müharibəsi və 1995 sərhədi | Oyunun nəticəsi, gerçək tarix və bədii yazı | Ensiklopediya nümunəsi, hüquq və vizual komandaya təhvil |

### 12.5. Balın qərara çevrilməsi

| Bal | Tövsiyə |
|---:|---|
| 90–100 | Əsaslandırılmış növbəti qərar üçün istifadə oluna bilər. Açıq şərtlər ayrıca göstərilir. |
| 75–89 | Müəyyən hissələrdən istifadə oluna bilər. Qərarı dəyişən boşluqlar əvvəl bağlanmalıdır. |
| 60–74 | Əsas tövsiyəni təsdiqləmədən hədəfli düzəliş tələb olunur. |
| 0–59 | Hesabat hazırkı qərara kifayət etmir. Əsas dəlillər yenidən toplanmalıdır. |

**Bal ilə qəbul ayrı qərarlardır.** Tam istifadə üçün təklif etdiyim minimumlar ortaq hissədə 42/60, xüsusi hissədə 28/40, AI & History üçün əlavə olaraq hər iki istiqamətdə ən azı 14/20-dir. Hədlərdən birinə çatmayan hesabatın tam qərar üçün istifadəsini məhdudlaşdırardım. Bunlar məhsul sahibinin təsdiqlədiyi hədlər deyil.

Uydurulmuş sınaq, mövcud olmayan istinad, yanlış tarixi sitat, gizlədilmiş əsas məhdudiyyət və ya açıq yayımı qadağan edilən materialın paylaşılmasına tövsiyə aşkar edilərsə, bal yüksək olsa da əlaqəli qərarı saxlayın. Əvvəlcə ziddiyyəti dəqiq hissə ilə göstərin. Açılmayan keçidi təkbaşına saxtakarlıq saymayın. Düzəlişdən sonra dəyişən bəndləri yenidən hesablayın. Eyni nöqsana görə ayrıca gizli cərimə çıxmayın.

**Şərti hesab nümunəsi.** 50 bəndin 36-sı tam, 10-u natamam, 4-ü sübutsuz olsa, yekun 36 × 2 + 10 × 1 + 4 × 0 = **82/100** alınır. Bu, hesabatlardan heç birinə verilmiş qiymət deyil. Əgər sənədin özü əlçatan deyilsə, qiymət «qiymətləndirilməyib» qalır. Konkret tapşırıq bir mövzunu açıq şəkildə istisna edirsə, əvvəlcədən eyni çəkidə uyğun bəndlə əvəz edib səbəbini qeyd edin.

| Hesabat | Ortaq /60 | Xüsusi /40 | Yekun /100 | Cari vəziyyət |
|---|---:|---:|---:|---|
| Game Developer | — | — | — | Nəticə gözlənilir |
| World & Graphics | — | — | — | Nəticə gözlənilir |
| AI & History | — | — | — | Nəticə gözlənilir |

Hər gələcək rəy üçün sətir formatı belə olsun. **Meyar · hesabatdakı yeri · yoxlanılan mənbə · bal · çatışmayan dəlil · hansı qərara təsir edir · düzəlişin qəbul şərti.** Qiymətləndirmə ziddiyyəti çıxarsa hər iki rəy eyni konkret bənd və mənbə ilə yenidən tutuşdurulsun.

## Yekun qərar və ilk təhvil

**Mənim tövsiyəm kiçik bədii döyüşə üstünlük verməkdir.** Sənədləşdirilmiş ilk tarixi hadisə və sərkərdə seçimi bununla həll edilmir. Oyunçu oxçunun mövqeyindən öz əmrinin nəticəsini anlayıb planını dəyişə bilirmi? Bu sual cavabsız qalsa yeni şəhər və dövr əlavə etmək istehsal xərcini böyüdəcək.

| Kimdən | Qərar üçün ən kiçik faydalı təhvil |
|---|---|
| Game Developer | Seçimin səbəbi, alternativ, eyni kiçik səhnəyə aid ölçmə planı və idarəetmə keçidinin qaydası. |
| World & Graphics | İki marşrutun ölçü sxemi, bir atlı və bir oxçunun hazırlanma addımları, material hüquqları və 4 GB planı. |
| AI & History | Rəqibin bir qərarının məlumat xətti, bir tarixi iddiadan ilkin mənbəyə qədər istinad zənciri, bədii sərhəd və həssas fəsil qaydası. |
| Layihə sahibi | Səhnə seçildikdə məqsəd, nəzarət və son an üstünlüyü, əlçatmaz sərkərdə və nümayişin hüdudları üzrə qərar. |
| Critic & QA | Əvvəl hesabatların dəlillə qiyməti, sonra real paket təqdim ediləndə versiya, mühit, addım, nəticə, sübut, təsir və təkrar sınaq. |

**Auditin sərhədi dəyişməyib.** Bu sənədin hazırlanması zamanı GitHub-da yazı, oyun proqramlaşdırması, model istehsalı, kredit istifadəsi və oyun sınağı aparılmayıb. Mənbə keçidləri aid olduqları iddianın yanında verilib. Dəyişən xidmət və lisenziya şərtləri faktiki istifadə və yayım tarixində yenidən yoxlanmalıdır.

