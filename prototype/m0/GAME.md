# Qala qapısı · Game Developer

İş qolu `m0-game`. Yalnız oyun mənbələri, öz sınaqlarımız və bu təhvil qeydi göndərilir. Yığılmış HTML-i layihə rəhbəri inteqrasiya zamanı yeniləyir. Vaxt Bakı ilədir.

## 29 dekabr 2026 · Dar döngənin iki açılışı

**Əsas.** Oyun `c679ce3`, təmiz inteqrasiya `m0-night 839e3d7`, QA dəftəri `b9520c9`. Dəyişənlər `battle.js`, `app.js`, `ui-tests.js`, yeni `game-bend.test.js` və bu qeyd.

**Problem və həll.** Eyni ilk baxışa fərqli cavab vermək mümkün deyildi. İlkin 130 sınaq keçsə də, yeni altı simulyasiya sınağından üçü uğursuz oldu. Menyuda “Dar döngə” seçiləndə iki düzülüşdən biri təsadüfi seçilir. Təkrar həmin düzülüşü saxlayır. Menyuya qayıdış yeni seçimdir. Hər iki halda ssenari `bend` qalır. Yeni giriş nümunəsi `Battle.create({scenario:'bend',adaptive:true,bendVariant:'reserve'})` ilə B06 (5,15) nöqtəsindədir. Standart `road` variantında (14,2) nöqtəsindədir. Bu koordinatlar işçi seçimdir.

**Müşahidə.** A01 iki açılışda da sıfır rəqib görür. A05 yolda B03 və B06-nı, ehtiyat variantında yalnız B03-ü görür. A03 hər ikisində atış xəttini bağlayır. Oxçu (14,2) nöqtəsini görürsə və B06 görünmürsə, `intel.bendCheck` müşahidəçi və vaxtı saxlayır. Bu, yolun qalan hissəsi barədə təminat vermir. Gizli hərəkət qeydi yeniləmir. Əmrlər, sursat və mövqe keçiddə qalır.

| Addımlar, oyun saniyəsi ilə | Yolda | Ehtiyatda |
|---|---|---|
| 0,5-də Tab, 1-də geri. 1-də süvari və piyada, 10-da oxçu irəli | A qalib | B qalib |
| Eyni baxış. 1-də piyada, 6-da süvari irəli | B qalib | A qalib, 8 ox qalır |
| Eyni baxış. 2-də süvari, 6-da piyada. 8-dən zərbə ilə 1,1 s sağa, 2,2 s yuxarı, sonra yerində zərbə | A qalib, 8 ox qalır | Bu sütunda ayrıca tələb yoxdur |

İlk iki gedişdə komandan yerindən tərpənmir. Birinci gedişdə bot ox işlədə bilər. Bu nəticələr konkret yerli rəqibə aiddir. Taktikanın yeganə həll olduğu və ya insanlara asan gəldiyi sübut edilməyib.

**Yoxlama.** Node 24.24.0 ilə `node check.js` 138/138, buraxılan 0. Yerli oflayn HTML Chromium 141.0.7390.0-da 1280×800 ölçüdə, idarə olunan kadrlarla sınaqdan keçdi. Menyu, başlanğıc, xəritə və təkrar zamanı hər iki nüsxənin Canvas pikselləri və mətnləri eynidir. Tab ilə fərqlənir. Geri keçiddə görüntü yenidən eynidir, müşahidə mətni qalır. Konsol və səhifə xətası yoxdur. Victus, həqiqi oyunçular, 3D və buraxılış qəbulu açıqdır.

**Növbəti iş.** QA-105 üzrə oxların ardıcıllığı, QA-101/102/103/104/107 üzrə idarəetmə və vaxt. QA-106 üçün AI qolundakı varis qərarı ilə birgə yoxlama lazımdır.

## 29 dekabr · QA-105 · Oxun ilk təması və yekun

**Əsas.** `m0-game 02feeb0` və `m0-night 6245316`. Dəyişənlər `battle.js`, `game-contacts.test.js` və bu qeyd. QA dəsti ayrıca `m0-qa d2cb93e` üzərindən götürüldü.

**Təkrar və düzəliş.** Köhnə qaydada ilk səkkiz təmas sınağının hamısı qırmızı idi. 0,341607 və 0,344065 saniyədə dəyən oxlar 0,36-da ikiqat itki yaradırdı. İndi hərəkət edən hədəflə nisbi sürət, divar, meydanın sərhədi və zərbə eyni addımda vaxt sırasına qoyulur. Eynianlı zərbələr birgə hesablanır. Erkən itki sonrakı zərbəni kəsir. Döyüş davam edirsə, ölən oxçunun havadakı oxu əvvəlki sahibini saxlayır.

**Əks sınaq.** İlk düzəlişdə 145/146 keçdi. Aralıq fiziki təmas müşahidə vaxtını 14,6-dan 14,6022417795-ə dəyişərək gizli hadisənin vaxtını açdı. Oyunçuya məlumat yenə yalnız addımın sonunda ötürülür. İki əlavə sınaq gizli hadisəni və son qılıncla oxun toqquşmasını yoxlayır. 20 ms və 1 ms addımlar, dəyişdirilmiş siyahı sırası, 30 saniyənin hər iki tərəfi, 4 və 9,5 ms-də süvarinin itirilməsi sınaqdan keçdi.

**Nəticə.** Təmiz inteqrasiyada `node check.js` və `node check.js --release` ayrı-ayrılıqda 161/161, buraxılan 0. QA-nın `qa-mechanics.test.js` dəstində 7/8, o cümlədən bütün dörd R01b nümunəsi keçdi. Qalan bir hal QA-103-dür. Chromium-da 1366×768 ölçüdə hər iki gedişin hər iki düzülüşdə klaviatura ilə nəticəsi yuxarıdakı cədvələ uyğun gəldi. Konsol xətası olmadı. Gec süvari əmri vaxtına həssasdır, bunu sabit insan qələbəsi kimi qəbul etmək olmaz.

**Risk.** Təmas hesabı bir addım daxilində hərəkətin başlanğıc və son nöqtəsini düz xətlə birləşdirir. Canlı cihaz və real oyunçu qəbulu açıqdır. Növbəti iş QA-103-də buraxılış anında yolun yenidən yoxlanmasıdır.

## 29 dekabr · QA-103 · Dost atış xəttinə girəndə yayı endir

**Əsas.** `m0-game e8ce8bb` və `m0-night 31aa40d`. Dəyişənlər `battle.js`, `game-bot-shot.test.js` və bu qeyd.

**Əvvəl və sonra.** 0,72 s gərmənin sonunda hədəf görünüşdən çıxdıqda və ya dost qabağa keçdikdə bot yenə ox atırdı. Üç yeni sınaq əvvəlcə uğursuz oldu. Bot indi buraxma qərarını verəndə özünün gördüyü ilk təması nəzərə alır. A05 və B05 üçün dostun X mövqeyi 12,37 və 12,42 olduqda 8 ox qalır, 12,50 olduqda bir ox çıxır və 7 qalır. Hədəf ayrı qata keçəndə atış ləğv edilir. Atıldıqdan sonra yola çıxan maneə oxu fiziki olaraq dayandıra bilər.

**Yoxlama.** Təmiz qovluqda `node check.js` və `node check.js --release` 177/177, buraxılan 0. Əlavə `m0-qa e9d5333` dəstində `node --test qa-*.test.js` 19/24 oldu. Bütün 13 mexanika və rəqib yoxlaması, o cümlədən AI qolunun QA-106 düzəlişi keçdi. Qalan beş hal eynianlı təmas, vaxt, göstərici, düymə və məcburi keçidə aiddir. Növbəti addım giriş və vaxt itkisidir.

## 29 dekabr · QA-102 · Buraxılış, keçid və ləğv

**Əsas.** `m0-game d89d85c` və `m0-night 31aa40d`. Dəyişənlər `battle.js`, `app.js`, `ui-tests.js` və bu qeyd.

**Təkrar.** On əlavə sınaqdan səkkizi düzəlişdən əvvəl uğursuz oldu. Klaviatura və siçanla buraxılışdan sonra həmin kadrda Tab atışı itirirdi. Sol düymə basılı ikən sağ düymə dəyişikliyi yalnız `pointermove` ilə gələ bilirdi. İkinci göstərici, qəfil tutma itkisi və çox qısa blok da səhv nəticə verirdi.

**Davranış.** `Battle.acceptRelease(s, aim)` canlı oxçunun gərdiyi yay üçün döyüş nömrəsini, atıcını, gərmə nömrəsini, gücü və istiqaməti bir dəfə saxlayır, qəbul zamanı `true` qaytarır. Tab yalnız gərilməni dayandırır. Atış itkini və ləğvi nəzərə alandan sonra icra edilir. Sağ düymə və ya Shift yayı endirir. Yenidən gərmək üçün hücum düymələrini buraxmaq lazımdır. Normal siçan buraxılışından sonra gələn tutma itkisi qəbul olunmuş atışı silmir.

**Yoxlama.** Təmiz qovluqda `node check.js` və `node check.js --release` 187/187, buraxılan 0. Chromium 141-də buraxılış və Tab arasında 0 və 20 ms olanda hər iki halda 7 ox qaldı, 1 ox uçdu. Basılı halda keçid, blok, fasilə və eyni addımda atıcının itkisi 8/0, gec itki 7/1 verdi. Komandir itiriləndə A02 səlahiyyəti aldı, A05-in bir oxu uçdu. Sol və sağ düymələr birlikdə, qəfil tutma itkisi və ondan sonrakı adi klik ayrıca sınandı. Səhifə xətası olmadı.

**Qalan iş.** Girişin təmizlənməsi zamanı itən saat qalığı, panelin gec yenilənməsi və taymerin yuvarlaqlaşdırılması ayrıca düzəliş tələb edir.

## 29 dekabr · QA-101, QA-104, QA-107, QA-110, QA-114 · Vaxt və idarəetmə

**Əsas.** `m0-game 23ad30b` və `m0-night 3b9165e`. Dəyişənlər `app.js`, `ui-tests.js` və bu qeyd.

**Problem.** Təkrarlanan Tab keçidində, seçilmiş oxçunun itkisində və P ilə davamda vaxt itirdi. Yuvarlaqlaşdırma 80 ms-də üç addım emal edir, 29,96 s-də isə 30,0 göstərirdi. Beş yeni sınağın beşi də əvvəlcə uğursuz oldu.

**Düzəliş.** Toplanmış vaxt yalnız yeni döyüşdə sıfırlanır. 20 ms həddində üzən nöqtə xətası üçün 0,0000000001 s dözümlülük var. 19,999 ms addım yaratmır. 80 ms və 4 × 20 ms eyni nəticəni verir. 130 × 16 ms-də hər 13-cü kadrda Tab ilə 2,08 s alınır. Məcburi keçiddə 900 ms və 45 × 20 ms eyni 5,70 s nəticəsini verir, panel dərhal A01-ə keçir. P və Esc fasiləni açıb bağlayır. Nəzarət vaxtı aşağıya doğru onda birə kəsilir. 29,96 s-də 29,9 görünür, rəqib daxil olarsa vaxt sıfırlanır.

**Yoxlama.** Təmiz qovluqda `node check.js` və `node check.js --release` 207/207, buraxılan 0. Əlavə `qa-visual.test.js` dəstinin 5/6 sınağı keçdi, qalanı QA-109-dur. Chromium 141-də oxun buraxılması üçün doqquz nümunə və iki düzülüşün klaviatura gedişləri təkrarlandı, səhifə xətası olmadı. Növbəti iş bərabər təmasda sıra asılılığı və əmr panelidir.

## 29 dekabr · QA-108 · Eyni nöqtədə qalxan və bədən

**Əsas.** `m0-game c37ced8` və `m0-night 3b9165e`. Dəyişənlər `battle.js`, `game-tie.test.js` və bu qeyd. `m0-qa e9d5333` qolunun `qa-first-contact.test.js` faylı sınağa ayrıca əlavə edildi.

**Əks nümunə.** Eyni məsafədə olan B02 və B03 üçün sıranı çevirmək qılıncla zərəri sıfırdan 39-a dəyişirdi. Divar küncündə yuvarlaqlaşdırma xətası bədəni daşdan qabağa keçirirdi. Yeni səkkiz sınağın hamısı əvvəlcə səhvi tapdı. QA-nın üç nümunəsində yalnız eynianlı təmas uğursuz idi.

**Qayda.** Həqiqi birinci təmas qalır. Bərabər olduqda əvvəl daş, sonra silahı qarşılayan ön blok, sonra bədən, eyni üstünlükdə sabit döyüşçü ID-si seçilir. Arxadan vurulan qalxan adi bədən kimi davranır. Nişangah, qılınc və uçan ox eyni üstünlüyü işlədir. Bu sıralama QA-nın təklifinə əsaslanan işçi qərardır.

**Yoxlama.** ±5 sm, eyni məsafə, ön və arxa blok, divar küncü, hər iki siyahı sırası ilə ayrıca 11/11 keçdi. Təmiz qovluqda həmin QA faylı daxil olmaqla `node check.js` və `node check.js --release` 218/218, 0 buraxılan. Növbəti iş ekranın idarəetmə zolaqları, əmr alan qalmadıqda panel və fasilədə təkrar çəkilişdir.

## 29 dekabr · Kamera, kiçik ekran və QA-116/117

**Əsas.** `m0-game 275d8aa`, `m0-night 3b9165e` və əlavə olaraq `m0-qa df749c7` qolunun giriş, siçan və birinci təmas sınaqları. Dəyişənlər `app.js`, `style.css`, `ui-tests.js` və bu qeyd.

**Təkrar.** 640×480 ölçüdə oxçu öz məlumat panelinin, 1366×768-də D ilə 1,36 s və S ilə 1,20 s hərəkətdən sonra A01 xəritədə piyada düyməsinin altında qalırdı. Əvvəlki kamera ilə hər iki yeni proyeksiya sınağı uğursuz idi. İndi xəritə bütün sərhədi idarəetmə və məlumat zolaqlarının arasına yerləşdirir. Oxçuya keçid, yaxın kamera və siçanla nişanalma eyni proyeksiyadan istifadə edir.

**Əlavə qüsur.** QA-nın göstəricisiz ləğv nümunəsində hadisə verilməyəndə istisna yaranırdı. Aktiv göstərici olmayan ləğv indi vaxt və atışa toxunmur. `23ad30b` ilə verilən sağ düymə və buraxılış düzəlişləri QA-116/117 üçün hər iki düzülüşdə 8/8 keçdi. Hər iki istiqamət üçün sonrakı siçan hərəkətinin buraxılmış oxu çevirmədiyi də yoxlandı.

**Nəticə.** Təmiz qovluqda `node check.js` və `node check.js --release` 239/239, 0 buraxılan. Chromium 141 ilə 12 yoxlama qrupu, o cümlədən 13 ölçüdə hərəsində üç baxış, cənub kənarı, həqiqi fokus itkisi və yenidən başlatma keçdi. Ölçülən örtülmə, səhifə, sorğu və konsol xətası olmadı. Ayrı taktiki sınaqda iki planın çarpaz nəticəsi saxlandı. Bu, mobil toxunma idarəsi və ya cihaz məhsuldarlığı üçün qəbul deyil. Növbəti iş QA-109 və QA-112-dir.

## 29 dekabr · QA-121, QA-112, QA-109 · Fasilə, yekun və əmr alanlar

**Əsas.** `m0-game b770fd7`, `m0-night 7966372`. Dəyişənlər `app.js`, `index.html`, `style.css`, `ui-tests.js` və bu qeyd. Əlavə audit üçün `qa-first-contact`, `qa-idle`, `qa-inputs`, `qa-pointer`, `qa-resume` və `qa-visual` sınaqları işə salındı.

**P0.** Fasilədə kadr gəlmədikdə 200 ms rəqibə vaxtından qabaq qələbə verirdi, 5000 ms isə ikinci fasilə yaradırdı. QA-121 əvvəl 2/6, sonra 6/6 keçdi. Başlanğıc, davam və təkrarda vaxtın istinad anı monoton saatdan yenilənir. Əvvəlki aktiv vaxtın 20 ms-dən kiçik qalığı davamda saxlanır, təkrarda sıfırlanır.

**Panel və görüntü.** Əmr alan yoxdursa hər iki düymə sönür və səbəb onların arasında görünür. Dəstə dəyişəndə əmr qəbul edə bilən döyüşçü varsa düymələr açılır. Fasilə və yekun panelinin arxasında 30 sabit kadrda əvvəl 30 dəfə, indi 0 dəfə əlavə çəkiliş var. Ölçü, Canvas bərpası, davam və təkrar yeni kadr yaradır. Bunlar çəkiliş saylarıdır.

**Yoxlama.** Təmiz qovluqda `node check.js` və `node check.js --release` 258/258, buraxılan 0. Chromium 141-də 640×480 ölçüdə xəbərdarlıq görünür. İdarə olunan saatla 38,20 s-də kadr gəlməyən 200 və 5000 ms fasilədən sonra 20 ms oyun vaxtı əlavə etdik. Davamda 38,22 s, yeni döyüşdə 0,02 s alındı, heç birində qələbə və təkrar fasilə olmadı. 12 brauzer qrupu və iki taktikanın gedişləri də keçdi. Bu sınaqlar fiziki cihazın yuxu rejimini ölçmür.

**Növbəti iş.** Q1 bağlananda piyadaların ilişməsi, QA-123-də yeni döyüşçünün göstərici ləğvi, QA-124-də yol müşahidəsi. QA-122 üçün təsdiqlənmiş taktika sınağı saxlanılıb.

## 29 dekabr · Q1 · Tutulmuş qapıdan alternativ yol

**Əsas.** `m0-game 6dbfc12`, `m0-night 6e5e87d`. Dəyişənlər `battle.js`, `game-gate.test.js` və bu qeyd. PM-in QA-121 üçün paralel həlli ilə eyni altı sınağı keçən oyun qolundakı həll saxlanılıb.

**Qüsur.** Qapının ortasında sahibsiz at olanda üç piyada 20 saniyədən sonra da divarla atın arasında qalırdı. Beş yeni sınaqdan dördü əvvəl uğursuz oldu. Oyunçu gedişində də A01 qapıda itiriləndə A03 və A04 irəli əmrini yerinə yetirə bilmirdi.

**Həll.** Döyüşçü öz qatında gördüyü hərəkətsiz atı xatırlayır. Marşrut qrafında həmin maneənin kənarları nəzərə alınır. Yer bir nəfərlikdirsə yaxınlıqdakı piyadalar növbə ilə keçir. Keçid bağlanıbsa şərq yolu seçilir. Yeni yaranan maneənin daxilində qalan döyüşçü əvvəl geri çəkilə bilir. Q1-in fiziki en həddi dəyişməyib. Divar arxasındakı görünməyən at üçün erkən istiqamət dəyişikliyi yoxdur.

**Yoxlama.** Təmiz yığım və buraxılışda `node check.js`, `node check.js --release` 275/275, buraxılan 0. `m0-qa 391346c` üzrə dörd əlavə faylın 16/16 sınağı, o cümlədən QA-125 daş və ön blok sərhədləri keçdi. Chromium 141-də yol düzülüşündə D ilə 1,16 s, W ilə 0,50 s, A01 itkisi, Tab və 2/E gedişində A03 və A04 şərqdən keçdi, 8 ox qaldı. Səhifə xətası yox idi.

**Sərhəd.** Bu sınaq şərq yolu da tutulanda və ya bir neçə at keçidi tam bağlayanda çatmağa təminat vermir. Alternativ yol tapmaq qələbə zəmanəti vermir. Növbəti iş QA-123 və QA-124-dür.

## 29 dekabr · QA-123 · Göstəricinin yeni sahibi

**Əsas.** `m0-game 25c09b8` və `m0-night 6e5e87d`. Dəyişənlər `app.js`, `battle.js`, `ui-tests.js` və bu qeyd.

