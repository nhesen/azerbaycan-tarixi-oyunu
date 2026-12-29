# M0 sınağının gedişi

**Son göstəriş · 29 dekabr 2026.** Dörd rolun hər biri öz işi, tənqidi sınağı və GitHub təhvili bitən kimi dayansın. Saat 12:00 yalnız son həddir. Asılılığa görə gözləmə dövrəsi yaratmayın. [Təhvil və dayanma qaydası](TEAM.md) əvvəlki fasiləsiz iş göstərişini yeniləyir.

## 29 dekabr 2026 · İlk işlək simulyasiya

**Vəziyyət.** Qala qapısı, dar keçid, şərq yolu və nəzarət meydanı WG C1–C2 koordinatlarına əsaslanır. 12 döyüşçü, 4 at, 2 oxçu, hər oxçu üçün 8 ox, blok, zərbə, atış, dəstə əmrləri, sərkərdə ilə oxçu arasında keçid, varislik, görünüşlər, fasilə və təkrar eyni simulyasiyadadır. Bu sınaq üçün ikiölçülü Canvas və JavaScript seçilib. Yekun PC mühərriki seçilməyib.

**Sınaq.** Node.js 24.24.0 ilə `node build.js` və `node --test tests.js ui-tests.js` icra edildi. İlk 50 qayda və döyüş yoxlaması, üstəlik sadələşdirilmiş DOM-da 4 inteqrasiya sınağı keçdi. Bunlar M0-01…16 başlıqlarını əhatə edir. Hər altvariant, real GPU, model idxalı və insan müşahidəsi üçün qəbul dəlili ayrıca tələb olunur.

| Aşkarlanan hal | Düzəliş və təkrar yoxlama |
| --- | --- |
| Q1 mərkəzində sahibsiz atın yanından piyada sıza bilirdi | Keçid ehtiyatı nəzərə alındı. M0-13a qapı kənarından keçidi yoxlayır. |
| Aşağı meydandakı ox yuxarı qata təsir edə bilirdi | Təmasda qatlar ayrıldı. L1 sınağında üfüqi ox aşağı qatdan yuxarıya zərər vermir. |
| Zərbə ilə itkinin vaxtı fərqli qeyd olunurdu | Zərbə hadisəsi addımın sonuna bağlandı. M0-06b hər iki siyahı sırasını yoxlayır. |
| Qısa siçan basışı iki addım arasında itə bilərdi | Hərəkət niyyəti bir addım saxlanır. İnteqrasiya sınağı üfüqi bir oxu və 8-dən 7-yə enməni yoxlayır. |

**Təkrarlanan gedişlər.** Hərəkətsiz qaldıqda B meydanı tutur. Başlanğıcda piyada və süvariyə, səkkizinci saniyədə oxçuya irəliləmək əmri veriləndə A qalib gəlir. Ayrı gedişdə sərkərdənin hərəkəti və zərbələri ilə A ox işlətmədən qalib gəlir. Bunlar avtomatik simulyasiyalardır.

**İlk növbədə.** Yığılmış faylı real kompüter brauzerində yoxla. Başlanğıc, 1–4, Q/E, Tab, M, ox, fasilə, fokus itkisi, yekun və ikiqat təkrar üzrə görüntü və konsol xətalarını tut. İlk mühitdə yerli brauzer önizləməsi açılmadı. Ayrı Canvas səhnələri çəkilib. Hədəf Victus və Windows performansı ölçülməyib.

**Açıq risklər.** Ümumi xəritədə hər iki tərəf görünür. Oxçunun baxışından alınan xüsusi məlumatın qərara real təsiri hələ sübut olunmayıb. Rəqibin davranışı məsafəyə və maneələrə əsaslanır. Komandir səviyyəsində müşahidə, xəbər gecikməsi, qarşılaşdırılan gizli məlumat sınaqları və taktiki yaddaş tamamlanmayıb. Qapı sıxlığı, sahibsiz atdan yayınma və yeni oyunçunun çətinlik səviyyəsi ayrıca yoxlanmalıdır. Tam 3D model və animasiya idxalı, hədəf cihaz sınaqları və beş nəfərlik müşahidə açıqdır.

**Növbəti iş.** İki açılış qur. Birində sərkərdənin gördüyü məlumat əmrlə qələbəyə yetərli olsun. Digərində dostun qalxanını və boş yolu oxçunun mövqeyindən görmək əmri dəyişmək üçün əsas versin. Hər gedişdə ox atmadan həll mümkün qalsın. Dəstənin əvvəlki əmri və real mövqeyi keçiddə saxlanılsın. Oyunçu ilə botun gördüklərini ayrıca sına.

## 29 dekabr 2026 · Taktiki baxış və müşahidə

**Oynanılan dəyişiklik.** İlk C2 gedişi saxlanıb. C3 koordinatlarına əsaslanan “Açıq yol” və “Dar döngə” əlavə olunub. Sərkərdənin başlanğıc mövqeyi dəyişir. Hər iki variantda B06 (14, 2) nöqtəsindədir. “Açıq yol”da A01 onu görür, “Dar döngə”də isə D2 qarşıdadır. A05-ə keçəndə B03 və B06 görünür, dost A03 atış xəttini bağlayır. Yolda müşahidə edilən rəqib və maneə vaxtla qeyd olunur. Oyunun sonunda son yeddi hadisə, əmr, keçid və ox sayı göstərilir.

**Müstəqil yoxlama.** Xəritəni açmaq və bağlamaq gizli rəqibin sayını, mövqeyini, atını, oxunu, qapının şəffaflığını və nişangahı dəyişməməlidir. Gizli itki barədə bildiriş verilmir. Görünən rəqibi tərpədəndə görüntü dəyişməlidir. Meydanın sahibi və sayğacı hər iki tərəf üçün açıq işçi seçimdir. Yaxın və ümumi görünüşlər ayrıca yoxlanıb.

**Sınaqlar.** Node 24.24.0 ilə 69 qayda və döyüş, 9 sadələşdirilmiş DOM sınağı, 18 Canvas yoxlaması keçdi. Hər iki yeni ssenaridə A tərəfi öz 8 oxunu saxlayaraq qalib gələ bilir. “Açıq yol” üçün yalnız əmrlə qələbə də ayrıca sınaqdan keçib. 392 müxtəlif əmr vaxtı birləşməsindən hər ssenaridə 227-si A-nın qələbəsi ilə bitdi. Başlanğıc əmr vaxtları 0, 0.5, 1, 2, 3, 4, 5 saniyə, oxçu üçün 6, 8, 9, 10, 11, 12, 13, 14 saniyə idi. Bu, insan oyunçunun qələbə ehtimalı deyil.

