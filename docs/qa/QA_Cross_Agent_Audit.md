# Azərbaycan tarixi oyunu — üç agentin müstəqil auditi

**Critic & QA · 29 dekabr 2026 · PC · qərardan əvvəlki araşdırma**

[Ballar](#ballar) · [Mühərrik və qrafika](#muherrik) · [AI](#davranis) · [Tarix](#tarix) · [Ortaq qaydalar](#qaydalar) · [Performans](#performans) · [Sınaqlar](#sinaqlar) · [QA düzəlişləri](#duzelisler) · [20 risk](#riskler) · [30 gün](#teqvim) · [10 cavab](#cavablar)

[Mühərrik mənbələri](#elave-a) · [Vizual və hüquq mənbələri](#elave-b) · [Tarixi dəlillər](#elave-c)

## 1. Rəhbər üçün qərar

**Məhdud texniki hazırlığa başlamağı tövsiyə edirəm.** İlk oynanılan sınağa keçməzdən əvvəl rəhbər §7-dəki qaydaları seçməlidir. Tam Bakı, tarixi kampaniya istehsalı, ödənişli model axını və 500–1000 fəal əsgər vədi üçün əsas yoxdur. Bu tapşırıqda yalnız sənədləri, mənbələri və hesabları yoxladım.

Əsas sual budur. Oyunçu atlı sərkərdə kimi verdiyi əmrin nəticəsini bir oxçunun yerindən görüb, geri dönəndə daha yaxşı qərar verə biləcəkmi? Əgər oxçuya keçmədən eyni məlumat və nəticə daha rahat əldə edilirsə, daha bahalı modellər oyunun əsas problemini həll etməyəcək.

| Agent | Ortaq /60 | Xüsusi /40 | Yekun | İndi istifadə edilə bilən nəticə | Hələ təsdiq etmirəm |
|---|---:|---:|---:|---|---|
| Game Developer | 53 | 35 | **88/100** | Unity 6.7 LTS və URP ilə ilk ölçmə, bölünmüş oyun qaydaları | Mühərrikə uzunmüddətli bağlanma, ordu tutumu |
| World & Graphics | 56 | 35 | **91/100** | Sadə həndəsə, atlı və oxçu üçün ölçü və təhvil planı | Tarixi qapının dəqiq bərpası, faktiki yaddaş sərfi, xam materialların toplu yayımı |
| AI & History | 51 | 33 | **84/100** | Məhdud müşahidə, üç qərar səviyyəsi, Şərurun namizədliyi | Rəqibin ədalətinə təminat, konkret tarixi düzülüş, həssas fəsillərin istehsalı |

**İstiqamətlər ayrıca** — AI 16/20 (80/100), tarix 17/20 (85/100). Bunlar xüsusi meyarların normallaşdırılmış nəticələridir. Birgə müəllifin ortaq 51 balını iki dəfə saymadım. Əvvəlki qaydada hər istiqamətə ayrıca 60 ortaq bal verilmirdi. Həmin ortaq hissəni saxlamaqla hər istiqamətin xüsusi çəkisini 40-a genişləndirsək, AI 51 + 32 = 83, tarix 51 + 34 = 85 alınır. Bu köməkçi kəsimlərin ortası da 84-dür. Rəsmi audit balı birgə 84-dür.

**Ən mühüm beş nəticə**

1. Mühərrik hesabında toplama səhvi yoxdur. Cihaz meyarının çəkisi cəmi 3⅓ faiz bəndi dəyişəndə ilk iki namizəd bərabərləşir. 4 GB-lıq noutbukda müqayisəli paket yoxdur.
2. İlk məzmun nümunəsi 6+6 insan və hər iki sərkərdə atlıdırsa 4 atdır. 24+24 və 14 at ayrı yük pilləsidir. 48 insanın hamısının kamera qarşısına çıxması onların hamısının yaxın döyüş hesabına daxil olduğunu göstərmir.
3. Ən təhlükəli boşluq eyni anda baş verən itki, oxun buraxılması, əsgərin idarəsinin dəyişməsi və meydan nəticəsinin sırasıdır. Sənədlər həmin hadisələr üçün vahid sıra təyin etmir.
4. Şərur 1501 ilk tarixi döyüş üçün əsaslı namizəddir. Piyada oxçunun yoxlanması atlı oxçunu əhatə etmir. Müasir Qoşa Qala keçidini həmin döyüşə və ya 1501 Bakı mühasirəsinə daşımaq səhv olar.
5. Hazırda əlavə alış büdcəsi **0 AZN** olsun. Meshy ödənişi, yaradılan faylın endirilməsi və onun açıq repoda təkrar yayılması üç ayrı qərardır.

**Sınaq vəziyyəti** — işlək oyun yoxdur. İcra edilmiş oyun, cihaz, istifadəçi, idxal və tarixi rekonstruksiya sınaqlarının sayı **0**. Keçmiş sınaq sayı **0**. Sonrakı bütün vaxt, sürət, keyfiyyət və qəbul hədləri işçi təklifdir. Kod yazılmadı, repoda dəyişiklik aparılmadı, Meshy əməliyyatı və satınalma olmadı.

## 2. Hansı materialları yoxladım?

Kitabxanada aşağıdakı beş sənədin hamısına giriş oldu. Hamısını başdan sona oxudum. İstinadlar həmin nüsxələrin boş sətirlər də daxil olmaqla birinci sətirdən hesablanan nömrələridir. Məsələn, **D 31–44** proqramçı hesabatının 31–44-cü sətirləridir. Cədvəldəki qısa işarələr yalnız bu auditə aiddir.

| İşarə | Kitabxana sənədi | Sətir | Bayt | Auditin predmeti |
|---|---|---:|---:|---|
| D | Game_Developer_Report.md | 421 | 72 031 | Mühərrik, texniki quruluş, sınaq planı |
| G | World_Graphics_Report.md | 623 | 97 858 | Bakı, model, qrafika, xərc, hüquq |
| H | Azerbaijan_History_Report.md | 555 | 102 295 | Tarix, mənbələr, ilk hadisə |
| A | Game_AI_Report.md | 371 | 47 734 | Rəqib, əsgər, yaddaş, 20 ssenari |
| Q | QA_Initial_Audit.md | 460 | 78 261 | İlkin risklər, 78 ssenari, bal qaydası |

[Repo](https://github.com/nhesen/azerbaycan-tarixi-oyunu) oxuma üçün əlçatandır. Yoxladığım [main qeydi](https://github.com/nhesen/azerbaycan-tarixi-oyunu/commit/fc4e3f70a3f4f0c4a000c798a8c0e909288cf693) və [həmin versiyanın README-si](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/fc4e3f70a3f4f0c4a000c798a8c0e909288cf693/README.md) konsepsiya mərhələsinə uyğundur. G 18-dəki 0ef46438… README obyektinin kimliyidir. D və Q-dəki fc4e3f70… dəyişiklik qeydinin kimliyidir. Bunların fərqli olması versiya ziddiyyəti yaratmır.

### 2.1. Dəlilin sərhədi

Q 393-dəki seçmə qaydasından daha geniş yoxlama apardım. Xarici keçidlərin hamısına sorğu verildi. Qərarı dəyişən mətnləri açıb uyğun bənd, buraxılış, cədvəl, səhifə və ya istinad zənciri ilə tutuşdurdum. Sorğunun cavab verməsi, məqalənin mövcudluğu, konkret iddianın mətndə olması və onun başqa ilkin xətt üzrə təsdiqlənməsi ayrı səviyyələrdir. Bütün kitabların bütün səhifələrinin oxunduğu iddia edilmir.

| Fayl | Layihənin GitHub keçidlərindən kənar yoxlama | Giriş həddi |
|---|---|---|
| D | 102 fərqli ünvan | Birbaşa cavablar alındı. Eyni istehsalçının qiymət və hüquq səhifələri ayrı müstəqil təcrübə sayılmır. Versiya və müqavilə fərqləri Əlavə A-dadır. |
| G | 117 fərqli keçid, səhifə lövbərləri saxlanılıb | 111-də məzmun və ya müvafiq hissə, 6-da natamam giriş. G 98, 135, 193, 220, 309 Blender, 105 London Charter. G 107 üçün QGIS-in işləyən səhifəsi Əlavə B.1-dədir. Qoruq və muzey PDF-ləri axtarışdakı eyni nəşrlə bərpa olundu. G 57-də sitatdakı OSM ünvanı G 46-nın təkrarıdır. |
| H | 121 kod, 5 çarpaz istinad, 116 əsas qeyd, 117 keçid | İlk cəhddə 95 oxunaqlı material, 1 təsvir əsaslı PDF, 8 UNESCO giriş məhdudiyyəti, 13 birbaşa açılmayan ünvan. Başqa nüsxələr yoxlandıqdan sonra yalnız 9 material üzrə əlavə təsdiq indeks və ya kataloqla məhdud qaldı. Əlavə C.1-də qeydlər üzrə siyahı var. |
| A | 25 T kodu, 26 keçid | 23-də birbaşa məzmun və ya kataloq. T03-ün boş səhifəsi eyni rəsmi mətnlə bərpa edildi. T09 IEEE tam mətni əvəzinə DBLP, T17 Tilburg əvəzinə DOI və kataloq yoxlanıldı. |
| Q | 49 xarici ünvan | 48-dən cavab, Q 128 London Charter birbaşa açılmadı. Həmin mətni hüquqi qərar üçün işlətmədim. Öz düzəlişlərim §10-dadır. |

Mənbə sayları fayl daxilindədir. Həmin URL başqa faylda təkrarlana bilər. Hər kritik nəticənin yanında və son üç əlavədə birbaşa keçid və ya orijinal sənədin mənbə kodu var. Mənbəyə girişin məhdudluğu özlüyündə uydurma sübutu sayılmır. Xidmətin gələcək tarixli şərtləri və kataloq xülasəsi ilə təsdiqlənməyən detalları açıq saxlayıram.


<a id="ballar"></a>

## 3. Bal dəftəri və hər çıxılan bal

**Metod.** Q 368–445 saxlanılıb. Hər sətirdə soldan sağa ①–⑤ ardıcıllığında beş qiymət var. 2 yoxlanıla bilən tam cavab, 1 əhəmiyyətli şərti çatmayan cavab, 0 tələb olunan əsasın olmamasıdır. Hər 1 bir itirilmiş baldır. Hər 0 iki itirilmiş baldır. Sətir üzrə istinadlar bütün beş altbəndin dəlil sahəsini göstərir. Əlavə gizli çıxılma yoxdur. Hazır məhsulun və ya sınaq nəticəsinin olmamasına görə bal çıxılmayıb.

| Kod | ① | ② | ③ | ④ | ⑤ |
|---|---|---|---|---|---|
| O1 | Tapşırıq xəritəsi | Əhatə və istisna | Qərar və təklif | Layihə nümunəsi | Açıq qərarın təsiri |
| O2 | İzlənən istinad | İlkin və ya rəsmi mənbə | Tarix və ya versiya | Səhifə və ya maddə | Müstəqillik və ziddiyyət |
| O3 | Fakt və ehtimal | Nəticə və plan | Təkrar hesab | Əks dəlil | Qərarı dəyişən sübut |
| O4 | İki alternativ | Eyni meyar | Seçim və səbəb | İtki | Sadə ehtiyat |
| O5 | Əmək və vaxt | Birbaşa və davamlı xərc | Hüquq və yayım | Texniki asılılıq | Dayanma şərti |
| O6 | Kiçik addım | Girişlər | Təkrar addımları | Qərar ölçüsü | Təhvil və məsuliyyət |

Xüsusi sətirlərin ardıcıllığı Q 399–402, 408–411 və 419–422 ilə eynidir. Sətirlərin son sütununda mövzu, çıxılmanın səbəbi və hansı düzəlişlə bağlanacağı göstərilir. R nömrələri §11-dəki risk qeydləridir.

### 3.1. Game Developer

| Meyar və yer | ①②③④⑤ | Bal | Qərar, itki və düzəliş |
|---|---|---:|---|
| O1 · D 5–15, 46–64, 407–421 | 2 2 2 2 2 | 10 | Oxu xəritəsi, seçim statusu, 15 mövzu və seçim dəyişdirən şərtlər aydındır. |
| O2 · D 15, 70–84, 112–140, 253–261 | 2 2 2 1 1 | 8 | ④ −1. Bəzi imkanlar geniş məhsul səhifəsinə bağlanır, paket altversiyası və tətbiq şərtini tapmaq çətindir. ⑤ −1. İstehsalçı nümunələrinin ortaq mənşəyi və 200 min sərhədinin fərqli yazılışı uzlaşdırılmayıb. Əlavə A.1, A.3, A.5. |
| O3 · D 29–44, 104–140, 190, 415–417 | 2 2 2 1 2 | 9 | ④ −1. İki gedişin gizli məlumat sızmasını üzə çıxaracağı həddindən artıq qəti ifadə olunub. Səs və müstəqil müşahidəçi əks izahdır. R04. |
| O4 · D 29–64, 358, 409–417 | 2 1 2 2 2 | 9 | ② −1. Eyni cədvəl var, lakin 15 mövzudan 9 çəkiyə keçid və cihaz üzrə fərqli göstəricilərin eyni bala çevrilməsi əsaslandırılmır. R10. |
| O5 · D 247–309, 391, 411–417 | 2 1 2 2 2 | 9 | ② −1. Abunə və royalti misalları düzgündür. Eyni zaman üfüqündə əmək, yenidən idxal, saxlama və keçid xərci çatmır. R18. |
| O6 · D 333–339, 349–395, 419 | 2 2 2 1 1 | 8 | ④ −1. Ölçülər var, bərabər keyfiyyət və qalib seçimi üçün məcburi hədlərin sırası yoxdur. ⑤ −1. İlk qəbul paketində klip, ölçmə və qərar sənədini kimin bağlayacağı tam bölüşdürülməyib. R07, R12. |
| G1 · D 46–84, 220–245, 411–417 | 2 2 2 2 1 | 9 | Müqayisə, versiya, qrafika, idxal yoxlanır. ⑤ −1. Keçiddə material, kamera, hərəkət və sınaq üçün yenidən görüləcək işlər inventarlaşdırılmayıb. R10. |
| G2 · D 102–140, 355–369 | 2 1 2 2 2 | 9 | 48/50, görünüş, CPU, paket planı var. ② −1. 500–1000+ üçün at, yaxın təmas və sadələşmə limitləri sabit müqayisə yükünə çevrilməyib. R13. |
| G3 · D 142–173, 325–339, 377–383 | 2 1 2 2 1 | 8 | Atlı, kimlik, əmr və kamera ardıcıldır. ② −1. Üst-üstə düşən müdafiə, bədən və daş üçün ilk təmas qaydası çatmır. ⑤ −1. Vaxt və təkrar üçün eyni andakı hadisələrin sınağa hazır prioritet variantı çatmır. R01, R06. |
| G4 · D 175–218, 347–358, 407–419 | 2 2 1 2 2 | 9 | Xəritə, yol, kiçik səhnə və şərti seçim var. ③ −1. Lokal oyunun ayrılması düzgündür, gələcək şəbəkə paketlərinin 6.7-dəki asılılığı natamamdır. R20. |

**Hesab** — 10+8+9+9+9+8 = 53. 9+9+8+9 = 35. Cəmi **88**, itki **12**.

### 3.2. World & Graphics

| Meyar və yer | ①②③④⑤ | Bal | Qərar, itki və düzəliş |
|---|---|---:|---|
| O1 · G 1–24, 552–623 | 2 2 2 2 2 | 10 | Əhatə, fakt sərhədi, nümunə və alternativ başlanğıc tamdır. |
| O2 · G 79–89, 146–148, 230–259 | 2 2 1 2 2 | 9 | ③ −1. Hesab şəklinin tarixini verir, lakin xidmət şərtlərinin gələcək tarixli versiyası ilə hüququn qüvvədə olduğu tarix uzlaşdırılmayıb. R11. |
| O3 · G 20, 148, 243–259, 344–425 | 2 2 2 2 2 | 10 | Kredit, ölçü, piksel, yaddaş və inventar ziddiyyəti təkrar yoxlanır. Yük nəticə kimi təqdim edilməyib. |
| O4 · G 117–135, 214–259, 373–384 | 2 1 2 2 2 | 9 | ② −1. Ayrı istifadə profilləri əhəmiyyətlidir. Daxili ölçü ilə birgə kölgə və effekt də dəyişdiyindən səbəbi təcrid edən variant çatmır. R07. |
| O5 · G 113, 243–290, 548 | 2 2 1 2 2 | 9 | ③ −1. G 259 klip və modelin hüquqlarını düzgün ayırır. G 290-da Unity Asset Store faylının AI sisteminə göndərilməsi üçün ayrıca razılıq və Meshy mənşə işarəsinin qorunması sütunları çatmır. R11. |
| O6 · G 208, 575–584, 617–623 | 2 2 2 2 1 | 9 | ⑤ −1. Yarımçıq gərmənin oyun qaydası tək GD-yə buraxılır. Rəhbərin oyun qərarı ilə texniki icra ayrılmalıdır. R02. |
| W1 · G 28–113, 584 | 2 1 2 2 2 | 9 | Mənşə, görünüş, dövr və hüquq güclüdür. ② −1. Ölçü qeyri-müəyyənliyi 10 sm ehtiyatı olan keçidin qəbuluna bağlanmayıb. R05, R14. |
| W2 · G 117–208, 590–596 | 2 2 2 2 1 | 9 | İnsan, silah, at və asqılar əsaslandırılıb. ⑤ −1. Dırnaq, yəhər və kiriş üçün eyni nümunədə keçərli ölçülə bilən sapma həddi çatmır. R06. |
| W3 · G 212–290, 309, 617 | 2 2 1 2 2 | 9 | Alternativ, endirmə, plan riski və paylaşım ayrılıb. ③ −1. Təmizləmədən sonra material kanallarının hədəf mühərrikdə yoxlanması üçün etalon çatmır. R12. |
| W4 · G 326–425, 598–599 | 2 2 2 1 1 | 8 | Detal, paylaşım və oxunaqlılıq var. ④ −1. Yaddaş büdcəsi aşılarsa hansı resursun hansı ardıcıllıqla azaldılacağı tam bağlanmır. ⑤ −1. Soyuq keçid qeydə alınır, lakin qərar sərhədi və uzun marşrutla müqayisə qaydası çatmır. R07, R08. |

**Hesab** — 10+9+10+9+9+9 = 56. 9+9+9+8 = 35. Cəmi **91**, itki **9**.

### 3.3. AI & History

| Meyar və yer | ①②③④⑤ | Bal | Qərar, itki və düzəliş |
|---|---|---:|---|
| O1 · A 5–15, 321–333, H 11–31, 342–394 | 2 2 2 2 2 | 10 | İki sənədin mövzu xəritəsi, istisnaları, qərar sahibləri və real ssenari nümunələri aydındır. |
| O2 · A 335–371, H 129, 418–555 | 2 2 2 1 1 | 8 | ④ −1. H 523-də göstərilən səhifə tapılan BMT paralel nüsxəsində uyğun gəlmir. ⑤ −1. H 129-da B01/B10-un Bakı üzrə fərqli ayları mübahisələrə daxil edilməyib. R16. |
| O3 · A 87–97, 179–194, 256–264, H 274, 394 | 2 2 2 1 2 | 9 | ④ −1. A 181-də görünməyən hücum problemi tanınır, ancaq qeyri-bərabər müşahidə imkanı 3/4 qiymətinin istifadəsinə konkret məhdudiyyət qoymur. R17. |
| O4 · A 99–109, 266–291, H 344–358, 394 | 2 1 2 2 2 | 9 | ② −1. Beş kampaniya meyarı var, lakin hər biri üzrə eyni beş cavab verilməyib. Xüsusilə atlı oxçu hazır olmadıqda sıralama necə dəyişir? R15. |
| O5 · A 198–224, 260–292, H 242, 340–352 | 1 0 1 2 2 | 6 | ① −1. Əmək növləri var, mənbə kartı və davranış üçün iş vaxtını toplama üsulu yoxdur. ② −2. İki istiqamət üzrə ilkin və davamlı maliyyə xərclərini hesablamaq üçün model yoxdur. ③ −1. Şahid icazəsi vurğulanır, lakin arxiv və nəşrlərin konkret yayım statusu qeyd olunmur. R09, R18. |
| O6 · A 294–333, H 354–376, 409–414 | 2 2 2 1 2 | 9 | ④ −1. A 308–309-da yolun açılması və yersiz tərəddüd üçün qərar həddi açıqdır. R05. |
| A1 · A 23–79, 111–173 | 2 2 2 1 1 | 8 | Müşahidə, son mövqe və səviyyələr güclüdür. ④ −1. Qapı növbəsində ilişmə, geriyə çıxma və eyni dəstənin həddən artıq gözləməsi üçün hədlər çatmır. ⑤ −1. Endirmədən çıxış və buraxılma ilə sursatın vahid anı natamamdır. R02, R05. |
| A2 · A 175–264 | 2 2 1 1 2 | 8 | Uyğunlaşma, bədəl, yük və səbəb var. ③ −1. Beş pillənin eyni anda aktivləşməsi mümkün olan qərar şərtləri ayrılmayıb. ④ −1. Təkrar xatirə, eyni hadisənin iki xəbərçisi və köhnəlmə üçün konkret birləşdirmə qaydası çatmır. R17, R19. |
| A3 · H 33–167, 175–207, 258–292, 396–418 | 1 1 2 2 2 | 8 | ① −1. 1949–1988 aralığı və Naxçıvanın hüquqi statusu kimi keçidlər zəifdir. ② −1. Mənbə sayı kifayət edir, amma Şərur üçün salnamə, nəşr və iki icmalın real asılılıq xəritəsi tam deyil. R15, R16. |
| A4 · H 211–256, 276–340, 409–414 | 2 1 2 2 2 | 9 | Dövlət və mədəniyyət, müharibə sərhədi, bədii fərq və təhvil var. ② −1. Şahidə seçim vermək, imtina etmək, materialı geri çəkmək və yenidən baxışı idarə etmək üçün praktik addımlar tam deyil. R09. |

**Hesab** — 10+8+9+9+6+9 = 51. 8+8+8+9 = 33. Cəmi **84**, itki **16**.

Q 426–435 üzrə 90–100 əsaslandırılmış növbəti qərara yararlıdır, 75–89 seçmə istifadə və düzəliş, 60–74 əsas tövsiyəni saxlamaq, 0–59 dəlili yenidən toplamaq deməkdir. Üçü də 42/60 və 28/40 aşağı hədlərini, AI və tarix ayrıca 14/20 həddini keçir. Bu nəticə yalnız araşdırmanın yararlılığını göstərir. Eyni səbəbə görə ikinci gizli cərimə yoxdur. Məsələn, A1-də qapı növbəsinin idarə qaydası, O6-da həmin qərarın kənardan yoxlanması qiymətləndirilib. Q 435-dəki ağır pozuntulara dair aşkar dəlil tapmadım. Açıq hüquq və həssas məzmun qərarları yenə saxlanılır.


<a id="muherrik"></a>

## 4. Mühərrik və vizual dünya barədə qərarım

### 4.1. Əvvəl imtina səbəbini, sonra üstünlüyü yoxlayın

D 29–44-dəki 80,2 qiyməti Unity-ni ilk namizəd edir. **Uzunmüddətli seçim üçün bu hesab təkbaşına zəifdir.** Əlavə A-da hər vurma, üç buraxılış, konkret düzəliş riskləri, maliyyə və keçid xərci göstərilib. D 46–64-dəki 15 mövzunu yenidən qiymətləndirəndə əvvəl bütün namizədlər üçün aşağıdakı üç məcburi şərti tətbiq edərdim.

1. **Düzgünlük.** Əmr, idarəçi, silah təması və nəticə eyni ssenaridə itmir. Mühərrikdən asılı olmayan oyun qaydası səhvdirsə, mühərrik dəyişməsini müzakirə etmədən qayda düzəldilsin.
2. **Hədəf cihaz.** Eyni vizual məzmunda §8-in sınaq profili işləyir, yaddaşda təkrarlanan artım və idarəni itirən dayanma yoxdur. Paket ayrıca, redaktorun işləkliyi ayrıca qiymətləndirilir.
3. **İstehsal.** Bir əməkdaş, eyni ilkin fayllar, eyni vaxt büdcəsi ilə modelə düzəliş edib təkrar idxal və paket yığımı edə bilir. Davamlı lisenziya və yenidən işləmə xərci qeyd olunur.

| Mühərrik | Eyni səhnədə gözlənilən üstünlük | Nəyi özümüz həll edirik? | Seçimi dəyişən dəlil |
|---|---|---|---|
| Unity 6.7 LTS + URP | Sadə lokal qaydaları C#-da ayırmaq, skelet və kamera paketlərini kiçik nümunədə birləşdirmək | At-gövdə dönməsi, silah, dar keçid növbəsi, material çevirməsi, uzaq bölük davamlılığı | Paket uyğunluğu və ya keyfiyyət həddi eyni səviyyəli optimallaşdırmadan sonra da ödənmirsə alternativ sınanır. |
| Unreal Engine 5.9 | Skelet, Control Rig, animasiya, kamera, böyük səhnə və işıq alətlərini bir mühitdə sınamaq | 4 GB-da redaktor və paket üçün ayrı yük, Lumen və kölgə konfiqurasiyası, Mass ilə şəxsi təhvil | Eyni qaydalar və eyni 48 nəfərlik yükdə hədəf ödənir, atlı idarə və vizual oxunaqlılıq daha yaxşıdırsa seçimi dəyişərəm. |
| Godot 4.8 stable | Açıq mənbə, MIT, sadə mətn səhnələri və məhdud komanda üçün sərbəstlik | Yüksək keyfiyyətli at, kütləvi skelet, material və xəritə alətlərinə əlavə əmək | Lisenziya və dəyişdirilə bilən mənbə prioritetdirsə, eyni keyfiyyət və iş saatı ilə maketi təkrarlaya bilirsə yenidən qiymətləndirilir. |

**Gözdən qaçan daha ucuz yol.** Unity-də ilk 12 döyüşçünü adi komponentlərlə qurmaq, yalnız ölçülmüş bahalı yol sorğularını qruplaşdırmaq, lazım gələrsə NavWorld/NavQueryBuffer seçimini müqayisə etmək. Qaydanı fizika alətindən, personajın daimi vəziyyətini ekran modelindən ayırmaq sonradan tam ECS keçidi və ya mühərrik dəyişməsi ehtiyacını təxirə sala bilər. Unity-nin hazır profilində səhnə gözləntini ödəyirsə iki əlavə tam prototipə əmək sərf etməyin. Alternativə keçiddən əvvəl bir təkrar idxal və bir atlı keçidin neçə iş saatı tələb etdiyini müqayisə edin.

### 4.2. Atlı döyüş və istiqamətli qılınc

D 142–173, G 187–208, 590–596 və A 45–79 eyni hərəkətin müxtəlif qatlarını təsvir edir. Skeletin düzgün görünməsi fiziki zərbənin düzgün hesablanmasına kifayət etmir.

| Hadisə | Təklif olunan qayda | Qəbul üçün konkret müşahidə |
|---|---|---|
| At dönür, sürücü oxçuya keçir | Dünya mövqeyini atın hərəkət sistemi yazır. Süvari yəhərdən, kamera isə seçilən insanın bağ nöqtəsindən hesablanır. | Keçid anında sürət və yeriş fazası sıfırlanmır. Geri dönəndə köhnə mövqeyə sıçrayış yoxdur. Hər atın yalnız bir sürücüsü ola bilər. |
| Sürətli qılınc zərbəsi | İlk nümunədə sol, sağ, yuxarı və düz sancma üçün ayrıca başlanğıc, təhlükəli vaxt və bərpa pəncərəsi. İstiqamət hücum anında döyüşçünün yerli oxlarına bağlanır. | Kamera dönəndə başlamış hərəkət istiqamətini dəyişmir. Hər istiqamət üçün uyğun blok, səhv blok və açıq hədəf ayrılır. |
| Qılınc eyni addımda bir neçə səthə çatır | Hərəkət yolu boyunca ilk etibarlı təmas qalibdir. Tam eyni anda daş → aktiv və uyğun müdafiə → bədən. Başlanğıc kəsişməsi ayrıca, sürətli fırlanma bir neçə ara mövqedə yoxlanır. | Hər hücum və hədəf cütündə maksimum bir zərər. Səs, effekt və sağlamlıq bir təmas qeydinə bağlanır. Əlavə A.4. |
| Oxçu hədəfi görür, kiriş divara yaxındır | Nişangah istiqamət göstərir, ox yaydan çıxır. Kameranın hədəfi görməsi fiziki maneəni ləğv etmir. | Eyni hədəfə divar yanında atış maneəyə dəyir, yana addımdan sonra yol açılır. WG-08 və QA-04. |
| Modelin keyfiyyət pilləsi dəyişir | Təmas, sursat və idarəetmə hesabı görünən klipin işləməsindən asılı olmur. | Yaxın, uzaq və ekran xaricində eyni hücum qeydləri alınır. Sürüşmə şübhəsi üçün yandan video və təmas nöqtəsi saxlanılır. |

İlkin vizual yoxlama üçün ölçü etalonu təklif edirəm. Düz yolda sabit dayaq fazasında dırnağın üfüqi sürüşməsi 3 sm-dən, bağlanmış əl ilə cilovun nəzərdə tutulan təmas nöqtəsi arasındakı sapma 2 sm-dən çoxdursa klip yenidən baxışa qayıtsın. Bu rəqəmlər istehsalçı norması və tarixi ölçü deyil. Addım, yortma, döngə, yoxuş və stilizə edilmiş klip ayrıca qiymətləndirilsin. Yəhər üçün çanağın təbii hərəkətini qüsur saymamaq məqsədilə animatorun təsdiqlədiyi hərəkət diapazonu ilə müqayisə aparılsın.

### 4.3. Xəritə və model təhvili

G 28–113-dəki coğrafi plan regional maket üçün yararlıdır. H 298–323-dəki tarixi görünüşün ayrıca həndəsə tələbi onunla uyğun gəlir. **Birinci iş bütün Bakını idxal etmək olmamalıdır.** Bədii qapıda keçidin enini bir qədər dəyişdirməyin əmr seçiminə təsiri bilinmədən fasad istehsalına keçmək baha təkrar iş yaradır. Yoxlanmış xəritə, qoruq, muzey, at, kredit və hüquq dəlilləri Əlavə B-dədir.

| Təhvil | Kim hazırlayır → kim qəbul edir | Minimum sübut və imtina səbəbi |
|---|---|---|
| Məkan | WG → GD və AI | Metr, istiqamət, səviyyə, boşluq, keçilə bilən səth, göz xətti, ox yolu, meydan sərhədi. Tarixi/müasir variantın nömrəsi hər qatda eyni olmalıdır. Yanlış variantla yol açılırsa təhvil geri qayıdır. |
| Mənbə model | WG → GD | Bir metr etalon və asimmetrik sağ-sol nişanı. İnsan, at, yəhər, yay, qalxan, qılınc ayrı hissə. FBX ilkin namizəd, GLB üçün idxalçı və versiyası göstərilsin. Eyni obyektin iki dəfə çevrilməsi aşkarlansın. |
| Skelet və səth | WG → GD → QA | İnsan Humanoid, at Generic namizədi. Kök sümüyü, oturuş, üzəngi, cilov, silah, ox çıxışı və təmas vaxtı. ORM kanallarını URP-yə uyğunlaşdıran bir məsul. Ağ-qara kanal nümunəsi və eyni işıqda metal/parça müqayisəsi. |
| Hüquq | H və WG → rəhbər → QA | Faylın müəllifi, nəşri, tarixi, lisenziya nüsxəsi, dəyişiklik, mənbəyə istinad, oyun daxilində istifadə, xam yayım və AI-yə ötürmə ayrıca qərar. Aydın olmayan resursu öz sadə modeli əvəz edir. |
| Sınaq nüsxəsi | GD → QA | Təmiz idxaldan sonra eyni miqyas, klip vaxtı, material, bağ nöqtələri və toqquşma qalır. Ekran görüntüsünə əlavə olaraq giriş faylı və paket versiyası, xəta qeydi və təkrar yolu verilir. |

**Meshy üçün hökmüm.** İndi alma. Pulsuz aylıq endirmə imkanı hər modelin endiriləcəyinə dəlil vermir. G 243-dəki köhnə hesab məlumatını bu auditdə yenidən müşahidə etmədim. Yalnız əllə düzəltməyin vaxtı ölçülmüş konkret rekvizit çətinliyi yarananda bir qəbul edilmiş model üzrə vaxt, pul, hüquq və təkrar iş müqayisəsi qurulsun. Sadə maketdə Blender, insan üçün MPFB, təcrübə atı üçün lisenziyası yoxlanmış CC0 faylı, səth üçün CC0 resurs kifayət edə bilər. Yaxın planda tarixi kimlik ayrıca sənədləşməlidir.

**Repoda praktik sərhəd.** Öz yazdığımız qaydalar, paylaşımı təsdiqli mətn, öz sadə modelimiz, hüququ aydın və şərtləri ödənmiş resurs və məxfi məlumatdan təmizlənmiş ölçmə nümunəsi namizəddir. Lisenziyasız foto, şahid razılığı sənədi, hesab görüntüsü, giriş məlumatı, ayrıca yayımı qadağan xam paket, həmin faylı saxlayan arxiv, tarixçə və Git LFS obyekti kənarda qalır. Məxfi sənəddəki icazənin özünü açıq repoya qoymaq əvəzinə yoxlanmış status və daxili qeyd nömrəsi saxlanılsın. Bu hüquqi risk seçimidir. Mübahisəli kommersiya istifadəsində konkret müqavilə və səlahiyyətli qurumun mövqeyi tələb olunur.


<a id="davranis"></a>

## 5. Süni intellekt üzrə müstəqil texniki rəy

### 5.1. Üç üsul eyni qərarı verməsin

A 53–109 və 147–173-dən çıxan bölgü düzgündür. **İlk 12 nəfərə üç böyük qərar sistemi qurmaq artıq xərcdir.** Sərkərdə üçün üç mümkün planın sadə qiymətləndirilməsi, bölük üçün qısa tapşırıq ardıcıllığı, fərd üçün açıq vəziyyət maşını kifayətdir. Davranış ağacını yalnız eyni ardıcıllıq bir neçə tapşırıqda təkrarlananda genişləndirin.

| Qat | İcazə verilən qərar | Əsas nasazlıq ssenarisi | Düzəliş və qəbul |
|---|---|---|---|
| Sərkərdə · Utility AI | Müşahidəyə və vaxta görə saxlamaq, bölmək, mövqe dəyişmək | Qapalı yolu yüksək balla seçir və ya hər kiçik fərqdə planı dəyişir | Qadağan variant əvvəl çıxarılır. Eyni ballarda əvvəlki etibarlı variant saxlanır. İlk seçimdə sabit sıra işləyir. Qərar girişləri və ikinci variant yazılır. |
| Bölük · Behavior Tree və ya sadə mərhələlər | Yaxınlaş, sıranı daralt, keç, çıxışı boşalt, yenidən düzül | Əmr ləğv olunur, əvvəlki budaq keçid yerini və yol sorğusunu saxlayır | Ləğv zamanı ayrılmış yer qaytarılır. Köhnə əmrə aid cavab rədd olunur. Bir keçid yeri eyni anda iki əsgərə düşmür. |
| Əsgər · FSM | Hərəkət, hazırlıq, blok, hücum, bərpa, itki | İdarəçi dəyişəndə əvvəlki hücum ikinci dəfə işləyir | Hərəkət, silah və idarəçi ayrı vəziyyətdir. Silahın itməsi və yıxılma gərməni bağlayır. Buraxılmış ox müstəqil davam edir. |
| At və süvari | Daşıyıcının fiziki imkanına uyğun sürət və döngə | İki ayrı yol izləyicisi sürücünü atdan ayırır | Sürücü atla bir hərəkət trayektoriyasına bağlanır. Sürücüsüz atın idarəsi, sayılması və yol tutması ayrıca qaydadır. |

T01–T04-dən [davranış ağacları icmalı](https://arxiv.org/abs/2005.05842), [nəzəri əsas](https://arxiv.org/abs/1709.00084), [Epic-in hadisə ilə işləyən ağacı](https://dev.epicgames.com/documentation/en-us/unreal-engine/behavior-tree-in-unreal-engine---overview) və [StateTree](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-state-tree-in-unreal-engine) bu bölgü üçün müqayisə imkanı verir. Epic-in ağac xüsusiyyətləri Unity-də öz-özünə yaranmır. [T07](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter03_Dual-Utility_Reasoning.pdf) və [T08](https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter10_Building_Utility_Decisions_into_Your_Existing_Behavior_Tree.pdf) fayda ilə icranın birlikdə işlədilməsinə nümunədir. A 87-dəki konkret çəkilər layihə müəllifinin nümunəsidir.

### 5.2. Hesabların təkrarı və nümunənin qırıldığı yer

| A 87–97 | Yenidən hesab | Hökm |
|---|---|---|
| Saxla | 0,45×1 + 0,30×0,30 + 0,15×1 + 0,10×1 = **0,790** | Düzdür |
| Böl | 0,45×0,90 + 0,30×0,80 + 0,15×0,80 + 0,10×0,50 = **0,815** | Düzdür |
| Hamısını göndər | 0,45×0,20 + 0,30×1 + 0,15×0,70 + 0,10×0 = **0,495** | Düzdür |
| Saxla, təhlükə qiyməti 0,65 | 0,790 + 0,30×(0,65−0,30) = **0,895** | Düzdür |

İlk qərarda «böl» 0,025 üstün gəlir. «Saxla» qüvvədədirsə və dəyişmək üçün fərqin 0,05-dən **böyük** olması tələb edilirsə, plan qalır. Dəqiq 0,05 halı əvvəlcədən bağlansın. Təhlükədən meydan çəkisinə x payı köçürülsə, «böl» üstünlüyü 0,025 − 0,60x olur. **4,17 faiz bəndi** ətrafında üstünlük itir. Deməli, əvvəl müşahidənin keyfiyyətini və normallaşdırmanı yoxlayın. Məlum olmayan təhlükə sıfır təhlükə kimi yazılmasın. Mövcud olmayan bölük və ya bağlanmış yol baldan asılı olmadan çıxarılsın.

A 73–77-dəki FSM-də «Endirmə»dən çıxış yoxdur. «Gərmə → Atış»da sursat azalır, oxun ayrılması növbəti sətirdədir. Eyni hadisə kimi rəsmiləşdirilməsə fasilə, yıxılma və keçid arasında ox itə bilər. Qəbul şərti belə olsun. Endirmə bitəndə silah varsa «Hazır», yoxdursa «Oxsuz» və ya «Silahsız», döyüşçü itirilibsə son vəziyyət seçilir. **Oxun yaranması və 8-dən 7-yə düşməsi bir bölünməz hadisədir.** Görüntü bu hadisə ilə sinxronlaşdırılır.

### 5.3. Gizli məlumat yalnız koordinatdan sızmır

A 23–33-də müşahidəçinin, eşitmənin və xəbər vaxtının ayrılması yaxşıdır. D 190-dakı bir açıq və bir gizli gediş yalnız ilkin müşahidə verir. Rəqibin düz təxmin etməsi təkbaşına pozuntu sübutu deyil. [Epic AI Perception](https://dev.epicgames.com/documentation/en-us/unreal-engine/ai-perception-in-unreal-engine) və [AI Debugging](https://dev.epicgames.com/documentation/en-us/unreal-engine/ai-debugging-in-unreal-engine) köhnəlmə və diaqnostikanın ayrıca konfiqurasiyasına nümunədir.

| Gizli kanal | Gələcək nəzarət cütü | Qəbul şərti |
|---|---|---|
| Canlı düşmən obyektinə istinad | Divar arxasında sol/sağ gediş, səs və başqa şahid yoxdur | Son məlum nöqtə donur. Həqiqi cari mövqe planlayıcının oxuya bildiyi sahələrdə yoxdur. |
| Yol dəyəri, yayınma, boş yer seçimi | Divar arxasında gizli dəstə yerini dəyişir, müşahidə olunan keçidlər eyni qalır | Fizika yaxın təması həll edə bilər. Uzaq planlayıcı gizli izdihama görə yol dəyişirsə məlumat mənbəyi göstərilməlidir. |
| Kamera, nişangah, oyunçu əmri | Bədənlər eynidir, yalnız kamera və hələ icra olunmayan seçim dəyişir | Botun xəbəri, qərar sayı və planı dəyişmir. Dəyişiklik üçün görmə, səs və ya razılaşdırılmış ictimai siqnal lazımdır. |
| Meydan interfeysi | Gizli iştirakçı nəzarəti pozur | Hər iki tərəfə yalnız əvvəlcədən ictimai sayılan status, vaxt və tərəf çatır. Şəxs, sayı və koordinatı əlavə açıqlanmır. |
| Gecikmiş xəbər və təkrar | Eyni müşahidə iki xəbərçi ilə, köhnə mövqe yenidən gec çatır | Eyni ilkin hadisə bir dəfə sayılır. Yeni xəbər köhnə mövqeyə qayıtmır. Müşahidə, ötürmə, qəbul və qərar vaxtı görünür. |
| Təsadüfi seçim və diaqnostika | Eyni başlanğıc, gizli hadisələrin sayı fərqli | Ayrı təsadüf ardıcıllığı və eyni müşahidə axını ilə ilk fərq tapılır. QA-nın tam vəziyyət qeydi rəqibə ötürülmür. |

İlk olaraq müşahidənin düzgünlüyünü yoxlayın, sonra rəqibin qərarını. Eyni girişdə eyni seçim rəqibin gizli sahəyə baxmadığını tam sübut etmir. İcazəli məlumat sahələrinin siyahısı, qərarın faktiki oxuduğu dəyərlər və əks-sınaq birlikdə lazımdır. Nəzarət üçün eyni vəziyyətdə həqiqətən görən ikinci şahid əlavə ediləndə məlumat yalnız xəbər çatandan sonra dəyişə bilməlidir.

### 5.4. Yol, növbə və böyük ordu

A 111–131-in NavMesh, qraf axtarışı, yerli yayınma və sıra ayrımı düzgündür. [Recast](https://recastnav.com/index.html), [Detour yol dəhlizi](https://recastnav.com/classdtPathCorridor.html), [ORCA](https://gamma-web.iacs.umd.edu/ORCA/), [dəstə hərəkəti](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter20_Hierarchical_Architecture_for_Group_Navigation_Behaviors.pdf) və [axın sahələri](https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter23_Crowd_Pathfinding_and_Steering_Using_Flow_Field_Tiles.pdf) fərqli işlər görür. ORCA qarşılıqlı yayınma məsuliyyətinə əsaslanır. Bunu döyüşdə sırasını qoruyan düşmənə tətbiq etmək müdafiəni öz-özünə aça bilər.

- **İlk seçim.** [Unity AI Navigation](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-safe/com-unity-ai-navigation) 6000.7 üçün 2.0.17-ni buraxılmış paket kimi göstərir. Quraşdırma yoxlanmayıb. [CalculatePath](https://docs.unity.com/en-us/engine/6000.7/script-reference/unityengine/ai/navmeshagent/calculatepath) qismən yolda da müsbət cavab verir. Yolun son nöqtəsi keçidin doğru tərəfində və əmrin tələb etdiyi sahədə olmalıdır.
- **Keçid.** Piyada və at üçün en, hündürlük, dönmə, addım və yamac ayrıca qərardır. Sıraya giriş anı ilə növbə qurulsun. Eyni tərəfin qarşılıqlı axınında əvvəl daxil olmuş qrup çıxışı boşaltsın. İtki, geri çağırılma və ya yeni əmrdə yer boşalsın.
- **İlişmə həddi.** İlkin diaqnostika təklifi olaraq qarşısı açıq, əmrli və durağan olmayan döyüşçü 2 oyun saniyəsində məqsədə doğru 0,25 m də irəliləmirsə səbəb qeydə alınsın. Müdafiə, blok və növbə gözləyən şəxs ayrıca göstərilsin. İki nəticəsiz yenidən yol seçimindən sonra sonsuz sorğu əvəzinə izahlı dayanma və yeni hadisəni gözləmə. İki eyni tərəfli növbənin heç biri daim geridə qalmamalıdır.
- **Yük.** Əvvəl qrup marşrutu, yaxın qonşu süzgəci və sorğuların müxtəlif addımlara paylanması. Eyni məqsədə çoxlu bölük həqiqətən yığılırsa axın sahəsi, marşrut xərci sübut edilərsə çoxaxınlı axtarış. Hər əsgəri hər kadr yenidən bütün xəritədə yönəltməyin. [Godot 4.4 agentləri](https://docs.godotengine.org/en/4.4/tutorials/navigation/navigation_using_navigationagents.html) və [4.3 optimallaşdırması](https://docs.godotengine.org/en/4.3/tutorials/navigation/navigation_optimizing_performance.html) metodu izah edir. Konkret 4.8 parametrini həmin buraxılışda yenidən yoxlayın.
- **Məlumatın yaşı.** A 248–254-də 2–4 Hz plan 250–500 ms, 5–10 Hz sıra 100–200 ms, 10–20 Hz yaxın qərar 50–100 ms, 1–2 Hz uzaq qrup 500–1000 ms interval deməkdir. Əlavə növbə gecikməsi mümkündür. Misal üçün 8 m/s şərti hərəkət 0,5 saniyədə 4 m gedir. Sərhəd, zərbə, buraxılış, idarəçi və itki bu intervalları gözləməməlidir.

### 5.5. Uyğunlaşma, çətinlik, yaddaş

A 179-da hər yola bir əvvəlki pay verilməsi ilə (1+2)/(2+2) = 3/4, sonra (1+2)/(2+4) = 3/6 doğrudur. Bu, **görülmüş uyğun hücumların** bölünməsidir. Geniş yola baxan iki, dar yola baxan sıfır müşahidəçi varsa, seçim ehtimalını tərəfsiz qiymətləndirmir. Hər iki yolun əlçatanlığı, görünmə müddəti, hücumun kimliyi və xəbərin mənbəyi qeydə alınsın. Şərtlər tutuşmursa ehtiyat yerini bu hesabla dəyişməyin.

A 187–194 üçün cüt gedişlərdə eyni başlanğıc, heyət, xəbər axını və təsadüfi seçimin başlanğıc dəyəri saxlanır. A−B yaddaşın təsirini, C−B gizli məlumatı, D−A əks müşahidənin təsirini ayırır. C ilə B-də tarixçədən başqa heç bir ictimai fərq qalmamalıdır. İlkin 30 cüt sınaq həcmi təklifidir. İstiqamətə ayrılan insan sayı, plan balı, əmr vaxtı və zəif qalmış tərəf üzrə cüt fərqləri və qeyri-müəyyənliyi verin. Eyni situasiyanın 30 təkrarı 30 müstəqil xəritə deyil. Qərar dəyişməyibsə belə qiymət və səbəb dəyişə bilər.

| A 232–236 | Nəzərdə tutulan fərq | Sınaqda necə ayırmalı? |
|---|---|---|
| Əsgər | İlk yerli təhlükə | Cari uzaq təhlükəni gizlətmədən yerli təmasdan əvvəl ehtiyat əmri verib-vermədiyini yazın. |
| Döyüşçü | Əvvəlki istiqamət | Yalnız müşahidə tarixçəsini dəyişin. Ehtiyatın hara çəkildiyini və boş qalan yolu ölçün. |
| Sərkərdə | Bir neçə təhlükəyə bölgü | İki real təhlükədə hər istiqamətə göndərilən payı və hər ikisini itirmə riskini müqayisə edin. |
| Hökmdar | Aldatma və ehtiyat saxlama | Atlılar dayananda geri çəkilən və saxlanılan qüvvəni, yeni xəbərə reaksiya müddətini ölçün. |
| Əfsanə | Vaxt və geri dönmə imkanı | Eyni həndəsədə yalnız qalan vaxtı dəyişin. Meydanı tərk etməyin nəticəsi dəyişirsə səbəb qeyddə görünməlidir. |

Beş etiketin real fərqi sübut edilməyib. Hər qonşu cüt üçün bir ayırdedici, bir eyni davranış tələb edən vəziyyət hazırlansın. Görmə, zərər, sürət, silah, məlumat və ədalət qaydaları sabit qalsın. Fərq izah edilə bilmirsə həmin pillələri birləşdirin. İlk nümunədə tək «Sərkərdə» qaydası kifayətdir.

A 198–224-də minnətdarlıq, etibar, sədaqət və döyüş ruhunun ayrılması məqsədəuyğundur. Yeni cəhd, başqa şəxs və köhnə yaddaşın yüklənməsi arasında əlaqə §7.3-də verilib. Eyni xilas hadisəsi iki şahid sayəsində iki dəfə sədaqət yaratmasın. İlk sonrakı sınaqda bir xilas, eyni hadisənin təkrarı və tutulmayan vəd kifayətdir. Birinci hadisə dialoqu açır, təkrar yeni mükafat yaratmır, vəd etibarı dəyişə bilər, xilas xatirəsini silmir. Sədaqət üçün gizli əmrdən çıxma mexanikası ilk versiyaya daxil edilməsin.

### 5.6. ML və RL

A 277–292-də təxirəsalma qərarını dəstəkləyirəm. T17 [Spronck və b.](https://doi.org/10.1007/s10994-006-6205-6) qayda çəkilərini dəyişən yanaşmadır. [Kataloq](https://openalex.org/works/W2119296376) əsərin müəllifini və ilini təsdiqləyir. A 179-dakı iki sayğacın məhz həmin metod olduğunu iddia etmək olmaz. [T18](https://cdn.aaai.org/ojs/12454/12454-52-15982-1-2-20201228.pdf) sosial vəziyyətlər, [T19](https://arxiv.org/abs/2304.03442) xatirələr üçün müqayisədir. Əsgər xatirəsi üçün mətn generatoru almağa ehtiyac görmürəm.

[AlphaStar](https://deepmind.google/blog/alphastar-grandmaster-level-in-starcraft-ii-using-multi-agent-reinforcement-learning/) başqa oyun mühiti və təlim prosesidir. [Təkrarlanma işi](https://arxiv.org/abs/1709.06560) və [səhv mükafat problemi](https://arxiv.org/abs/1606.06565) burada vacibdir. Sadəcə nəzarəti pozmağa mükafat verilsə, bot hər 29 saniyədə bir əsgəri meydanda itirməkdən fayda götürə bilər. Əvvəl belə taktikanı qaydalı rəqibə qarşı yoxlayın. Təlim yalnız sabit mühit, müqayisə üçün sadə rəqib, ayrılmış qiymətləndirmə ssenariləri, bir neçə başlanğıc, xərc tavanı və davranış izahı olduqda yenidən müzakirəyə çıxsın. Gizli məlumatdan istifadə edən və ya yükü aşan model qələbə faizi yüksək olsa da qəbul edilməsin.

**Mənbə izi.** Digər T qeydləri də yoxlanıb. [T09 biblioqrafiyası](https://dblp.org/rec/journals/tssc/HartNR68.html) əsərin mövcudluğunu, [T16](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-mass-gameplay-in-unreal-engine) simulyasiya və təsvir bölgüsünü, [T20](https://dev.epicgames.com/documentation/en-us/unreal-engine/timing-insights-in-unreal-engine) vaxt ölçmə vasitəsini göstərir. Heç biri bizim noutbukda neçə əsgərin işlədiyini ölçmür.


<a id="tarix"></a>

## 6. Tarixi seçim və faktların sərhədi

**Tövsiyəm** — ilk tarixi kampaniyanın oynanılan mərkəzi **Şərur, 1501** olsun. Cəbani və Bakı mühasirəsini əvvəlcə qısa tarix kartları ilə bağlayın. Üç tam fəsil üçün xərc və mənbə ayrıca qiymətləndirilsin. §7-dəki bədii prototipə tarixi ad verməyin.

| H 344–394 | Tərəflər və nəticə | Keçidin mənası | Məkan dəlili | Yeni sistem xərci | Qeyri-müəyyənlik və qərar |
|---|---|---|---|---|---|
| Şərur 1501 | İsmayıl və Əlvənd, İsmayılın qələbəsi | Sərkərdə ilə atlı oxçu fərqli cinah görür | Araz vadisi, dəqiq cəbhə açıqdır | At üstündə nişan, dönmə və atış | Şəxs, ordu sayı və düzülüş uydurulmasın. Atlı atışdan sonra ilk seçim. |
| Cəbani 1500 | İsmayıl və Fərrux Yasar, Şirvanşahın məğlubiyyəti | Cinah xəbəri və ehtiyat | Şamaxı bölgəsi, sahə dəqiq deyil | Xəbər və dəstə idarəsi | Dəqiq relyef və tərkib zəifdir. Atlı oxçu gecikərsə bu epizodu ilkin sənədli giriş saxlayın. |
| Bakı 1501 | Mühasirə, qarnizon və hücum edənlər | Xəbərçi, divardan görünüş | Tanınan şəhər, dövrün qapı planı natamam | Divar, sahil və mühasirə fazaları | Komandanların gəlmə sırası əlavə salnamə istəyir. Müasir tağlar tarixi dəlil vermir. |
| Gəncə 1804 | Cavad xan, Sisianov, qalanın alınması | İki istiqamətə bölünən ehtiyat | İki qapı adı məlum, dəqiq plan açıqdır | Odlu silah, topçu, mülki təhlükəsizlik | Tarix və təqvim ayrılmalıdır. İki keçid əsas prioritet olarsa texniki hazırlıqdan sonra yüksələ bilər. |
| Şuşa 1795 | İbrahimxəlil xan və Qacar, həmin il müqavimət | Növbə, xəbər və tükənmə | Qala məlum, dəqiq xətt açıqdır | Uzunmüddətli təchizat və növbə | 1797 nəticəsi ilə qarışma riski. Davamlı kampaniya qatından sonra. |

**Şərur üçün qəbul edilə bilən cümlə.** 1501-ci ildə Araz vadisində Şərur döyüşündə İsmayılın qüvvələri Əlvəndin Ağqoyunlu ordusunu məğlub etdi. Ardınca Təbrizdə hakimiyyətin qurulması gəldi. Əsaslar [Savory](https://www.iranicaonline.org/articles/esmail-i-safawi/esmail-i-safawi-i-biography/), [Matthee](https://www.iranicaonline.org/articles/safavids/safavid-dynasty-i-background-and-political-history/) və [Həyati Təbrizinin mətnini araşdıran nəşr](https://lockwoodonlinejournals.com/index.php/jaos/article/download/1141/941#page=23) ilə izah olunur. Hər ilkin əl yazması ayrıca oxunmayıb. Əlavə C-də ilk mənbəyə gedən yollar, ehtiyatla veriləcək saylar və tarixlər göstərilir.

**Konkret redaktələr.** H 405-də «fərqin səbəbi açıqdır» yerinə «147 və 150 arasındakı fərqin səbəbi müəyyənləşdirilməyib» yazılsın. H 523-də C30 üçün sənədin dilini, nəşrini, çap və PDF səhifəsini, «Russian Federation» başlığını göstərin. Müxtəlif nüsxələrdə səhifə sürüşməsi mümkündür. H 129-da iyul variantı güclüdür, iyun şəhadətinin qeyd edilməməsi aradan qaldırılmalıdır. H 162-də A27 də tarix ziddiyyətinə əlavə edilsin. H 282-dəki 22014 səhifə kodu kimi düzgündür, əşyanı 04.3.461 inventarı ilə də tanıdın.

**Ekranda dörd ayrı sahə** — tarixdə təsdiqlənən hadisə, mübahisəli bərpa, bədii rol və oyunçunun faktiki nəticəsi. Atlı oxçunun adı, səslənən əmr, döyüşün başlanğıc nöqtəsi, qoşunların 24+24 olması, 30 saniyə və 360 saniyə fakt sahəsinə düşməsin. Qədim dövlətin coğrafiyası, sonrakı siyasi iddia, inzibati sərhəd və faktiki nəzarət üçün ayrıca zaman və xəritə qatı tələb olunur.

**Həssas məzmun.** H 229–256 əsasən ehtiyatlıdır. Əlavə C.6-da 20 Yanvar, Xocalı, Marağa, qaçqınlıq və hərbi xəritə üçün konkret mənbə hüdudları var. Mənim təklifim ilkin prototipdən bu səhnələri tam kənarda saxlamaqdır. Sonradan şahidin bilmədiyini onun dilindən verməyin. Tarixçi və ikinci redaktorun razılığı, mətn və səs hüquqları, xəbərdarlıq, ötürmə və geri götürmə yolu yoxlanmadan həmin material açıqlanmasın. 1994 atəşkəsi və 1995 əhatə sərhədi ayrı saxlanılsın. Əlavə C.7-də doqquz xronoloji keçid təklif edirəm.

<a id="qaydalar"></a>

## 7. Agentlərarası ziddiyyətlər və birgə iş qaydası

**Status.** Aşağıdakı qaydalar rəhbərin qərarı üçün bir-birinə uyğun təkliflərdir. İlkin rol sənədinin 330–341 və 357–358-ci sətirlərində son an üstünlüyü daxil olmaqla bir neçə qərar açıq saxlanılıb. Bu audit həmin qərarları rəhbərin adından təsdiqləmir.

| Mövzu | Konkret yerlər və fərq | Həll |
|---|---|---|
| Mühərrik | D 409–421 Unity-ni təklif edir. G 617 və A 266–275 hələ mühərriki açıq saxlayır. | Namizəd və təsdiq statusları ayrı yazılır. Eyni redaktor və paket siyahısı ilk ölçməyə qədər dəyişmir. |
| 12, 48, 50 | Q 242–243, G 415, D 108–129, 419, A 261 | 12 qayda nümunəsi, 48 əsas heyət, 50 ayrıca texniki yükdür. Birinin nəticəsi digərinə şamil edilmir. |
| 96, 100, 192, 500+ | A 261-də ikiqat pillələr, D 125–129-da başqa saylar | 96 və 192 yalnız 48-in çoxaldılması ilə yaranan diaqnostik aralıqlardır. D-nin 100 və 500 hədəfini əvəz etmir. |
| 14 at | D 108, G 348–363, 546, A 154, Q 243 | Sərkərdələr 48-ə daxildir. Hər tərəfdə 6 süvari və 1 sərkərdə atlıdırsa 2×7 = 14 at. Boş və görünməyən atlar da hesabda qalır. |
| 1080p, 900p, 720p | D 355, G 373–384, 598, Q 186 | 1080p çıxış, 1080p daxili müqayisə, 900p namizəd profil, 720p diaqnostika. Mətn üçün həqiqi 720p çıxış ayrıca. |
| 60/90 saniyə, 30/60 FPS | G 416–418, D 357, 395, A 263 | 90 saniyənin ilk 60-ı G ilə eynidir. 30 FPS ilkin hədd, 60 ayrıca yüksək hədəf. Heç biri müşahidə deyil. |
| Oxun ayrılma anı | G 208-də GD qərar verir, A 45–51, 75–76-da iki mərhələ, D 336-da real buraxılış | Rəhbər qaydanı seçir. GD bir dəfə tətbiq edir. WG klipi, AI yarımçıq hərəkəti, QA eyni anın sərhədlərini yoxlayır. |
| Sərkərdə və məhvolma | D 171–173, 383, A 47–51, 327, G 613, Q 262 | Razılıq boşluğudur. Seçimlər §7.1 və §7.2-də. Tərəflər üçün simmetrik qayda. |
| Vaxt üstünlüyü | D 377–383, G 607–613, A 310–312, Q 260–264 | 100/129/135/165 nümunəsində razılıq var. 330/360 açıqdır. Rəhbər seçənə qədər AI-13 və QA-09-da həmin hal üzrə hökm yoxdur. |
| Rejimlər | D 319–329, 343, A 212–216, H 414, Q 320–326 | Fəth bölgə nəticəsini qoruyur, fərdi bonusu daşımır. İmperiya ayrıca dünyadır. Tarixi faktlar dəyişmir. |
| Test identifikatorları | A 300–319, Q 274–360, G 431–548, H 418–555 | AI-01…20 ayrıdır. Əşya üçün WG.B01, tarix üçün H.B01 istifadə edilsin. H.A01 tarixi istinaddır, AH-01 davranış sınağıdır. |
| Model idxalı | D 226–239, G 309, 617 | Bir mənbə modeli, bir çevirmə sahibi, hədəf mühərrikdə təkrar idxal. Əlavə B.2. |

### 7.1. İdarəetmə və itki

1. Döyüşə iki mümkün əmrlə başlayın — «Mövqeyi saxla» və «İrəlilə». Əmr bölüyün kimliyinə, versiyasına və məqsədinə bağlanır. Oyunçu mövcud, sağ və idarə edilə bilən öz oxçusunu seçir. At və oxçu arasında yeni insan yaradılmır.
2. Seçim zamanı hədəf sıradan çıxıbsa keçid rədd edilir. Səbəb göstərilir və mövcud idarəçi qalır. Qəbul zamanı köhnə idarəçi səlahiyyətini itirir, yenisi eyni simulyasiya addımında alır. Kamera bu qərardan sonra hərəkət edir. Fiziki düymə ikinci basma yaratmır.
3. Oyunçu oxçudaykən sərkərdə mövqeyinə yaxın özünümüdafiə edə bilər. Yeni strateji əmr vermir, əvvəlki əmr davam edir. Gərilmiş yay təhvil veriləndə avtomatik atış olmasın. Davam etmə və ya endirmə əmri verilsin. Buraxılmış ox öz ilkin sahibi ilə uçur.
4. Sərkərdə sağ və döyüşə qadirdirsə, yaralı olsa da cari mövqeyinə qayıdılır. Fiziki yolun bağlı olması kamera ilə idarəetməni avtomatik qadağan etmir. Model müvəqqəti hazır deyilsə, təhvil tamamlanana qədər son etibarlı idarə saxlanır.
5. **Sərkərdə ölərsə təklifim** — oyunçu sağ oxçudadırsa onda qalır. İdarə olunan şəxs də itirilibsə, əvvəl sağ sərkərdə, sonra döyüşə qadir öz əsgərləri içindən əvvəlcədən müəyyən olunmuş sıra ilə bir nəfər seçilir. Eyni prioritetdə sabit şəxs nömrəsi qalib gəlir. Yeni strateji əmrlər bağlıdır, mövcud əmrlər və yerli müdafiə davam edir. Əks tərəfdə də baş planlayıcı həmin qayda ilə dayanır. Ölünün canı bərpa olunmur. Bayraqdarla varislik ayrıca gələcək seçimdir.
6. At itirilib sürücü sağdırsa, təhlükəsiz piyada vəziyyətinə keçid tələb olunur. Bu imkan hazır olmayana qədər ilk maketdə atın ayrıca məhv olmasını söndürməyi və məhdudiyyəti protokolda göstərməyi təklif edirəm. Sürücüsüz at insan kimi meydan tutmur. Atın cismi yolu bağlayırsa növbə buna uyğun işləməlidir.

### 7.2. Bayraq və 360 saniyə üçün işçi qərar

**Mənim təklif etdiyim sıra** — eyni anın etibarlı hərəkət və təmaslarını topla → itki və idarəçi uyğunluğunu yenilə → meydanın iştirakçılarını yenilə → tam məhvolmanı yoxla → fasiləsiz nəzarətə bax → ümumi vaxtı yoxla → bir nəticə yaz. Eyni anda iki tərəfin zərbələri əvvəlki canlı vəziyyət əsasında birlikdə həll edilir. Həmin anda sıradan çıxan şəxsin hələ buraxılmamış oxu ləğv olunur. Əvvəlki anda buraxılmış ox silinmir.

- Eyni simulyasiya saatından istifadə edilsin. Giriş, hazırlıq, aşkar fasilə və lokal oyunda fokus itkisi zamanı hər iki sayğac dayansın. Adi seçim, keçid və kamera hərəkətində davam etsin. Tam fasilədən qayıdanda əvvəlki fiziki düymə əmri təkrarlanmasın.
- Sərhədin xətti daxil sayılsın. Piyada üçün gövdə kökünün, atlı üçün yəhərdəki sürücü nöqtəsinin yerə proyeksiyası və müvafiq döşəmə qatı götürülsün. Üst keçiddəki əsgər aşağı meydanı tutmamalıdır. Tək sərkərdə, oxçu və döyüşə qadir yaralı sayılır. Sahibsiz at, ox, yıxılıb döyüşdən çıxan şəxs sayılmır.
- Tam boşluq və iki tərəfin iştirakı sayğacı sıfırlayır. Eyni tərəfdən biri çıxıb digəri həmin anda girirsə və faktiki vaxt boşluğu yoxdursa, tərəfin nəzarəti davam edir. İki addım arasında meydanı sürətlə keçən şəxsin trayektoriyası da nəzərə alınmalıdır.
- Tam məhvolma ayrıca qələbə kimi seçilsə, tək salamat tərəf qalibdir. Hər ikisi eyni anda tükənirsə qalibsiz son, xəritə sabitdir. Bu seçim son əsgərdən sonra uzun gözləməni aradan qaldırır, lakin bayraqdan yayınmağı sərfəli edə bilər. Alternativ olaraq sırf meydan qaydası saxlanıla bilər. Bu iki variant eyni nəticə cədvəlinə qarışdırılmasın.

| Şərt | Təklif qəbul edilərsə gözlənti | Sübut |
|---|---|---|
| A tək 100, B daxil 129, B çıxır 135 | 29 silinir, 135-də yeni başlanğıc, maneəsiz 165-də A | Dəyişmə anları, şəxs və göstərilən vaxt |
| Nəzarət 329, 330, 331-də başlayır | 359-da qələbə, 360-da qələbə, 360-da qalibsiz son. Son hal 361-ə uzanmır. | Üç ayrı başlanğıc və bir yekun |
| Rəqib 30 saniyənin tamamına bir addım qalmış, dəqiq o anda, bir addım sonra girir | İlk ikisində əvvəlki nəzarət pozulur. Sonuncuda artıq bitmiş qələbə geri alınmır. | Hərəkətin vaxtı, yekunun səbəbi |
| Başlanğıc 330, rəqib 360-da içəri girir | Əvvəl iştirak yenilənir. Nəzarət pozulur, qalibsiz son. Heç kim tam tükənməyib. | Xəritənin əvvəlki sahibi və rəngi |
| Son rəqib itir və 30 saniyə eyni anda tamamlanır | Təklif olunan sırada tam məhvolma səbəbi ilə tək nəticə. İki dəfə mükafat yoxdur. | Eyni döyüş nömrəsində bir yekun |
| Vaxt bitir, heç kim şərti ödəməyib | Əvvəlki sahib və rəng qalır. Qalib onsuz da sahibdirsə də ikinci dəyişiklik yaradılmır. | Xəritə əvvəl/sonra, yekun hadisə sayı |

Bunların hamısı kağız üzərində gözləntidir. 330/360-da vaxtı üstün tutmaq da mümkün dizayn seçimidir. Belə seçim 330-da başlayan qüsursuz nəzarəti də qalibsiz bitirər. Həmin halda oyunçuya son faydalı başlanğıc anı və qayda görünməlidir.

### 7.3. Saxlanılan məlumatların sərhədi

| Sahə | Nə yaşayır? | Nə daşınmır? | Qəbul yoxlaması |
|---|---|---|---|
| Döyüş | Döyüş nömrəsi, insan–at əlaqəsi, əmr, ox, vəziyyət, vaxt | Köhnə yol cavabı, köhnə ox və idarəçi növbəti döyüşə keçmir | Nəticədən sonra iki təkrar sorğusu bir yeni döyüş açır. |
| Fəth | Həmin yürüşün bölgə sahibliyi və nəticəsi | Yeni cəhdə əvvəlki fərdi güc, gizli rəqib yaddaşı və şəxsi bonus keçmir | Geri qayıdıb yeni döyüş açdıqda sahiblik qaydası saxlanır, sursat ssenaridən başlayır. |
| İmperiya | Yalnız seçilmiş dünyanın şəxsi, hadisəsi, münasibəti, vədi və bölgəsi | Başqa saxlanmış oyun, gələcək hadisə və köhnə canlı hədəf | Eyni adlı iki şəxsdə xilas hadisəsi yalnız birinə aiddir. Yükləmə təkrar bonus yaratmır. |
| Xronologiya və ayrıca hadisə | Fəsil irəliləyişi və oyunçunun ayrıca nəticə qeydi | Alternativ qalib növbəti real hadisənin başlanğıcını dəyişmir | Məğlub tərəflə qələbədən sonra tarix kartı və növbəti başlanğıc müqayisə edilir. |
| Tarixi mənbə və anım | Nəşr, dil, versiya, təsdiq, hüquq, tarix | Oyun nəticəsi, taktiki yaddaş və mükafat yazısı | Oyunçu gedişindən sonra fakt sahələri dəyişməzdir. Geri çəkilmiş material yenidən görünmür. |

Hər yazı üçün rejim, dünya, ssenari versiyası, döyüş, şəxs və hadisə kimliyi tətbiq olunduğu qədər saxlanılsın. Bir döyüş nəticəsini ikinci dəfə tətbiq etmək eyni xəritəyə və eyni mükafata yenidən yazmamalıdır. Uyğunsuz yaddaş nüsxəsi qorunur. İlk maketdə diskdə tam İmperiya sistemini qurmağa ehtiyac yoxdur.


<a id="performans"></a>

## 8. Vahid performans protokolu

### 8.1. Əvvəl düzgün müqayisə

**Cihaz.** Hədəf HP Victus, RTX 3050 Ti Laptop 4 GB. Noutbukun konkret prosessoru, sürücüsü, faktiki GPU güc limiti, RAM, boş disk sahəsi, ekranın hansı GPU-ya qoşulması və enerji rejimi nəticə ilə yazılmalıdır. Ailə üzrə 35–80 W aralığı həmin noutbukun faktiki gücünü müəyyənləşdirmir. Sistem yaddaşının çoxluğu 4 GB yerli video yaddaşın əvəzini vermir. [NVIDIA](https://www.nvidia.com/en-us/geforce/laptops/compare/30-series/) və [DXGI](https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_4/ns-dxgi1_4-dxgi_query_video_memory_info) bu fərqi qiymətləndirmək üçün əsasdır.

| Kod | Çıxış və interfeys | Daxili 3D | Dəyişən və məqsəd |
|---|---|---|---|
| V1080 | 1920×1080 | 1920×1080 | Mühərriklər üçün eyni 100% başlanğıc. G 379–382-dəki orta profilin qalan ayarları sabit. |
| V900 | 1920×1080 | 1600×900 | Yalnız piksel yükü dəyişir. İlk cihaz hədəfi üçün namizəd. Ox üzrə 83,33%, sahə üzrə 69,44%. |
| V720 | 1920×1080 | 1280×720 | Diaqnostika. Ox üzrə 66,67%, sahə üzrə 44,44%. Bu rejimin uğuru 900p uğuru deyil. |
| UI720 | 1280×720 | 1280×720 | Faktiki aşağı ekran çıxışında Azərbaycan hərfləri, uzun mətn, nişangah və menyu. |
| G-profili | 1920×1080 | G 377–382-dəki üç variant | Yalnız ayrıca ikinci turda 20/35/50 m kölgə, kaskad, tekstura, toz və işıq birlikdə müqayisə oluna bilər. |

İlk turda eyni model, material, görünüş məsafəsi, kölgə, kamera baxış bucağı, kənar hamarlama, işıq, təsadüfi seçimin başlanğıc dəyəri və giriş saxlanılır. Dinamik ölçü, süni kadr, şaquli sinxronlaşma və kadr məhdudiyyəti müqayisə üçün söndürülür. Faktiki daxili piksel ölçüsü paketdən yoxlanılır. Mühərriklər fərqli alqoritm işlədirsə adları və real görüntü fərqi göstərilsin. Birinə daha zəif kölgə verməklə sürət üstünlüyü elan etmək olmaz.

**Ortaq 90 saniyə.** 0–15 geniş yol, 15–30 tağ, 30–45 oxçunun çiyni və atış, 45–60 sərkərdəyə dönüş və sıx meydan, 60–75 qarşılıqlı keçid və yol dəyişməsi, 75–90 uzaq əsgərə keçid və kamera dönüşü. İlk 60 və bütün 90 ayrı verilir. **Vacib düzəliş** — bayraq 30 saniyədə döyüşü bitirə bilər. Profil marşrutunda tərəflərin nəzarət ardıcıllığı əvvəlcədən elə qurulsun ki, erkən qələbə gedişi kəsməsin. Qayda söndürülərsə nəticə yalnız diaqnostika kimi işarələnsin. Tam 360 saniyə üçün ayrıca qalibsiz ssenari, normal qələbə üçün başqa gediş lazımdır.

**Təkrar.** Hər profil üçün ilk təzə açılış ayrıca, bir isinmə, azı üç isti gediş. Təzə proses və təmiz keş eyni şərt deyil, hansı tətbiq olunubsa yazılsın. Profillərin sırası dəyişdirilsin. Sonra 360 saniyə, 10 yenidən başlatma, təxminən 20 dəqiqə yükdən sonra eyni marşrut. Soyuq, isti və qızmış nəticələr qarışdırılmasın. Redaktorun işə düşməsi, idxal və paket yığımı ayrıca əmək göstəriciləridir. Dərin profil yükü ilə adi paketin kadr vaxtını birləşdirməyin.

### 8.2. Yük pillələri

Aşağıdakı süni böyük sınaqlar üçün heyət tərkibini əvvəlcədən təklif edirəm. Sayların heç biri mühərrikin tutumuna dair nəticə deyil.

| İnsan | Tərəflər | At | Nəyi ayırırıq? |
|---:|---|---:|---|
| 0, 1, sonra kiçik qrup | Boş yol, piyada, atlı, oxçu | 0, sonra 1 | Mühit, skelet, idxal, kamera və atışın baza yükü |
| 12 | 6+6. Hər tərəf 1 sərkərdə, 3 piyada, 1 oxçu, 1 süvari | 4 | Hər iki sərkərdə atlıdır. 16 animasiyalı bədən. Bütün insanlar fərdi izlənir. |
| 48 | 24+24. Hər tərəf 1 sərkərdə, 11 piyada, 6 oxçu, 6 süvari | 14 | 62 bədən, 48 insan kimliyi. Hərəkətsiz, aktiv, dar keçid və gizli kamera ayrı. |
| 50 | Hər tərəfə 1 piyada artır | 14 | 48 ilə fərq yalnız iki piyada. Eyni səhnə və ayarlar. |
| 96 və 192 | 48-lik yükün 2 və 4 nüsxəsi | 28 və 56 | Qrup sayı üzrə diaqnostika. Əlavə sərkərdələrin müstəqil qərar verib-vermədiyi qeyd olunmalıdır. |
| 100 | 50+50 | 28 | 50-lik yükün iki misli, yol sorğusu və ox yaylımı |
| 500 | 250+250 | 140 | Geniş sahə və eyni dar qapı. Yaxın təmasla qrup hesabının həddi |
| 1 000 | 500+500 | 280 | Bütün ordu görünür, sonra kamera yaxınlaşır. Uzaqdan bir əsgər seçilir. |
| 1 500 və 2 000 | 750+750, 1 000+1 000 | 420 və 560 | Yalnız əvvəlki pillə əsaslandırıldıqda. İlk pozulan meyarı tapıb böyüməni saxlayın. |

50-dən başlayan yüklərdə bir tərəfə hər 25 nəfərə 7 at təklif olunur. Böyük saylarda sərkərdə sayını dəyişmədən artan atlı yerlər süvari ola bilər. Eyni sayın əvvəl atsız, sonra sabit at payı ilə sınağı at yükünü ayırır. Hər pillədə üç ayrı hal yazılsın.

- **Tam fərdi** — bütün insanlarda fərdi vəziyyət, plan və təmas hesabı açıqdır. Həqiqi təmasda olan sayı ayrıca verin.
- **Qarışıq** — sınaq üçün əvvəlcədən seçilmiş 48 nəfər yaxın detallı, qalanları qrup və ya aşağı tezlikdə. İdarə olunan şəxs, yaxın təhlükə, meydan və uçuşdakı ox zəruri dəqiq hesabı saxlayır. Bu səbəbdən hədd aşılırsa faktiki say göstərilir.
- **Görüntü yükü** — eyni sayda model və animasiya, ayrıca məhdudlaşdırılmış süni intellekt. Nəticə yalnız qrafik müqayisəsidir.

Q 74-də 48 üçün 1 128 qarşılıqlı cüt var. A 256-da müşahidə istiqamətlidir, 48×47 = 2 256, yalnız qarşı tərəflərdə 2×24×24 = 1 152. Biri cütü, digəri hər iki baxış istiqamətini sayır. 1 000-də 499 500 qarşılıqlı cüt yaxud 999 000 istiqamətli namizəd alınır. Bunların hamısının faktiki fizika sorğusuna çevrilməsi gözlənilmir. A 263-dəki 2 ms şərti olaraq 60 FPS-də 12%, 30 FPS-də 6%-dir.

### 8.3. Qəbul və dayanma

| Ölçü | İlk 12 və sonrakı 48 üçün təklif | Nə vaxt qərar saxlanır? |
|---|---|---|
| Düzgünlük | Heç bir itmiş əmr, təkrar ox, saxta nəzarət, səhv idarəçi və təkrar nəticə yoxdur. | Tək təkrarlana bilən kritik səhv kifayətdir. |
| V900-da isti gediş | Hər üç gedişdə orta sürət ≥30 FPS, p95 ≤1000/30 ms, p99 ≤50 ms. Hər keçiddən əvvəl və sonra bir saniyədə 50 ms-dən uzun kadr yoxdur. | Orta yaxşı olsa da keçid tutulursa, gedişlərdən biri meyarı pozursa və ya material azaldıqda təhlükə itirsə. |
| İlk keçid | Ən uzun kadr və ilk qəbul edilmiş düymə ayrıca qeydə alınır. 50 ms-dən uzun kadr araşdırılsın. İtmiş giriş və ya 100 ms-dən uzun keçid kadrı ilk nümayişi saxlasın. | İsti gedişin rəqəmi ilə ört-basdır etmək olmaz. |
| 60 FPS seçimi | Həm orta ≥60, həm p95 ≤1000/60 ms ayrıca göstərilsin. | 30 FPS qərarı bununla avtomatik dəyişmir. |
| Yaddaş | Cari yerli hədd üçün min(2800 MiB, cari büdcənin 85%-i) xəbərdarlıqdır. Hər təkrarda aktiv insan, at, ox və resurslar ayrıca. | Əvvəl təkrar sayğac, sonra fon, uzaq tekstura, kölgə, şəffaf effekt və yalnız sonda daxili ölçü araşdırılsın. Davamlı artım, büdcənin aşılması və dayanma birlikdədirsə genişlənməni saxlayın. |
| İstilik və yol | CPU əsas axın, GPU, AI, fizika, animasiya, növbə, temperatur, tezlik, gecikmiş əmr, ən uzun kadr və donma sayı. | Qızmış cihazda meyar pozulursa qısa soyuq gediş uğur sübutu olmur. |

Kadr vaxtları sıralanıb 95% və 99% üçün yuxarı yuvarlaqlaşdırılmış sıra nömrəsi götürülsün. Orta FPS göstərilən kadr sayı / keçən saniyədir. Üç gedişin hər biri, ortancası və ən pisi saxlanılsın. Paralel CPU və GPU vaxtları sadəcə toplanmır. Əlavə B.3-də p95 və p99 hədlərini ödəyib orta sürəti 29,54 FPS olan hesabi əks nümunə var.

<a id="sinaqlar"></a>

## 9. AI və QA ssenarilərinin uyğunluq xəritəsi

**Başlanğıc siyahısı** — GD 16 + WG 18 + AH 20 = 54. Q 337–360 əlavə 24 verir, cəmi 78. A 300–319-dakı 20 sətirə bu auditdə AI-01…AI-20 işarələri verdim. 78 + 20 = 98 istinad sətridir. Eyni hadisənin ayrı şahidləri, gözləntiləri və qismən təkrarları olduğu üçün 98 unikal sınaq kimi hesabat vermək olmaz. Aşağıdakı 20 sətrin hamısı oyun üzərində **yoxlanmayıb**.

| AI və A sətri | Q-də mövcud əlaqə | Fərq və saxlanacaq əlavə yoxlama |
|---|---|---|
| AI-01 · 300 | AH-01/02, GD-11 | Gizli sol və sağ variantda son görünən nöqtə, səs və müşahidəçi izi |
| AI-02 · 301 | AH-03, GD-11 | Yalnız kamera qalxır, göz nöqtəsi və planlayıcının girişləri sabitdir |
| AI-03 · 302 | GD-13, WG-02/03 | Tarixi və müasir həndəsənin yol və görmə qatları eyni versiyadadır |
| AI-04 · 303 | AH-10 | Gec xəbər, iki ötürücü, tək müşahidə. QA-06 köhnə əmr cavabını ayrıca yoxlayır |
| AI-05 · 304 | GD-06, AH-04/05, WG-07 | Tək keçiddə əmr nömrəsi, iki şəxsin vəziyyəti və kamera |
| AI-06 · 305 | GD-06/07, AH-05, QA-03/04 | Buraxılmadan əvvəl, həmin anda və sonra giriş, 8→8 və ya 8→7 |
| AI-07 · 306 | AH-08, GD-02 | Ehtiyatın yerli müdafiədən sonra əvvəlki tapşırığına qayıtması |
| AI-08 · 307 | AH-06, WG-05/06, GD-02 | Tək insanla bütöv dəstənin növbə və çıxış fərqi |
| AI-09 · 308 | AH-07, QA-06 | Qismən yol uğur olmur. Açılan qapıda köhnə əmr bərpa edilmir |
| AI-10 · 309 | AH-07, QA-20 qismən | Kiçik yol dəyəri dalğalanması üçün ayrıca qəbul meyarı əlavə edilir |
| AI-11 · 310 | AH-12, GD-08/09, WG-13, QA-07/08 | 100, 129, 135, 165 hadisələrini bir oxda tutuşdurun |
| AI-12 · 311 | GD-10, WG-17, AH-12, QA-12 | Qalibsiz 360-dan sonra gecikmiş AI əmri qəbul edilmir |
| AI-13 · 312 | QA-09, GD-09/10, AH-12 | 330+30 üçün rəhbərin prioriteti gözlənilir. AH-13 şəxs yaddaşıdır |
| AI-14 · 313 | AH-09/10, QA-20 qismən | A/B/C/D cütləri, gizli tarixçə və müşahidə imkanları |
| AI-15 · 314 | AH-11, GD-11 | Qonşu çətinlik cütləri, eyni güc və eyni məlumat |
| AI-16 · 315 | AH-13, QA-22 | Eyni ad, dəyişən görünüş, yaddaş yükləməsi və təkrar bonus |
| AI-17 · 316 | AH-14/19, GD-14 | Fəth, xronologiya və İmperiya eyni şəxs adı ilə yoxlanır |
| AI-18 · 317 | GD-12, WG-14/15, QA-14 | Uzaqdan yaxınlaşanda şəxsin vəziyyəti və tutulmuş kadr ayrılır |
| AI-19 · 318 | QA-07, AH-12, GD-15 qismən | Təkcə FPS yox, AI yenilənmə tezliyi ayrıca dəyişir |
| AI-20 · 319 | AH-20, WG-18, QA-24 | Şahid, ekran, səs hüquqları və anım zamanı bağlı mükafat sistemi |

AH-15–18 mənbə, təqvim, yer və miqyas yoxlamalarıdır. AI siyahısında ayrıca görünməmələri onların silinməsi üçün əsas vermir. Eyni qayda bütün ilkin giriş, döyüş, qrafika, dil və əlçatanlıq ssenarilərinə aiddir.

**Çatışmayan ayrıca variantlar.** Aşağıdakılar əsas siyahıya bağlı alt-sınaqlardır. Heç birinə icra nəticəsi verilməyib.

| Əlavə | Addım və şərt | Gözlənilən dəlil |
|---|---|---|
| X01 · AI-06 | Eyni anda oxçunun itirilməsi, idarəçi keçidi və buraxılışı. Sonra bir addım sola və sağa sürüşdürün. | Hadisə nömrəsi, 0 və ya 1 real ox, aktiv idarəçi, sursat, səbəb |
| X02 · QA-10 | Atlı iki ölçmə anı arasında içəri girib çıxır. Sonra meydanın üstündəki keçiddən keçir. | Birinci halda toxunma vaxtı, ikinci halda fərqli mərtəbənin rəddi |
| X03 · AI-10 | İki yolun qiymətini kiçik fərqlə növbələyin, sonra aktiv yolu bağlayın. | Əmr və yol nömrəsi. Əsassız dönmə yoxdur, həqiqi bağlanmaya cavab var |
| X04 · AI-19 | Kamera arxasında gərmə zamanı animasiya detalı və qərar tezliyini ayrı-ayrı dəyişin. | Eyni buraxılış, təmas və nəzarət anı, ayrıca kadr vaxtı |
| X05 · WG-10 | Sürücü itir, at qapıda qalır. Boş atı hər iki tərəfin sərhədinə gətirin. | Tək idarəçi, boş at üçün sıfır pay, ilişmə səbəbi |
| X06 · QA-12 | Eyni nəticəni iki dəfə göstərin, yazıdan əvvəl və sonra surətdə bərpa sınağı edin. | Bir yekun, bir bölgə əməliyyatı, köhnə əmrlərin rəddi |
| X07 · WG-09/14 | Qara-ağ metal və kobudluq etalonunu ilkin və təkrar idxalda tutuşdurun. | Kanal görüntüsü, versiya, bir çevirmə və eyni işıq altında nəticə |
| X08 · AH-15/20 | Eyni mənbənin təkrar nəşri, icazəsi geri götürülmüş şahid fotosu və önizləmə saxlanmış sınaq siyahısı. | Bir sübut xətti, bütün istifadələrin siyahısı və məhdud materialın yayımdan çıxarılması |

Hər real icra üçün tələb olunan qeyd — paket və qayda versiyası, cihaz və profil, səhnə və başlanğıc, addım, gözlənti, faktiki nəticə, ilk fərqli vaxt, qeyd və ya video, təsir, məsul, yeni versiyada təkrar. Açıq qayda «qərar gözləyir», olmayan paket «yoxlanmayıb» kimi qalır. Köhnə nəticə yeni versiyaya avtomatik daşınmır.


<a id="duzelisler"></a>

## 10. Öz ilkin auditimdə etdiyim düzəlişlər

| Q-də yer | Nə natamam idi? | İndi tətbiq etdiyim düzəliş |
|---|---|---|
| 38, 186–188 | Mühərrik və iki ölçü açıq idi. Daxili 3D ilə monitor çıxışı aydın ayrılmırdı. | D və G-dən sonra ilk sınağa Unity + URP təklif edirəm. §8-də V900, çıxış sınağı və 60/90 saniyə qaydası ayrıldı. |
| 74 | Cüt hesabı düzgündür, ancaq görmənin istiqaməti ayrılmırdı. | 1 128 qarşılıqlı cütü 2 256 istiqamətli namizəddən ayırıram. Heç biri kadr vaxtı proqnozu sayılmır. |
| 96–106 | Gəlir ssenarisi və maya dəyəri fərqli dövrlərdə qarışa bilərdi. | 60 + 12×10 = 180 AZN, 6 və 3 qəbulda 30/60 AZN nümunəsi qalır. Qəbul sayı sıfırdırsa vahid xərc hesablanmır, itirilmiş vaxt və pul ayrıca yazılır. Əlavə A.5-də illik, rüblük və ömürlük model ayrılır. |
| 112–114 | Qoşa Qala üçün qəzetə istinad dəqiq illərin yoxlanmasına kifayət etmirdi. | Qoruğun qısa arayışı ilə elmi toplunun 1886 qərarı və 1887 istifadəsi yanaşı verildi. Bugünkü tağları əsrlər geri aparmaq olmaz. |
| 130–158 | Mədəni irs üzrə 368 nömrəli qərarın tətbiq dairəsi, AI-yə giriş, klip və identifikator ayrıca göstərilməmişdi. | Əlavə B.4–B.5 hüququ fayl və əməliyyat üzrə ayırır. Q 151-dəki müqavilə tarixi xəbərdarlığı saxlanılır. |
| 171–178 | Epic-in cədvəl ölçüsünü sırf blok yükündən ayırmamışdım. | 4K üçün 22 369 776 və 22 369 648 bayt, 2K üçün 5 592 560 və 5 592 432 bayt fərqlənir. Hər birində 128 bayt fərq var. Bu fərqin mənbəyini ayrıca sənədsiz qəti müəyyənləşdirmirəm. Təqribi 3 və 0,75 GiB nəticəsi qalır. |
| 212, 260–264 | 331-dən sonra nəticə ilə bağlı hökm yalnız bayraq yeganə qələbə şərtidirsə doğrudur. Məhvolma və son an bir sıra ilə bağlanmamışdı. | §7.2-də məhvolma ayrıca şərtdir. 331-də başlayan yeni nəzarət 360-a çatmır, amma başqa qələbə səbəbi yarana bilər. |
| 242–245, 333–360 | P0–P3 əvvəllər mərhələ adları idi. İndi prioritetlə toqquşur. | Əvvəlki mərhələlər M0 kiçik nümunə, M1 48 nəfər, M2 təqdimat, M3 sonrakı inkişaf kimi oxunsun. Q 337–360-dakı köhnə P0/P1 də M0/M1-dir. Bu hesabatda P yalnız problem prioritetidir. |
| 362, 368–445 | 78 ssenari yeni AI nömrələrini və iki istiqamət üçün ayrıca normallaşdırmanı əhatə etmirdi. | §9-da uyğunluq, §1 və §3-də tək birgə bal və ayrıca göstəricilər verildi. AI və tarix iki sənəddə verilsə də eyni agent üçün bir ortaq bal saxlanılıb. |

Q 214-dəki beş nəfərlik ilkin müşahidəni saxlayıram. Beş iştirakçıdan çıxan faizlər satış və ya geniş auditoriya proqnozu vermir. Bu fayldakı düzəlişlər əvvəlki hesabatın orijinalını dəyişmir.

<a id="riskler"></a>

## 11. Ən böyük 20 risk və düzəlişin qəbulu

**P0** əlaqəli əsas inkişafı başlatmağa mane olan qərar boşluğudur. **P1** ilk oynanılan prototip təhvilindən əvvəl bağlanmalıdır. **P2** inkişaf zamanı, həmin funksiyanın genişləndirilməsinə və ya yayımına qədər həll edilməlidir. **P3** sonrakı imkan üçündür. Aşağıdakı sıra asılılıq, ilk səhvin təsiri və yenidən işin dəyərinə əsaslanır. Ehtimal ölçülməyib. Hər riskdə ilk göstərilən tərəf nəticəyə cavabdehdir. GD proqramçı, WG vizual komanda, AI və H eyni agentin iki istiqamətidir.

**İki P0 mövcuddur.** Bunlar oyunda müşahidə edilmiş qüsurlar deyil. Müvəqqəti maket və araşdırma aparıla bilər. Eyni hadisənin nəticəsini fərqli hesablayan əsas sistemlərin hazırlanmasına razılıq vermirəm. P0 üçün qəbul yazılı qərar və kağız üzərində eyni nəticə tələb edir. İşlək nüsxədə həmin qaydaların təkrar yoxlanması P1 təhvil şərtidir.

| ID · prioritet | Məsul və hesabatdakı yer | Problem, dəlil və mənbə | Potensial nəticə | Həll | Qəbul meyarı |
|---|---|---|---|---|---|
| R01 · P0 | Rəhbər + GD, AI, QA · D 377–383, G 603–613, A 310–312, Q 257–264 | Meydan, fasilə, məhvolma və 30/360 eyni anda fərqli nəticə verə bilər. D və A son prioriteti açıq saxlayır. | İki qalib, səhv rəng və ya 361-ə uzanma | §7.2 üzrə tək saat və hadisə sırası seçilsin. | Rəhbər yazılı variant seçir. GD, AI və QA 329/330/331, tam sərhəd, boş meydan və ikiqat itki üçün eyni nəticə cədvəli verir. |
| R02 · P0 | Rəhbər + GD, WG, AI · D 169–173, G 208, A 45–51, 73–79 | İdarəçi itəndə varis və yarımçıq atışın kimə aid olduğu müəyyənləşdirilməyib. A-da endirmədən çıxış yoxdur. | İdarəsiz qalma, ikinci ox, ölmüş sərkərdənin qayıtması | §7.1-də bir idarəçi, bir buraxılış, itki və geri dönüş qaydasını seçin. | Sağ, yaralı, ölü, əlçatmaz, iki eyni itki və atışdan əvvəl/sonra hallarında idarəçi, əmr və sursat yazılı müəyyən edilib. |
| R03 · P1 | QA + rəhbər, GD · Q 203–216, 242, D 419, A 323 | Əmr və oxçu keçidinin fərqli taktiki dəyəri hələ yalnız fərziyyədir. | Mexanika yorucu düymə ardıcıllığına çevrilir. | Eyni təhlükəni yalnız əmrlə və keçidlə müqayisə edin. Məcburi atışı çıxarın. | Beş yeni iştirakçı üçün §12-dəki müşahidə həddi və ilkin videolar və ya anonim qeydlər mövcuddur. |
| R04 · P1 | AI + GD · D 190, A 23–33, 187–194 | D-də iki gediş kifayət sayılır. Səs, kamera və yol xərci gizli məlumat verə bilər. T05–06. | Ədalətsiz rəqib, mənasız cinah manevri | §5.3-də icazəli giriş siyahısı, gizli sol və sağ gedişlər və real şahidli nəzarət. | Qadağan koordinat yoxdur. Eyni xəbər axınında gizli sağ/sol planı dəyişmir. Həqiqi xəbərin vaxtı izah olunur. |
| R05 · P1 | AI + WG, GD · A 125–131, 158, G 584, D 182 | Keçid ehtiyatı 10 sm ola bilər. Qismən yol da müsbət cavab verir. T11, Əlavə A.4. | At tıxanır, «saxla»dan sonra dəstə yeriyir. | Piyada və at profili, növbə, əmr və xəritə versiyası, izahlı dayanma. | Tək, əks axın, bağlı və yenidən açılan qapıda hər kəs keçir və ya səbəb göstərilir. Köhnə cavab yeni əmri dəyişmir. |
| R06 · P1 | GD + WG · D 148–165, G 199–208, 593–595 | Fizika ilə klipin vaxtı və at kökünün sahibi ayrıla bilər. SphereCast ilkin kəsişmə riski, Əlavə A.4. | Sürüşmə, divardan atış, blokdan zərər | §4.2-də bir kök, ilk təmas və hücum kimliyi. | Boş zərbə, daş, uyğun/səhv blok və bədəndə video ilə hadisə üst-üstə düşür. Eyni zərbə iki dəfə sayılmır. |
| R07 · P1 | QA + GD, WG · D 355–357, G 377–382, 416–418, Q 186 | Marşrut və dəyişənlər fərqlidir. 29,54 FPS əks nümunəsi Əlavə B.3-dədir. | Müqayisədə saxta üstünlük | §8 üzrə eyni çıxış, tək dəyişən, 60+30 saniyə və üç isti təkrar. | Xam kadr müddətindən orta, p95, p99 və ən pis keçid yenidən hesablana bilir. Hədəf təsdiqli və hər gediş ayrıdır. |
| R08 · P1 | WG + GD · G 388–425, D 90–98, Q 164–195 | 2 800 planı 3 000 büdcədə 2 550 xəbərdarlığı ilə eyni anda ödənmir. DXGI, Əlavə B.3. | İlk keçiddə yaddaş sıçrayışı, donma | Paylaşılan materiallar, faktiki format, fon və kölgəni mərhələli azaltma. | Təzə və isti keçiddə faktiki istifadə və büdcə var. On təkrarda köhnə resurs yığılmır. Təhlükə görünür, giriş itmir. |
| R09 · P2 | H + rəhbər, QA · H 229–256, 405–406, Q 360 | Ölüm uçotları və şəhadət fərqlidir. C15–C23. İcazənin geri çəkilməsi üçün məsul yoxdur. | Yanlış sitat, insanlara zərər, etibar itkisi | Ayrı anım qaydası və iki redaktor. Bu material M0/M1-ə girməsin. | Mənbə, şəxs, icazə və ötürmə yolu yoxlanır. Anımda xal və bayraq yoxdur. Geri çağırmada bütün nüsxələr çıxarılır. |
| R10 · P1 | GD + rəhbər · D 29–64, 215, 409–417 | 3⅓ bənddə sıra dəyişir. Konkret düzəliş və paketlər seçilməyib. Əlavə A.1–2. | Sonradan məcburi köç və yenidən iş | Hər bala səbəb, paket siyahısı, məcburi hədlər və alternativ sınaq səbəbi. | Redaktor və paket versiyaları qeyd edilib. Bir modelin təkrar idxalı və cihaz nəticəsi var. Qərar ±1 cihaz balına qarşı yenilənib. |
| R11 · P1 | WG + rəhbər, GD · G 243–290, D 277–294, Q 134–158 | Xam yayım, xidmət müqaviləsi, animasiya və AI giriş icazəsi fərqlidir. Əlavə B.4–5. | Açıq tarixçədə məhdud fayl, yararsız alış | Öz sadə modelimiz, ayrıca hüquq sütunları, yayım siyahısı. Şübhəli faylı daxil etməyin. | Hər daxil olan fayl üzrə dörd qərar var. Məhdud sınaq nümunəsi paylaşıma buraxılmır. Təmiz nüsxə əvəzedici ilə açılır. |
| R12 · P1 | GD + WG · D 226–239, G 309, 427, 617 | glTF və URP Lit kanal düzülüşü fərqlidir. At və insan eyni skelet şablonuna uyğun deyil. Əlavə B.2. | Material, miqyas və asqı pozulur. | Etalon model və bir dəfə çevirmə, təkrar idxal. | 1 m, istiqamət, Humanoid/Generic, material kanalları, silah və yəhər iki idxalda eynidir. |
| R13 · P2 | GD + AI, WG · D 104–140, G 348–363, A 248–264 | Əsgər sayı, cüt sayı və skelet yükü fərqli ölçülərdir. 48-dən 1000-ə sübut yoxdur. | Şişirdilmiş ordu vədi, ekrandan kənarda itən döyüş | §8.2-də üç hesab növü, sabit at payı, eyni sıxlıq və dar keçid cütü. | Hər say üçün görünən, fərdi, təmasda və atlı sayı, səhvlər və vaxt var. İlk pozulan meyarda artım dayanır. |
| R14 · P2 | WG + H · G 28–113, H 298–323 | Hazırkı qoşa tağ, XII əsr divarı və 1501 planı ayrılmalıdır. OSM və Overture ortaq mənşəli ola bilər. | Tarixi yanlışlıq, səhv keçid eni | Ayrı qatlar, müstəqil ölçü, aşağı en həddi, bədii etiket. | Dövr və ölçü dəlili yoxdursa bərpa kimi təqdim edilmir. Keçid və görmə hər görünüşdə ayrıca yoxlanır. |
| R15 · P2 | H + GD, WG, AI · H 267, 344–360, 401, D 419 | Şərur atlı atış tələb edir. B03/B04/B06-da konkret oxçu, dəqiq say və düzülüş tam müəyyənləşmir. | Bədii prototipə əsassız tarixi ad verilməsi | §6 və Əlavə C.4 üzrə ayrıca atlı oxçu və iki tərəfin kartı. | Dönən at üzərində atış və qayıdış yoxlanıb. Say, cins, marşrut və əmrin fakt/bədii sərhədi görünür. |
| R16 · P2 | H + ikinci redaktor · H 129, 162, 190–191, 523 | Bakı ayı, Fərrux Yasarın tarixi, C30 səhifəsi və 39 illik boşluq. Əlavə C.1–3, C.7. | Zəif mənbə dəqiqlik təəssüratı yaradır. | Paralel nəşr, tam səhifə, təqvim və doqquz keçid kartı. | Hər mübahisəli faktın rəqib oxunuşu, qərar səbəbi və ekranda istifadə həddi var. Kataloq yazısı şahid kimi göstərilmir. |
| R17 · P2 | AI + QA · A 179–194, 226–238 | Natamam müşahidə 3/4-ü təhrif edə bilər. Beş təsvirin oyun fərqi ölçülməyib. | Hər pillədə eyni və ya ədalətsiz rəqib | Tək səviyyədən başlayın, sonra §5.5-də qonşu cütləri müqayisə edin. | B–C gizli məlumat fərqi yoxdur, dəyişən planın səbəbi və bədəli var. Ayırd edilməyən pillələr birləşdirilir. |
| R18 · P1 | Rəhbər + bütün agentlər · D 253–273, G 548, A 277–292, H 344–352, Q 93–108 | Araşdırma, hüquq və yenidən işin vahid əmək uçotu yoxdur. | Pulsuz alətlər vaxt büdcəsini bitirir. | İş saatı, təkrar, alış, aylıq xidmət və hüquq xərclərini ayrı yazın. | Plan üzrə mövcud saat və maksimum xərc təyin olunub. Hər həftə faktiki rəqəm toplanır, xərc həddini aşan iş ayrıca qərarsız açılmır. |
| R19 · P2 | GD + AI, H · D 328, 343, A 202–224, H 414 | Rejim ayrımı təsvir edilib, amma köhnə yaddaş və iki dəfə gələn hadisə açıqdır. | Fəthdə gizli bonus, dəyişmiş tarix, təkrar sədaqət | §7.3-də ayrı dünya, şəxs, hadisə və nəticə. | AI-16/17, QA-12/22, X06 üzrə eyni hadisəyə tək təsir. Uyğunsuz nüsxə sağlam yaddaşı pozmur. |
| R20 · P3 | GD + AI, rəhbər · D 214–218, A 277–292 | Onlayn idarə, yeni paket asılılığı və təlim mühiti eyni vaxtda iş yükünü artırar. Əlavə A.4, T21–23. | Lokal oyun gecikir, bahalı infrastruktur yaranır. | Ayrı gələcək qərarlar. Onlayn üçün bir səlahiyyət sahibi, RL üçün qaydalı müqayisə rəqibi. | Lokal oyun həmin xidmətlərsiz açılır. Gələcəkdə hər yeni istiqamətin ayrıca fayda, xərc və geri dönüş sınağı var. |

Prioritet bölgüsü **2 P0, 10 P1, 7 P2, 1 P3**. R09 və R11-də istifadə hüququ olmayan materialın planlaşdırılandan tez daxil edilməsi həmin materialın qəbulunu dərhal saxlayır. Bu, öz maketimizlə araşdırmaya mane olmur.


<a id="teqvim"></a>

## 12. İlk 30 gün, məsuliyyət və dayandırma qərarı

Bu təqvim **növbəti icazədən sonra** başlayacaq iş üçün təklifdir. Komandanın real iş saatları və icra mühiti məlum olmadığı üçün 30-cu günə işlək 48 nəfər vədi vermirəm. Vaxt çatmazsa əsas nəticə ölçülmüş 12 nəfərlik nümunə və açıq qüsurların siyahısıdır. Eyni gündə bütün agentlərin paralel işləyə bildiyi də fərz edilmir.

### 12.1. Kim nəyə cavabdehdir?

D 315–345 texniki məsuliyyəti bölür, A 325–331 və G 617–621 təhvil tərəflərini göstərir. Son qərar, imza və geri qaytarma nöqtələri tam müəyyən edilməyib. Aşağıdakı bölgü həmin boşluğu bağlamaq üçün təklifimdir.

| İş | Nəticəyə cavabdeh | Təhvil və müstəqil nəzarət |
|---|---|---|
| Qayda seçimi, əmək, pul və ictimai yayım | Layihə rəhbəri | QA variantları və nəticəni göstərir. Rəhbər seçir və versiyaya tarix qoyur. |
| İnteqrasiya, paket, təkrar açılış, hadisə ardıcıllığı | GD | Manifest, cihaz qeydi, məlum nasazlıqlar, giriş və təkrar marşrutu QA-ya verir. |
| Məkan, skelet, səth, vizual siqnallar | WG | Fiziki sərhəd, təmas və bağlar GD ilə təsdiqlənir. Tarixi aidiyyəti H ayrıca yoxlayır. |
| Görmə, xəbər, dəstə, davranış səbəbi | AI | İcazəli girişlər, rədd edilən variantlar və gecikmiş sorğu qaydası GD-yə verilir. QA gizli cütlərlə yoxlayır. |
| Tarixi qeyd, zidd mənbə, arxiv və tərcümə | H | İddia kartı və istifadə hüdudunu WG-yə verir. Həssas materiala ikinci müstəqil mütəxəssis rəhbər tərəfindən ayrılmalıdır. |
| Test nömrələri, oyunçu müşahidəsi, səhvin təkrar yoxlanması | QA | İcra etmədiyi sınağa hökm vermir. Eyni versiya, eyni giriş, düzəlişdən sonra əvvəlki uğurlu yol da yoxlanır. |

**Əvvəl sahibinin adı qoyulmamış işlər** — paket buraxılışı və geri dönüş GD-yə, hər faylın xam və paket hüququnun yekun təsdiqi rəhbərə, istifadə olunan mənbənin ilkin qeydi onu gətirən agentə, Azərbaycan dili və tarixi termin redaktəsi H-yə, ekran və subtitr oxunaqlılığı WG-yə, səslərin hadisəyə sinxron qoşulması GD-yə, müstəqil oyunçu müşahidəsi QA-ya verilsin. Səs aktyoru müqaviləsi, tarixçi, ikinci həssas məzmun redaktoru və hüquqi baxış hələ təyin edilməyib. Müvəqqəti Azərbaycan dilində mətn ilk maket üçün kifayətdir. Kənar şəxsə iş sifariş edilməyib.

### 12.2. Təqvim

| Gün | Aparıcı | İş və təhvil | Keçid və dayanma şərti |
|---|---|---|---|
| 1–2 | Rəhbər, QA | M0 həddi, əmr, itki, vaxt və məhvolma üzrə bir səhifəlik qərar. Pul və mövcud saat tavanı. | R01 və R02 yazılı bağlanmayıbsa yalnız maket, ölçü və sənəd işi davam edir. |
| 3–4 | GD, WG | Redaktor düzəlişi, paket siyahısı, hüququ aydın sadə fiqurlar, bir metr və bir keçid, iki marşrut. | Məhdud fayl və ödəniş tələb edən asılılıq daxil edilmir. |
| 5–6 | GD, QA | Boş səhnə və bir piyada ilə lokal paket, giriş, saat, təkrar başlanğıc, ilk cihaz məlumatı. | Paket açılmırsa model sayını artırmayın. |
| 7–9 | WG, GD | Bir at, bir minici, piyada oxçu. Kamera, əl, yəhər, dönmə və bir təkrar idxal. | Bağ, miqyas və ya hərəkət sahibi səhvdirsə yeni klip alınmır. |
| 10–12 | GD, AI | Əmr, təhvil, gərmə, bir ox, dönüş, itki. Sonra bir istiqamətli hücum və blok. | 8→7 və ləğvdə 8→8, bir idarəçi, yaşayan sərkərdənin real mövqeyi. Əlavə istiqamətlər əsas təmasdan sonra. |
| 13–15 | AI, GD, WG | 6+6, 4 at, bir rəqib qaydası, keçid növbəsi, bir görünən və gizli seçim cütü. | Özbaşına yeni əmr, daimi ilişmə və qadağan informasiya varsa heyət artırılmır. |
| 16–18 | GD, QA | Meydan, 30/360, xəritə, yaralı, boş at, uzun kadr, fasilə, ikiqat təkrar. | §7.2 və X01–X06-dan aid olanlar təzə paketdə yoxlanır. Səhv nəticə varsa nümayiş saxlanır. |
| 19–21 | QA, GD, WG | V1080/V900/V720, ilk və isti keçidlər, 360 saniyə və yaddaş. QA-16 üzrə səssiz, rəngsiz görüntü. | Cihaz yoxdursa nəticə açıq qalır. Kadr orta göstəricisi itmiş əmri kompensasiya etmir. |
| 22–24 | QA, rəhbər | Beş yeni iştirakçı ilə əmr və keçid variantlarını müşahidə edin. Hüququ və razılığı olmayan şəxsi məlumat saxlamayın. | Əsas seçim başa düşülmürsə, nişan, əmrin nəticəsi və səhnənin iki yolunu təkrar işləyin. |
| 25–27 | GD, AI, WG | M0 qəbul olunarsa 24+24, 14 at, əvvəl hərəkətsiz, sonra hərəkət və tıxac. Əks halda yalnız M0 düzəlişi. | 48 nəticəsi ayrıca protokolla yazılır. M0 nəticəsindən köçürülmür. |
| 28–29 | QA, GD | Düzəlişdən sonra təkrar, 10 yenidən başlatma, 20 dəqiqə yük, daimi fayl və giriş nəzarəti. | İlkin xəta, sərhəd halları və normal gediş birlikdə yoxlanır. |
| 30 | Rəhbər, QA | Faktiki nəticə, açıq qüsur, sərf edilmiş saat, istifadə hüququ, mühərrik və növbəti mərhələ üzrə qısa qərar. | Yalnız ölçülmüş pillə qəbul edilir. Şərur üçün növbəti kiçik iş atlı atış sınağıdır. |

H istiqaməti 3–15-ci günlərdə Şərur üzrə iki tərəf kartını, 16–24-də mənbə asılılıqlarını və doqquz boşluğun prioritetini, 25–30-da bədii və tarixi ekran mətnini hazırlaya bilər. AI ilə eyni agentin vaxtı çatmırsa əvvəl M0 üçün lazımi müşahidə və məlumat qaydaları tamamlanmalıdır.

### 12.3. Oyunçu və xərc üzrə sərt yoxlama

- Beş yeni iştirakçının ilk dəqiqəsini köməksiz izləyin. Məqsəd, öz tərəfi, seçilmiş dəstə, verilən əmr və ilk yanlış seçim ayrı qeyd olunur. Üçünə əvvəl keçidli, ikisinə əvvəl yalnız əmrli variant verin. Növbəti qrupda sıranı çevirin.
- Bir gedişdə oxçunun mövqeyindən geniş yolun boş qaldığını görmək faydalı olsun. Digərində oxçuya keçmədən düzgün bölük əmri kifayət etsin. Hər gedişdə eyni düymə ardıcıllığını məcbur etmək üstünlüyü süni yaradır.
- **Mənim ilkin keçid həddim** — azı 4/5 iştirakçı məqsədi tapıb ilk əmri köməksiz verə bilsin. Azı 3/5-də oxçunun gördüyü məlumata görə dəyişdirilmiş konkret qərar müşahidə olunsun və iştirakçı səbəbini izah edə bilsin. Könüllü təkrar ayrıca qeyd olunsun. Bu hədlər yalnız dizaynı yenidən işləmək üçün siqnaldır.
- Heç kim təkrar istəmirsə əvvəl 29-cu saniyədə təkrar sıfırlama, uzun giriş, qeyri-aydın məğlubiyyət və sərkərdəyə geri dönüşü araşdırın. Keçid həmişə sərfəlidirsə şəxsi atışla mövqe idarəsinin bədəlini yenidən tarazlayın.
- Hər həftə mövcud iş saatı, faktiki saat, rədd edilmiş cəhd, yenidən iş, hüquq, bir dəfəlik və aylıq xərc yazılsın. Tarixi kart üçün axtarış + mətnin yoxlanması + tərcümə + redaktə, davranış üçün layihələndirmə + inteqrasiya + düzəliş + təkrar yoxlama ayrı toplansın. Proqram üzrə xərcsiz sınaq da vaxt sərf edir.
- Üçillik müqayisədə eyni satış və maliyyələşmə fərziyyəsi ilə illik istifadəçi abunələri, tətbiq olunan royalti, zəhmət, alət, saxlama, mənbə hüquqları, yenidən idxal və sınaq ayrıca nəzərə alınsın. Faktiki saatlıq tarif, satış və komanda sayı təsdiqsiz olduqda büdcə proqnozu vermək olmaz. Yeni ödəniş yaranacağı anda rəhbərin ayrıca qərarına qədər işi pulsuz əvəzedici ilə saxlayın.

<a id="cavablar"></a>

## 13. Rəhbərin on sualına yekun cavab

| № | Sual | Yekun qərarım |
|---|---|---|
| 1 | İnkişafa başlamaq olarmı? | Məhdud texniki hazırlığa bəli. Əsas oyun qaydalarının icrası R01 və R02 qərarından sonra. Tam istehsal, xəritə və satınalma üçün hələ əsas yoxdur. |
| 2 | İlk mühərrik | Unity 6.7 LTS + URP. Düzəliş və paketləri kilidləyin. UE 5.9 ikinci sınaq namizədidir. Godot 4.8 mənbə sərbəstliyinə üstünlük veriləndə yenidən qiymətləndirilsin. |
| 3 | İlk prototip | Bir bədii qapı, dar və geniş yol, 6+6 insan, 4 at, bir sərkərdə–oxçu keçidi, iki əmr, bir hücum və blok, 8 ox, bir meydan və dərhal təkrar. Uğurdan sonra 48+14. |
| 4 | İlk tarixi kampaniya | Şərur 1501 oynanılan əsas hissə, Cəbani və Bakı əvvəlcə sənədli giriş. Atlı atış, əşya kartları və tarixi sərhədlər təsdiqlənmədən istehsal açılmır. |
| 5 | Meshy lazımdırmı? | Hazırda yox. 0 kredit, 0 AZN əlavə alış. Sonradan yalnız vaxtı ölçülmüş konkret çətinliyə və təsdiqlənmiş hüquqa görə. |
| 6 | Kim yenidən baxmalıdır? | GD hadisə sırası, paket, cihaz balları və keçid xərci. WG çevirmə, ölçü etibarı, hüquq və profil. AI/H ox vəziyyəti, məlumat izləri, pillə fərqi, tarix ziddiyyətləri və şahid icazələri. QA ilkin metod düzəlişlərini §10-da daşıyır. |
| 7 | Hansı qərarlar rəhbərindir? | Səhnə, M0/M1 həcmi, mühərrik sınaq limiti, qayda üstünlüyü, sərkərdə və at itkisi, tam məhvolma, seçimdə vaxt, ictimai məlumat, profil, saat və pul tavanı, ekspert və yayım. |
| 8 | Ən böyük 20 risk | §11-də R01–R20. İlk iki qərar verilmədən texniki komandalar eyni vəziyyəti müxtəlif cür həll edə bilər. |
| 9 | İlk 30 gün | §12.2-də gün, məsul və dayanma şərti var. 48 nəfərlik nümunə yalnız M0-dan sonra. |
| 10 | Uğursuzluq səbəbləri | Əmr və şəxsi döyüş arasında mənalı seçim yaranmaması, qaydaların fərqli işləməsi, 4 GB-da gec ölçmə, eyni vaxtda çox dövrə giriş, düzgün icazə və mənbəsiz məzmun, şəxsi əməyin büdcədən kənarda qalması. |

**Son mövqeyim.** Oyunçu oxçudan geri qayıdanda verdiyi əmri niyə dəyişdiyini izah edə bilmirsə, 48-dən 500 nəfərə böyüməyin. Əmr, atış və nəticə düzgündürsə, yeni qərar yaranırsa və paket hədəf cihazda razılaşdırılmış həddi ödəyirsə, növbəti mərhələyə keçmək əsaslıdır. Bu üç şərtin heç biri hazırda işlək oyunda təsdiqlənməyib.

---

Aşağıdakı əlavələr qərarları yenidən yoxlamaq üçün mənbələri, hesabları və məhdudiyyətləri bir yerə toplayır. Əlavə A proqramçı, B dünya və qrafika, C tarix üzrədir. Süni intellektin texniki dəlilləri §5-də, ssenari uyğunluğu §9-dadır.

<a id="elave-a"></a>

## Əlavə A. Mühərrik seçiminin müstəqil yoxlanması

Bu əlavədə sətir nömrələri **Game_Developer_Report.md** sənədinin 421 sətirlik ilkin nüsxəsinə aiddir. Mənbə yoxlaması məhsulun elan olunmasını və sənədləşdirilmiş imkanları təsdiqləyə bilər. İdarəetmə rahatlığı, daş səthinin görünüşü və HP Victus-da sabit kadr müddəti yalnız oyunda qiymətləndirilə bilər.

### A.1. Versiya və konkret düzəliş buraxılışı

| GD-də yer | Rəsmi dəlil | Audit nəticəsi |
|---|---|---|
| 5, 15, 409 | [Unity 6.7 LTS, 9 dekabr 2026](https://unity.com/blog/unity-6.7-lts-is-now-available) | İki il ərzində müntəzəm xəta düzəlişləri və əsas platforma yeniləmələri elan edilib. 6.7 ailəsində konkret redaktor düzəlişini və paketləri birlikdə seçmək lazımdır. |
| 5, 15, 415 | [Epic, Unreal Engine 5.9, 10 dekabr 2026](https://www.unrealengine.com/news/unreal-engine-5-9-is-now-available) | Buraxılış mövcuddur. [5.9 qeydlərində](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes) eksperimental funksiyalar da var. Hər alətin yetkinliyi ayrıca yoxlanmalıdır. |
| 5, 15, 416 | [Godot buraxılış arxivi](https://godotengine.org/download/archive/) | 4.8-stable 10 dekabr 2026 tarixlidir. 23 dekabrdakı 4.9-dev1 inkişaf versiyasıdır. 4.8-in seçilməsi əsaslıdır. |

**Nəzərdən qaçan real uyğunluq riski.** [Unity 6000.7.1f1 buraxılışında](https://unity.com/releases/editor/whats-new/6000.7.1f1) 17 dekabr 2026 tarixli «Known Issues» bölməsində iki konkret hal var. [UUM-166252](https://issuetracker.unity.com/issues/28788) Play Mode açılarkən məzmun qovluğunun əsas resursu URP Global Settings-ə istinad etdikdə redaktorun bağlanması ilə bağlıdır. [UUM-164737](https://issuetracker.unity.com/issues/28469) CoreCLR mühitində ModelImporter.clipAnimations ilə saxlanan klipin xüsusi animasiya əyrilərinin itə bilməsinə aiddir. Bunlar bizim səhnədə baş vermiş problemlər kimi təqdim edilə bilməz.

GD 15 və 227–239 üçün tələb olunan əlavə yoxlama belədir. Seçilən düzəlişdə həmin şərtlərin layihəyə aid olub-olmadığını müəyyən edin. Aiddirsə, darvaza səhnəsini təzə profildə açın, sınaq animasiyasını yenidən idxal edin və xüsusi əyriləri, təmas anını, yəhər və silah bağlarını müqayisə edin. Təsdiqlənən redaktor, istifadə olunan icra mühiti, URP, AI Navigation, Animation Rigging və Cinemachine versiyaları eyni təhvil qeydində olsun. 6000.7.1f1 burada sənədləşdirilmiş nümunədir. Yeni düzəlişdə eyni problemin qaldığı fərz edilmir.

### A.2. 100 ballıq mühərrik cədvəlinin hesabı

GD 25–44-dəki meyarları ilkin sıra ilə yenidən vurdum. Aşağıdakı ballar mühərriklərə aiddir. Agentin hesabat keyfiyyəti ayrıca qiymətləndirilir.

| Meyar | Çəki | UE | Unity | Godot |
|---|---:|---:|---:|---:|
| Döyüş, at, animasiya | 23 | 115 | 92 | 69 |
| Victus və 4 GB | 22 | 44 | 88 | 88 |
| Ordu və yol | 16 | 64 | 64 | 48 |
| Realistik görüntü | 12 | 60 | 48 | 36 |
| Komanda, Git və agentlər | 12 | 36 | 48 | 60 |
| Xəritə | 7 | 35 | 28 | 21 |
| Material və idxal | 4 | 20 | 20 | 12 |
| Kommersiya | 3 | 12 | 9 | 15 |
| Onlayn | 1 | 5 | 4 | 3 |
| **Hasillərin cəmi** | **100** | **391** | **401** | **352** |
| **5-ə bölünmüş nəticə** | | **78,2** | **80,2** | **70,4** |

**Hesab düzgündür. Sıralama fərziyyəyə həssasdır.** Unity-nin UE qarşısında fərqi 2 baldır. Victus sətri təkbaşına 8,8 bal Unity üstünlüyü yaradır. Qalan səkkiz meyar birlikdə UE-yə 6,8 bal üstünlük verir. Eyni cihazda yan-yana ölçmə olmadığı üçün məhz ən güclü fərqləndirici amilin faktiki təsiri açıqdır.

| Yalnız bir fərziyyə dəyişdirilir | UE | Unity | Godot | Nəticə |
|---|---:|---:|---:|---|
| GD 44-dəki kimi Victus-dan döyüşə 4 faiz bəndi | 80,6 | 80,2 | 69,6 | UE 0,4 bal qabağa keçir. |
| Victus balı yalnız UE üçün 2-dən 3-ə qalxır | 82,6 | 80,2 | 70,4 | Sıra dəyişir. |
| Victus balı yalnız Unity üçün 4-dən 3-ə düşür | 78,2 | 75,8 | 70,4 | Sıra dəyişir. |
| Cihaz meyarı müvəqqəti çıxarılır, qalan 78 çəki vahidi yenidən 100-ə gətirilir | 88,97 | 80,26 | 67,69 | Cihaza görə verilmiş qiymətin gücünü ayırır. Cihaz tələbinin ləğvini təklif etmirəm. |

Victus-dan döyüşə hər faiz bəndi köçürüləndə fərq 0,6 bal azalır. **3⅓ faiz bəndində UE və Unity bərabərləşir.** 15 mövzunun çəkili cədvəlin 9 sətrinə necə yığıldığı və komandanın konkret alət təcrübəsi ayrıca əsaslandırılmayıb. Məsələn, yüksək keyfiyyətli döyüş animasiyasının faydası ilə model idxalının faydası qismən üst-üstə düşür. GD hər bala bir cümləlik səbəb, ölçülmüş və fərz edilmiş hissələr, eyni işi təkrar saymamaq qaydası əlavə etsin. Əvvəl məcburi şərtləri keçən namizədlər seçilsin. Səhv nəticə yaradan sürətli mühərrik digər üstünlükləri hesabına qalib gəlməməlidir.

### A.3. Görüntü və böyük ordu üzrə nələr təsdiqlənir?

- **GD 70–84.** [NVIDIA](https://www.nvidia.com/en-us/geforce/laptops/compare/30-series/) RTX 3050 Ti Laptop üçün 4 GB GDDR6 və 35–80 W diapazonu göstərir. [UE](https://dev.epicgames.com/documentation/en-us/unreal-engine/hardware-and-software-specifications-for-unreal-engine) tərtibat üçün 32 GB RAM və 8 GB və ya çox qrafik yaddaş tövsiyə edir. [Unity 6.7](https://docs.unity.com/en-us/engine/6000.7/manual/get-started/install-and-upgrade/getting-started-installing-unity/system-requirements) və [Godot](https://docs.godotengine.org/en/stable/about/system_requirements.html) redaktor üzrə 8 GB **sistem** yaddaşını göstərir. UE-nin qrafik yaddaş tövsiyəsi ilə digərlərinin sistem yaddaşı eyni ölçü deyil. Bu fərq 2/4/4 üstünlüyünü təkbaşına sübut etmir. [Microsoft DXGI](https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_4/ns-dxgi1_4-dxgi_query_video_memory_info) ilə cari yerli büdcə və faktiki istifadəyə baxın.
- **Realizm.** [Unity](https://docs.unity.com/en-us/engine/6000.7/manual/render-pipelines/choose-a-render-pipeline/pipeline) URP və HDRP-nin eyni vaxtda işləmədiyini təsdiqləyir. [UE-də orta keyfiyyət](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-performance-guide-for-unreal-engine) Lumen işığının tam söndürüldüyünə təminat vermir. [Godot 4.8 tekstura axını](https://docs.godotengine.org/en/4.8/tutorials/rendering/texture_streaming.html) eksperimentaldır. Müqayisədə eyni üç görünüşü saxlayın. Tağın kölgəsində qılıncın istiqaməti, oxçunun çiynindən kiriş və dost qalxanı, sürətlə dönərkən yəhər ilə dırnaq təması yoxlanılsın. Yaxın görünüşdə daşın və metalın detalları ilə yanaşı hərəkətdə qərar siqnallarının itməməsi qəbul meyarıdır.
- **GD 90–98.** [BC7](https://learn.microsoft.com/en-us/windows/win32/direct3d11/texture-block-compression-in-direct3d-11) hər 4 × 4 blok üçün 16 bayt, [kiçilmiş səviyyələr](https://docs.unity.com/en-us/engine/6000.7/manual/materials-and-shaders/textures/textures-getting-started/texture-mipmaps-introduction) təqribən üçdəbir əlavə yük yaradır. Üç xəritə üçün 1K, 2K və 4K dəstlər müvafiq olaraq təxminən 4, 16 və 64 MiB-dir. 48 × 64 = 3 072 MiB və 6 × 16 = 96 MiB doğrudur. 32 qat fərqin 4 qatı ölçünün, 8 qatı paylaşımın hesabınadır. Səhnədə sürətin də 32 dəfə artacağı nəticəsi çıxmır.
- **GD 104–140.** 48 insan və şərti 14 at 62 ayrı animasiyalı bədən edə bilər. 50, 100, 500, 1 000, 1 500 və 2 000 insanın hər biri digər hər kəslə bir dəfə müqayisə olunsa, cüt sayı 1 225, 4 950, 124 750, 499 500, 1 124 250 və 1 999 000 olar. Bu hesab praktik vaxtı proqnozlaşdırmır. Atların ayrıca toqquşma obyektləri olduğu sadəlövh 62 bədənli alternativdə 1 891 cüt alınır. Hər at-süvari cütünü qarşılıqlı toqquşmadan çıxarmaq ayrıca süzgəcdir.
- **Alət həddi.** [UE Mass](https://dev.epicgames.com/documentation/unreal-engine/overview-of-mass-gameplay-in-unreal-engine) görüntü ilə simulyasiya tezliyini ayırır. [Unity Entities Graphics](https://docs.unity3d.com/Packages/com.unity.entities.graphics@6.7/manual/mesh_deformations.html) deformasiyanı eksperimental göstərir. [Godot MultiMesh](https://docs.godotengine.org/en/4.8/classes/class_multimesh.html) görünmə baxımından qrup kimi işləyir. [Door407](https://unity.com/blog/engine-platform/dots-bootcamp-resources) və [V Rising](https://unity.com/resources/stunlock-studios-v-rising) nümunələri uyğun alətlərin istifadəsinə dəlildir. Bunlar eyni istehsalçının təqdimatlarıdır və bizim cihaz üçün iki müstəqil məhsuldarlıq ölçməsi kimi sayıla bilməz.
- **Düzəliş.** GD 124–129 və 369-da hər pillədə at payını, eyni anda hücum edənlərin sayını, tam və sadə simulyasiyanın sərhədini, yol yeniləmələrini və meydan sıxlığını əvvəlcədən yazın. Eyni adam sayını bir dəfə geniş sahədə, bir dəfə də qapıda saxlayın. 500-dən 1 000-ə keçərkən sadələşdirmə qaydası da dəyişibsə nəticə ayrıca sıra olmalıdır. Seçilmiş oxçu uzaq dəstədən ayrıldıqda sursat, növbədə olan zərbə və idarəçi saxlanmalıdır.

### A.4. Arxitektura və nəzərdən qaçan alternativlər

**GD 313–339-un güclü cəhəti** daimi kimlik, bir aktiv idarəçi, əmrin bölükdə saxlanması, hadisənin nəticədən ayrılması və kamera dəyişsə də eyni döyüşün davam etməsidir. Bu məsələlərə yazılı cavab verilib. Aşağıdakı risklər xüsusən iki modul eyni anda iş görəndə yaranır.

| Hesabatın yeri və məsul | Dəlil və mümkün nəticə | Düzəliş və qəbul meyarı |
|---|---|---|
| 148–156, 321–325 · GD/WG | [Unity skelet seçimi](https://docs.unity.com/en-us/engine/6000.7/manual/assets-and-media/asset-types/models/importing/fbximporter-rig) insan üçün Humanoid, dördayaqlı üçün Generic yanaşmasını dəstəkləyir. [Naviqasiya təlimatı](https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/MixingComponents.html) yol izləyicisi, fizika və kök hərəkətinin eyni mövqeyi dəyişdirməsindən xəbərdar edir. | Atın dünya mövqeyini bir sistem yazsın. Süvari yəhərdən hesablansın. [İki sümük üzrə əl və ayaq düzəlişi](https://docs.unity3d.com/Packages/com.unity.animation.rigging@6.7/manual/constraints/TwoBoneIKConstraint.html) cilov və üzəngini uyğunlaşdırsın. Piyada, atlı və oxçu arasında keçəndə ikiqat hərəkət, tağa ilişmə və yəhərdən ayrılma müşahidə olunmasın. |
| 158–165, 325–327 · GD/WG | [SphereCast](https://docs.unity.com/en-us/engine/6000.7/script-reference/unityengine/physics/spherecast) başlanğıcda artıq kəsişən hədəfi qaçıra bilər. GD bunu nəzərə alıb. Çatışmayan hissə eyni anda qalxan, divar və bədənə təmasda qərar sırasıdır. | Həmin hücumun vaxtı və yol boyunca ilk etibarlı təması əsas olsun. Eyni vaxtda iki etibarlı səth üçün razılaşdırılmış üstünlük tətbiq edilsin. Alçaq və yüksək kadr tezliyində bir hədəfə bir zərər, blokla uyğun səs və animasiya gözlənilir. |
| 135–138, 171, 313–329 · GD/AH | [Animator görünmə ayarı](https://docs.unity.com/en-us/engine/6000.7/manual/animation-section/animation-mecanim/mecanim-peformanceand-optimization) görünməyən personajın animasiyasını dayandıra bilir. Zərər və sursat yalnız klip işarəsi ilə dəyişsə, kamera döyüşü dəyişə bilər. | Təmas vaxtı və sursatı döyüş qaydası idarə etsin. Görünən və gizli gedişdə eyni hücumun nəticəsini tutuşdurun. İdarəçi dəyişsə də buraxılmış oxun ilkin sahibini silməyin. |
| 182, 188, 323 · GD/AH | [CalculatePath](https://docs.unity.com/en-us/engine/6000.7/script-reference/unityengine/ai/navmeshagent/calculatepath) sinxrondur və qismən yol üçün də uğurlu cavab verə bilər. Köhnə yol yeni «saxla» əmrini gecikmiş cavabla poza bilər. | Bölük, əmr sırası və xəritə versiyası cavabla tutuşdurulsun. Tam, qismən və bağlı yol üçün üç ayrı qərar verilsin. Sıx sorğular hələ də vaxtı aşırsa [Unity 6.7-də sabit çoxaxınlı naviqasiya interfeysi](https://docs.unity.com/en-us/engine/6000.7/manual/upgrade-guides/upgrade-guide-unity67) ilə NavWorld və NavQueryBuffer yanaşmasını yalnız yükü ölçülmüş hissədə müqayisə edin. |
| 190, 324 · AH/GD | Bir açıq və bir gizli gedişin fərqi məlumat sızmasının səbəbini təkbaşına müəyyənləşdirmir. Başqa şahid, səs, əvvəlki məlumat və təsadüf eyni seçimə gətirə bilər. | Gizli sağ və sol budaqlar, eyni görünən vəziyyət və qərar dəlilləri saxlanılsın. Yalnız gizli həqiqi mövqe dəyişəndə rəqibin giriş məlumatı dəyişməməlidir. Rəqibin məlumat siyahısına qadağan edilmiş koordinatın daxil olması birbaşa dəlildir. |
| 339, 375–383 · GD | [Unity maximumDeltaTime](https://docs.unity.com/en-us/engine/6000.7/script-reference/unityengine/time/maximumdeltatime) çox ləng kadr zamanı oyun vaxtının artımını və bir kadrdakı sabit yeniləmə sayını məhdudlaşdırır. Sabit addım divar saatı ilə eyniliyi təmin etmir. | Nəzarət və ümumi vaxt bir simulyasiya saatından oxunsun. Real keçən vaxt ayrıca saxlanılsın. Eyni oyun anlarında verilmiş əmrlər, fasilə, uzun kadr və 330–360 s bərabərliyi razılaşdırılmış sırada təkrar edilsin. |
| 59, 215, 218 · GD | [İstinad edilmiş 6.7.0 kitabxanası](https://docs.unity3d.com/Packages/com.unity.netcode@6.7/manual/index.html) mövcuddur. [Unity 6.7 keçid bələdçisi](https://docs.unity.com/en-us/engine/6000.7/manual/upgrade-guides/upgrade-guide-unity67) GameObjects 3.0.0 üçün Entities 7.0.0 asılılığını göstərir. Cari 6000.7 səhifələri [GameObjects 3.3.1](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-safe/com-unity-netcode-gameobjects) və [Unity Netcode 7.3.0](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-safe/com-unity-netcode) buraxılışlarını sadalayır. | Şəbəkə mərhələsində proqramlaşdırma üsulu ilə paket asılılığını ayırın. Eyni asılılığın olması iki idarəçi işləməsi demək deyil. Faktiki kilid faylı, uyğun sənəd və hər əsgər üçün bir səlahiyyətli idarəçi yoxlanılsın. Lokal prototipə indi əlavə etməyin. |

**Daha ucuz iki yoxlama.** İlk keçiddə material hazırlığından şübhələnəndə [Unity qrafik ayarlarında](https://docs.unity.com/en-us/engine/6000.7/manual/unity-editor/editor-settings-reference/comp-manager-group/class-graphics-settings) göstərilən qrafik vəziyyətlərini əvvəlcədən hazırlama üsulunu bir dəfə aktiv, bir dəfə sönülü müqayisə edin. İlk açılış vaxtı və yaddaş da nəzərə alınsın. Çoxlu əsgər tıxacında əvvəl yol sorğularını bölük üzrə bölün. Çoxaxınlı hesaba və bütün layihənin məlumat quruluşunu dəyişməyə yalnız həmin hissənin hələ əsas vaxtı tutduğu sübut olunsa keçin.

### A.5. Müqavilə, qiymət və miqrasiya xərci

- **GD 253–273.** [Epic müqaviləsi, Royalty Addendum §§2–4](https://www.unrealengine.com/eula/unreal) standart 5%, uyğun buraxılış üçün 3,5%, ömürlük ilk 1 milyon ABŞ dolları, 10 000 dollardan aşağı rüblər və buraxılış forması hissələrini təsdiqləyir. Verilən şərtlərdə 100 000 və 300 000 üçün sıfır, 1 500 000 üçün 500 000 × 0,05 = 25 000, bütün uyğun hissə azaldılmış dərəcə ilə gedərsə 17 500 doğrudur.
- **Unity.** [Editor Software Terms §1.1](https://unity.com/legal/editor-terms-of-service/software) müqavilə göstəricisinin son 12 ayda 200 000 dolları aşmaması şərtini qoyur. 25 milyon dollar və yuxarıda Enterprise göstərilir. [Pro səhifəsi](https://unity.com/products/unity-pro) sərhəddə müxtəlif ifadələr işlədir. Səhifənin bir hissəsi 200 000 və yuxarı, sual-cavab hissəsi 200 000-dən yuxarı deyir. [Müqavilə mətni](https://unity.com/legal/editor-terms-of-service/software) əsas götürülməlidir. [İllik başlanğıc qiyməti](https://unity.com/products) ilə 2 310 × 4 = 9 240, aylıq ödənişli illik müqavilədə 210 × 12 = 2 520, dörd istifadəçi üçün 10 080 dollar alınır. Dörd agent dörd ödənişli istifadəçi demək deyil. [Avtomatlaşdırılmış giriş](https://unity.com/legal/terms-of-service) və Build Server §2.5 ayrıca yoxlanmalıdır.
- **Godot və mənbə saxlama.** [MIT](https://godotengine.org/license/) mühərrik üzrə gəlir haqqı yaratmır. GD 309-da [100 MiB adi Git həddi](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github), [Free hesabında 2 GB LFS faylı](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage) və [10 GiB saxlanma, 10 GiB ötürmə](https://docs.github.com/en/billing/concepts/product-billing/git-lfs) rəqəmləri uyğun gəlir. Fərqli 1 GiB-lıq altı tam nüsxə təxminən 6 GiB saxlanma tələb edir. Planın cari qalıqları yoxlanmayıb.
- **Əsas çatışmazlıq.** İllik abunə ilə məhsulun ömürlük gəlirindən pay eyni dövrün tam maya dəyəri sayılmır. GD istisnaları açıqlayır, amma 3 illik əmək, modelin təkrar işlənməsi, alət, server, texniki dəstək və yenidən sınaq xərci verilmir. Bu məlumatlar məlum olmadan bahalı mühərrik dəyişməsini «lisenziya qənaəti» ilə əsaslandırmaq olmaz.

**Mühərrik dəyişdirmə riski** ilk maketdə aşağı, çox sayda xüsusi material, naviqasiya quruluşu və animasiya əlaqəsi yaradıldıqdan sonra yüksəkdir. Mənbə modelləri, metr etalonu, kliplər, silahın təmas anları, əmrlər, ssenari məlumatı və gözlənilən hadisə qeydləri daşına bilən formada saxlanılsın. C# modulları redaktordan ayrı yoxlanıla bilər. UE-yə keçəndə bu modulların avtomatik eyni işləməsi gözlənilmir. URP materialları, animator qrafı, fizika və kamera əlaqələri ayrıca yenidən qurulacaq. İlk alternativ sınaq üçün yalnız bir süvari, bir oxçu, bir tağ və eyni marşrut kifayətdir. Əsas mühərrik razılaşılmış şərti eyni iş saatı daxilində ödəməzsə və alternativdə nəticə təkrarlanarsa, daha geniş köçürmə xərcini hesablayın.

### A.6. İstinad əhatəsi

GD faylında eyni URL-lər təkrarsız, ilk görünmə sırası ilə sayıldıqda **104 ünvan** alınır. İlk ikisi layihə deposu və README-dir. Qalan **102 xarici ünvana** açıq səhifə sorğusu göndərildi və mətn, sənəd və ya paket HTML-i alındı. Xüsusi nümunə siyahısı bu çoxluğun alt hissəsidir. Dinamik paket səhifələrində başlıq, uyğun versiya və görünən mətn yoxlanıb. Bütün sənəd arxivlərinin, əlaqəli videoların və proqram paketlərinin tam auditi aparılmayıb.

| Nömrələr | Açılan nümunələrin mövzusu |
|---|---|
| 5, 10, 15, 20, 25 | Godot arxivi, Lumen, Godot tekstura axını, animasiya vaxt büdcəsi, Entities Graphics |
| 30, 35, 40, 45, 50 | DOTS nümunələri, BoneAttachment3D, skeletə uyğunlaşdırma, Cinemachine, CalculatePath |
| 55, 60, 65, 70, 75 | World Partition naviqasiyası, Replication Graph, FBX 2020.2, Meshy formatları, Unity müqaviləsi |
| 80, 85, 90, 95, 100, 104 | Fab, UE avtomatik sınaqları, Unity Test Framework, TSCN, Git LFS, Godot Profiler |

**Yekun.** GD 415–419-un ən güclü təklifi kiçik atlı keçid sınağıdır. Unity 6.7 LTS və URP bu sınaq üçün əsaslı ilk seçimdir. 80,2 bal texniki üstünlüyün müstəqil ölçüsü deyil. 48 nəfərlik səhnəyə qədər paket versiyaları, saat, idarəçi və təmas ardıcıllığı sabitləşdirilməli, cihaz və vizual fərqlər eyni vəziyyətdə ölçülməlidir.

<a id="elave-b"></a>

## Əlavə B. World & Graphics üzrə dəlillər və yenidən hesablamalar

**Baxılmış sənəd** — `World_Graphics_Report.md`, sətir 1–623. Buradakı sətirlər həmin nüsxəyə aiddir. Tətbiqə daxil olmadan açıq sənədlərə və kataloqlara baxılıb. Model, məlumat paketi və şəxsi hesab yoxlanmayıb. Heç bir kadr vaxtı, aparat temperaturu, həqiqi küçə eni, istehsal müddəti və oyunçu reaksiyası ölçülməyib.

### B.1. Bakı planı hansı həddə etibarlıdır?

| Hesabatdakı yer | Mənbənin dəstəklədiyi hissə | Məhdudiyyət və qəbul üçün düzəliş |
|---|---|---|
| §1, sət. 26–40 | [Geofabrik](https://download.geofabrik.de/asia/azerbaijan/index.html) Azərbaycan üçün PBF və GeoPackage verir. [EPSG:32639](https://epsg.io/32639) 48°–54° şərq uzunluğunda, şimal yarımkürəsində üfüqi metr koordinatlarına uyğundur. √(20² + 5²) = 20,6155 m. | Üfüqi çevirmə hündürlüyün istinad səviyyəsini həll etmir. Ayrı şərq, şimal və yuxarı istiqamət yoxlaması olsun. Blender və mühərrikdə ayrı-ayrılıqda 1 m etalon, sağ və sol nişanı, hündürlük fərqi və başlanğıca geri çevirmə saxlanılsın. Tarixi xəritə üçün [QGIS-in cari bölməsi](https://docs.qgis.org/3.44/en/docs/user_manual/managing_data_source/georeferencer.html) üzrə dayaq və ondan müstəqil nəzarət nöqtələri ayrılsın. |
| §1–2, sət. 28, 35, 46–53 | 300 × 300 m sahə 9 ha, hər tərəfdən 100 m fonla 500 × 500 m sahə 25 ha edir. [Overture](https://docs.overturemaps.org/guides/buildings/) OSM daxil olmaqla müxtəlif mənbələri birləşdirir. [BlenderGIS](https://github.com/domlysz/BlenderGIS/wiki/Shapefile-import) daxili boşluqların məhdudiyyətini göstərir. | 16 ha əlavə fon ilk nümunədə yalnız uzaq həcm kimi qalsın. Overture və OSM konturlarını iki müstəqil ölçmə saymayın. Hər obyekt üçün faktiki təchizatçı, tarix, hündürlük mənbəyi, daxili həyət və tağ boşluğu qeyd olunsun. Alınmayan keyfiyyət göstəricisi «naməlum» qalsın. |
| §3, sət. 66–75 | [Copernicus](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) 2023_1-də Azərbaycan üçün GLO-30-u açıq əhatədə göstərir. Bu, tikililəri də əks etdirən səth modelidir. Onun EGM2008 hündürlüyü ilə [SRTM-in EGM96 səviyyəsi](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-digital-elevation-shuttle-radar-topography-mission-srtm-1) fərqlidir. [Sentinel-2 L2A](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/S2L2A.html) görünən işıq kanallarını 10 m ayırdetmə ilə verir. | 300 / 30 ≈ 10 və 300 / 10 = 30 sadələşdirilmiş təxmindir. Bir bucaq saniyəsinin metrlə ölçüsü enlikdən və istiqamətdən asılıdır. Nə bu hesab, nə də daha sıx şəbəkəyə çevirmə giriş eni və pillə hündürlüyünü vermir. Lokal ölçü çatmırsa bədii maket saxlanılsın. |
| §4, sət. 79–89 | [UNESCO](https://whc.unesco.org/en/list/958/) divarların mühüm hissəsini XII əsrə aid edir. [Qoruğun qısa arayışı](https://icherisheher.gov.az/monuments/show/qala-divarlari) yanaşı qapıları XIX əsrin ortalarına, [elmi toplunun 129–130-cu səhifələri](https://icherisheher.gov.az/uploads/literature/pdf/icerisehertarixde_tarix-iceriseherde1544605536.pdf#page=130) isə Duma qərarını 1886-ya, istifadəyə verilməni 1887-yə bağlayır. | Bu fərq WG-də dürüst qeyd edilib. İki mətn eyni quruma bağlıdır. Dumanın ilkin sənədi oxunmayıb. «Divarın dövrü», «paralel iki müdafiə xətti» və «bir divarda qoşa tağ» ayrı anlayışlardır. Hazırkı qoşa quruluşu 1501-ci il üçün və ya Şərur döyüşünün coğrafiyası kimi göstərmək olmaz. |
| §4, sət. 85, 89 | [Qoruğun 2019-cu ildə başlanmış konkret layihəsi](https://icherisheher.gov.az/activity/restorations/parnye-vorota) ilə [qapı və bitişik divar üzrə 2018–2019 işləri](https://president.az/az/articles/view/39361) müxtəlif əhatəlidir. | Hər ikisi sonrakı bərpanı göstərir. Bunlardan dəqiq tağ eni, döngə və bayraq meydanının yeri çıxmır. Qədim tikili, yeni bərpa, müasir fon, oyuna uyğunlaşdırılmış yol ayrıca nişanlansın. |
| §18.3, sət. 584 | 3 × 0,8 + 2 × 0,2 + 2 × 0,15 = 3,10 m. Dörd nəfər üçün 4,10 m. | Şərti 3,20 m keçiddə üç nəfərlik sıraya cəmi 10 sm ehtiyat qalır. Genişliyin aşağı həddi 3,10 m-dən azdırsa və ya gövdələr və yan boşluqlar bunu aşırsa «üç nəfər keçir» qərarı sabit deyil. Ən dar kəsikdə aşağı en həddi ən böyük tələb olunan enlə tutuşdurulsun. Tağın üzəngi, çiyin və baş səviyyəsi, dönüşdə isə gövdənin süpürdüyü sahə ölçülsün. |

**Qərar.** İki marşrutun bədii maketi üçün real şəhər faylları əvəzolunmaz deyil. «Ölçüyə uyğun Bakı» təqdimatı üçün isə məkan üzrə dəlil vacibdir. Məkan sxeminin bir nüsxəsində görünən səth, toqquşma həcmi, piyada və at naviqasiyası, ox xətti və nəzarət sərhədi ayrı qatlarda göstərilsin. Birinin düz görünməsi digərlərini təsdiqləmir.

### B.2. İnsan, at, dövr və mühərrikə ötürmə

- **Geyim və zireh, sət. 142–160.** [Met 04.3.211](https://www.metmuseum.org/art/collection/search/21977) üzərində Sultan Yaqubun adını, təqribən 1478–1490 tarixini və alternativ mənşə aidiyyətini göstərir. [Şahnamə vərəqi](https://www.metmuseum.org/art/collection/search/452185) daha sonrakı bədii təsvir kimi qalmalıdır. [Muzey kataloqu](https://www.azhistorymuseum.gov.az/uploads/books/files/2021/03/azhistorymuseum.gov.az_863_Azrbaycanin_mudafi_silahlari_Defence_w.pdf#page=70) üzrə 3082 nömrəli ayaqlıq 40 sm-dir. 371 nömrəli zireh azərbaycanca 70, ingiliscə 80 sm verilir. Eyni əsərin iki dilini iki dəlil saymayın. Ziddiyyəti ortalamaqla süni 75 sm yaratmayın. İxtisaslı cavab alınana qədər geyimdə bu ölçünü etalon götürməyin.
- **At, sət. 166–185.** [Kənd Təsərrüfatı Nazirliyində](https://agro.gov.az/az/heyvandarliq/atciliq/qarabag-ati) 144–150 sm cidov hündürlüyü, [FAO-nun Karabakh bölməsində](https://www.fao.org/4/ah759e/ah759e13.htm) ayğır və madyan üçün müvafiq 150/146 sm cidov, 147/145 sm çəp uzunluq, 169/164 sm döş çevrəsi verilir. Bu mətnlər müəyyən tarixdə hansı qoşunun həmin cinsi sürdüyünü müəyyən etmir. Cins üçün müasir vizual etalon və kampaniya üçün tarixi aidiyyət ayrı qəbul edilsin.
- **Hərəkət, sət. 193–208.** [Addım](https://horses.extension.org/horse-walk/), [yortma](https://horses.extension.org/horse-trot/), [yüngül çapış](https://horses.extension.org/horse-canter/) və [tam çapış](https://horses.extension.org/horse-gallop/) üçün müvafiq 4, 2, 3, 4 vuruş yanaşması uyğundur. 2,4 m / 0,8 s = 3 m/s orta sürətdir. Ayağın sürüşmədiyini ayrıca yoxlamaq lazımdır. Sabit yer işarəsinə görə təmas boyunca hər dırnağın ən böyük üfüqi və şaquli sapmasını, süvarinin çanağı ilə yəhər, əl ilə cilov arasındakı sapmanı qeyd edin. Düz, maili və dönüşlü yolda eyni klip təkrarlansın.
- **İdarəetmə, sət. 199–208, 562, 617.** At hərəkətinin bir sahibi olsun. Başlanğıc üçün hərəkəti simulyasiya idarə edə, animasiya uyğunlaşa bilər. Süvarinin oturuşu və əlləri yəhər və cilovu izləsin. Oyunçu oxçuya keçəndə atın hərəkət mərhələsi, sürücünün kimliyi və idarəçi dəyişməsi eyni vaxt xəttində qeydə alınsın. Sərkərdənin yıxılması ilə atın və oxçunun taleyi avtomatik birləşməsin.
- **Düzəliş tələb edən məqam, sət. 309, 427, 617.** [glTF](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#materials) üçün AO ayrı bağlananda qırmızı kanalda örtülmə, yaşıl kanalda kobudluq, mavidə metallıq ola bilər. [Unity 6 URP Lit və Complex Lit](https://docs.unity3d.com/6000.0/Documentation/Manual/urp/shaders-in-universalrp-channel-packed-texture.html) birləşdirilmiş teksturada qırmızıda metallıq, yaşılda örtülmə, alfada hamarlıq gözləyir. Standart bu yolu seçəndə uyğun material üçün hamarlığı 1 − kobudluq kimi çevirin. Çevirən idxalçı varsa bunu təkrar etməyin. Qara və ağ yoxlama sahələri, parça, metal və qabarıq mismarı eyni işıqda göstərin. Faktiki formatın BC7/BC5 olub-olmadığını mühərrikdən oxuyun.
- **Skelet, sət. 193, 617.** Sənəddəki iki FBX keçidi Unreal üçündür. Unity seçilərsə [Unity Rig](https://docs.unity3d.com/6000.0/Documentation/Manual/FBXImporter-Rig.html) qaydasına görə uyğun insan üçün Humanoid, at üçün Generic və açıq seçilmiş kök sümüyü ilə təkrar idxal namizədini sınayın. Blender-də işləyən idarəedici sümük mühərrikdə eyni davranışı avtomatik vermir. Metr, oxlar, kök hərəkəti, silah və cilov bağları, animasiya tezliyi, təmas vaxtı, materiallar, fiziki sərhədlər və uzaq modellər eyni nümunə paketində yoxlanılsın. GLB üçün konkret idxalçı və versiya qeyd olunmalıdır.

### B.3. Qrafik yükün müstəqil hesabı

| Sətir | Yenidən hesab | Hökm |
|---|---|---|
| 324, 348–363 | 2 048 / 4 = 512 piksel/m. İnsanlar üçün 2 × 32 + 10 × 14 + 24 × 5 + 12 × 1,5 = 342 min. Atlar üçün 1 × 30 + 4 × 12 + 7 × 4 + 2 × 1,5 = 109 min. | Cəm 451 min üçbucaq düzgündür. Paylanma 48 insan və 14 at edir. Silah, tikili, təkrar kölgə çəkilişləri və material yükü ayrıca qalır. |
| 369–384 | 1 280 × 720 = 921 600, 1 600 × 900 = 1 440 000, 1 920 × 1 080 = 2 073 600 piksel. Sonuncuya nisbətən 44,44% və 69,44%. | Düzdür. 900p üçün hər oxda daxili ölçü əmsalı 0,8333, 720p üçün 0,6667-dir. Piksel faizini ölçü əmsalı kimi daxil etmək səhvdir. |
| 388–396 | Üç xəritənin hərəsində 4 × 4 blok 16 bayt götürüldükdə tam pillələr üzrə dəst təxminən 4, 16, 64 MiB. 48 dəst 192, 768, 3 072 MiB. Altı dəst 24, 96, 384 MiB. | WG-nin yuvarlaq dəyərləri düzgündür. 2K-da 768 − 96 = 672 MiB mümkün qənaətdir. 48 ayrıca geyimin həqiqətən yükləndiyi fərz edilir. |
| 398–410 | 550 + 500 + 350 + 400 + 450 + 550 = 2 800 MiB. 3 000 MiB büdcədə min(2 800, 0,85 × 3 000) = 2 550 MiB. | Toplama düzgündür. Bu anda payların hamısını tam istifadə etmək xəbərdarlıq həddini 250 MiB aşar. Əvvəl xərclərin üst-üstə sayılmasını yoxlayın, sonra fon və sonrakı detalı azaldın. 85% yerli təklifdir. |
| 416–418 | Dörd 15 saniyəlik mərhələ 60 saniyədir. 1 000/30 = 33,333… ms. 1 000/60 = 16,666… ms. | Kadr vaxtının 95-ci faizliyi orta 30 FPS-i təmin etmir. Məsələn, 100 kadrdan 95-i 33 ms, beşi 50 ms olsa, p95 = 33, p99 = 50, orta sürət 100 000 / 3 385 ≈ 29,54 FPS edər. Bu, hesabi əks nümunədir. |

[Microsoft-un BC cədvəli](https://learn.microsoft.com/en-us/windows/win32/direct3d11/texture-block-compression-in-direct3d-11) və [blok sırası hesabına](https://learn.microsoft.com/en-us/windows/win32/direct3ddds/dx-graphics-dds-pguide) görə hər ölçü ən azı bir blok tutur. Təmiz blok yükündə üç xəritənin tam dəsti uyğun olaraq 4, 16, 64 MiB + hər dəstə cəmi 80 baytdır. Tək 4K xəritənin təmiz blokları 22 369 648 bayt edir. İlk QA hesabatındakı [Epic DXT5 cədvəli](https://dev.epicgames.com/documentation/unreal-engine/texture-format-support-and-settings-in-unreal-engine?lang=en-US) 22 369 776 bayt verir. 128 baytlıq fərq adi DDS başlığı ölçüsünə uyğundur. Hər iki hesab 48 üçlü dəst üçün təxminən 3 GiB verir. Bu rəqəmlər sürücünün real yaddaş ayırmasının ölçüsü kimi işlədilməsin.

**Sınaq üsulunda düzəliş.** Sət. 377–382-də ölçü ilə kölgə məsafəsi, tekstura və effektlər yanaşı dəyişir. Hazır profillərin ümumi müqayisəsi üçün bu yararlıdır. Səbəbi tapmaq üçün əvvəl çıxışı və interfeysi 1080p-də saxlayıb yalnız 3D daxili ölçünü dəyişin. Ardınca sabit daxili ölçüdə kölgəni, effekti və səth dəstlərini tək-tək dəyişin. Sət. 598-də 720p interfeys ayrıca çıxış və mətn sınağı kimi aparılsın. İdarə olunan şəxsin dəyişdiyi sınaqda ilk keçidin, isti təkrarların, hər 15 saniyəlik hissənin və tam gedişin nəticələrini ayrıca yazın.

[NVIDIA](https://www.nvidia.com/en-my/geforce/laptops/30-series/) 4 GB və 35–80 W ailə göstəricisini, [Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/hardware-and-software-specifications-for-unreal-engine) redaktor üçün 8 GB və yuxarı tövsiyəni, [DXGI](https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_4/ns-dxgi1_4-dxgi_query_video_memory_info) ayrılan cari büdcə ilə istifadə arasındakı əlaqəni dəstəkləyir. Eyni döyüşdə 14 atın vizual nüsxələri ortaq resurs işlədə bilər. Hər atın mövqeyi, görünməsi, yeriş mərhələsi, sürücüsü və boşaldıqdan sonrakı davranışı yenə ayrıca saxlanmalıdır.

### B.4. Meshy və əvəzedicilərin real xərci

**Sət. 230–253.** [Tarif səhifəsi](https://www.meshy.ai/pricing) müxtəlif valyutalar göstərə bilir. USD üzrə [plan müqayisəsi](https://help.meshy.ai/en/articles/12062933-which-meshy-plan-is-right-for-you-free-vs-pro-vs-premium-vs-ultra), [Starter](https://help.meshy.ai/en/articles/12927561-what-is-the-starter-plan-available-in-some-developing-countries), [Studio](https://help.meshy.ai/en/articles/14317306-understanding-the-meshy-studio-plan) və [AMB-nin 28 dekabr cədvəli](https://www.cbar.az/currency/rates) ilə 1,70 nisbətində hesablama uyğun gəlir.

| Plan | Aylıq kredit | Aylıq siyahı qiymətinin çevrilməsi | Audit qeydi |
|---|---:|---|---|
| Free | 100 | 0 | [Rəsmi Free izahı](https://help.meshy.ai/en/articles/15696428-what-is-included-on-the-free-plan) ayda ən çox 10 teksturasız Meshy 6 Lite endirməsini nəzərdə tutur. Teksturalı Lite, adi 6/7 və Agent nəticələri buraya daxil deyil. |
| Starter | 250 | 10 × 1,70 = 17 AZN | Yalnız bəzi ölkələr, 20 endirmə. Azərbaycanda əlçatanlığı açıq qalır. |
| Pro, Premium, Ultra | 1 000, 3 000, 8 000 | 20, 40, 100 USD → 34, 68, 170 AZN | Satınalma ekranı, vergi, komissiya və müvəqqəti endirimlər yoxlanmayıb. |
| Studio | 5 500-dən | 70 × 1,70 = 119 AZN-dən | Əlavə istifadəçi üçün 10 USD, yəni təqribən 17 AZN. |

Sət. 243-dəki hesab göstəricisi bu auditdə təkrar müşahidə edilməyib. [Əlavə kredit](https://help.meshy.ai/en/articles/9992062-how-do-i-purchase-credits) plan səviyyəsini dəyişmir. [Veb cədvəli](https://docs.meshy.ai/en/webapp/pricing) və [əməliyyat qiymətləri](https://help.meshy.ai/en/articles/10000507-how-many-credits-does-each-generation-task-cost) ilə 6 × 10 = 60, 12 × 20 + 4 × 10 = 280, 12 × 25 + 4 × 10 = 340 kredit düzgündür. 60 kredit nümunəsində yalnız seçilən üç nəticə endirilir. 280 və 340 kreditlik nümunələr hətta 250 kreditlik Starter həddini də keçir. Skelet və hərəkət üçün 0/0 və 5/3 uyğunsuzluğu həqiqidir. [API sənədində](https://docs.meshy.ai/en/api/pricing) Pro və yuxarı şərti ilə yanaşı 3D üçün meshy-7 və meshy-6 variantlarının müvafiq olaraq 31.12.2026 və 28.01.2027 tarixlərində dayandırılması xəbərdarlığı var. Veb interfeysdəki büdcəyə həmin tarixləri avtomatik tətbiq etməyin.

**Sət. 257–259, 288.** [Kommersiya izahı](https://help.meshy.ai/en/articles/16102098-can-i-use-meshy-assets-commercially) Free üçün CC BY 4.0 istinadını, ödənişli planda məxfi iş və qanuni giriş materialı şərtini dəstəkləyir. [Animasiya izahına](https://help.meshy.ai/en/articles/900000394-animation-library-motion-and-ai-identifiers-what-your-license-covers) görə hazır hərəkət kitabxanası və avtomatik skelet üçün Meshy personajı, oyuna daxil etmə və ayrıca paylamama məhdudiyyətləri var. Motion Prime seçilsə Aİ, Böyük Britaniya və Cənubi Koreya üzrə buraxılış riski qalır. Sənədə əlavə edin ki, mənşə identifikatorları qəsdən silinməsin, adi format çevirməsi və orijinal fayl qeyd edilsin. [Ümumi şərtlərin açılan nüsxəsi](https://www.meshy.ai/terms-of-use) son yenilənmə tarixini 1 yanvar 2027 göstərirdi. 29 dekabr 2026 üçün qüvvədə olan müqaviləni bu nüsxə ilə təsdiqləmək mümkün deyil. Kommersiya istifadəsindən əvvəl konkret hesabın qəbul etdiyi redaksiyanı və həmin nəticəyə aid şərtləri saxlayın.

**Sət. 121–129, 214–226, 531–548.** İlkin seçim əl ilə yaradılmış əsas həcmlərdir. [MPFB/MakeHuman](https://static.makehumancommunity.org/about/license.html) əsas bədən üçün CC0 imkanı verir. Kənar geyimi və proqram kodunu ayrıca yoxlayın. [Quaternius insan paketinin](https://quaternius.com/packs/universalbasecharacters.html) pulsuz hissəsini, [CC0 atı](https://poly.pizza/m/qvTrSG9pZF) və [silahları](https://quaternius.com/packs/medievalweapons.html) ölçü, skelet və təmas yoxlaması üçün götürmək olar. Bunların tarixi görünüşü və yaxın kamera keyfiyyəti sübut edilməyib. [RealityScan](https://www.realityscan.com/license?lang=en-US) uyğun gəlir həddində pulsuz olsa da çəkiliş icazəsi və miqyas nəzarəti tələb edir. [TripoSR](https://github.com/VAST-AI-Research/TripoSR) standart halda bir şəkil üçün təxminən 6 GB istəyir. [Tripo Studio şərtləri §5.2.1](https://www.tripo3d.ai/terms) ilə [məhsul izahında](https://www.tripo3d.ai/product-doc/studio/getting-started/pricing-credits) Free istinadı üzrə fərq qalır. F01–09, B01–52, M01–06 birlikdə 67 iş qrupudur. Ehtiyat seçimlərini məcburi model sayına çevirmək maya dəyərini şişirdər. 0 AZN və 0 kredit yalnız ilkin əlavə proqram və resurs büdcəsidir. Əmək, təkrar iş və icazələr üçün sərfiyyatı ayrıca qeyd edin.

### B.5. Açıq GitHub üçün fayl üzrə qərar

| Hesabatdakı yer | Yoxlanmış qayda | Konkret paylaşma qərarı |
|---|---|---|
| Sət. 55–60 | [OSMF](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines#Computer_games_and_simulations), [ODbL §§4.3–4.7](https://opendatacommons.org/licenses/odbl/1-0/), [Overture Buildings](https://docs.overturemaps.org/attribution/) | OSM müəllifləri və lisenziya menyuda və ya titrlərdə görünsün. Törəmə baza və ya ondan hazırlanmış məhsul ictimai istifadə edilirsə müvafiq bazanı, yaxud onu bərpa edən dəyişiklikləri, əlavələri və üsulu maşınla oxunan şəkildə təklif edin. Onlayn çıxış pulsuz olmalıdır. Müstəqil oyun koduna avtomatik eyni öhdəlik keçmir. |
| Sət. 60, 66–75 | [OSM şəkil serveri](https://operations.osmfoundation.org/policies/tiles/), [Google Maps Platform](https://cloud.google.com/maps-platform/terms), [GLO-30 lisenziyası, m. 4–6](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf#page=2), [Sentinel](https://ewds.climate.copernicus.eu/licences/ec-sentinel) | Standart OSM serverindən kütləvi şəkil arxivi, Google peykindən çəkilmiş kontur və Elevation API-dən relyef qəbul edilməsin. GLO-30 üçün ilkin və dəyişdirilmiş məhsul bildirişləri, lisenziya və məsuliyyət qeydləri ayrı saxlanılsın. Sentinel törəməsində dəyişiklik və il bildirilsin. |
| Sət. 110–118, 286 | [368 nömrəli qərar §§1.4, 2.2, 3.4](https://frameworks.e-qanun.az/33/c_f_33810.html) və [qanun, m. 20](https://frameworks.e-qanun.az/4/c_f_4167.html) | Qoruqdakı obyektin statusunu, istifadə üsulunu, tətbiq edilən istisnanı və səlahiyyətli qurumu ayrılıqda müəyyən edin. Şəxsi qeyri-kommersiya istisnasını kommersiya oyununa köçürməyin. Qorunan müasir fasadın əsas təsvir obyekti olması və ya kommersiya istifadəsi üzrə məhdudiyyəti öz fotonuz aradan qaldırmır. |
| Sət. 269–284, 290 | [Poly Haven](https://polyhaven.com/license), [ambientCG](https://docs.ambientcg.com/license/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Yoxlanmış CC0 resurs faylını paylaşmaq olar. Saytın təqdimat şəkli və loqosuna eyni hüququ fərz etməyin. CC BY üçün müəllif, mənbə, lisenziya keçidi və faktiki dəyişiklik qeydləri saxlanılsın. |
| Sət. 282–284 | [Adobe](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html), [Adobe icma izahı](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400), [Fab Standard](https://www.fab.com/eula?lang=en) | Mixamo biped üçündür, atın avtomatik skeletinə təminat vermir. Mixamo ilkin FBX-i və Fab Standard ayrıca işlədilə bilən faylları ictimai repoya buraxmayın. Adobe icma cavabı müqavilə ilə eyni hüquqi çəkidə deyil. |
| §12-də çatışmır | [Unity Asset Store, Əlavə 1 §§2.2.1 və 2.2.1.1(g)](https://unity.com/legal/as-terms) | Standart şərtlərlə alınan faylı ayrıca açıq yaymayın. Aydın icazə olmadan AI/ML sisteminə giriş materialı kimi göndərməyin. Bu, Meshy üçün şəkil seçiminə də təsir edir. Məhsula məxsus xüsusi lisenziyanı ayrıca yoxlayın. |

**Qəbul meyarı.** Sət. 290-dakı qeydə dörd ayrıca qərar əlavə edilsin — xam faylı yaymaq, oyunda istifadə, generativ sistemə ötürmək və dəyişdirilmiş nüsxəni paylaşmaq. Hüququ müəyyənləşməyən fayl üçün öz sadə əvəzedicimiz qalsın. Təmiz nüsxənin məhdud paketlərsiz açılması və həmin faylların tarixçədə, Git LFS-də, önizləmələrdə və buraxılış arxivlərində olmaması gələcəkdə ayrıca yoxlanılsın. Burada belə yoxlama keçirilməyib.

### B.6. WG üzrə mənbə yoxlamasının əhatəsi

Sənəddə xarici ünvanlara 131 Markdown keçidi var. Layihə reposuna və README-yə iki keçidi bu siyahıdan çıxarıb qalan ünvanları birinci rastgəlmə ardıcıllığında təkrarsız nömrələdim. Eyni PDF-in iki səhifəsi iki ünvan kimi qalır. 117 ünvana baxış cəhdindən 111-də müvafiq mətn və ya kataloq qeydi əldə edildi. Bu, 111 müstəqil nəşr və ya 111 tam oxunmuş sayt demək deyil. Mənbə üzrə xüsusi hal göstərilməyibsə, səhifə mətni açılıb və sağdakı məsələ üzrə baxılıb. Altı natamam keçidin iddiaları həmin ünvan üzrə təsdiqlənmiş sayılmır.

| Nömrə | WG-də sıra ilə mənbə | Çıxış və yoxlama sərhədi |
|---|---|---|
| 1–10 | Geofabrik, QGIS, GDAL OSM, EPSG 32639, BlenderGIS, Shapefile import, OSM, Overture Buildings, building_part, attribution | Format, alət, proyeksiya, boşluq, mənşə və lisenziya. Məkan faylının özünə baxılmayıb. |
| 11–17 | UNESCO, Qoruq, Simple 3D Buildings, OSMF, ODbL, Tiles, Google Maps Platform | Tarix, etiket, oyun titri, törəmə baza və xidmət məhdudiyyəti. |
| 18–25 | GLO-30, baxış xidməti, USGS, DEM, Sentinel-2, Sentinel şərtləri, Azərkosmos, GLO-30 müqaviləsi | Əhatə, datum, ayırdetmə, açıq təqdimat və yayım şərti. Azərkosmosdan kommersiya təklifi alınmayıb. |
| 26–35 | Qoruq PDF, bərpa, president.az, hamam, Blender Instances, London Xartiyası, QGIS Georeferencer, COLMAP, qərar 368, Qoruq əlaqəsi | 26-da indekslənmiş PDF-də mətn axtarışı, 30 və 31-də yalnız dolayı məlumat, 32-də B.1-də verilən aktual ünvan. Digərlərində abidə, üsul, hüquq və ya qurum. |
| 36–45 | MakeHuman, MPFB, Quaternius insan, Blender çəkilər, Met, muzey s. 70 və 71, Met, Open Access, KTN | 39-da natamam çıxış, 41 və 42-də eyni PDF-də mətn axtarışı. Digərlərində istifadə, predmet, təsvir və ya cins göstəricisi. |
| 46–56 | FAO, Poly Pizza, Quaternius hərəkət, Adobe, Adobe icması, Rigify, addım, yortma, yüngül və tam çapış, Blender lisenziyası | 51 və 56-da yalnız dolayı məlumat. Digərlərində cins, paket, yayım izahı və yerişlər. |
| 57–62 | RealityScan, Meshy, Tripo qiyməti, şərtləri, məhsul sənədi, TripoSR | Uyğunluq, kommersiya, tarif, yerli yaddaş tələbi. |
| 63–73 | Free, fərdi planlar, AMB, Starter, Studio, kredit, API, veb tarif, əməliyyat haqqı, kommersiya, animasiya | Açıq plan, məzənnə, kredit, endirmə və yayım qaydaları. Hesab qalığı yoxlanmayıb. |
| 74–85 | Asphalt 01, Paving Stones 036, Stone Block Wall, Medieval Wood, Wooden Barrels 01, Kloppenheim 03, Poly Haven, ambientCG, CC BY, Fab, CC ailəsi, qanun m. 20 | İlk altıda kataloq qeydi, qalanlarında lisenziya və hüquqi mətn. |
| 86–95 | glTF, Blender ixracı, Medieval Blocks 05, Stone Brick Wall 001, Cobblestone Pavement, Clean Asphalt, Asphalt 02, Brown Leather, Rough Linen, Hessian 230 | 86-da material kanalları, 87-də natamam çıxış, 88–95-də kataloq qeydləri. |
| 96–105 | LightmapGI, Godot kölgə, Epic ekspozisiya, Kloofendal səma, Godot HLOD, optimallaşdırma, Epic animasiya büdcəsi və tekstura axını, NVIDIA, Epic tələbləri | Funksiyaların aid olduğu mühərrik, aparat tövsiyəsi, 99-da kataloq qeydi. Unity-də eyni nəticə fərz edilməyib. |
| 106–117 | Microsoft BC, DXGI, PresentMon, Unity kölgə və LOD, Quaternius silah, sandıq, qapaq, ot, təbiət, Epic statik və skeletli FBX | Blok, yaddaş, ölçü vasitəsi, Unity parametrləri, 111–115-də kataloq qeydləri, 116–117-də Unreal idxalı. |

<a id="elave-c"></a>

## Əlavə C. Tarix hesabatının sübutları və mənbələr arasındakı əlaqələr

### C.1. Yoxlamanın sərhədi

`Azerbaijan_History_Report.md` faylının 1–555-ci sətirləri ardıcıl oxundu. 25-ci sətirdəki xronologiya sayı doğrudur. 49–78-ci sətirlərdə 30, 120–144-də 25, 177–207-də 31 qeyd var. Cəmi **86 sətir** alınır. Bir sətirdə bir neçə hadisə ola bilər. Bu rəqəmdən hazır missiyaların, etibarlı döyüş planlarının və ya müstəqil tarixi faktların sayını çıxarmaq olmaz.

418–555-ci sətirlərdə A qrupunda 32, B-də 30, C-də 34, D-də 25 olmaqla 121 istinad kodu görünür. B09 → A16, B13 → A09-un başqa hissəsi, B17 → A17, B25 → C09, B30 → A26 təkrar istifadələridir. 116 ayrıca mənbə qeydindən A06 iki fəslə bağlandığı üçün **117 bağlantıya** sorğu verildi. Aşağıda mətnin görünməsi ilə konkret iddianın təsdiqi ayrılır. Xarici kitabların hər səhifəsinin oxunduğu iddia edilmir. Hər sətirdəki sıra aralığının hər iki ucu daxildir.

| Girişin nəticəsi | Kodlar | Bağlantı sayı |
|---|---|---:|
| İlkin müraciətdə mətn və ya kataloq məlumatı göründü | A01–A27 (A06 iki fəsil), A29–A32 | 32 |
| Eyni | B01, B03–B08, B10–B12, B14–B16, B19–B21, B23–B24, B26–B29 | 22 |
| Eyni | C01, C03–C09, C11–C19, C21–C23, C29, C31–C34 | 25 |
| Eyni | D01–D13, D15, D19–D20 | 16 |
| İlkin keçid işləmədi, axtarışdan həmin materialın bütöv və ya qismən mətni əldə edildi | [A28](https://link.springer.com/article/10.1007/s12520-022-01555-w), [B02](https://www.trims.edu.az/noduploads/book/quot-azarbaycan-tarixi-quot-fanni-uzra-10-cu-sinif-ucun-darslik.pdf#page=130), [B18](https://azhistorymuseum.gov.az/uploads/books/files/2021/03/azhistorymuseum.gov.az_387_Az_bayraqlari_kataloq_son.pdf#page=7), [B22](https://www.trims.edu.az/noduploads/book/quot-azarbaycan-tarixi-quot-fanni-uzra-9-cu-sinif-ucun-darslik-1597478239-368-backup.pdf#page=20), [C02](https://encyclopedia.1914-1918-online.net/wp-content/uploads/2023/01/ams/958984/pdf/1914-1918-Online-baku_battle_of-2020-10-15.pdf#page=3), [C10](https://files.preslib.az/projects/shusha/az/d2.pdf#page=120), [C25](https://digitallibrary.un.org/record/165604/files/S_RES_822%281993%29-EN.pdf) | 7 |
| Şəkilli PDF-dən seçilmiş səhifələr oxundu | [C20](https://www.hrw.org/reports/1992%20Bloodshed%20in%20Cauc%20-%20Escalation%20in%20NK_1.pdf), o cümlədən çap səh. 22 və 24. Səh. 29 eyni qurumdakı paralel nüsxədən yoxlandı | 1 |
| Başqa rəsmi nüsxədən yoxlandı | [C30](https://peacemaker.un.org/sites/default/files/document/files/2022/08/sgreportstrenghteningtheroleofmediationa66811.pdf#page=94), [BMT A/66/811](https://digitallibrary.un.org/record/732148/files/A_66_811-EN.pdf) | 1 |
| Axtarış indeksi və ya kataloq səviyyəsində qaldı | [C24](https://digitallibrary.un.org/record/147688?ln=en), [C26](https://digitallibrary.un.org/record/170257?ln=en&v=pdf), [C27](https://digitallibrary.un.org/record/174420?ln=en&v=pdf), [C28](https://digitallibrary.un.org/record/176731/files/S_RES_884%281993%29-EN.pdf), [D14](https://www.loc.gov/item/86693229/) | 5 |
| UNESCO səhifəsində giriş yoxlaması çıxdı, rəsmi indeksdə başlıq və mövzu izlənildi | [D16](https://ich.unesco.org/en/RL/kelaghayi-the-traditional-art-and-symbolism-of-womens-silk-headscarves-00669), [D17](https://ich.unesco.org/en/RL/traditional-art-of-azerbaijani-carpet-weaving-in-the-republic-of-azerbaijan-00389), [D18](https://ich.unesco.org/en/RL/copper-craftsmanship-of-lahij-00675), [D21](https://ich.unesco.org/en/RL/art-of-azerbaijani-ashiq-00253), [D22](https://ich.unesco.org/en/RL/azerbaijani-mugham-00039?RL=00039), [D23](https://ich.unesco.org/en/USL/chovqan-a-traditional-karabakh-horse-riding-game-in-the-republic-of-azerbaijan-00905?USL=00905), [D24](https://ich.unesco.org/en/news/21-march-the-international-day-of-nowruz-13299), [D25](https://ich.unesco.org/en/RL/dolma-making-and-sharing-tradition-a-marker-of-cultural-identity-01188?RL=01188) | 8 |

Yekun bölgü 95 + 7 + 1 + 1 + 5 + 8 = 117-dir. Yoxlama zamanı saxta biblioqrafik qeyd olduğuna dair əsas tapmadım. Son iki sıradakı 13 ilkin keçid üçün bütün cümlələr, şəkil altı yazılar və istifadə şərtləri təsdiqlənməyib. Bununla belə, C26–C28-in mətnləri Refworld-da, C24-ün qərarı və tarixi BMT-nin Azərbaycan nümayəndəliyinin səhifəsində ayrıca yoxlandı. Alternativ keçidlər C.6-da verilir. Qalan doqquz sənəddə kataloq göstəricisinin sərhədi xüsusilə vacibdir. Məsələn, UNESCO siyahısında çövkənin olması XVI əsr süvarisinin konkret at cinsini, yəhərini və hərəkətlərini təsdiqləmir.

**İzlənmə səhvi.** Sətir 523-də C30 üçün 94-cü səhifəyə keçid verilir. Açılan paralel BMT nüsxəsində 12 may 1994 və 4 fevral 1995 məlumatı çap səh. 97-də, “Russian Federation” bölməsinin birinci bəndindədir. Sənədi təqdim edən BMT-dir, həmin hissənin müəllifi Rusiya Federasiyasıdır. Hər iki sənədin səhifələnməsinin eyniliyi təsdiqlənmir. Yeni istinadda sənədin şifrəsi, təqdim edən dövlət, bölmə və çap səhifəsi birlikdə verilsin. Eyni qayda B02-də də tətbiq olunsun. PDF-dəki 130 göstəricisi ilə səhifə üzərindəki 127 nömrəsi fərqlənir.

### C.2. İki keçid hansı hallarda bir sübut sayılır?

| Sətir və material | Müstəqillik yoxlaması | Redaktorun istifadə qaydası |
|---|---|---|
| 54, 82, 96–97, [A04](https://www.iranicaonline.org/articles/albania-iranian-aran-arm/), [A05](https://beta.perseus.tufts.edu/urn:cts:greekLit:tlg0099.tlg001.perseus-eng3/section:11.4.5/), [A06](https://lexundria.com/plut_pomp/34/prr) və [A06b](https://lexundria.com/plut_pomp/35/prr) | A04 Pompeyin yürüşü üçün birbaşa Plutarxa və Dion Kassiyə, hərbi imkanlar üçün Strabona istinad edir. A06-nın iki fəsli eyni əsərdir. | Antik müəllifi və onu şərh edən ensiklopediyanı iki şahid saymayın. |
| 58–60, [A10](https://www.iranicaonline.org/articles/babak-korrami/), [A11](https://www.iranicaonline.org/articles/badd/) | Babək və Bəzz məqalələri eyni müəllifin, Q. H. Yusofinin işidir. | Eyni yürüşün ikinci təsdiqi üçün ayrıca ilkin salnamə və onun nəşri tələb olunur. |
| 65, [A15](https://www.iranicaonline.org/articles/shaddadids/shaddadids-i-the-shaddadids-of-dvin-and-ganja/), [A16](https://www.iranicaonline.org/articles/servansahs/) | Rus basqınları üçün hər iki yol Minorskinin araşdırmasına gedib çıxır. Bir neçə basqın və Beyləqanla bağlı fərqli təfərrüatlar var. | 1030-cu ildə Bakı yaxınlığındakı qarşılaşma ilə sonrakı basqınların tarix və iştirakçılarını qarışdırmayın. |
| 76–78, [A23](https://islamansiklopedisi.org.tr/karakoyunlular), [A24](https://islamansiklopedisi.org.tr/akkoyunlular), [A25](https://islamansiklopedisi.org.tr/otlukbeli-savasi) | Qaraqoyunlu və Ağqoyunlu məqalələrini Faruk Sümer yazıb. Otluqbeli üzrə ayrıca məqalənin əhatəsi daha dardır. | Hər fakt üçün müəllif və ilkin istinad əsasında müstəqillik qiymətləndirilsin. |
| 110–122, [B03](https://www.iranicaonline.org/articles/esmail-i-safawi/esmail-i-safawi-i-biography/), [B04](https://www.iranicaonline.org/articles/safavids/safavid-dynasty-i-background-and-political-history/), [B06](https://www.iranicaonline.org/articles/army-iii/) | Fərqli müəlliflər eyni ensiklopediyada yazır. İsmayılın bioqrafiyası və ordu tarixi Ərzincan toplanışına qayıdır. | Hadisənin yeri və nəticəsi üçün uyğunlaşma var. Dəqiq say üçün ilkin mətnlər üzrə ayrılıq göstərilməlidir. |
| 156–162, [A26](https://resources.metmuseum.org/resources/metpublications/pdf/Two_Aspects_of_Islamic_Arms_and_Armor_The_Metropolitan_Museum_Journal_v_18_1983.pdf#page=3), [A27](https://www.metmuseum.org/art/collection/search/24813) | B30 elə A26-dır. A27-dəki dəbilqənin mənşəyi müqayisə yolu ilə ehtimal olunur. | Üç kodu üç imzalı, müstəqil tarixlənmiş Şirvan dəbilqəsi saymaq olmaz. |
| 229–254, [C15](https://www.hrw.org/reports/pdfs/u/ussr/ussr915.pdf), [C20](https://www.hrw.org/reports/1992%20Bloodshed%20in%20Cauc%20-%20Escalation%20in%20NK_1.pdf), [C21](https://www.hrw.org/reports/AZER%20Conflict%20in%20N-K%20Dec94.pdf), [C22](https://www.hrw.org/news/1997/03/23/response-armenian-government-letter-town-khojaly-nagorno-karabakh) | Helsinki Watch və HRW nəşrlərinin tədqiqat xətti qismən ortaqdır. 1997-ci il məktubu əvvəlki araşdırmanı şərh edir. C15-də Memorialın da rolu var. | Məktubu yeni şahid ifadəsi saymayın. Hesabatlar arasında eyni müsahibənin təkrarını ayrıca işarələyin. |
| 240, [C16](https://republic.preslib.az/az_f1.html), [C17](https://www.preslib.az/az/historical/page/diaxbwg) | Hər iki mətn Prezident Kitabxanasının nəşridir. Ölənlərin sayındakı fərq saxlanılır. | Eyni qurumun iki səhifəsi üçün səs çoxluğu üsulu tətbiq oluna bilməz. |
| 252, 282–340, [A20](https://whc.unesco.org/en/list/958/), [D09](https://whc.unesco.org/en/list/958/maps/), C25–C28 | İçərişəhər xəritəsi eyni UNESCO qeydinin hissəsidir. Dörd qətnamə ayrıca hüquqi aktdır və eyni diplomatik prosesə aiddir. | Abidənin müasir sərhədini tarixi şəhər planı, qətnamənin qəbul gününü cəbhədə baş verən hadisənin günü kimi götürməyin. |

**Qəbul meyarı.** Tarix müəllifi hər mübahisəli iddia üçün əsər, müəllif, nəşr, səhifə və ya vərəq, ilkin sənəd, mənbələr arasındakı asılılıq, zidd variant və ekranda işlənə biləcək ifadəni qeyd etməlidir. Yeganə mənbə qalırsa, onun adı mətnlə yanaşı göstərilməli və ya detal səhnədən çıxarılmalıdır. Yeni cədvəldə birbaşa müşahidə, başqa şəxsdən eşidilən məlumat, sonrakı tədqiqat və müəllifin bədii seçimi ayrı sahələr olmalıdır.

### C.3. Dövlətlər, hökmdarlar, döyüşlər və ərazilər

| Sətir | Qarşılaşdırılmış dəlil | Qərar və düzəliş |
|---|---|---|
| 39–54 | [A01](https://whc.unesco.org/en/list/1076/) Qobustanın qaya təsvirlərini, [A02](https://www.iranicaonline.org/articles/mannea/) Mannaya erkən yürüşlərin e.ə. 843 və 827 tarixləndirilməsini, [A03](https://www.iranicaonline.org/articles/atropates-aturpat-lit/) Atropatın e.ə. 331-ci ildə rolunu dəstəkləyir. [A29](https://www.metmuseum.org/essays/hasanlu-in-the-iron-age) Həsənlu kontekstini verir. | Qobustan təsvirlərini bir ordunun təlim kitabı kimi çəkmək olmaz. Atropatın Qavqamelada komandanlığı ilə sonrakı siyasi hakimiyyəti ayrı dövrlərdir. Həsənlunun dağıdılması konkret hücumçunu avtomatik müəyyənləşdirmir. |
| 54, 82, 96–97, 264 | Strabon XI.4.5-də 60 min piyada və 22 min süvari səfərbərlik imkanından, Plutarxın 35-ci fəslində 60 min piyada və 12 min süvaridən danışılır. A04 Alazan, Plutarx Abas adını verir. | 82 minlə 72 minin ortasını götürmək metodoloji səhvdir. Mətnlər eyni ölçünü vermir. Xəritədə keçid nöqtəsi və ekrandakı nisbət təxmini göstərilsin. |
| 55–64 | [A09](https://files.preslib.az/projects/azerbaijan/gl6.pdf#page=17) Cavanşir üçün 667-ni verir. A10–A11-də 829-cu il pusqusu və 837-ci ildə Bəzzin alınması fərqlidir. [A13](https://islamansiklopedisi.org.tr/sacogullari) Marağanın 893-də idarə mərkəzinə çevrilməsini dəstəkləyir. [A14](https://www.iranicaonline.org/articles/mosaferids/), [A19](https://www.iranicaonline.org/articles/rawwadids/), [A30](https://www.iranicaonline.org/articles/ardabil/ardabil-i-history-of-ardabil/) erkən hakimiyyət keçidlərini müxtəlif coğrafi miqyasda təqdim edir. | Bir mərkəzin alınmasını bütün ərazidə idarənin dərhal dəyişməsi kimi rəngləməyin. 667-ni yerli mənbənin tarixi kimi saxlamaq düzgündür. |
| 65–75, 400 | [A18](https://www.iranicaonline.org/articles/atabakan-e-adarbayjan/) təqribən 1135–1136-dan regional hakimiyyəti, [A32](https://islamansiklopedisi.org.tr/ildenizliler) 1148 valilik təyinatını əsas götürür. [A17](https://www.iranicaonline.org/articles/ganja/) Gəncədə 1221-ci ildə ödəniş, 1225-ci ildə Xarəzm hakimiyyəti, 1231-ci ildə üsyan və 1235-ci ildə dağıntı mərhələlərini ayırır. | Mövcud ehtiyatlı ifadəni saxlayın. Sülalənin əsasının qoyulması üçün bir rəqəm tələb edən interfeys əvəzinə meyarı da göstərən tarix sətri istifadə edin. |
| 76–78 | [A22](https://islamansiklopedisi.org.tr/celayirliler) və A23 1410-cu il Təbriz qarşılaşmasını, A23–A24 1467-ci il Cahanşahın ölümünü, A25 1473-cü il Otluqbeli hadisəsini dəstəkləyir. | Üç döyüşü bir heyət siyahısı ilə qurmaq olmaz. Odlu silahların rolu hər bir döyüş üçün yenidən təsdiqlənməlidir. |
| 120–126, 162, 364 | [B01](https://bakucity.preslib.az/az/page/CSV4kxjFQJ) və A16 üzrə Fərrux Yasarın məğlubiyyəti 1500, Şirvanın vilayətə çevrilməsi 1538-dir. A26 ilə yanaşı **A27-də də** hökmdarın hakimiyyət sonu 1501 kimi göstərilir. | Sətir 162-də fərqli tarix verən mənbələrə A27-ni də əlavə edin. Muzeyin əşya təsvirini sülalə xronologiyasına üstün tutmaq üçün əsas yoxdur. 1500 və 1538 ayrı hadisələr kimi qalsın. |
| 123, 148–162 | [B05](https://www.iranicaonline.org/articles/calderan-battle/) və [B28](https://islamansiklopedisi.org.tr/caldiran-savasi) 23 avqust 1514-ü dəstəkləyir, [B27](https://www.iranicaonline.org/articles/ottoman-persian-relations-i-under-sultan-selim-i-and-shah-esmail-i/)-də 3 avqust variantı var. | Hesabatın 23 avqust seçimi əsaslıdır. Alternativ oxunuşu və rədd səbəbini mənbə kartında saxlayın. |
| 127–130 | [B29](https://www.iranicaonline.org/articles/armenians-of-modern-iran/) Culfadan köçürülmə və Yeni Culfanın ticarət rolunu dəstəkləyir. **B01 26 iyun 1723, [B10](https://bakucity.preslib.az/az/page/jOX3WUqYLB) iyulun sonunu verir.** [B11](https://www.iranicaonline.org/articles/russia-i-relations/) ayı ayrıca təsdiqləmir. [Rusiya arxiv bələdçisinin axtarışda görünən hissəsi](https://guides.rusarchives.ru/terms/145/13683/3-persidskiy-pohod-1722-1723-gg) iyundakı yola düşmə ilə iyulun sonundakı alınmanı ayırır. | 129-cu sətirdə iyul daha güclü variantdır. Qüsur ziddiyyətin 9-cu bölmədən kənarda qalmasıdır. Gəminin çıxışı, atəşin başlanması və təslim ayrıca tarixlənsin. Dəqiq gün üçün yürüş jurnalı tələb olunur. |
| 131–139, 387–403 | [B14](https://files.preslib.az/projects/shusha/az/a2.pdf#page=3), [D19](https://georgianencyclopedia.ge/en/form_eng/360) və [B15](https://www.iranicaonline.org/articles/aga-mohammad-khan/) arasında yürüşün tarixində fərq qalır. [D20](https://www.preslib.az/az/historical/page/oupjkav) Gəncəyə 2-dən 3-nə keçən gecə hücumu, [B19](https://www.iranicaonline.org/articles/golestan-treaty/) 15 yanvarı verir. [B20](https://compass.historyrussia.org/doc/1381) Türkmənçay sənədini 10/22 fevral 1828-ə aid edir. | Şuşanın 1795-ci il müdafiəsi ilə 1797-ci il alınmasını ayırın. Gəncədə 12 günlük fərq təqvimlə uyğun gəlir, 2 və 3 fərqi əməliyyatın mərhələsi də ola bilər. B11-dəki 1826 yazılışını müqavilə tarixinə köçürməyin. |
| 140–144, 177–184, 211–219 | [B23](https://www.iranicaonline.org/articles/baku-pers/baku-ii-history-in-the-19-20th-centuries/) və [B24](https://www.iranicaonline.org/articles/sattar-khan-one-of-the-most-popular-heroes-from-tabriz-who-defended-the-town-during-the-lesser-autocracy-in-1908-09/) Bakı fəhlə hərəkatı ilə Təbrizdəki Məşrutə hərəkatını ayırmağa imkan verir. [C01](https://axc.preslib.az/az/page/iKYoaVNIsO), [C04](https://axc.preslib.az/az/page/bDQCXgE78T) üzrə Milli Şuranın sədri olmaq iclasda iştirak sübutu sayılmır. [C03](https://axc.preslib.az/az/page/4QtMe3OaiU), [C05](https://axc.preslib.az/az/page/xMIJ390wRH) üzrə komandanlıq mərhələdən asılıdır. | 1918-ci ilin mart və sentyabr mülki zorakılıqları ayrıca mənbə və şahid konteksti ilə verilsin. Bir icmaya kollektiv məsuliyyət yüklənməsin. Bakı hökumətinin şəhərə köçü 15 sentyabr döyüşü ilə birləşdirilməsin. |
| 185–190, 223–227 | [C12](https://science.gov.az/az/news/open/13264) Hüseyn Cavid, [C13](https://www.preslib.az/az/historical/page/ykwqfnc) arxa cəbhə, [C33](https://www.iranicaonline.org/articles/azerbaijan-v/) İran Azərbaycanındakı Milli Hökumət, [C34](https://www.preslib.az/az/historical/page/wMsqZ2z) Neft Daşları üzrə ayrı sübutlar verir. | Sovet Azərbaycanı ilə İran Azərbaycanının inzibati hüdudları fərqlənsin. Bakı neftinin strateji rolu şəhərdə quru döyüşü səhnəsi üçün yetərli əsas vermir. |
| 196–207 | [C19](https://republic.preslib.az/az_d4-12.html) 1991-ci il hüquqi sənədi, C24 BMT-yə qəbul, [C31](https://files.preslib.az/projects/centurycontract/gl1.pdf#page=1) 1994-cü il müqaviləsi, [C32](https://president.az/az/pages/view/azerbaijan/constitution/) 12 noyabr 1995 referendumunu izləməyə imkan verir. | 1991-ci ildə bəyannamə, Konstitusiya Aktı və referendumun tarixləri saxlanılsın. 1995 səhnəsində sonrakı dəyişiklikləri də özündə saxlayan bugünkü Konstitusiya mətnini o günün tam faksimilesi kimi göstərməyin. |

### C.4. Şərur üçün mümkün olan ən dar tarixi iddia

Sətirlər 110–112, 122, 148, 267, 348, 356–360, 394, 401 və 409–413 birlikdə qiymətləndirildi. **Şərur 1501 ilk tarixi döyüş üçün əsaslandırılmış namizəddir.** Namizədin əsas üstünlüyü şəhər, mühasirə və odlu silah istehsalına başlamadan komandanlıqla bir döyüşçünün görmə imkanları arasındakı fərqi göstərməkdir. Əsas çatışmazlıq süvari oxçunun funksional hazırlığından asılılıqdır.

1. **Hadisə və nəticə.** B04 Araz vadisini, Əlvənd Mirzənin Ağqoyunlu qoşunlarının məğlubiyyətini və İsmayılın sonradan Təbrizdə şah elan edilməsini dəstəkləyir. [K. Ghereghlou, JAOS, səh. 827, qeydlər 134–135](https://lockwoodonlinejournals.com/index.php/jaos/article/download/1141/941#page=23) Həyati Təbrizinin salnaməsi vasitəsilə Şərur, Əlvəndin məğlubiyyəti və Təbriz ardıcıllığını əlavə olaraq dəstəkləyir. Orada 22 dekabr 1501 **taxta çıxma** barədə xüsusi rəvayətə aiddir. Onu döyüşün dəqiq tarixi kimi götürməyin. Salnamənin əlyazması bu auditdə birbaşa oxunmayıb.
2. **Say.** B03-də 7 min nəfər 1500-cü il Ərzincan toplanışıdır. Məqalə həmin hissə üçün London Or. 3248, vərəq 53b-yə, Şərur üçün isə 59a–b-yə və Həsən Rumluya istinad edir. B06-da Ərzincanla yanaşı 1500-cü ilin Şirvan döyüşü üçün də 7 min keçir. B03-ün Əlvəndin dörd dəfədən artıq say üstünlüyü haqqındakı ifadəsindən 28 minlik dəqiq ordu hesabı alınmır. [Kaveh Farrokh, *Iran at War*, PDF səh. 15](https://api.pageplace.de/preview/DT0400.9781780962405_A23433149/preview-9781780962405_A23433149.pdf#page=15) Şərurda birbaşa 7 min və iyul və ya avqust variantını da verir. Belə iddia mövcuddur. Onun ilkin sayımdan gəldiyi və Ərzincan rəvayətindən müstəqil olduğu təsdiqlənməyib. Oyunda ümumi orduların sayını açıq saxlayın.
3. **Rollar.** B06-nın 1501–1576 bölməsi süvarilərdə yay, nizə və qılıncı əsaslandırır. Bununla həmin gün ayrıca oxçu bölüyünün yeri, ox sayı, atın cinsi, şəxs adı və əmrin sözləri müəyyənləşmir. Əlvənd ordusunun eyni avadanlıq və eyni idarəetmə qaydası ilə işlədiyi də çıxmır. Hər iki tərəf üçün ayrıca avadanlıq kartı lazımdır.
4. **Keçid şərti.** Piyada oxçunun işləməsi atlı oxçunu təsdiqləmir. Bədii meydanda yeriyən və çaparaq dönən atın üzərində sağa və sola nişanalma, yayın buraxılması, hərəkətdə oxun çıxış nöqtəsi, yəhər və gövdənin kəsişməsi, at və minici yaralanması, sərkərdəyə qayıdışda son əmrin davamı ayrıca sınaqdan keçməlidir. Bu işlərin heç biri burada icra olunmayıb. Həmin imkanlar hazır deyilsə, sərkərdə–piyada keçidi bədii sınaq kimi qalsın.
5. **Fakt və oyun.** 30 saniyə bayraq, altı dəqiqəlik son hədd, 12 və ya 48 nəfər, 14 at, cəbhənin ölçüsü və dəyişən qalib oyun qaydalarıdır. Tarixi epizodun sonunda sənədləşmiş nəticə ilə oyunçunun həmin sessiyadakı nəticəsi ayrı göstərilsin. Bədii qələbə tarixi ensiklopediyanın fakt sahələrini dəyişməsin.

**Digər namizədlərlə müqayisə.** Cəbani eyni texniki imkanlardan istifadə edə bilər, dəqiq meydan və hərbi nisbət açıq qalır. Bakı 1501 üçün sətir 372-də Qazi bəyin xanımının, Xülafə bəyin və sonradan gələn İsmayılın bölgüsü əsasən B01-ə dayanır. A20 bu şəxslərin gəliş sırasını təsdiqləmir. Bugünkü Qoşa Qala qapılarının görünüşü ilə 1501 planını əvəz etmək olmaz. Gəncə 1804-də iki hücum istiqaməti üçün D20 daha konkret dəlildir, lakin artilleriya və mülki sakinlər üçün yeni mexanika tələb olunur. Şuşa 1795 isə vaxt və təchizatdan asılı müdafiədir. Buna görə bir səhnə sifariş edilirsə, Şərur seçilsin. Ardıcıl kampaniya sifariş edilirsə, Cəbani → Bakı → Şərur ardıcıllığı yalnız Bakı mühasirəsinin ayrıca büdcəsi və mənbə bazası hazır olduqda üç oynanıla bilən fəsilə çevrilsin. Əks halda ilk iki hadisə sənədli giriş ola bilər.

### C.5. Ordu sayı, silah, zireh və bayraq üzrə konkret sərhədlər

| Sətir | Yenidən yoxlama | Modelləşdirmədən əvvəl qəbul meyarı |
|---|---|---|
| 150–154, 266–267 | B05–B06-da Çaldırandakı Osmanlı artilleriyası, sonrakı Səfəvi tüfəngçiləri və I Abbas dövrünün yenidən təşkili müxtəlif mərhələlərdir. [B21](https://www.iranicaonline.org/articles/army-iv/)-də zənburək və başqa odlu silahların olması Şəki döyüşündə konkret yerləşməni sübut etmir. | 1501, 1514, 1530 və I Abbas dövrü eyni heyət şablonuna bağlanmasın. Heç bir texnologiya əvvəlki dövrə avtomatik keçməsin. |
| 156, 280–285 | İstanbul 5911 və Met 50.87 ayrı əşyalardır. [D05](https://www.metmuseum.org/art/collection/search/22011) 04.3.456b üçün İran və ya Türkiyə ehtimalını saxlayır. [D06](https://www.metmuseum.org/art/collection/search/22014)-dakı **22014 saytın qeyd nömrəsidir**, inventar nömrəsi **04.3.461**-dir. [D07](https://www.metmuseum.org/art/collection/search/453155) emalatxana təsvirinin nömrəsi 1981.473, [D08](https://www.metmuseum.org/art/collection/search/452145) “Şahnamə” vərəqinin nömrəsi 1970.301.36-dır. | Hər kartda inventar nömrəsi, tarix intervalı, aidetmənin etibarı və şəklin istifadə icazəsi ayrı göstərilsin. 1525–1530 ədəbi miniatürü 1501-ci ilin şahid təsviri kimi işlənməsin. |
| 154–156, 285, 289–290 | [B16](https://www.azhistorymuseum.gov.az/az/exhibit/37) SBF 704 şeşpəri 67 sm-dir. [D04](https://azhistorymuseum.gov.az/az/exhibit/24) Bakı SBF 455 nümunəsi 220 × 122 sm, B18 Gəncə № 446 isə 127 × 174 sm-dir. [B08](https://www.iranicaonline.org/articles/flags-i/)-də sonrakı şir və günəş dəyişmələri məlumdur. | Bakı və Gəncə bayrağının tərəf nisbətləri dəyişdirilməsin. 1501 üçün xanlıq bayraqları, fərdi dəbilqənin bütün dəstəyə verilməsi və sənədsiz vahid əsgər forması rədd edilsin. Rəqibi ayıran rəng istifadəçi interfeysində qalsın. |
| 215–219 | C02-dəki 11 564 əsgər + 448 zabit = **12 012 nəfər** göstərilən iki Osmanlı diviziyası üzrə alınır. Azərbaycan hissələri ayrıca keçir. 8 mindən az müdafiəçiyə 900 tüfəngi əlavə etmək eyni heyəti təkrar saya bilər. 851 və 1 000 göstəricilərinin kateqoriyası dəqiqləşməyib. | Hesabatın saylardan dəqiq nisbət və ölənlərin dəqiq cəmini çıxarmamaq qərarı saxlanılsın. Qüvvə, silah, itki və ölən şəxs üçün ayrı ölçü vahidi və tarix göstərilsin. |
| 179, 182, 194, 219, 291–292 | [C06](https://axc.preslib.az/az/page/6hvlqhaejq) 21 iyun 1918 qırmızı bayraq, 9 noyabr üçrəngli bayraq qərarlarını ayırır. [D03](https://files.preslib.az/projects/remz/pdf/atr_kons.pdf#page=85) maddə 181 Azərbaycan SSR bayrağını, [C07](https://president.az/az/pages/view/azerbaijan/symbols) 17 noyabr 1990 Naxçıvan və 5 fevral 1991 respublika qərarlarını təsdiqləyir. | Dövlət binası, konkret hərbi hissə və mitinq iştirakçısı üçün üç ayrı istifadə konteksti göstərilsin. 1918 sentyabrında sonrakı dövlət bayrağı, 1990 yanvarında sonrakı respublika qərarı avtomatik tətbiq edilməsin. |

Muzey əşyası tarixi formaya dəlil verə bilər. Faylın açıq repoda paylanması ayrıca hüquq yoxlaması tələb edir. Modelin mənbə kartına foto, skan, törəmə model və ixrac edilmiş tekstura üçün hüquq sahibini və icazə sənədini ayrı yazmaq lazımdır.

### C.6. 20 Yanvar, Xocalı və Birinci Qarabağ müharibəsi

**20 Yanvar, sətirlər 193, 229–242, 405.** C15-in çap səh. 8–9-da 19 yanvar axşamı təxminən saat 19-da yayımın kəsilməsi və 20 yanvar saat 05:30-da ilk rəsmi hərbi radio məlumatı ayrılır. [C18](https://files.preslib.az/projects/aggression/az/c2.pdf#page=2)-də fərmanın tarixi 19 yanvar, tətbiq vaxtı 20 yanvardır. Şahid bütün bu məlumatları əvvəlcədən bilə bilməz. 13–16 yanvar Bakıdakı ermənilərə qarşı zorakılıq və sovet ordusunun sonrakı güc tətbiqi hər biri öz dəlilləri ilə araşdırılmalıdır. Ardıcıllıq kollektiv məsuliyyət yaratmır.

C16-da 147, C17-də 150 ölən göstərilir. Hər ikisi 744 yaralı verir. Fərqin səbəbi ad siyahıları və qeyd tarixləri ilə həll edilməyib. Sətir 405-dəki “fərqin səbəbi açıqdır” ifadəsini “fərqin səbəbi müəyyənləşdirilməyib” şəklində dəyişmək iki ayrı yozumu aradan qaldırar. Hər iki say üçün mənbə, əhatə və uçot tarixi görünməyincə ekranda vahid rəqəm verilməsin.

**Xocalı, sətirlər 197, 248, 406.** [C23](https://president.az/az/articles/view/55313) rəsmi adlandırmanı və 613 qurban rəqəmini verir. [C20, çap səh. 22](https://www.hrw.org/reports/1992%20Bloodshed%20in%20Cauc%20-%20Escalation%20in%20NK_1.pdf#page=28) atəşə məruz qalan insanların ifadələrini təqdim edir. Xəbərdarlığın kimlərə çatdığı haqqında məhdudiyyət çap səh. 24-də göstərilir. Müsahibə verilən şəxslərin məlumatından bütün şəhər əhalisinə aid nəticə çıxarmaq olmaz. [Çap səh. 24](https://www.hrw.org/reports/1992%20Bloodshed%20in%20Cauc%20-%20Escalation%20in%20NK_1.pdf#page=30) və C22-dəki izah QA baxımından həlledicidir. HRW qaçan mülki azərbaycanlıların ölümünə görə birbaşa məsuliyyəti Qarabağ erməni qüvvələrinə aid edir. Təşkilat özünün və Memorialın araşdırmalarında Azərbaycan qüvvələrinin qaçışı əngəllədiyi və ya mülki azərbaycanlılara atəş açdığı iddiasını təsdiqləyən dəlil olmadığını bildirir. 366-cı alayın hərbçilərinin iştirakı barədə məlumat hər bir hərbçinin adını, dəqiq sayını və şəxsi hərəkətini sübut etmir. Rəsmi adlandırma, ümumi say, şahid ifadəsi və HRW nəticəsi ayrı istinadlarla verilsin. Sənədli anım formatı saxlanılsın.

**Digər mülki şəxslər, sətirlər 191, 195, 199–203, 246–252.** Sumqayıt, “Halqa” əməliyyatı, Marağa, yaşayış sahələrinin atəşə tutulması, məcburi köç və girovlar üçün müşahidəni, ötürülmüş xəbəri və təşkilatın nəticəsini ayırmaq prinsipi əsaslıdır. [C20-nin HRW-dəki paralel nüsxəsi, çap səh. 29](https://www.hrw.org/reports/1992%20Bloodshed%20in%20Cauc%20-%20Escalation%20in%20NK.pdf#page=35) sətir 250-ni dəstəkləyir. Helsinki Watch-un danışa bildiyi yeganə hadisə şahidi kəndin özünümüdafiəsində iştirak edib. Onun qoşunların kəndə daxil olmasını görməsi və sığınacaqdakı insanların aqibətini qaçanlardan eşitməsi ayrı sübutlardır. 17-ci qeyddə hücum edən qüvvələrin dəqiq tabeliyi də açıq qalır. Bu şərtlər ekran mətnində qorunsun.

**Xəritə və son tarix, sətirlər 198–207, 252–256, 407.**

| Hadisə | Dəlilin icazə verdiyi nəticə | Sərhəd |
|---|---|---|
| [Baş Məclis 46/230](https://azerbaijan.un.org/en/about/about-the-un), 2 mart 1992 | Azərbaycanın BMT üzvlüyünə qəbulu | Müstəqilliyin elan və bərpa tarixləri ilə eyniləşdirməyin. |
| [822](https://digitallibrary.un.org/record/165604), 30 aprel və [853](https://www.refworld.org/legal/resolution/unsc/1993/5960), 29 iyul 1993 | Müvafiq olaraq Kəlbəcər və Ağdam konteksti. 853-ün 1-ci və 3-cü bəndləri Ağdamla bağlıdır. | Qətnamədən tabor mövqeyi, hərbi hissənin giriş saatı və ya bütün rayonun eyni gündə statusu çıxmır. |
| [874](https://www.refworld.org/sites/default/files/legacy-pdf/en/1993-10/3b00f1684.pdf#page=1), 14 oktyabr və [884](https://www.refworld.org/sites/default/files/legacy-pdf/en/1993-11/3b00f16520.pdf#page=1), 12 noyabr 1993 | 874-ün 3–5-ci bəndlərində dəqiqləşdirilmiş tədbirlər cədvəli, 884-ün 1-ci və 4-cü bəndlərində Zəngilan və Horadizlə bağlı tələblər var. | Müxtəlif vaxtlarda qəbul edilən mətnləri bir hərbi əməliyyatın təsviri kimi birləşdirməyin. |
| Horadiz, 1994-cü il yanvarın əvvəli | C21-in 155-ci qeydi dəmiryol qovşağı ilə kəndi ayırır. C16 5 yanvarı, [C29](https://mod.gov.az/az/pre/55008.html) 5-dən 6-na keçən gecə hücumun başlanmasını göstərir. | Qəsəbə və kəndin ayrıca xəritə identifikatoru olmalıdır. Dəqiq başlanğıc və son əməliyyat jurnalı ilə yoxlanmadan yalnız tarix aralığı verilsin. |
| 5 və 12 may 1994, 4 fevral 1995 | Bişkek protokolu, atəşkəsin qüvvəyə minməsi və onun sonradan möhkəmləndirilməsi ayrı mərhələlərdir. C30-un paralel nüsxəsi son iki tarixi göstərir. | Atəşkəs yekun sülh kimi təqdim edilməsin. 1995 sərhədi layihənin əhatə qərarıdır. |

**Səhnənin buraxılması üçün təklif.** Hər bir real şahidə aid mətnin ilkin dili, razılıq dairəsi, məxfilik qərarı və foto, səs, videonun hüquqları qeydə alınsın. Şəxsiyyətin gizlədilməsi və materialın geri götürülməsi üçün məsul redaktor təyin edilsin. Tarixçi ilə həssas məzmun üzrə ikinci redaktor mətni bir-birindən asılı olmadan təsdiqləsin. Oyunçu əvvəlcədən məlumat və səhnəni ötürmək imkanı alsın. 20 Yanvar və Xocalı anım səhnələrində xal, təkrar mükafat, bayraq vaxtı, qələbə məğlubiyyət ekranı, nailiyyət və avtomatik döyüş nəticəsi işləməsin. Birinci Qarabağ müharibəsinin hərbi xəritəsi mülki faciələrə oyun məqsədi verməsin. Bunlar gələcək qəbul şərtləridir.

### C.7. Xronologiyada çatışmayan keçidlər

86 qeydin seçmə olduğu nəzərə alındı. Aşağıdakı əlavələrdən məqsəd yeni döyüşlər sifariş etmək yox, artıq seçilmiş səhnələr arasında dəyişən siyasi, dini və sosial şəraiti izah etməkdir. İlkin variantda hər birinə bir xəritə və ya qısa sənəd kartı kifayətdir.

| Aralıq | Əlavə ediləcək məlumat və dayaq | Boşluğun nəticəsi |
|---|---|---|
| 54–55 | A04 üzrə Qafqaz Albaniyasında xristianlığın tədricən yayılması, Vaçaqan dövründə Aquen məclisi | E.ə. I əsrdən V əsrin sonuna keçiddə dini və idarəçilik dəyişiklikləri itir. Tək və mübahisəsiz qəbul günü verməyin. |
| 65–66 | A16-da 1066–1067-ci illərdə Qarateginin Şirvan və Bakı üzərinə yürüşləri | 1075 Gəncə hadisəsi bütün regionun eyni vaxtda tabe edilməsi kimi anlaşıla bilər. |
| 122–123 | B03 üzrə 1510-cu il Mərv hadisəsi və Şeybani xanla qarşılaşma | Şərur qələbəsindən Çaldırana keçiddə Səfəvi hakimiyyətinin necə genişləndiyi izahsız qalır. |
| 128–129 | B04-dəki 1639 Qəsri-Şirin sülhü | 1607-dən 1723-ə keçiddə Osmanlı–Səfəvi sərhəd tarixçəsi itir. |
| 141–142 | [C09](https://bakucity.preslib.az/az/page/TdFUlZz2ae)-da 1872-ci il neft iltizam sisteminin ləğvi | 1904-cü il fəhlə hərəkatının iqtisadi və şəhərsalma konteksti çatmır. |
| 178–180 | C03 üzrə 4 iyun 1918 müqaviləsi və 27 iyun – 1 iyul Göyçay döyüşləri | Osmanlı hərbi yardımının əsası və Bakı istiqamətində təşəbbüsün dəyişməsi görünmür. |
| 185–187 | [Moskva və Qars müqavilələri, Naxçıvanın statusu](https://www.preslib.az/az/historical/page/HjhuRW5), 1921 və 9 fevral 1924 | 1923-cü il muxtar vilayətinin göstərilib Naxçıvanın buraxılması inzibati xəritəni natamam qoyur. |
| 189–191 | [23 dekabr 1947 tarixli 4083 nömrəli qərarın mətni](https://files.preslib.az/projects/azerbaijan/gl7.pdf#page=99), sonrakı köçürülmələr və ailə tarixçələri | Ermənistan SSR-dən azərbaycanlıların köçürülməsi ayrıca araşdırılmalıdır. Qərardakı plan sayını faktiki köçürülənlərin sayı kimi verməyin. Topludakı icmal və qərarın öz tarixi də fərqlənir, sənədin başlığını əsas götürün. |
| 190–191 | D03-dəki 1978 Azərbaycan SSR Konstitusiyası, inzibati quruluş və gündəlik həyat | Neft Daşları ilə 1988 arasında 39 illik fasilə var. Hesabatda konstitusiyanın yalnız bayrağa aid istifadəsi bu boşluğu doldurmur. |

Yenilənmiş zaman xətti qəbul edilərkən hər kartın yeri, tarixi, coğrafi əhatəsi, siyasi subyekti, sübut səviyyəsi, təsvir hüquqları və məsul redaktoru görünməlidir. Yeni namizədlər tam kampaniya kimi hesablanmasın. Şərur üçün ayrıca qorunan tarixi nəticə, oynanıla bilən bədii variant və tərəflərə görə avadanlıq siyahısı ilk yoxlanacaq materiallardır.