**Qüsur və düzəliş.** A05 yayı buraxır, dərhal Tab basılır, yeni komandir sağ düyməni basır və tutma itir. Ləğv əvvəlki oxçunun atışını da silirdi. Göstərici indi basıldığı döyüşü və döyüşçünü saxlayır. `Battle.cancel(s,{battle:s.id,id:s.selected})` yalnız həmin sahibin niyyətini ləğv edir. Parametrsiz `Battle.cancel(s)` fasilədə bütün niyyətləri təmizləyir. Yad və çatışmayan göstərici nömrəsi nəzərə alınmır.

**Sınaq.** `qa-handoff.test.js` əvvəl 5/7, sonra 7/7 keçdi. Siçan sınaqları ilə 15/15. Təmiz nüsxədə oyun və əlavə yeddi QA faylı ilə `node check.js` və `node check.js --release` 300/300, buraxılan 0. Chromium 141-də göstəricinin həqiqi tutması buraxılanda A01 və varis A02 üçün A05-in 7 oxu qaldı və 1 ox uçdu. A05 özü ləğv edəndə 8 ox qaldı, atış olmadı. Səhifə xətası yoxdur. Fiziki toxunma cihazı sınağı açıqdır. Növbəti iş son anda yaranan maneə və müşahidə qeydidir.

## 29 dekabr · QA-124 · Döngə və süvari haqqında ayrı müşahidələr

**Əsas.** `m0-game 23e2a7e`, `m0-night 6e5e87d`. Dəyişənlər `app.js`, `battle.js`, `ui-tests.js` və bu qeyd.

**Təkrar.** Ehtiyat düzülüşündə 4/E, 33 addım sonra Tab. Oxçu döngəni də, kənarda dayanan B06-nı da görürdü, panel isə yenidən yolu yoxlamağı istəyirdi. İki sınaqdan biri uğursuz idi.

**Həll.** Döngə müşahidə edilirsə, orada süvari görünməməsi ayrıca qeyd olunur. Həmin anda başqa yerdə görünən süvari üçün `intel.bendCheck.elsewhere` doğru olur və gediş tarixçəsində ayrıca müşahidə yaranır. Yeni məlumat yalnız oxçunun gördüyündən götürülür. 32 addımda yalnız döngə, 33 addımda hər iki xəbər görünür. 80 addımda döngə görünmədiyi üçün yol haqqında yeni xəbər yoxdur.

**Yoxlama.** `node check.js` və `node check.js --release` 302/302, buraxılan 0. Chromium 141-də 32, 33 və 80 addım, xəritə, komandirə qayıdış, yekun qeydləri və beş ölçü yoxlandı. Ekran xaricində görünən əsgərin dəqiq koordinatı paneldə açılmır. Növbəti iş QA-128-də at itkisindən sonrakı yol və QA-129-da toxunan oxdur.

## 29 dekabr · QA-128 və QA-129 · Son anda yaranan maneə və toxunan ox

**Əsas.** `m0-game ddabecc` və `m0-night c2de54a`. Əlavə olaraq `m0-qa c5e2f58` əsasında `qa-horse-boundary`, `qa-tangent` və `qa-handoff` sınaqları tətbiq edildi. Dəyişənlər `battle.js`, `game-contacts.test.js`, `game-horse-contact.test.js` və bu qeyd.

**QA-128.** 359,9951785714-cü saniyədə B06 itiriləndə əvvəlcədən hesablanmış yola görə A05 yeni at maneəsini nəzərə almırdı. 20 ms addımı ilə heç-heçə, 1 ms ilə B qalib idi. Beş yeni sınaqdan üçü uğursuz oldu. İndi at yaranan kimi yalnız addımın qalan hissəsində hərəkəti, meydanın sərhəd keçidlərini və uçuşdakı oxların hədəflərini yenidən hesablayırıq. Dəstə əmri, zərbə və yay gərilməsi ikinci dəfə tətbiq edilmir.

**Əks sınaq.** 20, 5 və 1 ms addımla əvvəl yaranan at girişi kəsir, B qalibdir. Sağ qalan süvari, sərhəddə və ya ondan sonra yaranan at əvvəlki girişi ləğv etmir. Yeni maneədən uzaqlaşmaq və ayrı qatda keçmək mümkündür. Meydandan 3 m kənarda ikinci oxun əvvəlki hədəfə çatmaması və əksinə, dayanan oxçuya çatması ayrı yoxlanıb. Sıra dəyişəndə əlavə itki və hökm yaranmır.

**QA-129.** Radiusların cəmi 0,435 m olduqda tam toxunan oxun nəticəsi addımdan asılı idi. Kvadrat tənliyin yuvarlaqlaşdırma xətası həmin hesabın miqyası ilə məhdudlaşdırıldı. Toxunma hər iki istiqamətdə, 1,5 və 3 m uzaqlıqda, üç addım ölçüsündə təmas sayılır. 1 mm kənar boşluq həmişə saxlanır, 1 mm içəridə həmişə zərər dəyir.

**Nəticə.** Təmiz yığımda `node check.js` və `node check.js --release` 319/319, buraxılan 0. Chromium 141-də şərq yoluna çıxış, kadr gəlməyən fasilə, yeni döyüş və əmr alan qalmayan panel təkrarlandı. Bunlar idarə olunan kadr sınaqlarıdır. Növbəti iş eyni vaxtda əmr, itki və təkrarın bütün sıralarını və iki taktikanın vaxt həssaslığını yoxlamaqdır.

## 29 dekabr · QA-131 · Fasilədən əvvəlki fəal vaxt

**Əsas.** `m0-game d80cdd1` və `m0-night c2de54a`, əlavə olaraq `m0-qa cdb3cad` üzrə fasilə sərhədi, əvvəlki təmas və göstərici sınaqları. Dəyişənlər `app.js`, `ui-tests.js` və bu qeyd.

**Təkrar.** 359,98-də qalan son addımın 15 ms-i kadrla, 5 ms-i kadr gəlmədən keçirdi. Fasiləyə qədər tamamlanmış 20 ms itəndə rəqibin nəzarət qələbəsi heç-heçəyə çevrilirdi. Altı QA-131 sınağından yalnız üçü keçirdi.

**Düzəliş.** Ekran düyməsi, P, Esc, fokus itkisi və səhifənin gizlənməsi fəal vaxtı əvvəlki düymələrlə hesablayır. Nəticə yaranıbsa fasilə onu əvəz etmir. Gec gələn kadr saatı geri çəkmir. Uzun donma üçün əvvəlki bir saniyə həddi saxlanılıb.

**Sınaq.** 19, 20 və 21 ms, on təkrar, yubanmış kadr və yenidən başlatma ilə QA-131 6/6, QA-121 6/6 keçdi. Yeni idarə sınağında 21 ms sağa, fasilə, sonra 19 ms sola hərəkət döyüşçünü başlanğıc nöqtəsinə qaytardı. Son anda qazanılmış nəticə bir dəfə göstərildi. Təmiz qovluqda `node check.js` və `node check.js --release` 327/327, 0 buraxılan. Vaxt nümunələri idarə olunan saatla yoxlanıb. Növbəti iş eyni andakı əmrlərin və taktikanın təkrarlana bilməsidir.

## 29 dekabr · Əmr, itki, təkrar və taktika həssaslığı

**Əsas.** `m0-game 334b809`, `m0-night c2de54a` və əvvəlki dörd əlavə QA faylı. Yeni fayllar `game-command-race.test.js`, `game-cross-plan.test.js` və yenilənən bu qeyd.

**Hadisələrin sırası.** Hər iki düzülüşdə eyni döyüş ID-si ilə əmr, itki və təkrarın altı sırası A, B və ikiqat itki üçün sınaqdan keçirildi. Köhnə döyüşdə ən çox bir hökm qaldı. Yeni döyüşə nə gecikmiş əmr, nə qəbul edilmiş atış, nə də keçmiş hökm keçdi. 01 və 02 itiriləndə 03 əvvəl qəbul olunmuş əmri dəyişə bildi. Müvəqqəti nüsxədə döyüş nömrəsinin əmr yoxlamasını siləndə hər iki düzülüş sınağı qırıldı.

**QA-122.** Əvvəlki iki taktika və səkkiz oxlu gedişlər saxlanılıb. Əlavə cütdə Tab 0,5 və 1,0 s, piyada 2,0 s, oxçu 11,0 s irəli gedir. Tək dəyişən süvari əmridir.

| Süvari irəli | Yolda | Ehtiyatda |
|---|---|---|
| 6,60 s | A | B |
| 7,60 s | B | A |

`node game-cross-plan.test.js --dense` ilə hər üç əmrin vaxtı öz mərkəzindən −0,10…+0,10 s aralığında 20 ms addımlarla ayrıca dəyişdirildi. 11 × 11 × 11 × 2 plan × 2 düzülüş olmaqla 5 324 simulyasiyada həmin çarpaz nəticə alındı. Bu, bir parametrli sınaqdır. Ölçü `d80cdd1` döyüş qaydaları və `c2de54a` rəqibinə aiddir. İlkin 6,50 s namizədi aralıq vaxtların hamısında bu nəticəni vermirdi. İnsan oyunçunun uğur ehtimalı ölçülməyib.

**Yoxlama.** `node check.js` və `node check.js --release` 331/331, 0 buraxılan. Chromium 141-də 12 brauzer qrupu, taktika gedişləri, ayrıca fasilə sərhədi keçdi. İdarə olunan vaxtla fasilə sınaqlarında əvvəl 36/57, sonra 57/57 keçdi. Gizlənmə süni hadisə ilə, Esc, düymə və fokus itkisi brauzer hadisələri ilə yaradılıb. Növbəti iş QA-132–134 üzrə durğunluq və at ətrafında hərəkətdir.

## 29 dekabr · QA-132 · Ox bitəndən sonra yaxın döyüş

**Baza və dəyişiklik.** Oyun `61a11c8`, inteqrasiya `c2de54a`, QA `972326a`. `battle.js`, `game-archer-melee.test.js`, `GAME.md`. Oxsuz iki oxçunun təyin olunmuş nöqtələri yaxın döyüş üçün hədəf axtarış məsafəsindən aralı idi. İndi yalnız irəli əmrli, meydanda olan və oxu bitmiş bot mübahisəli meydanın daxilində gördüyü rəqibə yaxınlaşır. Saxla əmri, seçilmiş oyunçu, başqa qat və meydandan kənardakı rəqib üçün bu qayda işləmir.

**Sübut.** Yeni sınaqlar əvvəl 3/5, sonra 5/5. Təmiz qovluqda `node check.js` və `node check.js --release` 316/316, 0 buraxılan. Chromium 141-də 12 qrup və taktika yoxlaması keçdi. Açıq yolda 1,34 s piyada, 6,14 s oxçu, 9,52 s süvari irəli əmrlərindən sonra 23-cü saniyədə iki oxçunun da sursatı sıfırdır. Əvvəl 360 s durğunluq vardı. İndi 24,78 s-də B tam itki verir və A qalib gəlir.

**QA-ya qeyd.** Ayrı `qa-bow-path.test.js` bu versiya ilə 0/2-dir. Hər iki sınaq 30-cu saniyədə hələ iki oxçunun da sağ olmasını tələb edir. Eyni faylın müşahidə vaxtını 23 s seçən diaqnostik surətində 2/2 keçir. Rəsmi QA faylına toxunulmayıb. Təklifim ilk dəfə hər ikisinin oxu bitib meydan mübahisəli olanda müşahidəyə başlamaqdır. QA-135 üzrə giriş vaxtı və QA-133/134 üzrə boş atların yanından çıxış hələ açıqdır.

## 29 dekabr · QA-135 · Kadrlar arasındakı idarə

**Baza.** Oyun `f516b84`, inteqrasiya `c2de54a`. `app.js`, `ui-tests.js`, `GAME.md`. Əvvəl 400 ms kadr gəlməyəndə sonrakı 20 ms D basışı 0,118 m əvəzinə 2,478 m yol verirdi. İndi yeni idarə qəbul ediləndə həmin ana qədərki tam addımlar əvvəlki vəziyyətlə tamamlanır. Döyüş bitibsə giriş dayandırılır. Göstəricinin sahibi də yenidən yoxlanır. Kamera ayrıca kadr vaxtından istifadə edir.

**Təkrar yoxlama.** `qa-input-time.test.js` əvvəl 2/7, sonra 7/7. Yeni dörd UI sınağı əvvəl 0/4, sonda 4/4. Müxtəlif DOM nüsxələrindən gələn iki siyahının müqayisəsini eyni mühitdə qurduq. `node check.js` və `node check.js --release` 353/353, 0 buraxılan. Əsas dəstə QA-nın at, toxunma, ötürmə, fasilə hədləri, fasiləöncəsi giriş və düymə vaxtı sınaqları əlavə edilib. `b08e642`-dəki yeni `qa-late-actions.test.js` ayrıca 4/4.

**Brauzer.** İdarə olunan saatla Chromium 141-də eyni girişin gec və normal kadrları əvvəl 2/24, indi 24/24 uyğun gəlir. Fasilə sərhədləri 57/57, ümumi 12 qrup və iki düzülüşün taktika yoxlaması da keçdi. Brauzer xətası qeydə alınmadı. Fiziki klaviaturanın gecikməsi ölçülməyib. Növbəti yoxlama QA-136 üçün ilk maneəyə qədər yol, QA-137 üçün son rəqib versiyası ilə taktika sınağıdır.

## 29 dekabr · QA-136 · Maneəyə qədərki yol

**Baza.** Oyun `439d636`, inteqrasiya `c2de54a`, QA `b08e642`. Dəyişənlər `battle.js`, `game-horse-contact.test.js`, `GAME.md`. Əvvəl boş at addımın son nöqtəsini tutanda qanuni hissə də itirdi. İndi yol ilk təmasa qədər adi sürətlə gedilir. Bundan sonrakı müddətdə dayanmış hədəfə görə oxun təması və meydan hesabı yenidən qurulur. Atın yaranması və ya yolun bitməsi hücumu yenidən işə salmır.

**Nəticə.** `qa-horse-path.test.js` əvvəl 2/5, indi 5/5. X=3,85-də maneə 4,99-dadır. A05 ondan əvvəl 359,9857971-də meydana girir və nəticə vaxt üzrə heç-heçədir. X=3,87-də maneə 5,01-dədir və B nəzarətlə qalib gəlir. Bir və iki at, sonrakı ox, tərsinə sıralama, 20/5/1 ms addımlar keçdi. Öz iki yeni sınağım əvvəl 0/2, indi 2/2. Xəttin tam üstündə dayanma, öncədən mövcud at, başqa qat, geriyə çıxış və 15 ms-də ikinci ox da yoxlanıb.

**Qəbul.** Əvvəlki 353 sınağa gec əmrlər, atın yolu, yenilənmiş oxçu sınaqları və iki yeni sınaq daxil edildi. `node check.js` və `node check.js --release` 370/370, 0 buraxılan. Chromium 141-də 12 ümumi qrup keçdi. QA-132 üçün yenilənmiş iki canlı və iki sabit vəziyyət, əks gedişlərlə 6/6. Əvvəlki 30 s ilkin şərti artıq yoxdur. QA-133/134 və son AI ilə QA-137 bu saydan kənarda, ayrıca yoxlanır.

## 29 dekabr · QA-133 və QA-134 · Boş atların yanından çıxış

**Baza.** Oyun `b20f40f`, inteqrasiya `c2de54a`, QA `a5f7d5f`. Fayllar `battle.js`, `game-horse-progress.test.js`, `game-mount-detour.test.js`, `GAME.md`. İrəli əmri olan, təmasda olmayan bot meydandan kənarda gördüyü boş atın yanında 0,30 s ərzində 0,25 m-dən uzağa gedə bilmirsə qanuni çıxış axtarır. Eyni qat, divar, keçid, sürət və atdan məsafə tələbləri saxlanır. Hədəfə birbaşa yol yoxdursa meydanda çatmaq mümkün olan nöqtə və ən çox bir ara nöqtə seçir. Saxla əmri həmin gedişi kəsir.

**Əks sınaq.** 11 yoxlamadan əvvəl 4-ü keçdi. İlk yayınma B06-nı meydanda saxlasa da hədəfə 0,336 m yaxınlaşdırırdı. Maneəyə gedən istiqamətin açıq hissəsini nəzərə alandan sonra irəliləyiş 0,987 m oldu. İki atın sırası çevriləndə də keçir. 11/11, o cümlədən QA-nın üç real gedişi keçdi. ±0,10 m aralığında beş X və beş Y yerdəyişməsi, iki at sırası və 10/20 ms addımlarla piyada 100/100, süvari 100/100 meydana girdi. Bu diaqnostik nümunələrdə sürət həddi aşılmadı.

**Yoxlama.** `node check.js` və `node check.js --release` 386/386, 0 buraxılan. Chromium 141-də idarə olunan vaxtla klassik B04 16,02 s-də, ehtiyat düzülüşündə B06 35,02 s-də meydanda idi. Yeni `fd70f05` komandiri ilə ayrıca sınaqda maneə nümunələri keçir. İki fərqli taktika gözləntisi QA-137 və QA-138 üzrə hələ açıqdır. Bu həll daha çox döngə tələb edən hər maneə düzülüşündə çıxışa zəmanət vermir.

## 29 dekabr · QA-138 · Sursat sınağını taktika dəyişikliyindən ayırmaq

**Baza.** Oyun `fe260d0`, inteqrasiya `c2de54a`, QA `a5f7d5f`, əlavə rəqib `fd70f05`. Dəyişənlər `game-archer-melee.test.js` və `GAME.md`. Son rəqib versiyasında 81924 gedişində A05 oxlarını bitirmədən itirilə bilir. Köhnə sınaq iki sağ və sursatsız oxçu axtardığı üçün 4/5-də dayanırdı.

**Düzəliş.** Canlı ssenari üç əmri, real hərəkəti, tək hökmü və uyğun təmas yarandığı müddətdə durğunluğu yoxlayır. Ayrı sabit sınaq 6,64 m aralı, hərəsi 22 canla qalan iki sursatsız oxçunun aydın atış xəttini, məsafəni qısaltmasını və zərbə endirməsini tələb edir. Məhsulun qaydaları dəyişməyib.

**Sınaq.** Hər iki rəqibdə öz sınaqlarımla QA-nın oxçu və piyada sınaqları birlikdə 13/13. `fd70f05` ilə müvəqqəti nüsxədə yaxınlaşmanı söndürəndə 6 sınaqdan 2-si, o cümlədən yeni sabit nümunə qırıldı. Təmiz inteqrasiya nüsxəsində `node check.js` və `node check.js --release` 387/387, 0 buraxılan. Yeni rəqib üçün çarpaz vaxt cütü QA-137-də ayrıca qalır.

## 29 dekabr · Birgə qəbul · QA-133, QA-134, QA-137 və QA-138

**Sınanmış mənbələr.** `m0-night c2de54a` üzərinə `m0-game 9789243`, `m0-ai 99e28bc` (icra mənbəyi `d891fe2`), `m0-world 1273b95` və `m0-qa 223f886` (sınaqlar `a5f7d5f`) götürülüb. QA-nın 03:54 təhvilində hərəkət üçün yoxladığı GD mənbəyi `b20f40f` idi. Hərəkət düzəlişi daha sonrakı `fe260d0` commitindədir. Bu qeyddə yalnız `GAME.md` dəyişir.