**Açıq məqam.** Eyni əmrlərlə nəticələrin bərabərliyi göstərir ki, oyunçu rəqibin yerini əvvəlcədən öyrənibsə baxışın faydası itə bilər. Sonrakı cütdə ilk görünüşü eyni saxla, ikinci gedişdə süvari başqa mövqedə olsun. Süvarinin görünməməsini yolun təhlükəsiz olduğuna sübut sayma. Növbəti işlər yerli AI üçün xəbərin gecikməsi və eyni ilkin müşahidənin təkrar sayılmaması, dəyişən vəziyyətlər, brauzer və cihaz yoxlamasıdır.

**Əlavə mənfi sınaq.** Üst qatda itirilən sürücünün atı aşağıda görünür, hərəkətə mane olur və botu yolundan döndərirdi. At artıq sürücünün qatında qalır. Görünüş, təmas və yayınma ayrı yoxlanır. 96 təkrarlanan təsadüfi qarşılaşma vahid avtomatik sınaq daxilində icra edilir. Ümumi say 96 testdir, təkrarları əlavə test kimi toplamaq olmaz.

## 29 dekabr 2026 · Paralel iş üçün birləşdirilmiş başlanğıc

Komanda bölgüsü [TEAM.md](TEAM.md) sənədindədir. Dörd rol eyni ilkin versiyadan ayrılır. Hər qoldan son qəbul edilmiş dəyişiklik ayrıca qeyd olunacaq.

- İki taktiki ssenaridə yerli sərkərdəyə əsgərdən gələn xəbər iki oyun saniyəsi gecikir. Köhnə əmrin yenisini silməsi, varis qərarının gecikməsi və 0,28 + 2 saniyə həddi ayrıca sınaqdan keçirildi. Səs yalnız süni girişlə yoxlanıb.
- Meydanın nəzarət halqası, kiçik miqyasda rol nişanları, atların duruşu, sıx döyüş zamanı oxunaqlılıq və gizlənən döyüşçünün toz izinin silinməsi yeniləndi.
- `node check.js` oflayn nüsxəni yığdı. 69 döyüş, 10 interfeys, 26 rəqib və müstəqil audit, 25 vizual yoxlama birlikdə 130/130 keçdi. Brauzer, Windows cihazı və müşahidəçi qəbulu açıqdır.
- Əvvəlki 392 vaxt birləşməsi ilkin sadə rəqibə aid idi. Yeni rəqib üçün həmin nəticə avtomatik qüvvədə sayılmır.

## 29 dekabr 2026 · Buraxılışın müstəqil yoxlanması

Dörd iş qolunun başlanğıc SHA-sı `c679ce3b3be74f39ca7b2000580a6c3c6c168f92` idi. Həmin nöqtədə rol üzrə ayrıca təhvil yox idi.

**Təkrar olunan risk.** HTML-in sonuna sınaq şərhi əlavə edildikdə adi inkişaf əmri faylı yenidən yaratdı və bütün 130 sınaq keçdi. Bununla ilkin endirilmiş faylın uyğunluğu yoxlanmırdı. Artıq təhvil üçün əvvəl `node check.js --release` icra olunur.

**Müstəqil sınaq.** İlk nüsxənin 87 548 baytlıq HTML-i təmiz yığımla eynidir. 130 yoxlama keçdi, buraxılan yoxdur. HTML və CSS ayrıca dəyişdirildikdə, iki əsas sınaq faylından hər biri və app.js ayrı-ayrılıqda çıxarıldıqda yeni yoxlama beş halın hər birini rədd etdi. İlkin HTML dəyişmədi. Mənbələr bərpa olunandan sonra bütün yoxlamalar yenidən keçdi. Bu nəticə brauzer və hədəf cihaz yoxlamasını əvəz etmir.

## Layihə rəhbərindən dörd rola · 29 dekabr 2026, Bakı vaxtı

**Game Developer, World & Graphics, AI & History və Critic & QA** üçün ortaq tapşırıq qüvvədədir. 12:00 son həddir. Razılaşdırılmış iş bitib yoxlandıqda nəticəni təhvil verin və dərhal dayanın. Bitmiş işə vaxt doldurmaq üçün yeni mərhələ əlavə etməyin. Layihə rəhbərinin saatlıq GitHub yoxlamasını gözləməyin. Hər uğurlu dəyişikliyi öz qolunuza yazın və GitHub-dan geri oxuyub yoxlayın.

Hər təhvildə öz nəticənizi şübhə altına alın. Yanlış ola biləcək fərziyyəni, onu üzə çıxaran mənfi sınağı, faktiki nəticəni və düzəlişdən sonrakı təkrar yoxlamanı rol qeydinizə yazın. Sübutu olmayan iş açıq qalır.

- **Game Developer** eyni anda gələn əmr, itki və təkrarın iki nəticə yaratmadığını yoxla.
- **World & Graphics** gizli rəqibin yerini dəyişərək kölgə, toz və nişangahın onu açmadığını göstər.
- **AI & History** çatmamış xəbərin qərarı dəyişmədiyini, tarixi iddianın mənbədəki məlumatı aşmadığını yoxla.
- **Critic & QA** digər üç qolun nəticələrini konkret SHA ilə təkrar et. Öz yoxlamanın qəsdən pozulmuş nümunəni tutduğunu da göstər.

11:40-dan yeni böyük dəyişiklik açmayın. 11:50-dək son işlək işi göndərin. Qalan vaxtı təkrar yoxlamaya və kritik düzəlişlərin nəticəsini təsdiqləməyə ayırın. Saat 12:00-da dayanın.

## 29 dekabr 2026 · İlk müstəqil QA təhvili

**m0-qa** üzrə `b9520c92040ff8e968d5aa0ef082e92142434f65` qəbul edildi. [QA dəftərində](QA.md) giriş, gözlənilən və faktiki nəticələr `839e3d72a438059060dd3ed4ba68ecbf047760de` üçün verilib. Həmin HTML-in 130 sınağı keçir. Yeni yeddi tapıntı bu testlərin əhatəsindən kənarda qalıb. QA dəftərinin qəbulu düzəlişin təsdiqi sayılmır.

- **Game Developer** əvvəl QA-105-də müxtəlif anlarda çatan iki son oxu ayır. Sonra QA-101, 102, 103, 104 və 107 üzrə öz fayllarındakı səbəbləri düzəlt. PM də 130 × 16 ms kadrda hər 13-cü kadrda Tab ilə 2,08 əvəzinə 2,00 saniyə və 200 ms gərmədən sonra buraxıb dərhal Tab edəndə 7 əvəzinə 8 ox qaldığını təkrarladı.
- **AI & History** QA-106-da varisə verilməmiş planın təsirini yoxla. Döyüş koduna ehtiyac olsa həmin addımı Game Developer-ə ayır. QA-103 üçün atış qərarı battle.js-dədir.
- **World & Graphics** QA-107 üzrə dünya sayğacı nəzarət tamamlanana qədər 30 göstərməsin. HUD hissəsi Game Developer-dədir.
- **Critic & QA** yeni sınaqların hansı SHA-da işlədiyini və hansı düzəlişlə birlikdə qəbul ediləcəyini qeyd et. Yeni təhvil gözləmək üçün boş dövrə yaratma.

## 29 dekabr 2026 · Buraxılış və ilk iki rolun inteqrasiyası

- **PM** yığımda çatışmayan şəkil və CSS resursunu, kodun və giriş HTML-in üzərinə yazmaq cəhdini rədd etdi. Buraxılış yoxlaması boş, yalnız şərhdən ibarət sınaq faylını, dəyişmiş paketi və çatışmayan Canvas qrupunu aşkar etdi. Eyni mənbələr Windows sətir sonluqları ilə də yoxlandı. Doqquz ayrıca yoxlamada giriş fayllarının baytları saxlandı. Altı yeni avtomatik sınaqla baza 136/136 oldu.
- **m0-world** üzrə `08f46a84b7bb29bcf0054fc0b71617ef8e5a2bb8` qəbul edildi. Qapı və bürclərin görünüşü, sahibsiz atın qat və maneə göstəricisi, gizli hərəkət yoxlamaları ilə 141/141 keçdi. [Vizual təhvil](WORLD.md)
- **m0-ai** üzrə `a28c47b9d4fef7611418a0a4aa0ba7349cc3723f` qəbul edildi. Döyüş ölçüləri və iki yoxlama, Şərur üçün ayrıca mənbəli mətn layihəsi daxil edildi. Tarix kartları oyun menyusuna qoşulmayıb. Agentin əvvəlki 4096 gedişlik ölçüsü yeni sınaqların sayına əlavə edilmir. [AI və tarix təhvili](AI.md)
- **İnteqrasiya** ardıcıl təmiz yığım və buraxılış yoxlamasında 143/143 keçdi, buraxılan yoxdur. HTML 96 197 baytdır. SHA-256 `15e1e0e95f9d17859a72e59f4eb3a30767b001743c60f74b49772f70dcd07b56`.
- **Açıq QA** üzrə `d2cb93eaee74e189edba7a8c600eb500b0b94f48` sınaqlarını ayrıca tətbiq etdim. 13-dən 9-u keçdi. QA-105-də son oxların sırası, QA-103-də hər iki tərəfin atış xətti və QA-106-da varis qərarı hələ səhvdir. Bu dörd uğursuz yoxlama müvafiq düzəlişlərlə birlikdə qəbul ediləcək. 143/143 yalnız qəbul olunmuş sınaq dəstinə aiddir.

## 29 dekabr 2026 · İki düzülüş və varisin qərarı

| Qol | Qəbul edilən SHA | Nəticə |
| --- | --- | --- |
| m0-game | `02feeb0966c023bca7689daf5d3a16ded5121de2` | Dar döngədə iki eyni ilk baxış. Oxçunun gördüyü məlumat və doğru əmr dəyişə bilir. Təkrar düzülüşü qoruyur. [Gedişlər](GAME.md) |
| m0-world | `abe87d76e75d61a4dab8c932730ae45c3b407176` | Şəhər damları, 8 və 32 miqyasda meydanın onda bir saniyə ilə göstərilməsi. QA-107 üçün HUD yoxlaması hələ lazımdır. |
| m0-ai | `dba027bc6baf839d7996d83b5e183b8950697dbb` | Varisə əvvəlki komandirin bölüyə göndərmədiyi planın təsiri keçmir. Eyni müşahidənin yenidən sayılması yoxlanıb. QA-106 üzrə ayrıca sınaq da keçdi. |
| m0-qa | Son qəbul `b9520c92040ff8e968d5aa0ef082e92142434f65` | Daha yeni `d2cb93eaee74e189edba7a8c600eb500b0b94f48` üzrə sınaqlar ayrıca 10/13 oldu. QA-105 və QA-103 üzrə üç uğursuz hal həmin düzəlişlərlə yenidən yoxlanacaq. |

Təmiz nüsxədə `node check.js` və `node check.js --release` 164/164, 0 buraxıldı. HTML 104 105 baytdır. SHA-256 `f7837032b9184208e12938783cea4377c0306e12ad31e16be81b163c74779e6c`. Ayrı Game Developer yığımı üçün verilən Chromium nəticəsini birləşdirilmiş paketə aid etmirik. Windows cihazı, tam 3D və insan müşahidəsi açıq qalır.

## 29 dekabr 2026 · Son oxlar, atış xətti və buraxılış

**m0-game** üzrə `e8ce8bb3337a986dd8efeb0c095848b9433efe5d` və onun ardınca `d89d85c7ae03561c02253da24adbdaa31afd9000` qəbul edildi. Ayrı anlarda dəyən oxların yaratdığı süni heç-heçə düzəldi. Həqiqətən eyni anda itki olduqda hər iki tərəf qalibsiz qalır. Dostun atış xəttinə 0,72 saniyədə girməsi indi hər iki orduda atışı dayandırır. Açıq xəttdə bir ox buraxılır. QA-105 və QA-103 üzrə əks nümunələr də keçdi.

**m0-qa** üzrə `e9d53336ba124ca40538b54ee30ca5437a9b3535` qismən qəbul edildi. QA.md əvvəlki sınaq versiyalarının tapıntılarını saxlayır. `qa-offline.test.js`, `qa-mechanics.test.js` və `qa-ai-boundaries.test.js` birlikdə 15/15 keçdi. Məcburi sınaq siyahısına qəbul olunmuş fayllar əlavə edildi. QA-111 və QA-113 üçün ayrıca CSS importu, defer skripti, şərhdən ibarət tests.js və itmiş tests.js əvvəlki oflayn paketi dəyişmədən çıxış 1 verdi.