| Yoxlama | Nəticə |
|---|---|
| Yeni birgə mənbədə `node check.js` və `node check.js --release` | Hər ikisi 420/420, 0 buraxılan |
| QA-nın üç gedişi, piyada və süvari əks sınaqları, maneə sərhədi | 23/23, ümumi saya daxildir |
| QA-133, 4,24 / 5,90 / 22,56 | B04 ilk dəfə 15,48 s-də meydana girir. Hər üç əmri 60 ms erkən və gec verəndə 15,42 və 15,54 s. |
| QA-134, 3,20 / 4,38 / 27,24 | B06 34,58 s-də meydana girir. 34,20-dən 37,20-yə qədər istiqamətin 90°-dən çox dəyişməsi 135-dən 15-ə düşüb. 60 ms erkən əks hal da keçir. |
| Chromium 141, idarə olunan saat | 12 qrup, hər iki Dar döngə strategiyası, B04 və B06 meydanda. Konsol və səhifə xətası yoxdur. |
| QA-137, `node game-cross-plan.test.js --dense` | Piyada 2,00 s, oxçu 11,00 s. Süvari 6,60 s olanda A/B, 7,60 s olanda B/A. Üç vaxtın hər biri ±100 ms, 20 ms addımla, 5 324 gedişin hamısı uyğun gəldi. |
| QA-138 | Canlı döyüş və sabit 6,64 m həndəsəsi keçir. |

**Qərar.** `fd70f05` rəqibi ilə birlikdə 418/419 idi. Yalnız vaxt cütü qırılırdı. Alternativ taktika seyrək nümunədə keçsə də 20 ms aralı addımların hamısında keçmədi. Yeni rəqib komandiri ilə ilkin gözləntilər qorunub, taktika sınağında qalib dəyişdirilməyib.

**İnteqrasiya.** Yerli birgə HTML 153 229 baytdır, SHA-256 `5a08a52143761540a20f8e22df886217aae913f37ed9a37a7570b4f3267c8310`. Bu yoxlama dərc edilmiş paketə aid deyil. Yığımı inteqrasiya qoluna layihə rəhbəri daxil edir. QA-139 AI hesabatındakı ölçmə intervalına aiddir. Windows, HP Victus, beş oyunçu və tam 3D sınaqları ayrıca qalır.

## 29 dekabr · Fasilə menyusunda istənməyən təkrar

**Baza.** Oyun `e07c042`, inteqrasiya `c2de54a`, QA `223f886`. `app.js`, `ui-tests.js`, `GAME.md`. Chromium 141-də Enter, Tab, Boşluq basılı, Esc, iki dəfə Tab ardıcıllığında fokus “Yenidən başla” düyməsinə keçir. Basılı Boşluğun təkrar siqnalı və buraxılması heç bir yeni seçim olmadan döyüşü 01-dən 02-yə keçirirdi.

**Düzəliş və sübut.** Menyuda Boşluq, Enter və rəqəm bölməsindəki Enter üçün təkrar siqnalın brauzerə verdiyi avtomatik klik dayandırıldı. İlk basış və Tab naviqasiyası saxlanır. Yeni DOM sınağı əvvəl 0/1, sonra 1/1. Chromium-da oyun vəziyyətinə və saata müdaxiləsiz eyni səhvi təkrarladım. Düzəlişdən sonra fasilə qorundu, könüllü yeni basış döyüşü bir dəfə sıfırladı. Gecikmiş giriş müqayisələri 24/24 keçdi.

**Yoxlama.** `node check.js` və `node check.js --release` inteqrasiya mənbəyi və əlavə QA ilə 388/388, son dörd rolun birgə nüsxəsində 421/421, buraxılan 0. Növbəti konkret qüsur maili hərəkətin atdan əvvəl meydan sərhədini kəsdiyi halda zaman addımından asılı hökmdür.

## 29 dekabr · Mövcud boş atın yanından maili hərəkət

**Baza.** Oyun `d9ff5a7`, inteqrasiya `c2de54a`, QA `223f886`, dünya `1273b95`, rəqib `99e28bc`. Dəyişənlər `battle.js`, `game-horse-sweep.test.js` və `GAME.md`. QA-nın son `c7c8237` qeydində yalnız AI üzrə sınaq izi dəyişib.

**İki yeni nümunə.** 359,98 s, B nəzarəti 29,98 s. A05 (5,02 / 9) nöqtəsindən yuxarı və sola gedir. Boş at (3,86 / 8,9) olanda meydan sərhədi əvvəl gəlir. Köhnə kod bütün hərəkəti şaquli sürüşməyə çevirirdi. Başqa gedişdə A05 (5,04 / 9) nöqtəsindən sola gedir. (5,012 / 7,8601) nöqtəsindəki at üçün başlanğıc və son nöqtə açıqdır, aradakı hissə maneəni kəsir. 20 ms addımda köhnə kod atın içindən keçirdi. İndi bütün xətt üzrə ilk giriş axtarılır. Həqiqi toxunma, maneədən uzaqlaşma və ayrı qat sərbəstdir. Q1-də sərhədin özündə qalan bot da çıxış axtarır.

**Sübut.** Yeni altı sınaq əvvəl 4/6, sonra 6/6. Hər birində sağ və sol, 20/5/1 ms yoxlandı. Chromium 141-də 10 idarə olunan son an nümunəsi, real düymələrlə əvvəl 6/10, indi 10/10. Ayrı həndəsə yoxlamasında 7 hərəkət bucağı × 9 təmas bucağı × 7 təmas vaxtı × 2 tərəf × 2 hərəkət növü. 1 764 vəziyyətin əvvəl 832-də ən azı bir addım ölçüsü hökmü səhv verirdi. Düzəlişlə 5 292 gedişdə səhv hökm, təmas yeri və vaxt sapması qeydə alınmadı. Qapının ayrıca 459 nümunəsində qaçaq keçid aşkarlanmadı.

**Yığım.** `node check.js` və `node check.js --release` inteqrasiya mənbəyi və əlavə QA ilə 394/394, yuxarıdakı dörd işçi qolun birgə nüsxəsində 427/427, buraxılan 0. İlkin iki taktika Chromium-da keçdi. Bu say birgə yığıma aiddir. Əvvəlki fokus düzəlişi ilə menyu və idarə üçün geniş brauzer dəsti 18/31-dən 31/31-ə qalxdı, təbii saatla klaviatura naviqasiyası 3/3 keçdi. Yaxın məsafədə bir neçə cismin bir-birini eyni anda sıxması ayrıca riskdir.

## 29 dekabr · Toqquşma sınağının komanda üçün təkrarı

**Əsas.** `m0-game 797765c` üzərinə `game-horse-sweep.test.js` və bu qeyd. GitHub-dan əvvəlki 17 dəyişmiş mənbə və sınaq faylı yenidən endirildi. Yerli mənbə ilə bayt fərqi yoxdur. Həmin qolun öz `check.js` faylı müstəqil buraxılış yoxlaması aparmır. Buraxılış yoxlamaları `m0-night` vasitəsi ilədir.

**Sınağın qaydası.** `node game-horse-sweep.test.js --dense` ayaq və atlı hərəkət üçün əvvəlcədən seçilən toxunma normalından atın mərkəzini qurur. Sərbəst yol meydanın xəttini düz 10 ms-də kəsir. Maneəyə 9 ms-də çatan B nəzarətini poza bilmir, 10 və 11 ms-də çatan pozur. Hər uğursuzluqda iki bucaq, təmas vaxtı, hərəkət növü, tərəf və addım göstərilir. Yeni yoxlama bir sınaq sayılır. `d9ff5a7` hərəkəti ilə 4/7, yeni həll ilə 7/7 və həmin sınaqda 5 292 gediş keçdi.

| Təkrar üçün mənbələr | Faktiki nəticə |
|---|---|
| Tək `m0-game`, `prototype/m0` daxilində `node check.js` | Əvvəl 228/228, əlavə həndəsə sınağı ilə 229/229 |
| `m0-night c2de54a` + GD rol faylları + əlavə QA sınaqları | `node check.js` və `node check.js --release` 395/395 |
| Həmin inteqrasiya bazası + GD, AI `1320b7e`, WG `1273b95`, QA `c7c8237` rol faylları | Hər iki əmr 428/428, buraxılan 0 |

**Hərəkətin vaxtı.** Son yol düzəlişindən sonra klassik B04 ilk dəfə 16,06 s-də meydana girir. Əvvəlki 15,48 s nəticəsi yalnız köhnə mənbəyə aiddir. 60 ms erkən və gec gedişdə 16,00 və 16,12 s. Ehtiyat B06 üçün 34,58 s dəyişməyib. Chromium-da müvafiq olaraq 16,20 və 35,02 s-də ikisi də sağ və meydandadır. Eyni döyüş mənbəyi ilə 5 324 gedişlik süvari vaxtı sınağı keçdi. Növbəti məsələ döyüşçü itiriləndə paneldə hələ qalan köhnə göstərişlərdir.

## 29 dekabr · R02 · İtkidən sonra idarə paneli

**Baza.** `m0-game fed3488`, `m0-night c2de54a`, `m0-qa 4d896e4`, `m0-ai 1320b7e`, `m0-world 1273b95`. Fayllar `app.js`, `ui-tests.js` və bu qeyd.

**Problem və həll.** Oxçu komandanlığı alanda artıq özü ilə yer dəyişmək düyməsi işləmir. Başqa əsgər varsa ona əmr verə bilir. Son əsgər qalanda əmr bölməsi bunu izah edir, hücum və gərilmə göstərişi yerində qalır. Müşahidə paneli ölən oxçuya keçid və ya itirilmiş süvariyə əmr tövsiyə etmir. Görülmüş rəqib xəbəri saxlanır.

**Yoxlama.** İki yeni sınaq 0/2-dən 2/2-yə, Chromium 141-də üç səhnədə idarə olunan itki sınağı 0/3-dən 3/3-ə keçdi. Son oxçu üçün bir buraxılışda oxların sayı 8-dən 7-yə düşdü. 12 brauzer qrupu və hər iki döngə gedişi də keçdi. Tək GD-də `node check.js` 231/231. Əlavə QA ilə inteqrasiya nüsxəsində hər iki yoxlama 397/397, bütün rolların birgə yığımında 430/430, buraxılan 0. Növbəti məsələ dar pəncərədə gizlənən və ilk addımda gecikən yay göstəricisidir.

## 29 dekabr · Oxçunun gərilmə göstəricisi

**Baza.** `m0-game 919782d`, `m0-night c2de54a`, `m0-ai 1320b7e`, `m0-world 1273b95`, QA `1a043d1`. `app.js`, `ui-tests.js`, `GAME.md`. Yayı 240 ms gərəndə ekranda 20% qala bilirdi. Dar pəncərədə ipucu CSS ilə gizlənirdi. İndi həmin kadrın gərilmə faizi geniş görünüşdə əvvəlki yerində, yığcam görünüşdə ox sayının yanındadır. Atış və blok zamanı faiz silinir.

**Sınaq.** İlk 20 ms, 240 ms, tam gərmə, atış, blok və sursat üçün üç ölçülü yeni sınaq düzəlişdən əvvəl qırıldı və sonra keçdi. Chromium 141-də klaviatura ilə eyni atış zamanı 12 ölçü × 4 an üzrə mətn və panel sərhədlərinin 3/48-i uyğun idi, indi 48/48. Səhifə xətası olmadı. Tək GD `node check.js` 232/232. Əlavə QA ilə inteqrasiya yığımı 398/398, birgə yığım 431/431, hər iki yoxlama üsulunda 0 buraxılan. Həmin baxışda hələ meydan və görünən rəqib sayının yeni vəziyyətdən geri qala bildiyini təkrar etdim.

## 29 dekabr · Paneli göstərilən döyüş anına uyğunlaşdırmaq

**Baza.** `m0-game d33479b`, `m0-night c2de54a`, `m0-ai 1320b7e`, `m0-world 1273b95`, QA `cb4c680`. Fayllar `app.js`, `ui-tests.js` və `GAME.md`. Meydan tutulanda panel bir müddət “Meydan boşdur” yaza, ekrana çıxmış süvarinin görünən rəqib sayğacı hələ sıfır qala bilirdi. Hər kadrın əvvəlində hesablanan son vəziyyətlə panel yenilənir. Vaxt dəyişməyibsə eyni işi təkrarlamır. Ölçü dəyişikliyi, əmr, keçid və itki ayrıca yenilənir.

**Sübut.** İki yeni sınaq əvvəl 0/2, sonra 2/2. Chromium 141-də piyada və süvari daxil hamıya irəli əmri verdim, Tab ilə idarəni dəyişdim. Üç səhnə, o cümlədən iki Dar döngə variantı, hərəsində 128 kadr. 20–344 ms aralı 512 kadrda əvvəl nəzarət müddətində 122, saatda 21, statusda 6 və rəqib sayında 3 fərq vardı. Bunlar ayrı göstəricilərdir, eyni kadrda üst-üstə düşə bilər. Sonda hər dördündə 0 fərq. Can, tərəfin sayı və idarə ID-si də uyğundur. 48 ekran ölçüsü və yay vəziyyəti müqayisəsi, ilkin taktika cütü və ümumi 12 brauzer qrupu keçdi. Bu sınaq FPS ölçmür.

**Təkrar.** Tək GD `node check.js` 234/234. Əlavə QA ilə inteqrasiya yoxlamaları 400/400, tam birgə mənbədə `node check.js` və `node check.js --release` 433/433, buraxılan 0. Növbəti risk sürətli istiqamət dəyişikliyində qılıncın göstərilən istiqaməti ilə artıq hesablanmış təmasın fərqidir.

## 29 dekabr · R06 · Zərbənin və atışın istiqaməti

**Baza.** Oyun `bd004c2`, inteqrasiya `c2de54a`, QA `758e9c9`, AI `1320b7e`, WG `1273b95`. Dəyişənlər `battle.js`, `game-facing.test.js`, `GAME.md`. Hücumun hədəfi artıq hesablandığı halda nişanın ani çevrilməsi qılınc və ya yay hərəkətinin qalan hissəsini arxaya çevirirdi. İndi zərbənin 240 ms, ox buraxılışının 220 ms davamı əvvəlki istiqamətdə göstərilir. Yeriş, idarə keçidi və sonrakı hücum mümkündür.

**Sınaq.** Üç sınaq 0/3-dən 3/3-ə keçdi. Tək zərər, arxaya yeni hücum, addımlama, yaydan çıxan ox və təhvil yoxlandı. Chromium 141-də eyni açılışdan başlayan iki gedişdə siçanı zərbədən dərhal sonra əks istiqamətə çevirdim. Başlanğıcda və 100 ms sonra Canvas pikselləri eyni qaldı, 260 ms-də yeni tərəfə döndü. Köhnə nüsxədə 100 ms-də fərqlənirdi.

**Yığım.** Tək GD 237/237. Əlavə QA ilə inteqrasiya 403/403. Bütün rol mənbələri ilə `node check.js` və `node check.js --release` 436/436, 0 buraxılan. Brauzerdə ilkin taktika və 12 ümumi qrup keçdi. Növbəti risk zərbə müddətinin sonunda çox kiçik ədədi qalığın blokun başlamasını 20 ms gecikdirməsidir.

## 29 dekabr · R06, R02 və R01b · Sipər və zərbənin son anı

**Baza.** Oyun `5e58ba6`, inteqrasiya `03ba464`, QA `0df73d4`, AI `9fba0cb`, WG `1273b95`. Dəyişənlər `battle.js`, `game-facing.test.js`, `GAME.md`. QA-148 istiqamət sınağından sonra 240 ms-də qalıq kəsr sipəri bir addım gecikdirirdi. Təkcə kəsri silmək isə 221 ms-də dəyən oxu vaxtından əvvəl saxlayırdı. İndi istiqamət, müdafiə və yeriş sürəti təmas anına görə dəyişir. Sürət dəyişəndə yalnız yol hissələrə bölünür. Ayrı oxçunun buraxılışı tezləşmir. Varisə keçən an əvvəlki giriş və gecikmiş bot bloku kəsilir.

**Tənqidi sınaq.** `node --test game-facing.test.js` əvvəl 5/11, sonra 11/11. 20, 13, 10, 5 və 1 ms addımlar, ön və arxa oxlar, son 39 can, iki ox arasında atın yıxılması, eyni addımda varislik və maneə ilə təmas yoxlandı. 239 ms-də öndən gələn ox zərər verir, 240 ms-də sipər saxlayır. Ölümcül ilk təmasdan sonra gec oxun hökmə təsiri yoxdur.

**Yığım.** Tək oyun qolu 245/245. Yeni inteqrasiya qolunun aidiyyəti faylları ilə tutuşdurulmuş nüsxədə `node check.js` və `node check.js --release` 444/444, buraxılan 0. Chromium 141-də 12 ümumi qrup və taktika cütü keçdi. Əlavə `--dense` sınaqlarında 5 292 həndəsi hərəkət və 5 324 taktiki gediş keçdi. Bunlar ümumi saya əlavə edilməyib. Növbəti risklər kadr gəlməyəndə aralıq girişlər, yayın təkrar gərilməsi və sərhəddəki döyüşçünün vaxtının uzaqdakı təmasdan təsirlənməsidir.

## 29 dekabr · QA-114/135 · Kadr gəlmirsə avtomatik fasilə

**Baza.** Oyun `47c5638`, inteqrasiya `03ba464`, QA `0df73d4`, AI `9fba0cb`, WG `1273b95`. Dəyişənlər `app.js`, `ui-tests.js`, `GAME.md`. Klassik döyüşdə 33,4 saniyədən sonra kadr gəlməyəndə 500 ms-də 2 düyməsini basıb daha 501 ms keçirdim. Əvvəl B 34,125791747 saniyədə qalib elan edilirdi. İndi 33,9 saniyədəki son işlənmiş giriş qorunur və fasilə açılır. Düz 1000 ms olduqda vaxt yenə hesablanır. Davam düyməsi yeni kadr müddətini başladır.

**Sınaq.** Üç yeni DOM sınağı 0/3-dən 3/3-ə keçdi. Chromium 141-in öz saatı ilə kadrların verilməsinə nəzarət edib klaviatura, tutulmuş siçan, adi kadrlar, P və fokus itkisini yoxladım. 4/6-dan 6/6-ya keçdi. İdarə olunan saatla 1000/1001 ms, ardıcıl giriş və qayıdış sınaqları 13/17-dən 17/17-yə, hökm sınaqları 2/3-dən 3/3-ə keçdi. Yerli Chromium nəticəsi hədəf Windows cihazının ölçməsi deyil.

**Yığım.** Tək oyun qolu 248/248. İnteqrasiya ilə `node check.js` və `node check.js --release` 447/447, buraxılan 0. Brauzerdə 12 ümumi qrup və taktika cütü keçdi. Növbəti məsələ 860 ms dolan kimi yayın təkrar gərilmədən ox xərcləməsidir.

## 29 dekabr · R06 · Yayın təkrar gərilməsi

**Baza.** Oyun `582e47e`, inteqrasiya `03ba464`, QA `0df73d4`, AI `9fba0cb`, WG `1273b95`. Dəyişənlər `battle.js`, `game-bow-reload.test.js`, `GAME.md`. Oxçu əvvəlki atışdan 860 ms sonra gərmədən ikinci ox xərcləyə bilirdi. Artıq yalnız gözləmədən sonrakı hərəkət müddəti gərməyə və yavaşımağa hesablanır. Yay qaydasını hər iki tərəfə eyni tətbiq etdim. Sabit hədəf sınağında B05-in ilk oxu 0,74 saniyədə qaldı, ikinci oxu 2,32-dən 2,34 saniyəyə keçdi. Qılıncın ritmini dəyişmədim.

**Sınaq.** Altı yeni sınaq 2/6-dan 6/6-ya keçdi. Dəyişən addımda meydan sərhədi, oxla təmas, rəqib oxçunun ölümü və hər iki tərəfin gərməsi yoxlandı. Chromium 141-də Tab, Space və D ilə 860 ms-də sursat 7-də qalır. 900 ms-də 40 ms gərmə ilə ikinci oxun sürəti 18,4 m/s, zərəri 35 oldu. Səhifə xətası qeydə alınmadı.

**Yığım.** Tək oyun qolu 254/254. İnteqrasiya ilə `node check.js` və `node check.js --release` 453/453, buraxılan 0. `game-cross-plan.test.js --dense` daxilində 5 324 gedişdə taktika cütü qorundu. 12 brauzer qrupu və ilkin taktika keçdi. Növbəti iş meydan sərhədində uzaqdakı oxun nəzarəti kəsməsini aradan qaldırmaqdır.