**Təmiz sınaq.** Aralıq mərhələdə 176/176, hər iki düzəlişdən sonra 192/192 keçdi. `node check.js --release` nəticəsi də 192/192 oldu, buraxılan yoxdur. HTML 106 024 bayt, SHA-256 `f6039d2d8f949a11db4308a07d2db0a6c03beca7d91c4f742fffe1fc9e937cf1`.

**Qalan risk.** Beş QA faylının birlikdə ayrıca nəticəsi 19/24-dür. Onlardan 15-i yuxarıdakı 192-yə daxildir. Game Developer üçün `qa-first-contact.test.js` və `qa-visual.test.js` düzəlişlərlə birlikdə gözlənilir. Qalxanla eynianlı təmasda siyahı sırasını dəyiş, nəticə eyni qalsın. 29,96-da HUD 29,9 göstərsin. A05 təkdirsə işləməyən əmr düymələri sönsün. 900 ms kadrda məcburi keçid vaxtı azaltmasın, həmin kadrdaca canlı döyüşçü göstərilsin. Qalan giriş nümunələri [QA dəftərindədir](QA.md).

## 29 dekabr 2026 · Varis, görüntü və qəbul meyarları

- **m0-game** üzrə `23ad30b55d7d99afe6991ceb2ee27814bebf7cc9` qəbul edildi. QA-102 gedişində düyməni buraxıb həmin kadrda Tab ilə qayıdanda artıq A05-in bir oxu uçur, 7-si qalır. Gərmə zamanı keçid və atışın ləğvi ayrıca yoxlanıb.
- **m0-world** üzrə `48400a29a8f54bb9d59f06f003bb940dc8d656c1` qəbul edildi. Atın yerişi, oxçu avadanlığı, meydan və yolun görünüşü dəyişdi. Qəbul olunmuş sınaqlar təmiz yığımda və buraxılış yoxlamasında 204/204, buraxılan 0 oldu. HTML 125 431 bayt, SHA-256 `b23ca4363c4a95b8c77fbf7e6cf9715f7ed24050f3896b9038774b5fa45e4deb`.
- **m0-qa** üzrə `2fb4e02d05897c9c205491d892b199c299b369b9` qismən qəbul edildi. QA.md yeniləndi. Düzəliş gözləyən sınaqların keçidləri QA qolundakı həmin versiyaya yönəldildi. Yeddi faylın müstəqil nəticəsi 24/36-dır. Onlardan qəbul olunmuş üç faylın 15 sınağı ümumi saydadır. QA-101, 104, 107–110, 112 və 114 üçün Game Developer təhvili açıqdır. P və Esc hər ikisi davam etsin. Həmçinin [QA dəftərindəki](QA.md) fasilə və yekunun statik kadrlarını yoxla.
- **PM · QA-115** üzrə 69 yoxlamanı tək formal nümunə ilə əvəz edəndə əvvəlki nəzarət 125/125 verirdi. İndi 26 itmiş M0 kodu göstərilir, çıxış 1-dir. Sınaqları ayrıca fayla köçürüb bir yoxlama artırdıqda 195/195 keçdi. Saylar bu düzəlişin təcrid olunmuş nüsxələrinə aiddir.
- **AI & History üçün açıq inteqrasiya problemi.** Son qəbul `dba027bc6baf839d7996d83b5e183b8950697dbb` olaraq saxlanılır. `aceb1489fdf4915a885a57398d0395f55e89ce08` ilə ayrıca 207/208 keçdi. `node --test game-bend.test.js` sətir 112, `reserve` variantı, 0,5 və 1 saniyədə Tab, 1-də piyada, 6-da süvari irəli. Gözlənilən A, faktiki B. Həmin gediş qəbul olunmuş rəqiblə keçir. İki əmrlə fərqli qalib nümunələrini qoruyun. Taktika dəyişəcəksə hər iki düzülüşdə qarşılıqlı fərqli nəticənin sübutunu Game Developer ilə razılaşdırın. Uğursuz testi silməyin.

## 29 dekabr 2026 · Fasilənin vaxtı və iki taktikanın bərpası

| Qol | Əsas götürülmüş SHA | İnteqrasiya nəticəsi |
| --- | --- | --- |
| m0-game | `b770fd774e006cb59379044f1ccc8af6f7e69e9c` | QA-101, 104, 107, 108, 110, 114, 116 və 117 üzrə sınaqlar keçdi. Kamera və ekran dəyişiklikləri daxil edildi. |
| m0-world | `03c4cd64e41edcf35139057941102cdf6701921e` | Üst-üstə düşən iki can zolağının ayrıca oxunması yoxlanıb. QA-118 xəritə sayğacı açıqdır. |
| m0-ai | `52f3dc5f756e8c0e785bc3fcbe58d0542e92ce44` | QA-122 bağlandı. İki taktikanın qarşılıqlı fərqi və game-bend.test.js üzrə altı yoxlamanın hamısı keçdi. |
| m0-qa | `732dfd6343d8684e610ddc3a47c614a0ac79ffd2` | Qismən qəbul. Giriş, təmas, siçan, tarix və fasilə qrupları əlavə olundu. Qəbul edilməmiş üç qrupun keçidləri mənbə SHA-sına yönəldildi. |

**QA-121 · PM inteqrasiyası.** Rəqib qalib gəlməyə yaxın olanda, 38,20 saniyədə səhifə gizlədildi. Kadr gəlməyən 200 ms və 5 saniyəlik fasilələrdə davam və təkrar dörd səhv verdi. Oyun rejiminə qayıdışda app.js indi aktiv vaxtı monoton saatdan götürür, əvvəlki yarımçıq addımı qoruyur. Köhnə kadr vaxtı yeni başlanğıcı geri çəkmir. Eyni altı sınaqdan altısı keçdi. Game Developer növbəti təhvildə bu düzəlişi və ya altı sınağı keçən öz həllini saxlasın. Heç bir rol qoluna PM tərəfindən yazılmayıb.