## 29 dekabr · R01a və R06 · Meydan sərhədində nəzarət

**Baza.** Oyun `27bd32c`, inteqrasiya `03ba464`, QA `2296956`, AI `9fba0cb`, WG `1273b95`. Dəyişənlər `battle.js`, `game-guard-stop.test.js`, `GAME.md`. Yıxılan atın önündə dayanmış A01-in x koordinatı 5,000000000000001 ola bilirdi. Mövqe yoxlaması onu meydanda sayırdı, amma yol hesablaması kənarda görürdü. Kənarda B02-yə dəyən ox A01-in 29,99 saniyəlik vaxtını sıfırlayırdı. İndi meydan kənarı iki hesablamada eyni dəqiqliklə götürülür. Daş maneələrin ölçüsü və əsgərin mövqeyi dəyişmir.

**Sınaq.** Üç sınaq 0/3-dən 3/3-ə keçdi. Birinci sınaq 640 gedişdə hərəkət, maneə, ox və sipərin vaxtını müqayisə edir. Digərləri nəzarətin fasiləsizliyini, dörd kənarı, küncləri, dəqiq həddi və həddən kənar nöqtələri ayırır. İlk düzəliş həddin özündə bir küncü qaçırdı, müqayisəni mövqe yoxlamasına uyğunlaşdırdım. `game-horse-sweep.test.js --dense` və `game-cross-plan.test.js --batch` keçdi.

**Yığım.** Tək oyun qolu 257/257. İnteqrasiya ilə `node check.js` və `node check.js --release` 456/456, 0 buraxılan. Brauzerdə 12 ümumi qrup və taktika cütü keçdi. Növbəti işlər gecikən brauzer kadrının vaxtı və QA-133/134 üçün ayrıca qəbul nümunələridir.

## 29 dekabr · QA-114/121/135 · Gec çağırılan kadr

**Baza.** Oyun `308d5f1`, inteqrasiya `6b3ad7e`, QA `73783d2`, AI `9fba0cb`, WG `1273b95`. Dəyişənlər `app.js`, `ui-tests.js`, `GAME.md`. Chromium eyni kadrın əvvəlki çağırışında 180 ms işlədikdə növbəti oyun çağırışına köhnə vaxt möhürü verirdi. 1050 ms-lik gecikmədə oyun səhvən məğlubiyyət elan edir, əks halda 860 ms-dən sonra erkən fasilə açırdı. İndi giriş və kadr eyni monoton saatı oxuyur. Kəsrli başlanğıc vaxtından düz 1000 ms keçməsi fasilə yaratmır, 1000,001 ms yaradır.

**Sınaq.** Üç yeni DOM sınağı 0/3-dən 3/3-ə keçdi. Yerli Chromium 141-in öz kadr və saat mənbələri ilə 5 gedişdə 1049,8–1050,7 ms real aralıqda oyun hökm vermədən dayandı, 859,8–870,2 ms aralıqda döyüş düzgün yekunlaşdı. İki ardıcıl Tab və kadrın gecikməsi birlikdə yoxlandı. Əvvəlki 17 sərhəd, 3 hökm və 6 kadr sınağı keçdi. Bu rəqəmlər idarə olunan gecikmə nümunələridir, FPS ölçülməyib.

**Yığım.** Tək oyun qolu 260/260. İnteqrasiya ilə `node check.js` və `node check.js --release` 459/459, buraxılan 0. 12 ümumi brauzer qrupu və taktika cütü keçdi. Növbəti iş atışlar arasındakı vaxtı oyunda göstərməkdir.

## 29 dekabr · Oxçunun növbəti atışı

**Baza.** Oyun `88c6e5c`, inteqrasiya `6b3ad7e`, QA `73783d2`, AI `9fba0cb`, WG `1273b95`. Dəyişənlər `app.js`, `style.css`, `ui-tests.js`, `GAME.md`. Geniş ekranda atışdan sonra “Yay hazırlanır · 0,86 s”, kiçik ekranda ox sayının yanında qalan vaxt görünür. 860 ms dolanda vaxt yazısı itir və növbəti gərmənin faizi üçün yer açılır. Son ox atılanda döyüşçü yaxın döyüş göstərişini saxlayır.

**Sınaq.** İki DOM yoxlaması əvvəl 0/2, indi 2/2. Chromium 141-də Tab, Space, təkrar gərmə və vaxt sərhədində buraxılışla 8 ölçüdə 0/8-dən 8/8-ə keçdi. 440 ms-də 0,42 s, 840 ms-də 0,02 s göstərildi. 320 × 568 daxil olmaqla düymələr tərpənmədi. Gərmə üçün əvvəlki 48 müqayisə də keçdi.

**Yığım.** Tək oyun qolu 262/262. İnteqrasiya ilə `node check.js` və `node check.js --release` 461/461, buraxılan 0. 12 ümumi brauzer qrupu və taktika cütü keçdi. Blokla ləğv edilmiş gərmədə hücum düyməsi basılı qalırsa yeni atış üçün buraxma tələbi ayrıca göstərilməlidir.

## 29 dekabr · Ləğv edilən atışın bərpası

**Baza.** Oyun `d62fdac`, inteqrasiya `bd3a86e`, QA `1212047`, AI `9fba0cb`, WG `1273b95`. Dəyişənlər `app.js`, `ui-tests.js`, `GAME.md`. Blokla ləğv edilmiş gərmədən sonra Space və ya sol düymə basılı qalsa, köhnə ipucu yayı gərməyi təklif edirdi. İndi hücum düyməsini buraxmaq tələb olunur. Tək qalxan aktivdirsə geniş panel bloku buraxmağı xatırladır. Son hücum düyməsi buraxılan kimi göstəriş dəyişir, başqa simulyasiya addımı gözləmir.

**Sınaq.** Yeni DOM sınaqları əvvəl 0/2, sonra 2/2. Chromium 141-də 3 ölçü və 8 giriş variantı ilə 4/24-dən 24/24-ə keçdi. Hər iki Shift, sağ düymə, klaviatura ilə siçanın qarışıq istifadəsi və düymələri fərqli sıra ilə buraxmaq yoxlandı. Əlavə vaxt göstəricisi 8/8. Düymə üst-üstə düşməsi və brauzer xətası qeydə alınmadı.

**Yığım.** Tək oyun qolu 264/264, inteqrasiya ilə `node check.js` və `node check.js --release` 463/463, 0 buraxılan. 12 ümumi brauzer qrupu və taktika cütü keçdi. QA-133/134 üçün canlı müşahidə aralıqlarını ayrıca yoxlayıram.

## 29 dekabr · QA-133 və QA-134 · Sağ döyüşçünün irəliləyişini ölçən qəbul

**Baza.** Oyun `25ac208`, inteqrasiya `4e8b912`, QA `a1e2302`, AI `9fba0cb`, WG `1273b95`. Dəyişənlər `game-live-mount.test.js` və `GAME.md`. Bu commit əvvəlki yayınma düzəlişinin təkrar sübutudur. Ölmüş döyüşçü və bitmiş oyun hərəkət sınağını keçirə bilməz. 40–50-ci saniyələrdə artıq B04 sağ qalmır. 500 addımı hər iki atın yanında təhlükəsiz keçən ilk andan hesabladım.

| Canlı gediş, 20 ms | Müşahidə | Yol, ilk nöqtədən ən böyük məsafə, kəskin dönüş | Meydanda |
|---|---|---|---|
| B04, 4,24 / 5,90 / 22,56 s | 14,98–24,98 s | 5,589 m, 3,679 m, 1 | 447/500 |
| B04, hamısı 60 ms tez və gec | 14,92–24,92 və 15,04–25,04 s | hər ikisi 5,589 m, 3,679 m, 1 | hər biri 447/500 |
| B06, ehtiyat, 3,20 / 4,38 / 27,24 s | 32,80–35,80 s | 3,540 m, 0,927 m, 13 | 63/150 |
| B06, 60 ms tez | 34,20–37,20 s | 1,416 m, 1,416 m, 0 | 150/150 |
| B06, 60 ms gec | 7,80–10,80 s | 2,832 m, 2,811 m, 0 | 123/150 |

**Məhdudiyyət.** Əsas B06 34,20-də iki atın yanındadır, 34,56-da yenidən meydana qayıdır, 35,88-ə yaxın döyüşdən çıxır. Gec gedişdə 10,94-də itirildiyindən yalnız ilkin yürüş ölçülür. Buna görə ilkin maneələri, atları və varisliyi saxlayıb döyüş təsirini ayıran iki ayrıca sınaq da var. Orada B04 447/500, B06 133/150 addım meydandadır. Əvvəlki qeyddəki ilk giriş ifadəsini dəqiqləşdirirəm. Hazırkı əsas gedişdə ilk girişlər 4,32 və 8,36, atlardan sonra qayıdışlar 16,06 və 34,56 saniyədir.

**Mənfi nəzarət.** Yayınmanı söndürəndə 2/8, aktiv olanda 8/8. Tək oyun qolundakı köhnə komandir B06-ya 13,02-də dayanma əmri verir. Test əvvəlcə yürüşü və bu əmrin icrasını yoxlayır, sonra ayrıca gedişdə 34,20-də B05-dən irəli əmri verir. Cari inteqrasiyada əlavə əmr verilmir. Chromium 141-də 2, 3, 4 və E düymələri ilə cədvəldəki altı gediş 6/6, brauzer xətası 0.

**Yığım.** Tək oyun qolu 272/272. İnteqrasiya ilə `node check.js` və `node check.js --release` 471/471, buraxılan 0. 12 ümumi brauzer qrupu və taktika cütü keçdi. QA-dan ayrıca qəbul gözlənilir. PM üçün `4e8b912` üzərinə oyun qolundan son `game-facing.test.js` və `game-bow-reload.test.js` də götürülməlidir. Onların 14 əlavə yoxlaması inteqrasiyanın 447 sınağına daxil deyildi. Növbəti risk nişanı çevirəndə əvvəlki atış xəttinə aid xəbərin qalmasıdır.

## 29 dekabr · Gərilmiş yayın cari atış xətti

**Baza.** Oyun `f2b38d6`, inteqrasiya `2bfb361`, QA `a1e2302`, AI `9fba0cb`, WG `1273b95`. Dəyişənlər `app.js`, `ui-tests.js`, `GAME.md`. Açıq yol və Dar döngədə əvvəlki A03 xəbəri yay başqa tərəfə yönələndə qalırdı. İndi yay gərilərkən panel nişan xəttindəki ilk görünən təması göstərir. Dost A03, dost A06, divar, rəqib və görünən hədəfin olmaması ayrılır. Müşahidə tarixi saxlanılır. Mətn görünüşdən kənara çıxmır və oxun gələcək nəticəsini proqnozlaşdırmır.

**Sınaq.** İlkin iki DOM halı 0/2-dən 2/2-yə keçdi. Atışın və ya ləğvin ilk 19 ms ərzində əvvəlki göstərişi saxlaması ayrıca təkrarlandı. Yekunda 3/3. Chromium 141-də iki döngə və 8 ölçüdə nişanın rəngi ilə mətn uyğun oldu. 16/16. İki ölçüdə 5 giriş yolunun 0, 1, 19, 20 ms-dəki 80 müşahidəsində köhnə nişan və faiz qalmadı. Xəritə, atış, Shift, sağ düymə, göstərici itkisi, Space və idarə keçidi yoxlandı.

**Yığım.** Tək oyun qolu 275/275. İnteqrasiya ilə `node check.js` və `node check.js --release` 474/474, buraxılan 0. Brauzerdə 12 ümumi qrup və taktika cütü keçdi. Növbəti iş divar küncündə maili hərəkət zamanı iki qanuni mövqe arasında qadağan sahədən keçidi yoxlamaqdır.

## 29 dekabr · D1–D3 və Q1 · Divarla ilk təmas

**Baza.** Oyun `56ef20a`, inteqrasiya `7da8624`, QA `b7b4c48`, AI `9fba0cb`, WG `1273b95`. Dəyişənlər `battle.js`, `game-wall-sweep.test.js`, `game-wall-stop.test.js`, `GAME.md`. İki qanuni mövqenin arasındakı maili yol bəzən daş küncü kəsirdi. Son oxlar sınağında 20 və 10 ms-də B, 5 və 1 ms-də A qalib gəlirdi. İndi hər dördündə A qalibdir. Sürüşmə zamanı başqa döyüşçünün itələməsi də yoxlanır. Tək toxunuş sərbəst qalır. Düz addımda idarədəki döyüşçü divardan bir addım qabaq dayanmaq əvəzinə ilk maneəyə qədər hərəkət edir.

**Sınaq.** İlk 12 sınaq 1/12-dən 12/12-yə keçdi. Əlavə itələmə halında tək hərəkət düzəlişi yetmədi, birləşmiş yolun yoxlaması ilə 13/13 oldu. 11 üz, iki sürət, blok, 7 məsafə və 4 vaxt addımında 1 232 yaxınlaşmada erkən dayanma, batma, ilişmə və artıq sürət qeydə alınmadı. Chromium 141-də idarə olunan mövqelərlə həqiqi S, D, W və Space girişləri işlədi. D2-də ox 0,1302645774 s-də dəydi, artıq məsafədən qılınc zərəri olmadı. Q1-də dar və keçilə bilən iki boşluq ayrıldı.

**Yığım.** Tək oyun qolu 288/288. İnteqrasiya ilə `node check.js` və `node check.js --release` 487/487, 0 buraxılan. 12 brauzer qrupu, taktika cütü və əlavə `--dense` sınağında 5 324 gediş keçdi. Maili sürüşmənin son mövqeyi addım ölçüsündən bir qədər asılı qala bilir. QA-157 piyada və süvarinin canlı gedişi üçün əlavə sübut istəyir.

## 29 dekabr · QA-133, QA-134 və QA-157 · İki at arasında süvari manevri

**Baza.** Oyun `20422c4`, inteqrasiya `7da8624`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `game-live-mount.test.js`, `GAME.md`. İki görünən at yanaşı olduqda B06 irəli əmrini icra edərkən hər addımda sükanı əks tərəfə çevirə bilirdi. İndi belə dönüşdən əvvəl hər iki maneənin yanından keçən yol axtarır, dönərkən addımını qısaldır. Əmr, can, zərər, rəqib görünüşü və saat qaydaları dəyişməyib.

**İnteqrasiya sınağı.** Əsas Dar döngədə 3,20 / 4,38 / 27,24 saniyə əmrləri ilə B06 əvvəl 13 dəfə kəskin geriyə dönürdü. İndi 34,20–35,00 aralığında 40/40 addım irəliləyir, kəskin dönüş 0. Meydana 34,56 əvəzinə 34,34-də qayıdır, 35,02-də dayanma əmri alır. 35,725-də ölür, əvvəl 35,876 idi. Hər iki gedişdə B 67,966-da nəzarətlə qalib gəlir.

| Ölçü | Canlı addım | Meydanda canlı addım |
|---|---:|---:|
| B04, 14,98–24,98 | 500/500 | 447/500 |
| B04, qayıdışdan sonra 16,06–26,06 | 500/500 | 500/500 |
| B06, 34,20 ətrafında 32,70–35,70 | 150/150 | 69/150 |
| B06, əvvəlki 32,80–35,80 | 146/150 | 70/150 |
| B06, ilkin 34,20–37,20 | 76/150 | 70/150 |

**Sərhəd.** Hərəkət, sağ qalma və meydanda olma ayrı ölçülür. 150 canlı addımın müşahidəsi maneə anının hər iki tərəfinə bərabər bölünüb. Köhnə və ilkin aralıqlar döyüş itkisinə görə tam keçmir. Gec gedişdə yalnız ilkin yürüş ölçülür. QA-157 üzrə yekun hökm QA-ya aiddir.

**Yoxlama.** Yeni tələblərlə əvvəl 8/10, sonra 10/10. Tək oyun qolu 290/290. İnteqrasiya ilə `node check.js` və `node check.js --release` 489/489, buraxılan 0. 5 324 taktiki gediş, Chromium 141-də 12 ümumi qrup, taktika cütü, ±60 ms daxil altı gediş və ayrıca B04 qayıdışı keçdi. Növbəti qüsur xəritənin xarici kənarında tez dayanma və yanlış silah təmasıdır.

## 29 dekabr · R06 · Sahənin xarici sərhədində düz hərəkət

**Baza.** Oyun `009ab0e`, inteqrasiya `7da8624`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `game-field-stop.test.js`, `GAME.md`. Sağ kənara 11 sm qaldıqda A01 20 ms-lik addımın hamısını itirirdi. 5 ms-lik addımlarla başqa yerdə dayanırdı. İndi döyüşçü sərhədə qədər gedir və qalan müddətdə yerində qalır. Yolunu əvvəl sahibsiz at və ya divar kəsirsə, birinci maneə nəzərə alınır.

**Sınaq.** Dörd kənar, süvari və piyada, sərbəst və bloklu hərəkət, 20/13/5/1 ms. 6 400 yaxınlaşmada erkən dayanma 6 400-dən 0-a endi. Sahədən çıxma, ilişmə və artıq sürət 0. Beş sınaq əvvəl 0/5, indi 5/5. Chromium 141-də dörd halın hamısı keçdi. Uzaq ox və qılınc dəymədi. Yaxın ox 0,1343360855 s-də 64, qılınc 0,04 s-də 39 zərər verdi.

**Yığım.** Tək oyun qolu 295/295. İnteqrasiya ilə `node check.js` və `node check.js --release` 494/494, buraxılan 0. 12 brauzer qrupu və taktika cütü keçdi. Çəp gedişdə iki istiqamət eyni anda basılanda sərhəddə əlavə fərq tapıldı. Digər açıq məsələ ox qalmadığı halda Tab bildirişinin yay gərməyi məsləhət görməsidir.

## 29 dekabr · Tab keçidi və son ox

**Baza.** Oyun `5fc6ffd`, inteqrasiya `7da8624`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `app.js`, `ui-tests.js`, `GAME.md`. Oxçuya keçid göstərişi 1,8 saniyə ərzində ekranda qalırdı. İlk atışdan sonra yay hələ hazırlanarkən və hətta 8 ox tükənəndən sonra yayı gərməyi tövsiyə edirdi. Keçid indi idarənin kimə verildiyini bildirir. Ox bitibsə yaxın döyüşü göstərir. Gərmə təlimatı silahın cari vəziyyətindən asılıdır.

**Sınaq.** Əvvəl DOM 0/2 və iki ölçüdə Chromium 0/2. Sonra DOM 2/2, həqiqi girişlə idarə olunan Chromium 141-də səkkiz ölçüdə 8/8. Oxları sərf etmə, qılınc, Tab, fasilə və yeni döyüşdə 8 ox yoxlandı. Əlavə 16/16 gedişdə sərkərdə və oxçu itkisi zamanı idarə düzgün dəyişdi. Tək oyun qolu 297/297. İnteqrasiya ilə `node check.js` və `node check.js --release` 496/496, buraxılan 0. Brauzerdə 12 ümumi qrup və taktika cütü keçdi. Açıq risk son atışdan sonra yaxın döyüşə qalan 0,86 saniyənin görünməməsidir.

## 29 dekabr · R06 · Kənarda çəp addım və sürüşmə

**Baza.** Oyun `6b29e29`, inteqrasiya `7da8624`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `game-field-slide.test.js`, `GAME.md`. A01 sağ sərhəddən 6,5 sm aralıda W+D basanda 20 ms-lik addım onu 19,325-də saxlayırdı. B05-in oxu dəyirdi, daha kiçik zaman addımında yan keçirdi. İndi döyüşçü sərhədə qədər çəp gedir, qalan müddətdə həmin sərhəd boyunca hərəkət edir. İkinci hissədə nə yeni hücum, nə də əlavə komanda qərarı yaranır.

**Sınaq.** Beş yeni sınaq 0/5-dən 5/5-ə keçdi. 6 400 yaxınlaşmada yanlış son nöqtə, ilişmə, sürət aşımı və sərhəddən çıxma 0. Blok, sürət dəyişikliyi, ox və atlı itkisini birləşdirən 720 hal xətasızdır. Chromium 141-də W+D ilə son mövqe (19,39 m, 9,08344 m) oldu. Uzaq ox və qılınc yan keçdi, yaxın təmaslar 0,1373160355 və 0,04 saniyədə qeyd edildi.

**Yığım.** Tək oyun qolu 302/302. İnteqrasiya ilə `node check.js` və `node check.js --release` 501/501, buraxılan 0. 12 brauzer qrupu və taktika cütü keçdi. Başqa bədən son mövqeyi itələyib dəyişərsə, mövcud birləşmiş yol qaydası qalır. Daş divarın səthi və xarici sərhəd ayrı maneələrdir. Növbəti iş yaxın döyüşdə zərbənin hazırlıq vaxtıdır.

## 29 dekabr · Yaxın döyüşdə növbəti zərbə

**Baza.** Oyun `a100bf2`, inteqrasiya `7da8624`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `app.js`, `style.css`, `ui-tests.js`, `GAME.md`. Son oxdan sonra 0,86 saniyə, oyunçunun qılınc zərbəsindən sonra isə 0,61 saniyə ərzində yenidən vurmaq olmur. Hazırlıq vaxtı indi bütün ölçülərdə görünür. Blokda qalan oyunçuya bloku buraxmaq xatırladılır. Silah, zərər və zaman qaydaları dəyişmədi.

**Sınaq.** Səkkiz ardıcıl atış, son atışın hər iki tərəfində iki Tab, basılı və qısa hücum, hökmlə eyni andakı əmrlər. 859/860/861 ms-də çatan son ox nəticəni müvafiq olaraq məğlubiyyət, heç-heçə və qələbə etdi. 5 yeni hal əvvəl 3/5, sonra 5/5. Chromium-da vaxt göstəricisi 8/8. İlk variantda mətn çıxanda düymələr yer dəyişirdi. Eyni nöqtədə basıb buraxanda 36 klikdən cəmi 14-ü keçdi. Sabit panel və qısa mətnlə 12 ekran ölçüsündə 36/36. Bu nəticə zərbənin hazırlıq vaxtına aiddir. A01-dən A05-ə keçəndə düymənin adının uzanması kiçik ekranlarda ayrıca yoxlanır.

**Yığım.** Tək oyun qolu 307/307. İnteqrasiya ilə `node check.js` və `node check.js --release` 506/506, buraxılan 0. 12 brauzer qrupu və taktika cütü keçdi. Növbəti qüsur daş divarda çəp hərəkət zamanı oxun addımdan asılı təmasıdır.

## 29 dekabr · R06 · Daş divarın üzü boyunca çəp hərəkət

**Baza.** Oyun `25d8d42`, inteqrasiya `7da8624`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `game-wall-slide.test.js`, `GAME.md`. D2-nin üstündə A01 (4,8 m, 1,675 m) mövqeyindən D+S ilə gedəndə 20 ms-də B05-in oxu dəyirdi, 13/5/1 ms-də yan keçirdi. Səthə çatana qədər çəp hərəkət, ondan sonra yalnız həmin üz boyunca sürüşmə tətbiq olunur. Fiziki üzün qurtardığı künclərdə əvvəlki kəsişmə qaydası saxlanılır.

**Əks sınaq.** Əvvəl 0/4, birinci düzəlişlə 4/4. Beşinci sınaq son nöqtə düz divara düşəndə yuvarlaqlaşdırma səbəbindən 8,34 sm addımın itə bildiyini üzə çıxardı. Həmin sərhədi də düzəltdik. Beşi də, əlaqəli 28/28 də keçdi. 11 üz üzrə 2 464 yaxınlaşma və 6 400 künc sınağında batma, ilişmə, sürət aşımı və küncü kəsmə olmadı. Chromium 141-də uzaq ox və qılınc dəymədi. Yaxın təmaslar 0,1373160355 və 0,04 saniyədə düzgün qaldı.

**Yığım.** Tək oyun qolu 312/312. İnteqrasiya ilə `node check.js` və `node check.js --release` 511/511, buraxılan 0. 12 brauzer qrupu və taktika cütü keçdi. Ayrıca, daş üzündəki bu dəyişiklikdən əvvəlki `a100bf2` inteqrasiyasında `node qa-campaign.test.js --stress 410000 4096` 4 096 döyüş, 9 372 438 addım, 53 113 əmr, 47 598 keçid və 4 096 təkrarı xətasız tamamladı. Təsadüfi giriş balans ölçüsü deyil. Növbəti iş dar ekranda Tab keçidinin siçanla seçilən dəstənin düyməsini sürüşdürməməsidir.

## 29 dekabr · Dar ekranlarda keçid zamanı dəstə seçimi

**Baza.** Oyun `9d658da`, inteqrasiya `7da8624`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `style.css`, `GAME.md`. 320, 390, 568 və 619 piksel enində oxçuya keç, 4 düyməsinin sağ kənarından 2 piksel içəridə siçanı bas, Tab ilə komandirə qayıt, həmin nöqtədə burax. Əvvəl seçilmiş qrup Hamı qalırdı. Dar ekranda alt panelin eni mətn uzunluğundan asılı idi. İndi iki sütun mövcud eni bərabər bölür.

**Yoxlama.** Chromium 141-də həqiqi klaviatura və siçan girişi ilə əvvəl 8/12, indi 12/12. Düymələr keçid zamanı 0 piksel sürüşdü. Zərbə və son ox zamanı kənar nöqtələrdə 36/36 klik, varis və oxçu itkisi üzrə 16/16 gediş keçdi. Tək oyun qolu 312/312. İnteqrasiya ilə `node check.js` və `node check.js --release` 511/511, buraxılan 0. 12 brauzer qrupu və taktika cütü keçdi. Sınaqlar fiziki telefon və Windows üzərində aparılmayıb. Növbəti məsələ oyunçuya 30 saniyəlik məqsədə nə qədər yaxınlaşdığını döyüşdən sonra göstərməkdir.

## 29 dekabr · Döyüşün yekununda meydan uğrunda mübarizə

**Baza.** Oyun `4687ef2`, inteqrasiya `7da8624`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `app.js`, `index.html`, `style.css`, `ui-tests.js`, `GAME.md`. Hər iki tərəfin ən uzun fasiləsiz nəzarət müddəti indi 30 saniyəlik hədəflə yanaşı rəqəmlə və zolaqla göstərilir. Yalnız hər iki tərəfə açıq meydan vaxtı və nəzarətin dəyişmə hadisələri oxunur. Müxtəlif yürüşlər toplanmır. Fasilə, son 48 hadisənin dəyişməsi və təkrar döyüş ayrı yoxlanıb.

**Sınaq.** Birinci variant yalnız addımın sonunu görürdü. Ehtiyat süvari ilə gec əmrdə 4,0275980771–4,6312133431 arasındakı nəzarəti 0,5 s yazırdı. Hadisə vaxtı ilə düzgün nəticə 0,6 s-dir. 29,999 saniyə 30 kimi göstərilmir. Kiçik ekranda əvvəlki panelin sürüşmə mövqeyi nəticə başlığını gizlədirdi. İndi hər yeni panel yuxarıdan açılır. 1366×768-də 7 hadisə, hər iki müddət, təkrar və menyu tam görünür.

**Yığım.** 4 yeni DOM sınağı keçdi. Chromium 141-də vəziyyətin müstəqil hadisə jurnalı ilə müqayisəsi, rəng, zolaqlar, sürüşdürmə, menyu, yeni döyüş və 3 ölçüdə 5 gediş 7/15-dən 15/15-ə yüksəldi. Tək oyun qolu 316/316. İnteqrasiya ilə `node check.js` və `node check.js --release` 515/515, buraxılan 0. 12 brauzer qrupu və taktika cütü keçdi. Varis 330-cu saniyədə meydanın sərhədində idarəyə keçəndə əvvəlki hərəkətinin qalan hissəsi hökmü dəyişə bilir. Bu, növbəti düzəlişdir.

## 29 dekabr · R01 və R02 · Meydan kənarında idarənin varisə keçməsi

**Baza.** Oyun `174d548`, inteqrasiya `7da8624`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `game-zone-handoff.test.js`, `game-zone-exit.test.js`, `GAME.md`. B05-in oxu 330,000 saniyədə A01-i sıradan çıxarır. A02 bu anda meydanın x=5 m sərhədindədir. 20 ms addımda əvvəlki bot əmri onu 3,45 sm artıq yeridirdi. Rəqib 360-da qalib gəlirdi. 10 ms addımda şəxs x=5-də qalırdı və heç-heçə olurdu. İndi idarə keçən anda yalnız yeni idarə olunan döyüşçünün botdan qalan hərəkəti kəsilir. Silahın bərpası və qüvvədə olan dəstə əmri saxlanır.

**Sınaq.** A01→A02 və A02→A03. Ox 9, 10 və 11 ms-də dəyir. İdarə 9 və 10 ms-də keçəndə varis meydanda qalır, 11 ms-də artıq çıxıb. Hər ssenaridə 20/13/10/5/1 ms ilə eyni hökm verilir. Yaralanma, başqa süvari itkisi, tərs sıra, düz və çəp dayanma, blok və son millisaniyədə meydandan çıxma ayrıca sınaqdan keçdi. 4 əsas və 10 əlavə sınaq, o cümlədən 225 çıxış müqayisəsi. Əlavə gedişləri sınaq sayına qatmadım.

**Yığım.** Tək oyun qolu 330/330. İnteqrasiya ilə `node check.js` və `node check.js --release` 529/529, buraxılan 0. 5 324 taktiki gediş, 12 ümumi brauzer qrupu və taktika cütü keçdi. Növbəti risk əl ilə nişan alınmadıqda eyni məsafədəki iki hədəfdən hansının seçiləcəyinin siyahının sırasına bağlı olmasıdır.

## 29 dekabr · R06 · Sabit avtomatik nişan və oxsuz qılınc

**Baza.** Oyun `48c39ba`, inteqrasiya `7da8624`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `game-sword-aim.test.js`, `game-archer-melee.test.js`, `GAME.md`. Eyni məsafədə qərbdə və şərqdə iki rəqib olanda siyahı sırası Space zərbəsinin hədəfini dəyişirdi. İndi məsafə tam bərabərdirsə kiçik sabit nömrə seçilir. İkinci qüsur bir rəqibin 6,9 sm irəliləməsindən sonra baş verirdi. Avtomatik nişan hamının addımın əvvəlindəki mövqeyinə əsaslanır, təmas faktiki toqquşmaya görə həll olunur. Əllə nişan üstün qalır.

**Oxçu.** Dar döngədə 8 atışdan sonra A05 W+Space ilə 11,83 m uzaqdakı B06-ya sarı dönürdü. Ox bitəndə avtomatik hədəf seçimi piyada kimi 2,40 m ilə məhdudlaşır. Həqiqi qılınc məsafəsi dəyişmədi. Bir ox qalırsa uzaq nişan hələ mümkündür.

**Yoxlama.** İlk 4 sınaqdan 3-ü uğursuz idi. Təkcə bərabərlik düzəlişi hərəkətli rəqibdə yetmədi. Yekunda əlaqəli 32/32 və Chromium 141-də iki ölçüdə 34/34 istiqamət, 16/16 hərəkətli hədəf, ayrıca 14/14 qılınc və yay sınağı keçdi. Əvvəlki `48c39ba` üzrə əlavə brauzer yoxlamasında 17/17 varislik gedişi keçdi. Başlanğıc vəziyyətlər idarə olunub, düymələr brauzerdən verilib.

**Yığım.** Tək oyun qolu 337/337. İnteqrasiya ilə `node check.js` və `node check.js --release` 536/536, buraxılan 0. 5 324 taktiki gediş, 12 brauzer qrupu və taktika cütü keçdi. Ayrı tapıntı bot oxçunun seçdiyi silahın yaxınlaşan piyadadan asılı olaraq eyni addımda dəyişməsidir.

## 29 dekabr · R06 · Oxçunun silah qərarı

**Baza.** Oyun `93100a6`, inteqrasiya `7da8624`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `game-archer-choice.test.js`, `GAME.md`. Piyada addımın əvvəlində 2,02 m məsafədədirsə, 20 ms ərzində 1,951 m-ə yaxınlaşır. Oxçu yay gərməyi seçsə də, piyada əvvəl hərəkət edəndə səbəbsiz qılınc zərbəsi 21 zərər verirdi. İndi hər iki tərəfdə birinci seçilən silah qüvvədə qalır. Növbəti addım üçün vəziyyət təzədən qiymətləndirilir.

**Sınaq.** A05 və B05, iki sıra, addımı bölən və bölməyən at itkisi, yaxınlaşan və dayanmış piyada, boş və dolu oxqabı. Hər iki yeni sınaq əvvəl uğursuz idi. İndi əlaqəli 13/13, tək oyun qolu 339/339. İnteqrasiya ilə `node check.js` və `node check.js --release` 538/538, buraxılan 0. 12 ümumi brauzer qrupu və taktika cütü keçdi. Əvvəlki `93100a6` inteqrasiyası üzrə əlavə 4 096 təsadüfi gedişdə 9 378 940 addım, 53 199 əmr, 47 670 keçid, 4 096 təkrar keçdi. Bu ölçü balans hökmü vermir. Növbəti risk idarə keçidindən sonraya qalmış bot hücumudur.

## 29 dekabr · R02 · İdarə dəyişəndə son ox və qılınc

**Baza.** Oyun `f711375`, inteqrasiya `7da8624`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `game-weapon-handoff.test.js`, `GAME.md`. A01 0,730 s-də itirilir, yeni idarə olunan A05 0,740 s-də oyunçunun girişi olmadan son oxunu xərcləyirdi. A05 itiriləndə A01 də əvvəlki bot qərarı ilə 1,240 s-də ölümcül zərbə vura bilirdi. İndi idarə keçəndən sonraya qalan bot atışı ləğv edilir. Hələ dəyməmiş bot zərbəsi və ona aid gözləmə silinir. Artıq dəymiş və eyni andakı zərbələr, əvvəlki hücumun bərpa müddəti, oyunçunun buraxdığı və uçuşdakı oxlar saxlanılır.

**Yoxlama.** 4 əsas hal əvvəl 2/4, indi 4/4. Beş addım ölçüsü, hər iki sıra, varisin öz hücumu, köhnə komandirin əmri və 1 canla sağ qalma yoxlandı. Əlaqəli 26/26, tək oyun qolu 343/343. İnteqrasiya ilə `node check.js` və `node check.js --release` 542/542, buraxılan 0. 12 ümumi brauzer qrupu, taktika cütü və 5 324 əlavə taktiki gediş keçdi. Növbəti risk oxçu və ya maneə olan piyada itirildikdən sonra köhnə atış xəbərinin əmri örtməsidir.

## 29 dekabr · Müşahidə panelində qüvvədən düşmüş atış xəbəri

**Baza.** Oyun `473be5e`, sınaq bazası `7da8624`, son PM `731e138`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `app.js`, `ui-tests.js`, `GAME.md`. A03 və ya A05 itiriləndə, eləcə də sursat bitəndə əvvəlki atış xətti xəbəri taktiki göstərişi örtürdü. İndi oxçuya yaxın döyüş, komandirə mümkün əmr göstərilir. İlkin müşahidə tarixçədə qalır. Gizlindəki B03-ün ölümü mətnə təsir etmir.

**Yoxlama.** İki DOM sınağı əvvəl 1/2, indi 2/2. Chromium 141-də 320×568 və 1366×768, Açıq yol və Dar döngə, dörd vəziyyət. 4/16-dan 16/16-ya yüksəldi. Nişan 16/16, sursat 8/8. Əvvəlki `473be5e` üzrə 48/48 əlavə brauzer yoxlaması da son oxu, əvvəlki əl atışını, qılıncı və ilk yeni girişi təsdiqlədi. Tək oyun qolu 345/345. İnteqrasiya ilə `node check.js` və `node check.js --release` 544/544, buraxılan 0. 12 ümumi qrup və taktika cütü keçdi.

**PM üçün.** `731e138` paketinin SHA-256 dəyəri `48c39ba` ilə yerli yığımın eynisidir. Son PM yeniləməsində başqa rolların işlək mənbələri dəyişməyib. 515 və 529 sayları arasındakı fərq ayrıca yoxlanıb. `game-facing.test.js` PM-də 3, oyun qolunda 11 sınaqdır. `game-bow-reload.test.js` PM-də yoxdur, oyun qolunda 6 sınaqdır. Növbəti inteqrasiyaya bu iki faylın tam versiyaları da daxil edilməlidir. Yalnız yeni commit fərqlərini götürmək bu 14 halı kənarda saxlayır. Yeni mənbə ilə gözlənən oflayn HTML SHA-256 `d3e51293242ac72fb7bdabfa102604573b064efe143349d727066c280c3305b4`. QA-133/134 üzrə son hökm müstəqil QA-ya aiddir.

## 29 dekabr · Dəstənin qüvvədə olan əmrləri

**Baza.** Oyun `551fd1c`, PM `99a4e35`, QA `3d01dfc`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `app.js`, `ui-tests.js`, `GAME.md`. Rəqəmlə və ya siçanla dəstə seçiləndə Saxla və İrəli əmrlərini daşıyan döyüşçülərin sayı qısa müddət görünür. Qarışıq əmr halında hər iki düymə sönük olsa da bölgü məlumdur. Məsələn, 2, E, 1 ardıcıllığında Hamı · Saxla 2 · İrəli 3 görünür. Dəstə seçimi əmr yaratmır. İtki anında saylar yenilənir. Ekran oxuyucuları üçün də aktiv vəziyyət bildirilib.

**İnterfeys.** `Battle.recipients(s, group, issuer)` canlı əmr alanların siyahısını qaytarır. Susmaya görə bütün dəstələr və A komandiri seçilir. Komandir və itirilənlər sayılmır. Məsələn, ilk anda `Battle.recipients(s, 'foot')` A02, A03, A04 obyektlərini verir. Panel onları yalnız oxuyur. Eyni seçim qaydasından əmr göndəriləndə də istifadə edilir.

**Sınaq.** Əvvəl 0/2, sonra 2/2. Chromium 141-də 9/9 ekran ölçüsündə əmr, seçmə, itki, düymənin vəziyyəti və panelin örtülməməsi yoxlandı. Tək oyun qolu 347/347. İnteqrasiya ilə `node check.js` və `node check.js --release` 546/546, buraxılan 0. 12 brauzer qrupu və taktika cütü keçdi. `551fd1c` üçün əlavə 4 096 gedişdə 9 290 830 addım və 48 085 keçid keçdi.

**İnteqrasiya.** PM `99a4e35` üçün 519, eyni oyun kodunu tam sınaqlarla yığanda 542 nəticə var. Çatışmayan 23 sınaq üçün `game-facing.test.js` (+8), `game-bow-reload.test.js` (+6), `game-sword-aim.test.js` (+5), `game-archer-melee.test.js` (+2) və `game-archer-choice.test.js` (+2) son nüsxələri lazımdır. Növbəti risk siçan və Space ilə birgə gərilən yayın buraxılma istiqamətidir.

## 29 dekabr · Yayın iki düymə ilə buraxılması

**Baza.** Oyun `0bf92cc`, PM `6b3127c`, QA `7998e33`, AI `9fba0cb`, WG `1273b95`. Fayllar `app.js`, `ui-tests.js`, `GAME.md`.

**Qüsur.** Space və sol düymə ilə yayı gərib nişanı B06-ya çevirəndə növbəti 20 ms addımdan qabaq hansı düyməni əvvəl buraxmağımıza görə ox ya əvvəlki 180°, ya da seçilən 36,837° istiqamətinə gedirdi. İndi siçan birinci buraxılarsa son istiqamət yalnız həmin addımın qalan hissəsinə saxlanır. Növbəti addımdan etibarən Space tək işləyir. Keçid, fokus itkisi və ləğv köhnə nişanı təmizləyir. Buraxılması artıq qəbul edilmiş ox saxlanır.