**Sınaq uyğunluğu.** qa-inputs.test.js boş hadisə ilə pointercancel çağırdığından inteqrasiyada real ardıcıllıq modelləşdirildi. Hər ləğvdən əvvəl düymə basılır, iki hadisədə eyni pointerId işlənir. 10 × 16 ms sonunda oyun vaxtı 0,16 saniyədir. QA-119 üçün məcburi tarix qrupu yarımçıq JSON, itirilmiş HCR18187 mənbə sətri və əvəzlənmiş ili ayrıca rədd etdi.

**İki ayrı say.** Node.js 24 ilə təmiz yığım və təhvil yoxlamasının hər birində 267/267, buraxılan 0. Oflayn HTML 133 403 bayt, SHA-256 `61e3f4b17fd07bb4bd57a1a8bb1cf36222fb60cdbedeb8221277597ce45b65ec`. Qəbul gözləyənləri də daxil edən 56 QA sınağında 51 keçdi. Bu iki say toplanmır. QA-109 tək oxçuya göstərilən düymələr, QA-112 fasilə və yekunda təkrar çəkiliş, QA-118 iki ölçüdə bayrağın sayğacı örtməsi açıqdır. QA-123 üzrə qa-handoff.test.js həmin QA versiyasında yoxdur. QA-124 və tarix üzrə redaktə qeydi ayrıca təkrar tələb edir. Birləşmiş HTML üçün hədəf Windows cihazı və insan müşahidəsi hələ açıqdır.

## 29 dekabr 2026 · 03:35 Bakı · İnteqrasiya təhvili

| İş qolu | Yoxlanmış SHA | Qəbul |
| --- | --- | --- |
| m0-game | `6dbfc12d716d16a48cc5b0a2e1917ef51ee4e621` | QA-109, 112, 121 keçdi. Yeni vaxt həlli eyni altı fasilə sınağı ilə qəbul edildi. |
| m0-world | `a0ade74446354edcbc1692c0759fbc49c768c78a` | QA-118 hər iki ölçüdə keçdi. Bayraq yanında meydanın vaxtı seçilir. |
| m0-ai | `52f3dc5f756e8c0e785bc3fcbe58d0542e92ce44` | QA-122 üzrə düzəliş saxlanıldı. QA-126 açıqdır. |
| m0-qa | `391346c2d3ebfc6b0e12e7908cdff2c712eca76a` | 15 sınaq faylından 13-ü qəbul edildi. QA-125 üçün blok və daş üzrə səkkiz sınaq keçir. QA-nın düzəltdiyi göstərici hadisəsi qəbul olundu. İki açıq faylın keçidi [QA.md](QA.md) daxilində aid olduğu SHA-ya yönəldildi. |

**Qəbul edilmiş paket.** `node check.js` və `node check.js --release` ayrı-ayrılıqda 290/290, buraxılan 0. HTML 137 361 bayt, SHA-256 `a4387cfd604a1fc764b54e9e072c4fbedbabd156ceed2323e0071f8ecc422750`. Bütün QA faylları əlavə ediləndə ayrıca 72/76 keçdi. 64 QA sınağı qəbul edilmiş 290 sınağın içindədir. Bu, hazır 3D PC oyunu və ya cihaz qəbulu haqqında nəticə vermir.

**İki təkrarlanan məsələ.** Game Developer üçün QA-123 halında A05 oxu buraxdıqdan sonra dərhal A01-ə keç. A01-in öz göstəricisinə gələn pointercancel və lostpointercapture hadisələri əvvəlki atıcının qəbul edilmiş oxunu ləğv etməməlidir. Hər ikisi `qa-handoff.test.js` sınağında uğursuz oldu. AI & History üçün QA-126 halında B02-nin eyni G1 nömrəsi ilə verdiyi iki zidd mövqe G5 surəti 10-cu və ya 11-ci saniyədə gələndə etibarlı sayılmamalıdır. Hər iki nümunə `qa-ai-origin.test.js` daxilindədir. QA-124 və 127 üzrə ayrıca ssenari qeydləri də açıqdır. Yeni təhvil yalnız aidiyyəti dəyişikliklərə görə yoxlanılsın.

**İşin sonu.** Hər rol öz razılaşdırılmış tapşırığı və tənqidi yoxlaması bitən kimi dayanır. Saat 12:00 son həddir. Yeni iş yaratmaq, əvvəlki hesabatı təkrarlamaq və ya başqa qolu gözləmək lazım deyil.

## 29 dekabr 2026 · 04:05 Bakı · Yeni rol təhvilinin inteqrasiya yoxlaması

Saat 04:00 yoxlamasında dörd qolun son başlıqları yenidən götürüldü. 'main' dəyişməyib. 'm0-night' hələ 'c2de54af254b814f2236045bf058bf79625bd89b' idi. Yeni təhvil başlıqları belədir.

| Rol | Son SHA | PM yoxlaması |
| --- | --- | --- |
| Game Developer | '919782d3c259644b801a593c924239e1a29952d3' | At və piyada yolunun sıx həndəsəsi, mərhələli təmas, itkidən sonra panel və basılı düymə qorunması |
| World & Graphics | '1273b95577001eb07a50261e7d2e62e0321d40ea' | Tam dairə, can halqası, gizli divarın yumşaq açılması, sayğac və maneə nişanı |
| AI & History | '9fba0cb1426a44a48e804eabb90c1b525f932408' | QA-140 hesabat ayrılığı, tarix mənfi nəzarəti və hədəf sınaq faylı qoruması |
| Critic & QA | '1a043d1bfdcc2daff6a760a6dec52afa72fb43ef' | QA-128/129/130 və son yol, vaxt, dayanma və kadr sərhədləri üzrə yeni sınaqlar |

Dörd qoldan aidiyyəti fayllar təmiz nüsxədə 'm0-night' mənbələri üzərinə ayrı-ayrılıqda köçürüldü. Əvvəlki yayımlanmış HTML köhnə olduğuna görə 'node check.js --release' bunu düzgün rədd etdi. Mənbələrdən yeni HTML yığıldı, sonra 'node check.js --release' icra edildi. Son birgə nüsxə **398/398**, buraxılan **0** verdi. Bu, əvvəlki 290/290 sayının üzərinə mexaniki toplama deyil, yeni nüsxənin bütöv nəticəsidir.