**Sınaq.** Əvvəl DOM sınağı xətanı təkrarladı, düzəlişdən sonra yeni iki sınaq keçdi. Chromium 141-də 1366 piksel enində 33/43 nəticə 43/43 oldu, 320 piksel enində də 43/43. M, pauza, Tab, Shift və ikinci düyməni buraxana qədər keçən vaxt ayrıca yoxlandı. Oyun qolu `node check.js` 349/349. Tam sınaqlarla inteqrasiya `node check.js` və `node check.js --release` hər biri 548/548, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `55b3732c6e448f0a735d0348b79de7561513e400e37dd6272729a3c347f4bc5e`. Əvvəlki qeyddəki 23 sınaq PM yığımına hələ daxil edilməyib.

**Növbəti risk.** Sıxlıqda döyüşçü siyahısının emal sırası son hökmü dəyişə bilir. QA-133/134 ilkin müşahidə pəncərələri açıq qalır.

## 29 dekabr · Sıxlıq zamanı döyüşçülərin ardıcıllığı

**Baza.** Oyun `2cb2aaf`, PM `6b3127c`, QA `7998e33`, AI `9fba0cb`, WG `1273b95`. Sonrakı PM `dab058a` və QA `566a8a9` yeniləmələri yalnız sənəddir. Fayllar `battle.js`, `game-crowd.test.js`, `GAME.md`.

**Qüsur.** Klassik döyüşdə 4,24 / 5,90 / 22,56 saniyədə əmrlər veriləndə vahidlərin saxlanma sırasını çevirmək B-nin meydan qələbəsini A-nın rəqibi sıradan çıxarması ilə əvəz edirdi. Dar döngədə və son 20 ms-də də hökm dəyişirdi. Divar qarşısında üç piyadanın toqquşma dairələri 29,68 sm üst-üstə düşürdü.

**Düzəliş.** Canlı döyüşçülərin ayrıca siyahısı sabit ID sırası ilə işlənir. Əsas siyahı dəyişmir. İki tam keçiddən sonra eyni qatda piyada cütü 10 sm-dən çox bir-birinin içinə keçibsə məhdud sayda əlavə ayırma aparılır. İlk 3 sm-lik variant iki taktiki sınağı pozdu və qəbul edilmədi. 10 sm həddi fiziki toqquşma radiusunu dəyişmir.

**Sınaq.** Əvvəl 0/4, sonra 4/4. Hər iki tam gediş üçün vaxt, hökm, meydan, bütün son koordinatlar və can eynidir. Sərhədin iki tərəfindəki son addım və geriyə sərbəst çıxış yoxlandı. `node check.js` tək qolda 353/353. İnteqrasiya və `--release` hər biri 552/552, buraxılan 0. Chromium 141-də 12 qrup və Dar döngə cütü keçdi. `node game-cross-plan.test.js --dense` bir sınaqda 5 324 gedişi keçdi. HTML SHA-256 `653447d2b422ef00bf039c100830ad1dd2193a1da3ad86a131d460528f3a2bc9`.

**Qalan risk.** İtələmənin ümumi trayektoriyası boş atın dairəsini çox az kəsə bilir. Süvari ilə piyada arasında qalıcı sıxlıq ayrıca həll tələb edir. QA-133/134 açıqdır.

## 29 dekabr · Sahibsiz atın yanındakı itələmə

**Baza.** Oyun `7ea5149`, PM `dab058a`, QA `566a8a9`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `game-horse-push.test.js`, `game-horse-live-push.test.js`, `GAME.md`.

**Qüsur və həll.** Piyadanın addımı və sonrakı itələnmə ayrılıqda qanuni olsa da yekun yol sahibsiz atın içindən keçə bilirdi. Dar döngədə B04, 17,46–17,48 s arasında B01-in atının dairəsinə təxminən 0,097 mm girirdi. İndi itələmə zamanı addımın ilk nöqtəsindən namizəd son mövqeyə qədər bütün yol yoxlanılır. Toxunmağa və at düşən anda daxilində qalan döyüşçünün çıxmasına icazə qalır.

**Sınaq.** PM inteqrasiyasında yeni iki sınaq əvvəl 0/2, sonra 2/2. Köhnə komandirlə B04 həmin mövqedə Saxla əmri alır. Orada yalnız sabit qalma yoxlanır. Son 20 ms-də eyni hal üçün atı 1 mm uzaqlaşdıran, başqa qat və güzgü nəzarətləri var. Üç ardıcıl yığımda Chromium 141 ilə 10 halın hər birində gözlənən əvvəlki qüsur və düzəliş təkrarlandı. 60 standart gedişdə qalib eyni qaldı, birində vaxt 20 ms artdı. Tək qolda 355/355, inteqrasiyada `node check.js` və `node check.js --release` hərəsi 554/554, buraxılan 0. Brauzerdə 12 qrup və Dar döngə cütü keçdi. HTML SHA-256 `5320d7be7ad6c89a6a7924338cbfa94d756a917dd1d9eb4e09dfcbac1d5e0ae7`.

**PM üçün açıq geriləmə.** `7ea5149` ilə başlayan əlavə sıxlıq keçidi uzaqda əlaqəsiz qrup sıxılanda başqa sıraya da təsir edir. Son 20 ms hökmünün dəyişməsi təkrarlandı. İzolyasiya düzəlişini almadan bu yığımı yekun qəbul etməyin. Süvari ilə piyada sıxlığı və xəritə açılarkən qısa klik ayrıca yoxlanır.

## 29 dekabr · Qısa siçan klikindən sonra xəritə və ekran dəyişikliyi

**Baza.** Oyun `77824fc`, PM `dab058a`, QA `566a8a9`, AI `9fba0cb`, WG `1273b95`. Fayllar `app.js`, `ui-tests.js`, `GAME.md`.

**Qüsur.** Space ilə 240 ms gərmə zamanı iki oyun addımı arasında B06 üzərində qısa klik, sonra M və 20 ms-dən sonra Space buraxılışı. Ox 36,837° əvəzinə 34,586° gedirdi. Ekran çevriləndə də köhnə piksel yeni görünüşdə yenidən hesablanırdı. Bir addımlıq siçan girişi indi buraxılış anının dünya bucağını istifadə edir. Sonrakı addımda klaviatura sərbəst qalır.

**Sınaq.** Yeni DOM sınağı əvvəl 20 ms-də uğursuz oldu, düzəlişlə 19/20/21/40 ms və üç görünüşdə keçdi. Chromium 141-də 1366 enində 20/24 → 24/24. 1366 və 320 enlərinin hər birində 24 görünüş, 43 buraxılış, 24 fokus və keçid sınağı keçdi. `node check.js` tək qolda 356/356, inteqrasiya və `--release` hərəsi 555/555, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `4655b3d621de4e83420f6f488465ff2965abaa4eb5c89bc27782029b49641347`.

**Qalan risk.** Sıxlıq izolyasiyası hələ açıqdır. Space olmadan qısa kliklə tək ox və ya qılınc zərbəsi zamanı xəritənin açılması ayrıca təkrarlandı.

## 29 dekabr · Sıxlıq təsirini təmasda olan döyüşçülərlə məhdudlaşdırma

**Baza.** Oyun `1c74e59`, PM `dab058a`, QA `119ae24`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `game-crowd-isolation.test.js`, `game-rider-crowd.test.js`, `GAME.md`.

**Geriləmə.** `7ea5149` versiyasında gizli, uzaqdakı sahibsiz atı 1 sm tərpətmək 359,98 s-də görünən vəziyyət eyni olsa da son addımın hökmünü dəyişirdi. Əlavə ayırma bütün xəritəyə tətbiq edilirdi. İndi hər əlavə keçid yalnız həddən çox sıxlaşan cütlərdən başlayır və təmas vasitəsilə yayılır. Hər keçidin əvvəlində siyahı yenidən hesablanır. Süvari və piyada eyni qaydaya tabedir.

**Sınaq.** Əvvəl yeni 5 sınaqdan yalnız ayrı qat keçirdi. Sonra 5/5, yaxın sınaqlarla birgə 11/11. Eyni görünüş, kəşf, vaxt, koordinat və nəticə iki sıra və meydan sərhədinin hər iki tərəfində yoxlandı. 640 düzülüşdə maksimum örtüşmə 9,9997 sm oldu. Chromium 141-də 16 sınaqda 1,2 s basqının sonunda 29,95 sm örtüşmə 9,58 sm-ə endi. Hücum zərəri və geri addım qorundu. 60 standart gedişin 126 323 addımında əvvəlki normal oyunla müqayisədə fərq tapılmadı. QA-133/134 altı gedişin 13 805 nümunəsi də eynidir. Onların açıq hökmü dəyişmir.

**Qəbul.** `node check.js` tək qolda 361/361, inteqrasiya və `--release` hər biri 560/560, buraxılan 0. 12 brauzer qrupu, Dar döngə cütü və `node game-cross-plan.test.js --dense` daxilində 5 324 gediş keçdi. HTML SHA-256 `b7fa0157a2839103d0e11426b9dde97d465315db58f1f1b779cb1fbc341d14b4`. Uzaq təsirin məlum geriləməsi düzəldi. Süni olaraq bir nöqtədə yaradılan beşdən çox döyüşçü üçün tam ayrılma təmin edilmir. Növbəti iş qısa sol klikdə silah istiqamətidir.

## 29 dekabr · Bir addımdan qısa zərbələr

**Baza.** Oyun `97698b5`, PM `dab058a`, QA `119ae24`, AI `9fba0cb`, WG `1273b95`. Fayllar `app.js`, `ui-tests.js`, `GAME.md`.

**Qüsur və həll.** Sol klik bütövlükdə iki oyun addımı arasına düşəndə hələ yay gərilmədiyi üçün buraxılış bucağı saxlanmırdı. Xəritəni açmaq qılıncı və oxu döndərirdi. İndi qısa klikdə hücumun dünya bucağı ilk addım üçün saxlanılır. İkinci addımdakı ox artıq qəbul edilmiş istiqamətdə atılır.

**Sınaq.** Yeni DOM sınağı əvvəl uğursuz oldu, indi yay, qılınc, oxu bitən oxçu və beş görünüş halını keçir. Chromium 141-də B06-ya tək atış əvvəl xəritə ilə 34,586° və 112 can, düzəlişdən sonra hər üç ardıcıllıqda 36,837° və 77 can verdi. Qılıncın istiqaməti 14,172° olaraq qaldı, əvvəl xəritə ilə 24,271° idi. 1366 və 320 enlərində hərəsində 24/24, 43/43, 24/24 əlavə giriş yoxlaması keçdi. Tək oyun qolu 362/362. İnteqrasiya `node check.js` və `node check.js --release` hərəsi 561/561, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `52862a4a0e8e713e69f691983c691f243f8476d296e160f55624bfbc35bb0076`.

**Qalan risk.** Sağ klikdə bir addımlıq blok var, ancaq qısa klik zamanı göstərilən tərəfə çevrilməmə aşkarlandı. QA-133/134 üzrə dəyişiklik yoxdur.

## 29 dekabr · Sağ kliklə istiqamətli müdafiə

**Baza.** Oyun `85178de`, PM `dab058a`, QA `054dc31`, AI `9fba0cb`, WG `1273b95`. Fayllar `app.js`, `ui-tests.js`, `GAME.md`.

**Canlı təkrar.** Klassik döyüş, Tab, W+A 720 ms, ardınca W tək 5 440 ms. 6,16 s-də 22 canla A05 geriyə S addımı atır və B03-ə sağ klik edir. 0, 1 və 19 ms klikdə panel Blok yazsa da müdafiə −90° yönəlirdi və 6,18-də oxçu ölürdü. 20 və 21 ms klikdə +95,96° ilə zərbəni saxlayırdı. İndi qısa müdafiə öz buraxılış istiqamətini saxlayır. Əvvəlki sol klik bu istiqaməti əvəz etmir. Ləğv edilən göstəriş silinir.

**Sınaq.** Yeni DOM sınağında əvvəl şərqdən 35 zərər dəyirdi. Sonra 20 vəziyyətdə ön, arxa, xəritə, çevrilmə, uzun basma və ləğv keçdi. Chromium 141-də 1366×768 və 320×568 ölçülərinin hərəsində 30/64 → 64/64. İlkin döyüşdən müdaxiləsiz əlavə 8/8 hal hər iki ölçüdə keçdi. Yanlış istiqamət və müdafiəsiz nəzarətdə oxçu yenə ölür. Tək oyun qolu 363/363, inteqrasiya `node check.js` və `node check.js --release` hərəsi 562/562, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `77fe2b442a887bd46ec6d40ffa37f5f6a191baf48e32e578842add2bdb642a65`.

**Qalan risk.** Yeddi nəfərlik uzun sırada təmasın emal sırası 10 sm həddinin davamlı aşılmasına səbəb ola bilir. QA-133/134 nəticəsini can, zərər və ya müşahidə müddətini dəyişməklə bağlamırıq.

## 29 dekabr · Yeddi və on bir nəfərlik sıralar

**Baza.** Oyun `e26c1f8`, PM `dab058a`, QA `a4f6dee`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `game-rider-crowd.test.js`, `GAME.md`.

**Qüsur.** Qapıda A01, B02, B04, A02, B03, A03, A04 sırasında A02 və B03-ün dairələri 0,12 s-dən başlayaraq 55 addım 10 sm-dən artıq üst-üstə düşürdü. Səbəb əvvəlki keçiddə təmasın yalnız bir istiqamətdə yayılması idi. İndi ilk təkan verilmədən toxunan sıra tam müəyyənləşir. İlk 12 əlavə keçid yetməzsə ən çox 24 keçid yükü bərabər bölür. Sıxlıq bitən kimi hesab dayanır. Uzaq və ayrı qatda olan qruplar qoşulmur.

**Sınaq.** Əvvəl 7 nəfərlik sıra, ilkin düzəlişdən sonra da 11 nəfərlik sıra həddi aşırdı. Sonra hər iki sınaq keçdi. Döyüşdə sıradan çıxmış A02-nin son koordinatı canlı bədən kimi sayılmır. 5–11 nəfərlik 2 100 quruluşda canlılar arasında 10 sm-dən çox örtüşmə müşahidə olunmadı. Bunlar ilkin toxunma hallarıdır, eyni nöqtədə yaradılmış bütün mümkün düzülüşləri əhatə etmir. `node check.js` tək qolda 365/365. İnteqrasiya və `--release` hərəsi 564/564, buraxılan 0. Chromium 141-də 12 qrup, Dar döngə cütü və `node game-cross-plan.test.js --dense` daxilində 5 324 gediş keçdi. HTML SHA-256 `3168f4717e62f747c4df94fd73c03e02d0e86055abfc266f0c12e7f2a3685bb4`.

**Qalan risk.** Sağ müdafiədən əvvəl sol klik və iki düymənin birindən sonra siçanın hərəkəti ayrıca giriş qüsurudur. QA-133/134 açıqdır.

## 29 dekabr · İki siçan düyməsi ilə müdafiə

**Baza.** Oyun `ce8e1ae`, PM `dab058a`, QA `600a319`, AI `9fba0cb`, WG `1273b95`. Fayllar `app.js`, `ui-tests.js`, `GAME.md`.

**Qüsur.** Əvvəl sol klik, sonra sağ düyməni basılı saxlamaq A01-in müdafiəsini köhnə istiqamətə döndərirdi. A05 hər iki düyməni sıxıb solu buraxanda siçanın cəmi 1 piksel hərəkəti Chromium-da göstəricinin tutulmasını itirirdi. Sağ düymə hələ basılsa da 6,18 s-də oxçu həlak olurdu.

**Düzəliş.** Basılı sağ düymənin cari istiqaməti köhnə hücumdan üstündür. İki düymədən biri buraxılanda yalnız həmin siçan, eyni göstərici nömrəsi və qalan düymə uyğun gəlsə tutulma bir dəfə bərpa edilir. Həqiqi ləğv, başqa düymə, qələm, fokus itkisi və bərpa xətası əvvəlki hərəkəti dayandırır.

**Sınaq.** Əvvəl yeni DOM sınaqları 0/2, sonra 2/2. Chromium 141-də 16/28 → 28/28, 100 ms saxlamada 8/16 → 16/16, əvvəlki müdafiə 64/64. Həm 1366, həm də 320 piksel enində təbii atlı gedişi 5/5, oxçu gedişi 7/7 keçdi. Düzgün müdafiədə A01 16, A05 22 canla sağ qaldı. Oyun qolu 367/367. İnteqrasiya `node check.js` və `node check.js --release` hərəsi 566/566, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `d3209f68a1b45ea7193a7b088eed719ab13e4e95bd436b46fdd2cc46003f3666`.

**Risk.** Başqa brauzerlərdə fiziki siçanla sınaq aparılmayıb. Eyni məsafədə rəqib seçiminin yuvarlaqlaşdırmaya həssaslığı ayrıca araşdırılır. QA-133/134 açıqdır.

## 29 dekabr · Eyni məsafəli hədəflər

**Baza.** Oyun `5262c8e`, PM `dab058a`, QA `600a319`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `game-rounding.test.js`, `GAME.md`.

**Qüsur.** Eyni xəttdə −3,64001 / −2,86001 / −2,08001 mövqelərində iki rəqib də 78 sm uzaqdadır. Ondalıq hesabın son rəqəmləri 0,7800000000000002 və 0,7799999999999998 edirdi. Aşağı ID-yə üstünlük qaydası yerdəyişmə ilə pozulurdu. Oyunçu və bot üçün iki mənfi sınaq bunu göstərdi.

**Həll.** Təxminən bərabər namizədlər həmişə həqiqi minimum məsafə ilə müqayisə olunur. İlkin 10⁻¹² m həddində Klassik döyüşdə 10,32 s-dən fərq yarandı və B04-ün dörd sınağı pozuldu. Bu variant rədd edildi. İndiki 32 × Number.EPSILON həddi ±30 m-lik xəritənin ədədi dəqiqliyinə uyğundur. Axtarış radiusu artmır. Üç hədəf, altı sıra, 10⁻⁹ m fərq, açıq nişan, başqa qat və radiusdan azca kənar nümunə yoxlanılıb.

**Sınaq.** Yeni 3/3, yaxın sınaqlar 24/24. 60 adi gedişin 126 323 addımında müqayisə edilən vəziyyətlər dəyişmədi. Oyun qolu 370/370. İnteqrasiya `node check.js` və `node check.js --release` hərəsi 569/569, buraxılan 0. Chromium 141-də 12 qrup və Dar döngə cütü, `node game-cross-plan.test.js --dense` daxilində 5 324 gediş keçdi. HTML SHA-256 `9ac6cb9c1bc28e897bf314bbd87f17c99bd42d497b4318dcf2352b11eceb592d`.

**Növbəti iş.** Başlanğıc və fasilə menyularında siçanla istiqamətli hücum və müdafiə izahı çatışmır. 568×320-də əsas düymə ekranın aşağısından kənarda qalır. QA-133/134 üzrə yeni hökm yoxdur.

## 29 dekabr · Başlanğıc və fasilə ekranlarında idarəetmə

**Baza.** Oyun `d755e39`, PM `dab058a`, QA `4ce6a3a`, AI `9fba0cb`, WG `1273b95`. Fayllar `index.html`, `style.css`, `app.js`, `ui-tests.js`, `GAME.md`.

**İstifadə.** Oyunçu ilk hərəkətdən qabaq sol və sağ klikin, 1–4 ilə dəstə seçiminin, M ilə xəritənin və Esc ilə fasilənin yerini görür. Fasilə izahı qalxanın kursor istiqamətinə çevrildiyini bildirir. Aşağı hündürlüklü üfüqi ekranlarda düymələr və idarəetmə yan-yana göstərilir. Yekun hesabatın üslubu ayrıdır.

**Sınaq.** Yeni sınaq əvvəl 1–4 göstərişinin olmamasını aşkarladı, sonra menyu, əmr, xəritə və fasilə keçdi. 568×320-də başlanğıc düyməsinin altı əvvəllər ekran sərhədindən 189 piksel aşağı idi. İndi Dar döngədə 20 piksel yuxarıdır. Chromium 141-də 13 ölçü × 3 ssenari və fasilə, cəmi 52 yoxlamada təlimat və əsas düymə görünür. 1366×768, 568×320 və 320×568 şəkilləri də ayrıca nəzərdən keçirildi. Tək oyun qolu 371/371. İnteqrasiya `node check.js` və `node check.js --release` hərəsi 570/570, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `40132600b2753612021f5d12e9bac779fe44368de003508552409428b1bde3a9`.

**Sərhəd.** Ekran ölçüsünün yoxlanması sensor oyun dəstəyi demək deyil. Hədəf klaviatura və siçandır. Uzun döyüşdə ilk kəşf qeydi və ondan sonra dəyişən ilk əmr yeddi sətirlik icmaldan silinə bilir.

## 29 dekabr · Kəşfin və ilk əmr dəyişikliyinin icmalda saxlanması

**Baza.** Oyun `ce13d0f`, PM `dab058a`, QA `4ce6a3a`, AI `9fba0cb`, WG `1273b95`. Fayllar `app.js`, `ui-tests.js`, `GAME.md`.

**Davranış.** Yeddi sətir dolanda ilk kəşf və sonrakı ilk həqiqi əmr dəyişikliyi itirdi. Hər ikisi indi xronoloji ardıcıllıqla qalır. Dəstə üzvlərindən azı birinin əmrini dəyişən ilk qəbul edilmiş göstəriş seçilir. Əvvəldən verilmiş əmrin təkrarı sayğacda sayılır, lakin dəyişiklik kimi ayrılmır. Səbəb barədə fərziyyə irəli sürülmür. İcmal yalnız oyunçunun öz müşahidə və əmrlərindən istifadə edir. Yeni oyunda hər iki yaddaş silinir.

**Sınaq.** Yeni DOM sınaqları 0/2 → 2/2. Hər iki döngə, kəşfsiz gediş, dəyişməyən əmr və 48 hadisəlik buferin dolması yoxlanıb. Chromium 141-də 1366×768 və 320×568, hər iki döngə variantında 58 əmr və 2 keçiddən sonra düzgün 7 sətir, təkrarda təmiz icmal, 4/4 gediş və 4/4 təkrar. Tək oyun qolu 373/373. İnteqrasiya `node check.js` və `node check.js --release` hərəsi 572/572, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `92f9f9f0132ac21cca60332c7cf5cc9e7419ab9055a3d89e7129d39e8a1fbecb`.

**Növbəti risk.** Eyni addımda iki ardıcıl komandan itkisi baş verdikdə aralıq varis yekunda itir. Qısa ekranlarda yekun düymələrinə çatmaq üçün sürüşdürmək lazım gəlir.

## 29 dekabr · Ardıcıl varislərin düzgün vaxtı

**Baza.** Oyun `619999a`, PM `dab058a`, QA `4ce6a3a`, AI `9fba0cb`, WG `1273b95`. Fayllar `app.js`, `ui-tests.js`, `GAME.md`.

**Qüsur.** 359,995 s-də oxla A01 və 360 s-də qılıncla A02 itiriləndə ilk varis yekunda görünmürdü. A02 sağ qaldıqda da vəzifəyə keçdiyi vaxt 05:59 əvəzinə 06:00 və öz müşahidəsindən sonra yazılırdı. İndi bütün müttəfiq komandan dəyişiklikləri birbaşa döyüşün vaxtlı hadisələrindən alınır. Rəqibin gizli varisi icmala daxil edilmir. Eyni anda iki itki olduqda mövcud olmayan aralıq varis yaradılmır.

**Qəbul.** Yeni mənfi sınaq vaxt fərqini göstərdi. Ardıcıl, eynianlı və ilk varisin sağ qaldığı üç hal, sonra icmal və nəzarət sınaqları 7/7 keçdi. Tək oyun qolu 374/374, inteqrasiya `node check.js` və `node check.js --release` hərəsi 573/573, buraxılan 0. Chromium 141-də 12 qrup və Dar döngə cütü keçdi. Son 5 ms ayrıca idarə olunan DOM sınağıdır. HTML SHA-256 `8edd13d75c617323b78bf5c7ce5fbe25a58b401c75e62acc4acbb197dd58184e`.

**Növbəti iş.** Kiçik ekranda yekun düymələrini görünən sahəyə gətirmək. Sursat bitəndən sonra yaranan yeni atış xəbərini ayrıca yoxlamaq.

## 29 dekabr · Nəticə ekranında təkrar döyüş və menyu

**Baza.** Oyun `a69060e`, PM `dab058a`, QA `82e5b5e`, AI `9fba0cb`, WG `1273b95`. Fayllar `style.css`, `GAME.md`.

**Qüsur və həll.** Yeddi hadisəli yekunda yoxlanan 92 ölçüdən 91-də təkrar və ya ssenari seçimi üçün səhifəni sürüşdürmək lazım gəlirdi. İndi qısa üfüqi ekranda hökm və düymələr solda, hadisələr və nəzarət göstəriciləri sağdadır. Şaquli ekranda bütün bölmələr bir sütunda qalır.

**Sınaq.** Chromium 141-də 99 ekran ölçüsü üzrə başlanğıc, fasilə və nəticə yoxlandı. 297 vəziyyətdə əsas düymələrin kənara çıxması, üst-üstə düşməsi və üfüqi daşma qeydə alınmadı. 550×320 və 320×568 görüntüləri ayrıca nəzərdən keçirildi. Faktiki gedişlə 15/15 nəticə və yenidən başlatma sınağı keçdi. Tək oyun qolu 374/374, inteqrasiya `node check.js` və `node check.js --release` hərəsi 573/573, buraxılan 0. Əlavə 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `10c63c6423083cca4619150dd611f49c720e947b25df0d9e223a8e15ae7c4c3c`.

**Risk.** Fərqli şrift, miqyas və daha uzun mətnlər üçün sürüşdürmə imkanı qalıb. Növbədə sursatdan sonra atış qeydi və rəqəm panelindəki Enter düyməsi var.

## 29 dekabr · Ox tükənəndən sonra atış qeydi

**Baza.** Oyun `22129ce`, PM `dab058a`, QA `82e5b5e`, AI `9fba0cb`, WG `1273b95`. Fayllar `battle.js`, `ui-tests.js`, `GAME.md`.

**Qüsur.** Dar döngədə oxçunu 1,4 saniyə irəli aparıb saxladıqdan sonra Tab və sola səkkiz atış. 8,06 s-də sursat qalmırdı. 320 ms sağa hərəkət edəndə 8,36 s-də A03-ün atış xəttini kəsməsi barədə ilk dəfə yeni qeyd yaranırdı. İndi belə müşahidə yalnız hələ yayla ata bilən oxçu üçün yaradılır. Yeddinci atışdan sonra yaranan qanuni müşahidə son ox sərf edildikdə tarixçədə qalır.

**Sınaq.** DOM-da əvvəl 8+0 halı uğursuz oldu, düzəlişdən sonra 8+0 və 7+1 keçdi. Chromium 141-də köhnə və yeni oflayn yığımların hər ikisində hər iki variant, 4/4 gözlənən nəticə. Hər döyüş həqiqi hökmə qədər oynanıb. Tək oyun qolu 375/375, inteqrasiya `node check.js` və `node check.js --release` hərəsi 574/574, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `0fc38dd5bcb2cb7bab1de89aab8eba2e18315d52da2fc2a521ad93f0ad16e099`.

**Növbəti iş.** Menyunun rəqəm panelindəki Enter düyməsinə cavabını əsas Enter ilə uyğunlaşdırmaq. QA-133/134 üçün canlı və yarımçıq müşahidələri ayrı sənədləşdirmək.

## 29 dekabr · Rəqəm panelinin Enter düyməsi

**Baza.** Oyun `d7a9dd2`, PM `dab058a`, QA `fe74c8b`, AI `9fba0cb`, WG `1273b95`. Fayllar `app.js`, `ui-tests.js`, `GAME.md`.

**Qüsur.** Fokus səhifənin özündə olanda əsas Enter oyunu başlatdı və fasilədən qaytardı, NumpadEnter hər iki halda cavabsız idi. İndi hər ikisi eyni qısa yolu istifadə edir. Düymə fokusdadırsa onun standart fəaliyyəti saxlanır. Basılı düymədən gələn təkrarla yeni döyüş açılmır.

**Sınaq.** Chromium 141-də real vaxtla 550×320 ölçüdə əsas Enter 2/2, rəqəm paneli 0/2 → 2/2. DOM-da fokus, təkrar, fasilə, oyun və yekunda yenidən başlama sınaqları keçdi. Tək oyun qolu 376/376, inteqrasiya `node check.js` və `node check.js --release` hərəsi 575/575, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `16e4c735328f0d46d0ddc375297fb7fe65816b5ff4cce80d2e14eb1bece5d2f1`.

**Açıq məsələ.** QA-133/134 əsas pəncərələrində canlı addımla meydanda olma müddətini ayırmaq və təmasın vaxtını birbaşa oxun yoluna görə tutuşdurmaq.

## 29 dekabr · QA-133/134 üçün canlı addım və təmas sübutu

**Baza.** Oyun `ceede1b`, PM `dab058a`, QA `c0389e5`, AI `9fba0cb`, WG `1273b95`. Fayllar `game-mount-evidence.test.js`, `GAME.md`. Təkrar üçün `node --test game-mount-evidence.test.js`. Döyüşə yalnız üç oyunçu əmri verilir. Sınaq 20 ms intervalın hər iki ucunda döyüşçü sağ olduqda canlı addım sayır. Hərəkət, postda dayanma, meydanda olma və itki vaxtı ayrıdır. Bu altı sınaq iki mövcud komanda siyasətinin nəticəsini sənədləşdirir. QA-nın açıq hökmünü bağlamır.

| Döyüş | Dəqiq müşahidə |
|---|---|
| Klassik · B04 | 4,24 / 5,90 / 22,56 s. İki atın yanından 14,98–24,98 s aralığında 500 canlı addım, 81 hərəkət, 5,589 m yol, 1 dönüş, 447 addım meydanda. Giriş 16,0459676275 s, növbəti 16,06–26,06 s-də 500/500 meydanda. İtki 27,0965089366 s-də A05 oxundandır. İlkin 40–50 s-də canlı müşahidə 0-dır. |
| Dar döngə · B06 | 3,20 / 4,38 / 27,24 s. İlk üç zərər 39, 29, 39 və qalan can 5. Son inteqrasiyada 34,10 s-də İrəli, 35 s-də Saxla. 34,20–37,20 s üçün 76/150 canlı, 40 hərəkət, 70 meydanda, 0 kəskin dönüş. A05-in oxu 35,10 s-də qapıdan açıq xəttə çıxır. Mərkəz məsafəsindən radiuslar çıxıldıqdan sonra 25,2 m/s ilə hesablanan təmas 35,7251778321 s, oyun hadisəsi ilə eynidir. |
| Ayrı pəncərələr | 32,70–35,70 s-də 150/150 canlı, 69 meydanda. 32,80–35,80 s-də 146/150 canlı. QA-nın əvvəlki 63/150 qeydi bu son yığımın ilkin 34,20–37,20 s ölçüsü ilə əvəz olunmayıb. Tək oyun qolunun köhnə komandiri Saxla verir, 87/150 canlı, meydanda 0, itki 35,9413464781 s. |
| ±60 ms | B04 hər iki halda 447/500 meydanda. B06 erkən əmrdə 150/150 meydanda, 12 hərəkət varis olduqdan sonradır. Gec əmrdə 10,94 s-də itki, əsas pəncərədə canlı 0. |

**Mənfi nəzarət.** Əvvəlki iki yerli variant 2/6 və 1/6. Hərəkətsizlik və yerində titrəmə aşkarlandı. Müşahidə nüsxəsində 17,7 m yol və 149 dönüş, həmçinin tam dayanma ayrıca rədd olunur. Hazırkı iki komandirdə hərəsi 6/6. Chromium 141-də altı real əmr gedişi eyni rəqəmləri verdi. Tək oyun qolu 382/382. İnteqrasiya `node check.js` və `node check.js --release` hərəsi 581/581, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML dəyişməyib, SHA-256 `16e4c735328f0d46d0ddc375297fb7fe65816b5ff4cce80d2e14eb1bece5d2f1`.

**Açıq.** QA ilkin pəncərələri və qanuni döyüş itkisini ayrıca qiymətləndirməlidir. Can, zərər, sürət, AI, əmr vaxtı dəyişməyib. PM inteqrasiyası son oyun qolundan geri qalır. Növbəti risk qısa ekranda uzun yekun sətirləri və şrift miqyasıdır.

## 29 dekabr · Ləğv edilmiş nəzarət həddi hücumu tezləşdirməsin

Əsas `eac28e5`, yerli inteqrasiya `dab058a`, QA `98ecb68`, AI `9fba0cb`, dünya `1273b95`. `battle.js` və `game-court-deadline.test.js`. A01 son 20 ms-də 359,985 s anında meydana girir və B-nin sayğacını dayandırır. B05-in artıq uçan oxu 359,995 s-də çatır. Köhnə 30 saniyə həddini 359,994 / 359,995 / 359,996 etdikdə eyni vəziyyətdə əvvəl A, sonra heç-heçə, sonra B qalib gəlirdi. Səbəb ləğv edilmiş həddin bütün addımı bölərək qılınc zərbəsini qabağa çəkməsi idi.

İndi 30 saniyə həddi yalnız meydan və itki hadisələrinin sıralanmasında işlənir. Hər üç ssenaridə B 359,995 s-də qalibdir. Həqiqi 359,984 s nəzarət qələbəsi və 360 s eyni anlı itkilər ayrıca yoxlanıb. Üç yeni sınaq 0/3 → 3/3. Ayrıca iki oxlu nəzarət 3/3. Tək qol 385/385. Yerli inteqrasiyada adi və buraxılış yoxlamaları hərəsi 584/584, buraxılan 0. 5 324 gedişli sıx yoxlama, Chromium 141-də 12 qrup və Dar döngə cütü keçdi. HTML SHA-256 `ab859d4fa6824423a20fa4de8ce2a73d0265bb098c338c7585172e35f4b02c7c`.

QA-133/134 açıqdır. Yeni müşahidə köhnə tabelik əmri Saxla olan varisin öz İrəli qərarı zamanı dönməsidir. Ayrı sınaqda araşdırılır.

## 29 dekabr · Böyüdülmüş döyüş yekunu

Əsas `1df9d5d`, inteqrasiya `dab058a`, QA `98ecb68`. Yalnız `style.css`. 550×320-də mətn 150% və 200% böyüdüləndə «Məğlubiyyət» başlığı sağdakı siyahıya 37 və 134 piksel girirdi. 320×568 və ikiqat böyütmə modelində təkrar düyməsi görünən sahədən 33 piksel enli idi. Başlıq, düymələr və nişan ehtiyac olduqda sətir dəyişir. İki tərəfin nəzarət zolaqları eyni eni bölüşür. Çox dar ölçüdə hər zolaq öz sətrinə keçir. İlkin düzəlişdə DejaVu Sans ilə iki ölçüdə 8 piksel şaquli daşma aşkarlandı, iki sütunlu sahənin boşluğu azaldıldı.

Chromium 141-də dörd real gediş, səkkiz ölçü, beş şrift seçimi və dörd miqyas. Səhifə böyütməsi CSS ölçüsü və cihaz piksel nisbəti ilə modelləşdirildi, yalnız mətnin böyüməsi ayrıca yoxlandı. Hər seriyada 640 hal, 0 üfüqi daşma, 0 örtüşmə, 0 əlçatmaz düymə. Standart 160 halın hamısı sürüşməsizdir. Böyüdüləndə şaquli sürüşmə qala bilər. Əlavə nəticə yoxlaması 15/15. Tək qol `node check.js` 385/385, yerli inteqrasiyada adi və `--release` ayrı-ayrılıqda 584/584, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `44167ef118619a809644f91d6180db86fbc4fed9ad90aa026c913e23fd471e83`.

Canlı döyüşdə 300 CSS pikselindən dar görünüşdə əmr düymələri ayrıca düzəliş tələb edir. Fiziki cihaz və QA-133/134 açıqdır.

## 29 dekabr · Sərkərdənin aktiv qərarı ilə atların arasından çıxışı

Əsas `6000ed9`, inteqrasiya `dab058a`, QA `cc1547e`. `battle.js`, `game-leader-route.test.js`. Dar döngə, ehtiyat. 2,16 s piyada, 6,50 s süvari irəli. 6,86 s-dən D+Space, 7,84 s-dən W+Space, 10,40–11,42 s yalnız Space. B01 öz hücum qərarını versə də, əvvəlki Saxla vəziyyəti boş atların yanından yol tapmağa mane olurdu. Artıq yalnız aktiv yürüş üçün təyin olunmuş meydan hədəfi əsas götürülür. Yeni Saxla, yerli təhdid, zərbə, qat və oyunçu məhdudiyyətləri qalır.

Chromium 141-də həmin düymələrlə 14,14–17,14 s arasındakı 150 canlı addımda 34 → 0 kəskin dönüş, 5,074 → 1,026 m yol, meydanda 0 → 117 addım. Tərs siyahı və piyada, süvari varisləri daxil 1/4 → 4/4. Tək qol 389/389, yerli inteqrasiya `node check.js` və `--release` hərəsi 588/588, buraxılan 0. 12 brauzer qrupu, Dar döngə cütü və 5 324 gedişli sıx sınaq keçdi. `node qa-campaign.test.js --stress 418192 4096` 9 383 454 addım, 53 689 əmr, 48 195 keçid, 0 üst-üstə düşmə. HTML SHA-256 `bb2679c87f401cbe5606951d7c9e7fc3ae836c75bc975b33213f99cfc3373bc9`.

Əsas B04/B06 ölçüləri dəyişmədi. QA-133/134 açıqdır. Oxsuz B05 və Q1 növbəsində əvvəlki əmrdən asılılıq ayrıca tapılıb. Geniş yol nümunəsində B04 ilə təmas 16 istiqamət dəyişikliyi yaradır, araşdırılır.

## 29 dekabr · Oxsuz oxçunun sərkərdə olduqdan sonrakı qərarı

Əsas `595fe20`, inteqrasiya `dab058a`, QA `cc1547e`. `battle.js` və `game-archer-leader.test.js`. Eyni meydanda 6,4 m aralı, sursatı qurtarmış iki oxçu. 8-ci saniyədə hər ikisi varisdir, A05 oyunçuda qalır, B05 isə hücumu seçir. İdarə olunan sınaq quruluşunda B05-in əvvəllər aldığı Saxla əmri 360 s heç-heçə və 0 zərbə, İrəli isə 12,58 s B qələbəsi və 4 zərbə verirdi. Yaxınlaşma artıq hazırda qüvvədə olan qərarı bir dəfə oxuyur. Yalnız ortaq meydanda görünən rəqibə aiddir. Yeni Saxla zamanı yaxınlaşma yoxdur, ilk qərardan əvvəlki əmr qorunur. Atış, görmə radiusu və AI dəyişməyib.

Eyni cüt indi hər iki əvvəlki əmrdə eyni 4 zərbə və B qələbəsi verir. Altı sınaq 2/6 → 6/6, varis və oxçu ilə birlikdə 18/18. Tək qol 395/395. Yerli inteqrasiyada `node check.js` və `node check.js --release` hərəsi 594/594, buraxılan 0. Chromium 141-də 12 qrup və Dar döngə cütü keçdi. HTML SHA-256 `6891a6caca06ae54ca4a57669ff49254cabda9e202ab7f4a1200ff0c8392d8b8`.