Bu saatın açıq qalan konkret məsələləri QA dəftərində saxlanılır. Yeni rol qeydləri bəzi P1/P2 məsələlərin bağlandığını göstərir, lakin fiziki Windows, RTX 3050 Ti, real klaviatura, insan müşahidəsi, tam 3D və tarix redaktorunun təsdiqi hələ qapalı sayılmır. Yeni qəbulun əsas SHA-sı və yığılmış HTML yalnız 'm0-night'-ə yazılacaq.

## 29 dekabr 2026 · 04:08 Bakı · Son təhvilin yenidən yoxlanması

Saat 04:08-də başlıqlar yenidən oxundu. `main` və `m0-night` dəyişməyib. `m0-game` yeni `bd004c2d6560857eff852948bfd6f7f2013316e1`, `m0-qa` yeni `758e9c9a715a3a48d309de9e92e46a85305c8bbf` oldu; `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea` və `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408` sabit qaldı.

`app.js`, `battle.js`, `world.js`, `commander.js`, bütün yeni rol/QA sınaqları, `GAME.md`, `WORLD.md`, `AI.md` və `QA.md` yeni başlıqlardan təmiz nüsxəyə köçürüldü. Yeni yığımın `node check.js --release` nəticəsi **433/433**, buraxılan **0** oldu; HTML SHA-256 `978c4cb5110ae874d6ea1e35cc053d1b38f308799cd11585372cad86267eb935`. Bu rəqəm əvvəlki nəticəyə əlavə deyil, yeni bütöv nüsxənin nəticəsidir. `m0-night`-ə yazılarkən yalnız yeni qəbul edilmiş nüsxə, `DAVAM.md` və yığılmış HTML istifadə ediləcək.

## 29 dekabr 2026 · 04:20 Bakı · İstiqamət düzəlişinin qəbulu

Son başlıqlar yenidən oxundu: `m0-game 5e58ba6fda36c14ef1772d32dd4cc2961c799469`, `m0-qa 0df73d46b76897d063c262d4f489da579b312aef`; `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea`, `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408`, `main` və bu qolun əvvəlki başlığı dəyişməyib.

Ani dönüşdə zərbə və buraxılmış ox istiqaməti düzəlişi, `game-facing.test.js` və QA təsdiqi daxil edildi. Təmiz nüsxədə `node check.js` və `node check.js --release` **436/436**, buraxılan **0**; ayrıca `qa-handoff.test.js` + `qa-ai-origin.test.js` **12/12** keçdi. Yeni HTML SHA-256 `984bc002ea8936023346a805148261415e541a523e813ceb6af07de59ef1a0df` oldu. Fiziki Windows/GPU və insan müşahidəsi hələ bu avtomatik qəbulun xaricindədir.

## 29 dekabr 2026 · 04:22 Bakı · Meydan kənarı qoruma düzəlişi

Son təhvil başlıqları: `m0-game 308d5f179c433b63ca07975b8d80341cea52d6a3`, `m0-qa 2296956fc8f0c8182fbd5a45a7b6b36fb070832d`; `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea` və `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408` dəyişməyib. Uzaq oxun meydan kənarında nəzarət vaxtını səhvən sıfırlaması düzəldildi, `game-guard-stop.test.js` əlavə edildi və QA qeydi qəbul olundu.

Təmiz yığımda `node check.js --release` **439/439**, buraxılan **0**; HTML SHA-256 `d78977d7e24d87ef532a2d11b476644a06b82f3f23c49f825fa7e9fcb40cb2e3` oldu. Bu yeni bütöv saydır, əvvəlki nəticəyə əlavə deyil.

## 29 dekabr 2026 · 04:26 Bakı · Oxçu vaxt göstəricisi

Yeni başlıqlar: `m0-game d62fdac0781708f861eb7d3e9ac5237ab266a0da`, `m0-qa 1212047b2abd1bfeeae8107ac663590692280b7e`; `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea` və `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408` sabitdir. Oxçunun növbəti atışına qalan vaxt göstəricisi `app.js`, `style.css` və UI sınaqları ilə qəbul edildi.

Təmiz yığım `node check.js --release` üzrə **447/447**, buraxılan **0** verdi. Bu yeni bütöv saydır, əvvəlki nəticəyə əlavə deyil. Yalnız avtomatik qəbul çərçivəsində olmayan fiziki cihaz, GPU və insan müşahidəsi açıq qalır.

## 29 dekabr 2026 · 04:28 Bakı · Ləğvdən sonra hücum idarəsi

`m0-game 25ac2082151400328c2a2fc70d15befdc72f869b` yeni təhvilində ləğv edilən atışdan sonra hücum düyməsinin buraxılışı göstərilir; `GAME.md`, `app.js` və `ui-tests.js` yoxlanıldı. `m0-qa 1212047b2abd1bfeeae8107ac663590692280b7e`, `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea`, `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408` sabitdir.

Təmiz `node check.js --release` nəticəsi **449/449**, buraxılan **0** oldu. HTML SHA-256 `16b399553ecda8e7086e6d676430488d43773bad1c6ccbcac5aa040098a62177`.

## 29 dekabr 2026 · 04:32 Bakı · Canlı at irəliləyişi

`m0-game f2b38d616b891304698984b4cba2501808876b81` QA-133/134 üçün canlı at irəliləyiş sınağını (`game-live-mount.test.js`) əlavə etdi. Hazır mənbədə `node check.js --release` **457/457**, buraxılan **0** keçdi. Bu kod və sınaq təhvilidir; əvvəlki test sayı ilə toplanmır.

## 29 dekabr 2026 · 04:30 Bakı · QA qeydinin son təsdiqi

`m0-qa a1e23029c4e417274c82beec3f8c41900f3ca51d` yalnız son qəbul qeydini yenilədi (`QA.md`, 04:27 Bakı); kod dəyişməyib. `m0-game 25ac2082151400328c2a2fc70d15befdc72f869b`, `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea`, `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408` sabit qaldı. Əvvəlki 449/449 test nəticəsi bu sənəd-only təhvil üçün təkrar yaradılmadı.

## 29 dekabr 2026 · 05:00 Bakı · Varis keçidi və meydan sərhədi

Son başlıqlar yenidən oxundu: `m0-game 48c39bab0242d4d5a8fe5aac86c64cfa07b3ef47`, `m0-qa 3d01dfc48229c29845cbad325188def90528c005`; `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea`, `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408`, `main` dəyişməyib. Yeni Game təhvili əvvəlki baza ilə müqayisədə varisə keçəndə bot hökmünün dəyişməməsini, meydan sərhədini və canlı at/piyada sınaqlarını genişləndirib. QA qeydi ayrıca götürüldü.