Q1-də növbə eyni köhnə əmri oxuya bilir. İki piyada üçün 33 saniyədən uzun dayanma ayrıca təkrarlandı. QA-133/134 açıq qalır.

## 29 dekabr · Q1 keçidində iki piyadanın bir-birini saxlaması

Əsas `c6466f0`, inteqrasiya `dab058a`, QA `2c7abf6`. `battle.js`, `game-commander-gate.test.js`. İdarə olunan iki sınaqda eyni qapı, sahibsiz at, B02 və B03. 325 s-də keçmiş komandir B01 sıradan çıxır. B02 hər iki halda hücuma qərar verir. Köhnə Saxla əmri zamanı növbə B02-ni hərəkətsiz hesab edirdi. Hər iki piyada 1 662 addımdan az olmayaraq ilişir, vaxt bitirdi. Köhnə İrəli ilə B qalib gəlirdi.

Döyüşçünün yürüşü və növbə indi eyni qərar funksiyasından istifadə edir. Hər iki keçmiş əmrlə B02 325,74 və B03 326,10 s-də atın yanından keçir. Meydana giriş 327,30 və 327,60 s, nəzarət qələbəsi 357,2974050625 s. Tərs siyahı, başqa qat, addım boyunca divar, at məsafəsi və yeganə yekun yoxlandı. Əvvəl 0/1, sonra 1/1, əlaqəli sınaqlarla 16/16. Tək qol 396/396. Yerli inteqrasiyada `node check.js` və `--release` hərəsi 595/595, buraxılan 0. 5 324 gedişli sıx yoxlama, Chromium 141-də 12 qrup və Dar döngə cütü keçdi. HTML SHA-256 `fb25c3e499eeffc2015ece41122570970fc05c8c4ce294af7d18fc9c63a83a73`.

QA-133/134 açıqdır. Qapıdakı iki nəfərlik cüt üzrə nəticə bütün sıxlıq hallarının qəbulu deyil. Növbəti yoxlamalar böyüdülmüş menyu, canlı idarə paneli və meydanda sıxlıqdır.

## 29 dekabr · Dar görünüşdə ssenari seçimi və fasilə menyusu

Əsas `6785d1c`, inteqrasiya `dab058a`, QA `2c7abf6`. `style.css`. 320×568 ölçüsünün 125% böyütmə modelində başlanğıc üfüqi daşma 2 CSS piksel, 150%-də fokuslanan «Dar döngə» düyməsinin mərkəzi ekrandan kənarda idi. İndi 300 CSS pikselinə qədər enlərdə ssenarilər, əmrlərin izahı və iri düymələr sətir dəyişir.

Chromium 141-də 320×568, 568×320, 1366×768 və 100/125/150/200% modellərində Tab, Space, Escape, siçan təkəri və klik ilə 12/12 menyu gedişi. Üfüqi daşma 0, kiçik ölçüdə şaquli sürüşmə işləyir. Tək qol `node check.js` 396/396, inteqrasiyada adi və `--release` hərəsi 595/595, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `e60ed15282a230eea5983e689ae8810225b1feae6c826930515ab54e82d76a23`.

Canlı HUD-un hədəfləri menyudan ayrıdır. 24 hədəfdən 5-i tam görünmür, 3-nün mərkəzi əlçatmazdır. Dar görünüşdə idarəetmə və kameranın birlikdə yoxlanması davam edir. QA-133/134 açıqdır.

## 29 dekabr · Yüksək böyütmədə əmr düymələri və kamera

Əsas `43178c7`, inteqrasiya `dab058a`, QA `2c5c1a2`. `style.css`, `app.js`, `ui-tests.js`. 320×568 görünüşündə 100/125/150/200% modelləri. Əvvəl 24 hədəfin 19-u tam ekranda idi. 160×284 CSS ölçüsündə Oxçu düyməsinin sol kənarı 209 pikselə düşürdü. Əmr və dəstə adları qalır, təkrarlanan klaviatura nişanları 300 CSS pikselinə qədər gizlənir. Saat, xəritə, fasilə, nəzarət və müşahidə ayrı sahələrdədir. Kamera həmin panel boşluqlarına uyğunlaşdırıldı.

Chromium 141-də həqiqi siçan hadisələri ilə 24/24 klik qəbul edildi. İki ssenaridə altı döyüş vəziyyəti və dörd ölçü üzrə 48 müşahidədə idarə hədəfi kəsilmədi, seçilmiş döyüşçünün mərkəzi örtülmədi. İki genişləndirilmiş proyeksiya sınağı 0/2 → 2/2. Tək qol 396/396, yerli inteqrasiyada `node check.js` və `--release` hərəsi 595/595, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `42a543feb82563e8109ab071b0a02fe13d0f627dc63fa81ca04299b63476159c`.

Bu ölçmələr portret görünüşünə aiddir. Çox alçaq üfüqi ekranda xəritə kiçilə və nişan düyməyə düşə bilər. Fiziki toxunma sınağı aparılmayıb. QA-133/134 açıqdır.

## 29 dekabr · Üfüqi görünüşdə atış əvəzinə idarənin dəyişməsi

Əsas `bffec6c`, inteqrasiya `dab058a`, QA `2c5c1a2`. `app.js`, `style.css`, `ui-tests.js`. Dar döngədə 568×320 və 125% modelində 454×256 CSS piksel qalır. A05-in sağında dünya koordinatı (10, −8,6) görünüşdə (240,59, 154,92) idi. Sol düyməni orada 200 ms saxlamaq idarəni A01-ə keçirir, 8 ox qalırdı. 430–619 piksel enində və 400 pikselədək hündürlükdə alt panel üç sütundadır. Kamera yuxarıda 84, aşağıda 66 piksel ayırır. Həmin nöqtə indi (263,01, 171,25) ilə oyun sahəsinə düşür. A05 0,2 s gərir, buraxdıqda 7 ox qalır.

Yeni nişan məsafəsi sınağı 0/1 → 1/1, proyeksiya ilə 3/3. Chromium 141-də altı ölçü və iki düzülüşlə 12/12 nişan gedişi, dörd ölçüdə iki ssenari ilə 1 456 hərəkət nümunəsi və 128 düymə yoxlaması keçdi. Tək qol 397/397. Yerli inteqrasiyada `node check.js` və `--release` hərəsi 596/596, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `b999c145ef2a7ce38b180b20fad2a839c503b8ebbef6bbe391346d21d5595f60`.

430 pikseldən dar və 256 pikseldən alçaq üfüqi görünüş, fiziki cihaz, QA-133/134 və son inteqrasiya hələ açıqdır. Növbəti düzəliş yekunda tam 30 saniyədə kəsilən nəzarətin səbəbidir.

## 29 dekabr · Nəzarət rekordu ilə qələbənin ayrılması

Əsas `0da1ae9`, inteqrasiya `dab058a`, QA `9d11a59`. `app.js` və `ui-tests.js`. 330 s-dən tək tərəfin saxladığı meydana rəqib düz 360 s-də girəndə 30,0 s rekord və tam zolaqla yanaşı heç-heçə görünürdü. Nəzarətin kəsilməsi aydın deyildi. İndi yekun mətn yalnız həmin son anda 30 saniyəlik müddəti kəsən real meydan hadisəsi varsa dəqiqləşir. Meydanda iki tərəfin olması, son əsgərin itirilməsi və qarşılıqlı itki ayrılır. 30 s tamamlananda qalib meydanı saxlamaqda davam edirsə kəsilmə yazılmır. Qayda, rekord, zolaq və qalib dəyişməyib.

İki yeni sınaq köhnə paketdə 0/2, yenidə 2/2. Hər iki tərəf, son ox, ±1 ms, iki atlı, sağ qalan və sıfırlanma yoxlandı. Üç ölçüdə dörd idarə olunan brauzer quruluşu 12/12. Son yarım dəqiqə 20 ms addımlarla simulyasiya edildi. Tək qol 399/399. Yerli inteqrasiyada `node check.js` və `--release` hərəsi 598/598, buraxılan 0. Chromium 141-də 12 qrup və Dar döngə cütü keçdi. HTML SHA-256 `d31fa0c51c71f8eb6776f54c909ecb1b5fa4c9f92fa9cc2231424a6e414620c1`.

R01-in düz 360 s-də rəqibin daxil olması hissəsi yenə işçi variantdır. QA-133/134 açıqdır. Növbəti iş meydandakı iki dost döyüşçünün bir-birini təkrar itələməsidir.

## 29 dekabr · Meydana girən süvari ilə piyadanın qarşılıqlı təzyiqi

Əsas `805a3a0`, inteqrasiya `dab058a`, QA `9d11a59`. `battle.js` və `game-court-contact.test.js`. Dar döngənin geniş yol düzülüşü, 2,76 / 4,80 / 7,68 s piyada, oxçu və süvari irəli. A01-in D, W və A hərəkətlərinin addımları sınaqda saxlanılıb. 17,02–20,02 s-də B01 və B04 iki atın yanında bir-birini itələyirdi. Hər ikisi artıq meydanda olanda və atdan yayınma 0,3 s irəliləməyəndə təmasdakı dosta doğru boş yürüşü dayandırırıq. Uzaqlaşma, təqib, zərbə, oyunçu girişi və yeni açılan yol saxlanır. Təmas hər addımda yenidən yoxlanır.

Chromium 141-də eyni real düymələrlə 150 canlı addımda B01 üçün kəskin dönüş 16 → 1, yol 5,453 → 0,718 m, meydan 125 → 149 addım. Ayrı qolun komandiri ilə döyüş daha tez qurtarır, 136 tam addımdan 127-si meydandadır. Yeni sınaqlar 0/2 → 2/2, yanaşı sınaqlarla 13/13. 60 müqayisə gedişinin 126 323 addımında fərq yox, sıx 5 324 gediş keçdi. Tək qol 401/401, yerli inteqrasiyada `node check.js` və `--release` hərəsi 600/600, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `ec229824608dffc5786c03efa22fff369821d1631eea0f8af5a0b859976bd216`.

QA-133/134 üçün ilkin itki pəncərələri dəyişmir. Ehtiyat düzülüşündə iki süvarinin 52 və 63 dəfə geriyə itələndiyi fərqli nümunə tapılıb. Həmin hal ayrıca yoxlanır.

## 29 dekabr · Alçaq üfüqi pəncərələrdə sahənin ortasını açıq saxla

Əsas `2833153`, inteqrasiya `dab058a`, QA `7034234`. `app.js`, `style.css`, `ui-tests.js`. 378×213 və 284×160 nümunələrində yığılmış panellər oxçunu və atış nöqtəsini örtürdü. İndi məlumat solda, əmrlər sağda, oyun ortadadır. Kamera və siçan eyni görünüşdən istifadə edir. 568 piksel enində hündürlüyü 400-dən 401-ə dəyişmək miqyası 16,03-dən 6,22 piksel/metrə salırdı. İndi ikinci ölçü 16,09-dur.

Chromium 141-də 160 ölçü, Dar döngənin iki düzülüşü, adi və M xəritəsi ilə 640 müşahidə. Seçilmiş oxçunun mərkəzinin örtülməsi 161 → 0, sağ nişanın örtülməsi 172 → 0, klik sahədən kənara düşür 66 → 0, panel toqquşması 144 → 0, xəritə künclərinin örtülməsi 78 → 0. Əlavə 18/18 nişan gedişi, 1 820 hərəkət nümunəsi və 160 siçan yoxlaması. Yeni proyeksiya sınağı 0/1 → 1/1, əlaqəli sınaqlarla 4/4. Tək qol 402/402. Yerli inteqrasiyada `node check.js` və `--release` hərəsi 601/601, buraxılan 0. 12 brauzer qrupu və Dar döngə cütü keçdi. HTML SHA-256 `58943bfa25a597f08c69a9c4d8f6fd9459a29cef92e71e026d948e01771249ad`.

284×160-da M xəritəsi təxminən 47,5×76 CSS piksel olduğuna görə nişanlar sıxdır, ən alçaq düymə 15 pikseldir. Fiziki toxunma və qarşılaşmaların insanlarla yoxlanması açıqdır. QA-133/134 qüvvədədir. Geniş yolda A05-in iki atışından sonrakı uzun qarşılıqlı dayanma üzərində ayrıca iş gedir.

## 29 dekabr · Ehtiyat düzülüşündə iki süvarinin boş atlardan keçməsi

Əsas `e044585`, inteqrasiya `e57f95c`, QA `d44f85a`. `battle.js` və `game-rider-passage.test.js`. Dar döngədə 0,34 / 6,24 / 17,36 s süvari, piyada, oxçu əmrləri və sınaqdakı hərəkət ardıcıllığı. 15,92–18,92 s-də B01 və B06 boş atların yanında bir-birini geri itələyirdi. Maneəni keçən dost süvarini 0,3 s yubanmış qonşusu yenidən sıxışdırmır. Yalnız görünən maneəni və birbaşa təqibin olub-olmadığını nəzərə alırıq. Piyadanın əmrini 60 ms gecikdirəndə 3 dönüşü 43-ə qaldıran ilk variantı rədd etdim.

150 canlı addımda kəskin dönüş sayı 52 → 2 və 63 → 3, meydandakı addımlar 0 → 127 və 150 → 149. Əmr və hərəkət vaxtlarının 121 variantında qalib və bitmə anı eyni qaldı. Cəmi dönüş 590 → 39 və 614 → 43. Piyadanın əmri 60 ms tez, hərəkət 100 ms gec veriləndə B01 üçün 15 dönüş hələ qalır. Yeni sınaq dəsti 1/4 → 4/4, əlaqəli sınaqlarla 12/12. 60 adi gedişin 126 323 addımında fərq yoxdur. Sıx sınaqda 5 324 gediş keçdi. `node qa-campaign.test.js --stress 426384 4096` ilə 9 221 796 addım, 4 096 yenidən başlatma, üst-üstə düşmə 0. Tək qol 406/406, yerli inteqrasiyada `node check.js` və `node check.js --release` hərəsi 605/605, buraxılan 0. 12 Chromium qrupu və Dar döngə cütü keçdi. HTML SHA-256 `2918265c47c3683897881d21e9c7068645dd521491c22cb23c1bb72177d1caa3`.

**İnteqrasiya üçün qeyd.** `e57f95c` ilə `2833153` əsasında qurduğum oyunun HTML-i eynidir, amma 577 və 600 sınaq arasındakı 23 fərqin hamısı beş fayldadır. Növbəti qəbulda `game-archer-choice.test.js` (2), `game-bow-reload.test.js` (6), `game-sword-aim.test.js` (5) əlavə olunsun, `game-facing.test.js` (+8) və `game-archer-melee.test.js` (+2) tam yenilənsin. Eyni oyunda həmin dəstlər ayrıca 9 və 32 sınaq verdi. QA-133/134 açıqdır. Son iş geniş yolda qarşılıqlı dayanmadır.

## 29 dekabr · İki atışdan sonra meydandakı qarşılıqlı dayanma

**Vəziyyət — Bitdi.** Game Developer-in M0 üzrə razılaşdırılan işi tamamlandı. Əsas `m0-game 96cb497`, inteqrasiya `m0-night 7d156f4`, QA `m0-qa d44f85a`. Son dəyişikliklər `battle.js`, `game-court-contact.test.js` və bu qeyddir. İctimai interfeys dəyişmir.

**Təkrar.** Dar döngənin geniş yol düzülüşündə `game-court-contact.test.js` daxilindəki `approach` gedişini 17,02 s-yə qədər oyna. A05 ilə 17,02–17,22 və 18,10–18,30 s aralığında Space saxla, sonra düymələrə toxunma. B05 18,6372714438 s-də sıradan çıxır. A05-in 22 canı qalır. B01 və B04 əvvəl 17 069 addım tərpənmirdi və oyun 360 s-də heç-heçə bitirdi. İndi iki döyüşçünün birgə hərəkətsizliyi bu hissədə ən çox 98 addımdır. 21,68 s-də B01-in zərbəsi ilə B qalib gəlir. Chromium 141-də eyni iki atış və nəticə təsdiqləndi.

**Düzəliş.** Meydanda qarşılıqlı yol verən döyüşçü ən gec 3 s sonra görünən rəqibə yaxınlaşmağa çalışır. Təmas 0,3 s və ya daha uzun çəkibsə, yoldaşı çəkiləndə bu cəhd daha tez başlaya bilər. Atın yanından zərbə məsafəsinə qədər açıq yol, lazım gələrsə ikinci dönmə nöqtəsi seçilir. Cari əmr, görünüş və meydan hər addımda yoxlanır. Manevr zamanı adi 6 m təqib həddi keçilsə də yalnız görünən meydan hədəfi saxlanır. Bu, bütün xəritə üçün ümumi marşrut alqoritmi deyil.

**Əks yoxlama.** `node --test game-court-contact.test.js` əvvəl 3/8, indi hər iki komandirlə 8/8. İlk sınaqlar ikinci dönmə nöqtəsinin və məsafə həddində müşahidənin silindiyini tutmurdu. D 10, W 20 addımı və 5,99 m-dən geri çəkilən oxçunun görünən/gizli cütü bu boşluqları bağladı. Təmasın ayrılması, üç saniyə həddi, maneədən yayınma, ikinci dönmə və təqib yaddaşı ayrıca söndürüləndə beş qüsurun hər biri ən azı bir komandirlə aşkarlandı.

**Nəticə.** Hər komandirlə üç başlanğıc anında 348 düz hərəkət, əlavə 184 sağa və irəli hərəkət variantı vaxtında bitdi. 60 müqayisə gedişində 126 323 addım dəyişmədi. `node game-cross-plan.test.js --dense` daxilindəki 5 324 gediş keçdi. `node qa-campaign.test.js --stress 430480 4096` ilə 9 402 776 addım, 4 096 uğurlu yenidən başlatma, uzunmüddətli üst-üstə düşmə 0. Bu gedişlər sınaq sayına əlavə edilməyib. Tək qolda `node check.js` 412/412. Yerli inteqrasiyada `node check.js` və `node check.js --release` hərəsi 611/611, buraxılan 0. Chromium-da 12 qrup, Dar döngənin gizli açılış cütü və iki atış gedişi keçdi. Yerli inteqrasiya HTML SHA-256 `8c71d809868b01056adcf5a2a63259101965792c6bff870a0e25c3c2506a028f`.

### Təhvil və qalan risk

- **Layihə rəhbəri.** `7d156f4` oyun üçün `e044585` səviyyəsindədir. `96cb497` və bu təhvili, həmçinin əvvəlki qeyddə sadalanan beş sınaq faylını tam götür. 578 sınağa 23 çatışmayan, 4 süvari və 6 meydan sınağı əlavə ediləndə bu bazada 611 alınır. Oflayn HTML-i inteqrasiyada yenidən yığ və hər iki yoxlamanı keçir.
- **QA.** QA-133/134 açıqdır. İnteqrasiyada `node --test game-mount-evidence.test.js game-live-mount.test.js` ilə yoxla. B04 meydanda ardıcıl 500 canlı addım keçirir, lakin 27,0965 s-də öldüyündən 40–50 s aralığında canlı deyil. B06 35,7252 s-də öldüyündən 34,20–37,20 s-də 150 addımdan 76-sı canlıdır, 70-i meydandadır, 40-da hərəkət var, geri dönüş 0-dır. İlkin pəncərələr tam keçmiş sayılmır. Hərəkəti qiymətləndirmək üçün ölüm və əmrin dəyişməsini ayrıca nəzərə almaq lazımdır.
- **QA və layihə rəhbəri.** Windows-da HP Victus, fiziki toxunma, beş oyunçu və tam 3D yoxlamaları aparılmayıb. 284×160 ölçüdə M xəritəsində nişanlar sıxdır. Oxçuya keçid, xəritə açıq atış və əmrləri fiziki cihazda sına. Ehtiyat düzülüşündə əvvəlki qeyddəki 15 dönüş riski qalır. Düz 360 s-də meydana giriş qaydası işçi variantdır.