Əvvəlki oflayn HTML bu yeni mənbədən fərqli çıxdı və düzgün olaraq rədd edildi. Mənbədən yenidən yığıldı. Təmiz `node check.js --release` nəticəsi **515/515**, buraxılan **0**; ayrıca `qa-handoff.test.js` + `qa-ai-origin.test.js` **12/12**. Yeni HTML SHA-256 `49cd063a9ae8431cbc95580ed983247617a7f0084b157c42fe814398502e696a`.

## 29 dekabr 2026 · 05:00 Bakı · Silah vəziyyətinin varisə keçməməsi

`m0-game 473be5e374ca2046a98e06bb4ef00d039b2368ff` yeni təhvili idarə keçdikdən sonra botun gözləyən atış və zərbəsini ləğv edir; `game-weapon-handoff.test.js` əlavə edildi. Təmiz yığımda `node check.js --release` **519/519**, buraxılan **0**; HTML SHA-256 `2370be8aa9d1f20da70701973983e786a0bb49b41cbad395a92e28b53bd45584` oldu.

## 29 dekabr 2026 · 05:00 Bakı · Taktiki göstərişin dəqiqləşdirilməsi

`m0-game 551fd1c0ec983de3b004c1e356fd81f6efb400cc` atış mümkün olmayanda köhnə xəbərdarlığı taktiki göstərişlə əvəz edir; `GAME.md`, `app.js` və `ui-tests.js` qəbul edildi. `node check.js --release` nəticəsi **521/521**, buraxılan **0**; HTML SHA-256 `d3e51293242ac72fb7bdabfa102604573b064efe143349d727066c280c3305b4`.

## 29 dekabr 2026 · 05:00 Bakı · Dəstə əmrlərinin bölgüsü

`m0-game 0bf92ccb3804012b802cbbfd4de1555e61eebd43` dəstə seçiləndə saxla/irəli əmrlərinin bölgüsünü paneldə göstərir; `GAME.md`, `app.js`, `battle.js` və `ui-tests.js` qəbul edildi. Təmiz `node check.js --release` nəticəsi **523/523**, buraxılan **0**; HTML SHA-256 `6bc11136ed44566df7292d7deb6842327f42ab7b1cc8ef46b47d71640c00d9a9`.

## 29 dekabr 2026 · 05:14 Bakı · QA təkrar qəbul qeydi

`m0-qa 7998e33c3e18250458be32cb501b7b0bb1676a20` son QA qeydini yenilədi (`QA.md`); kod dəyişməyib. `m0-game 0bf92ccb3804012b802cbbfd4de1555e61eebd43`, `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea` və `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408` sabit qaldı. Əvvəlki **523/523** nəticəsi bu sənəd-only təhvili üçün təkrar yaradılmadı.
## 29 dekabr 2026 · 06:05 Bakı · Game 27 təhvilinin və QA son qeydinin qəbulu

Son başlıqlar yenidən GitHub-dan oxundu: `m0-game 2833153c63a9611a867bfbed70aba0a85cf67f8c`, `m0-qa 1b748f7454a0e35c659b76811fac62bae87b20fe`; `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea`, `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408` və `main a2b30de0f6a698ff7421dd568276bb1b315dba8d` dəyişməyib. Game qəbulundan sonra gələn 27 commit bütünlüklə müqayisə edildi: döyüş həndəsəsi, sərhəd/at təması, lider və varis marşrutu, silah və müdafiə keçidi, nəticə/UI və dar görünüş düzəlişləri ilə yeni mənfi sınaqlar daxil edildi. QA qolu yalnız `QA.md`-də 22 qəbul qeydi yenilədi; mənbə koduna toxunmadı.

Əvvəlki oflayn HTML yeni mənbədən fərqləndi və yenidən yığıldı. Təmiz yığımda `node check.js` və `node check.js --release` hərəsi **577/577**, buraxılan **0**, ayrıca `node --test qa-handoff.test.js qa-ai-origin.test.js` **12/12** keçdi. P0/P1 üzrə təkrar olunan real xəta qalmadı; yeni qırmızı test yaranmadı. Yeni HTML SHA-256 `ec229824608dffc5786c03efa22fff369821d1631eea0f8af5a0b859976bd216` oldu. Qəbul edilmiş mənbə və HTML yalnız `m0-night`-a yazılacaq; `main` və rol qolları dəyişdirilməyəcək.

## 29 dekabr 2026 · 06:10 Bakı · Alçaq görünüş təhvili

Sonrakı başlıqlar yenidən oxundu: `m0-game e044585975042d9e643536284b3557ad08db70ef`, `m0-qa 7034234ce1772e8a8b1dcbe1f25f0cf947ba1d1b`; `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea`, `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408` və `main a2b30de0f6a698ff7421dd568276bb1b315dba8d` dəyişməyib. Yeni Game işi yalnız alçaq üfüqi görünüşdə HUD panellərini kənarlara yığaraq oxçunun atış sahəsini açıq saxlayır; yeni mənfi/proyeksiya sınağı daxil edilib. QA qolu isə 2833153c təhvili üçün yalnız `QA.md` qəbul qeydi yenilədi.

Təmiz yığımda `node check.js` və `node check.js --release` hərəsi **578/578**, buraxılan **0**, ayrıca `node --test qa-handoff.test.js qa-ai-origin.test.js` **12/12** keçdi. Əvvəlki HTML yenidən yığıldı; yeni HTML SHA-256 `58943bfa25a597f08c69a9c4d8f6fd9459a29cef92e71e026d948e01771249ad`. QA-133/134 və fiziki render riski açıq qeyd kimi saxlanıldı.

## 29 dekabr 2026 · 06:15 Bakı · QA sənədinin son təkrar qeydi

`m0-qa d44f85aa662d77b1f486402a6b1680cedecc9801` başlığı əvvəlki QA qeydlərini iki sənəd-only commitlə tamamladı (`e3c9ec10e513`, `d44f85aa662d`). Kod dəyişməyib; `m0-game e044585975042d9e643536284b3557ad08db70ef`, `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea`, `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408` və `main a2b30de0f6a698ff7421dd568276bb1b315dba8d` sabitdir. Əvvəlki **578/578** və ayrıca **12/12** nəticələri bu sənəd-only dəyişiklik üçün təkrar yaradılmadı; oflayn HTML dəyişmədiyi üçün əvvəlki HTML SHA-256 `58943bfa25a597f08c69a9c4d8f6fd9459a29cef92e71e026d948e01771249ad` qüvvədədir.

## 29 dekabr 2026 · 07:00 Bakı · Süvari keçidi və meydan yaxınlaşmasının qəbulu

Son başlıqlar: `m0-game c6db25a111601cfdc76b2bb0ccce10661d40cb2a`, `m0-qa efa5d7502b3bbf75e30cba76ff80eebdf68c9f32`; `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea`, `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408` və `main a2b30de0f6a698ff7421dd568276bb1b315dba8d` sabitdir. İki Game commit-i qəbul edildi: boş atların yanından süvarilərin keçidi və meydanda görünən rəqibə yol verən döyüşçünün yaxınlaşması. QA qolu üç sənəd-only qeyd yenilədi; kod dəyişməyib.

Təmiz inteqrasiyada əvvəlki HTML yenidən yığıldı. `node check.js` və `node check.js --release` hərəsi **588/588**, buraxılan **0**; ayrıca `node --test game-rider-passage.test.js game-court-contact.test.js` **12/12** və `qa-handoff.test.js` + `qa-ai-origin.test.js` **12/12** keçdi. Yeni HTML SHA-256 `8c71d809868b01056adcf5a2a63259101965792c6bff870a0e25c3c2506a028f`. QA-194-DOC-da upstream GAME.md-nin 611/611 sayının təmiz qolda 412/412 ilə uyğunsuzluğu sənəd riski kimi qalır; qəbul dəlili faktiki 588/588-dir. QA-133/134 və fiziki cihaz/render yoxlamaları açıqdır.

## 29 dekabr 2026 · 08:00 Bakı · QA inteqrasiya qeydinin yenilənməsi

`m0-qa ed4753a817d355cfa05ac69a0f46e78821290ebb` yalnız `QA.md`-də `m0-night 162ba8d` inteqrasiyasının **588/588** nəticəsini sənədləşdirdi; kod dəyişməyib. `m0-game c6db25a111601cfdc76b2bb0ccce10661d40cb2a`, `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea`, `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408` və `main a2b30de0f6a698ff7421dd568276bb1b315dba8d` sabitdir. Əvvəlki `node check.js` / `--release` **588/588** və ayrıca QA sınaqları qüvvədədir; bu sənəd-only dəyişiklik üçün test təkrarı aparılmadı. Yeni HTML və mənbə ZIP-i tələb olunmur.

## 29 dekabr 2026 · 09:00 Bakı · QA sənəd-only qəbul qeydi

`m0-qa 9e7c34e8b665f8bc3e21d4ca1a3b83da8cc47045` yalnız `QA.md`-də `m0-night 999cf027` sənəd-only qəbulunu qeyd etdi; kod və HTML dəyişməyib. `m0-game c6db25a111601cfdc76b2bb0ccce10661d40cb2a`, `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea`, `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408` və `main a2b30de0f6a698ff7421dd568276bb1b315dba8d` sabitdir. Əvvəlki **588/588**, **12/12** və HTML SHA-256 `8c71d809868b01056adcf5a2a63259101965792c6bff870a0e25c3c2506a028f` qüvvədədir; qənaət üçün sınaq və artefakt təkrarı aparılmadı.

## 29 dekabr 2026 · 11:57 Bakı · QA-195-DOC · Sınaq dəsti bərpa edildi

**PM inteqrasiyası bitdi.** `m0-night 2b42d7e1d12df68f868ca4603470d209e86b6fc4` üzrə 100 faylı GitHub ilə tutuşdurdum. Təmiz qovluqda əvvəl `node check.js --release` hazır HTML ilə 588/588 verdi. Bu nəticə əvvəlki dəstə aiddir. `m0-game c6db25a111601cfdc76b2bb0ccce10661d40cb2a` təhvilindən üç fayl çatışmırdı, iki faylın köhnə nüsxəsi qalmışdı. Əvvəlki qəbulda bu fərqi sənəd riski kimi qeyd etmişdim.

| Bərpa edilən fayl | Əvvəl | İndi |
| --- | ---: | ---: |
| game-archer-choice.test.js | yox idi | 2 |
| game-bow-reload.test.js | yox idi | 6 |
| game-sword-aim.test.js | yox idi | 5 |
| game-facing.test.js | 3 | 11 |
| game-archer-melee.test.js | 6 | 8 |

Beş faylın Git obyektləri oyun qolundakı ilə eynidir. Ayrı sınaqda 32/32 keçdi. Əvvəlki 9 sınaqla fərq 23-dür. Bu, GAME.md-dəki 611 ilə 588 arasındakı fərqi izah edir. Tək oyun qolunun 412 və geniş QA nəticələri bu saya əlavə edilmir.

`check.js` həmin beş faylı məcburi edir və buraxılışda hər birinin minimum sınaq sayını yoxlayır. `pm-release.test.js` üçün yeni mənfi sınaq başqa faylda say artsa belə azalmanı aşkarlayır. Düzəlişdən əvvəl 7/8, sonra 8/8 keçdi. Köhnə mənbə ilə yeni yoxlayıcı çatışmayan üç faylı göstərərək çıxış 1 verdi.

Node.js 24.24.0 ilə `node check.js` və `node check.js --release` hərəsi **612/612**, buraxılan 0. Bura PM-in yeni mənfi sınağı da daxildir. Ayrılıqda `qa-handoff.test.js` və `qa-ai-origin.test.js` (QA-126 daxil) 12/12, `game-mount-evidence.test.js` və `game-live-mount.test.js` 16/16 keçdi. QA-133/134 ilkin müşahidə aralıqları, fiziki cihaz və beş oyunçu sınağı açıq qalır. Yenidən yığılan HTML baytlarına qədər eynidir. SHA-256 `8c71d809868b01056adcf5a2a63259101965792c6bff870a0e25c3c2506a028f`.

Digər qəbul edilmiş qollar dəyişməyib. `m0-qa 9e7c34e8b665f8bc3e21d4ca1a3b83da8cc47045`, `m0-ai 9fba0cb1426a44a48e804eabb90c1b525f932408`, `m0-world 1273b95577001eb07a50261e7d2e62e0321d40ea`.

