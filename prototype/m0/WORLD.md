# Qala qapısı · World & Graphics

29 dekabr 2026. Yalnız vizual qat və onun sınaqları. HTML-i rəhbər inteqrasiya edir. Bədii Bakı sınağıdır. Ölçülü tarixi rekonstruksiya, hədəf Windows cihazı və oyunçu qəbulu açıqdır. Ödəniş və Meshy sərfi sıfırdır.

## 01 · Q1-də sahibsiz atın oxunuşu və gizli hərəkət

- Əsas m0-world c679ce3b3be74f39ca7b2000580a6c3c6c168f92, təmiz m0-night 839e3d72a438059060dd3ed4ba68ecbf047760de. QA c784bef02c47 qeydləri oxundu. QA-101–104 oyun nüvəsi, idarəetmə və bot üçündür.
- İlkin nüsxədə node check.js --release 130/130. Klassik görünüşdə L1-dəki boş atın (0,0) nöqtəsinə gətirilməsi L0 görüntüsündə 390×400 ölçüdə, 32 / 12.5 / 8 miqyasda müvafiq 60 798 / 12 430 / 5 117 pikseli dəyişdirdi. At görünməməli idi. Keçid də şəffaflaşırdı. 8 miqyasında boş atın fiziki maneə olduğu seçilmirdi.
- world.js eyni qatı seçir. Görünən boş at üçün 0.91 m dar, 0.75 m adi yol maneəsi kəsik halqa və çarpaz nişanla çəkilir. Bu rəqəmlərə hərəkətçinin öz radiusu daxil deyil. İlkin xəbərdarlıq zolağı əvəzinə kiçik çarpaz seçildi. Can, komandanlıq və meydan payı əlavə edilmir.
- world-obstacles.test.js əvvəl 2/5, sonra 5/5. Dar döngədə gizli B06, at və oxun yerini dəyişəndə eyni vaxtlı iki görünüşdə fərq 0 pikseldir. A05-ə keçəndə görünən atı çıxarmaq görüntünü dəyişir. Qayıdışda ilkin təsvir bərpa edilir. Əlavə sınaqlar döyüş məlumatının dəyişməməsini yoxlayır.
- Təmiz inteqrasiya nüsxəsində node check.js 135/135, buraxılan 0. Eyni bucaqda yaxın və xəritə görüntüləri müqayisə edildi. Qalan risk sıxlıqda nişanın örtülməsidir. Növbəti iş qapı görünüşü və kiçik ekranda üst-üstə düşən əsgərlərdir.

## 02 · Bakıdan ilhamlanan tək giriş

- Əsas 797c161839b7, inteqrasiya 839e3d72a438. world.js daxilində yalnız əvvəlcədən çəkilən şəhər qatı dəyişdi. Oyun məntiqi, 3.20 m boşluq, plan, tərəflər və görünmə həndəsəsi saxlanır.
- Əvvəl düz tir və boş dairəvi bürclər görünürdü. Daş tağ, künclərdə hörgü, işıqlı əhəngdaşı kənarları, mazğallar, dişlər, dərin keçid kölgəsi və səkkizguşəli toxuma motivləri əlavə edildi. İlk görüntüdə bürc meydan xəttinə çıxırdı. Hündürlük azaldıldı, tağın açıq qalan küncü dolduruldu.
- Qapı, Dar döngə, xəritə və at maneəsinin sabit kameralı şəkilləri tutuşduruldu. Təmiz qovluqda node check.js 135/135, 0 buraxıldı. Tarixi rekonstruksiya iddiası yoxdur. Qalan risk divar şəffaflaşanda həddindən artıq memarlıq detalının itirilməsidir.
- QA b9520c92040f yoxlanılıb. QA-107 üzrə xəritənin vaxt göstəricisi və HUD ayrıca izlənəcək.

## 03 · Şəhər damları

- Əsas 08f46a84b7bb, təmiz m0-night f0b7ab4af392, QA d2cb93eaee74. world.js statik damları. Küçə kənarında hər bina eyni dairə və düzbucaqlı təsiri verirdi. İndi zəif işıqlanmış səkkizüzlü günbəz, kiçik hamam günbəzləri, tağlı pəncərə, kilim, tənək və qablar növbələşir. Bəzi damlar hələ yaxın nüsxə kimi görünür.
- 390 enli xəritədə rəngli damların dəstə nişanına oxşayıb-oxşamadığına baxıldı. Dam naxışları oyun sahəsindən kənar və solğundur. Dar döngə, xəritə və şəhər kənarı iki dəfə müqayisə edildi. node check.js 135/135, buraxılan 0. Növbəti iş QA-107 üzrə dünya sayğacıdır.

## 04 · QA-107, meydan vaxtı

- Əsas 68e93308a200, təmiz m0-night f0b7ab4af392, QA d2cb93eaee74. world.js və world-obstacles.test.js. Əvvəl Canvas tam saniyəni aşağı kəsirdi və 29.96-da “29 / 30” yazırdı. 30-u qabaqlayan yuvarlaqlaşdırma app.js-də idi. HUD üçün ayrıca GD dəyişikliyi tələb olunur.
- Dünya görünüşündə yalnız tamamlanan onda bir saniyə yazılır. 29.96 və 29.99-da “29,9 / 30”, rəqib sərhədə girəndə nişan dəyişir, çıxanda “0,0 / 30”, fasiləsiz tamamlanmada “30,0 / 30”. 8 və 32 miqyasda ilk sınaqlar hər ikisi köhnə tam saniyəni tutdu. 390 enində əvvəlki xırda mətn böyüdü.
- node check.js 137/137, buraxılan 0. Xəritədə rəqəmin yuxarı tərəfdən gələn şəxsin altında qalması mümkündür. HUD və dünya birləşəndən sonra QA-107 müstəqil təkrar tələb edir.

## 05 · Süvari yerişi, döyüşçü və varisin görünüşü

- Əsas abe87d76e75d, təmiz m0-night 31aa40dccf10, QA e9d53336ba12. `world.js`, `world-obstacles.test.js`, `WORLD.md`.
- Əvvəl atın ayaqları birlikdə sürüşürdü. Yeriş indi görünən məsafədən asılıdır. Dörd ayaqlı addım sürətdə diaqonal cütlərə keçir. Yal, quyruq, yəhər və süvarinin oturuşu da hərəkət edir. Görünməyən addım iz vermir.
- Yeni zireh, dəbilqə, qalxan, ox qabı və yay pozaları. R02-də oxçu varis olanda avadanlığın dəyişməsini və son oxun buraxılışında qılınc göstərilməsini piksel müqayisəsinə saldım. Sərkərdə rütbəsi ayrıca göstəricidədir.
- Təmiz qovluqda `node check.js` 165/165, buraxılan 0. Chromium 141, 1280×800 və 390×844 ölçülərində keçid, nişan, atış, xəritə. Hər iki ölçüdə A05-də 7 ox qaldı, səhv qeydə alınmadı. Kadrlar yerli sınaq üçündür.
- Risk qalır. Sıx keçiddə iki can zolağı eyni sətrə düşür. Sahibsiz atın işarəsini dəbilqə gizlədir. Növbəti iş göstəricilərin yerləşməsidir. Yeriş bu 2D prototipdə bədii şərhdir.

## 06 · Meydanın daş naxışı və geniş yol

- Əsas de8bb561a9ea, təmiz m0-night 3b9165efba9d, QA 2fb4e02d0589. `world.js` və bu qeyd.
- Meydanın yanından keçən iki açıq yol xətti əvvəllər döşəməni bölürdü. Xətləri meydan sərhədində kəsdim. Mərkəzə oyma daş medalyon, haşiyəyə təmkinli rəng keçidi əlavə etdim. İlkin künc ulduzları komanda nişanına bənzəyirdi, onları rombla əvəz etdim.
- Geniş yolun bərkimiş araba izləri, çınqıl, quru ot, xırda çiçək və çətir kölgələri xəritə bir dəfə çəkiləndə yaranır. Tünd qərb zolağı və çərçivəni pozan ağaclar yumşaldıldı. Cığırlar hərəkət istiqamətini və gizli süvarini bildirmir.
- Kadrlar yaxın, sıx və mübahisəli meydanda və xəritədə müqayisə edildi. `node check.js` 193/193, 0 buraxıldı. Chromium 141-də 390×844 və 1280×800, girişdən xəritəyə qədər konsol xətası yoxdur. 390 enində sıx dəstənin can zolaqları hələ də bir-birini örtür. Növbəti düzəliş buna aiddir.

## 07 · Qapıda görünməyən can zolaqları

- Əsas 48400a29a8f5, təmiz m0-night 3b9165efba9d, QA 2fb4e02d0589. `world.js`, `world-obstacles.test.js` və bu qeyd.
- A02 və B02 x=0, y=±1,257377 m. 94-dən 8-ə enəndə A02 üçün hər iki miqyasda rəng fərqi 75-i aşan piksel sayı sıfır idi. Yeni iki yoxlama əvvəlcə uğursuz oldu. İndi ayrılıqda hər iki zolağı azaldır, bərpa edir və görüntünü müqayisə edir.
- Yalnız görünən sağ döyüşçülər nəzərə alınır. Seçilmiş əsgərin, sonra sərkərdələrin yeri ayrılır. Eyni sütunda görünən ən yaxın boş yer seçilir, nişanla dəbilqə arasındakı boşluq da yoxlanır. Aralıq variantda rəqibin canı digər döyüşçüyə daha yaxın görünürdü. Alternativ mövqeyin qiymətini dəyişdim.
- `node check.js` 195/195, buraxılan 0. Əlavə yerli Chromium 141 ölçmələrində 390×844 və 1280×720, yaxın və xəritə, 4–12 sağ döyüşçü, 244 fərdi can dəyişməsi. İlkin 14 görünməyən haldan 0 qaldı, yeni itki yoxdur. Hədd ən azı 8 pikselə 32 kanallıq fərq və ən böyük kanal fərqi ən azı 48-dir. Bu ayrıca ölçmələr ümumi sınaq sayına daxil deyil.
- 12 nəfərlik toqquşmada zolağın sahibini izləmək çətin ola bilər. İnsan sınağı açıqdır. Növbəti iş yaxın əsgərin örtdüyü sahibsiz at nişanıdır.

## 08 · Dəbilqənin örtdüyü maneə işarəsi

- Əsas 03c4cd64e41e, təmiz m0-night 79663723f314, QA 732dfd6343d8. `world.js`, `world-obstacles.test.js` və bu qeyd.
- A06 (0,0), A02 (0,−1,32 m). Yaxınlaşan döyüşçünün dəbilqəsi altında çarpaz görünmürdü. Əvvəl yeni sınaq 32 miqyasında dayandı. İndi halqanın yuvasını seçərkən canlı, görünən döyüşçü, xəritə nişanı, can göstəricisi və artıq yerləşdirilmiş çarpazlar nəzərə alınır. Atın və maneə dairəsinin mərkəzi yerində qalır.
- 32, 12,5 və 8 miqyasında halqanın boş hissəsinə çarpazın keçdiyi rənglə yoxlandı. 390×844 və 1280×800 yerli Chromium sınağı xətasız, `node check.js` 207/207, 0 buraxıldı. Tam mühasirədə nişan yəhər üzərinə keçə bilər.
- QA-118 üzrə ayrıca sayğac və sərkərdə nişanının toqquşmasını növbəti dövrdə yoxlayıram.

## 09 · QA-118 · Sərkərdənin yanındakı sayğac

- Əsas 538484a9f7d6, təmiz m0-night 79663723f314, QA 732dfd6343d8. `world.js`, `world-obstacles.test.js`, `WORLD.md`.
- B01 (−0,6 m, 14 m) və (−0,4 m, 13,8 m) olanda xəritədə 28,0 ilə 29,0 arasında görünən fərq 0 idi. QA-nın `qa-map-clock.test.js` faylını ayrıca təmiz nüsxədə işlətdim. Əvvəl iki sınaq da uğursuz oldu.
- İndi nişanlar yerində qalır. Vaxt lövhəsi meydanın şimal kənarında yalnız görünən maneələrin yanına sürüşür. Dörd əsgər bütün kənarı tutanda lövhə birləşdirici xətlə yuxarı keçir. Yeni sınaq saniyədən əlavə rütbə işarəsinin də göründüyünü yoxlayır.
- `node check.js` 208/208, 0 buraxıldı. `node --test qa-map-clock.test.js` ayrıca 2/2 keçdi. Eyni kəsikdə 1280×720 və 1920×1080 üçün 46 və 46 piksel dəyişdi. 390×844 və 330×465 əlavə kadrlarda 45 və 45. Hər ikisində həm rəqəmlər, həm sərkərdə ulduzu görünür.
- Risk çox sıx cərgələrdə lövhə üçün tam boş mövqenin qalmamasıdır. QA agentinin müstəqil təkrarı və kamera yenilənəndən sonra yenidən baxış lazımdır. Növbəti iş oxun ilk təmasıdır.

## 10 · Oxun ilk təması və hərəkətdə ucu

- Əsas a0ade7444635, təmiz m0-night 6e5e87d49f9f, QA 6a7cc9e49ed1. `world.js`, `world-aim.test.js` və bu qeyd.
- Əvvəl dost piyada və daş eyni çarpazla göstərilirdi. Kiçik ekranda ştrixlər bitişirdi. Oxun ucu mövqeyini 0,12 m keçirdi. Yeni dörd piksel sınağı əvvəl 0/4, sonra 4/4 oldu.
- Açıq müşahidə xətti oxbaşı ilə bitir. İlk təmasda dost üçün qalxan, düşmən üçün romb, daş üçün çarpazlı kvadrat çıxır. İşarə yan tərəfdədir, nöqtə faktiki kəsişmədədir. Bu, hazırkı baxışın proqnozudur. Gizli rəqib hesaba qatılmır. Uçuşda uc, lələk izi və mil indiki mövqeyə və sürətə uyğundur.
- `node check.js` 273/273, buraxılan 0. Chromium 141-də yenilənmiş kamera ilə 1280×800 və 390×844, Tab, Space, xəritə. İlkin yerli sürücü yalnız kadr vaxtını idarə edirdi. Fasilə düzəlişindən sonra səhifənin monoton saatını da onunla sinxronlaşdırdım. Hər iki ölçüdə A05-in 8 oxundan 7-si qaldı, səhifə və konsol xətası olmadı.
- Qalan risk yan nişanın sıx sırada qonşu döyüşçü ilə kəsişməsidir. Növbəti baxış xəritədə tam can halqası və dar keçiddə divarın şəffaflığıdır.

## 11 · Tam dairənin iki çəkiliş mühitində uyğunluğu

- Əsas d55ed8cc1014, təmiz m0-night c2de54af254b, QA c5e2f5830963. `world.js`, `world-obstacles.test.js` və bu qeyd. PM-in qəbulunda QA-118 artıq 2/2 keçib.
- Yerli `@napi-rs/canvas` mühitində −π/2-dən 3π/2-yə tam çevrə boş çıxırdı. Ayrı 22×22 kadrda 0, eyni radiuslu 0-dan 2π-yə çevrədə 76 görünən piksel vardı. 7, 47 və 94 can səviyyələrində rəngli hissə üçün 20, 98 və 0 piksel çıxırdı. Bu qüsur Chromium-da təkrarlanmadı.
- Yalnız tam çevrəyə standart başlanğıc bucağı verildi. Can, meydanın son halqası və 30 saniyəlik nəticə müqayisə edildi. Kiçik və yarımçıq qövslərin başlanğıcı olduğu kimi qalır.
- `node check.js` 295/295, 0 buraxıldı. Yerli Chromium 141, iki ölçüdə 7 ox qaldı və səhv qeydə alınmadı. Qalan vizual məsələ bir döyüşçü divara yaxınlaşanda bütün tağın solmasıdır.

## 12 · Sağ cinah, tağ və yekun təhvil

- Əsas 874a097cf6b7, təmiz m0-night c2de54af254b, QA cc695b6498ec. `world.js`, `world-obstacles.test.js` və bu qeyd. **Vəziyyət — Bitdi.**
- A03 (8,5 m, 1,65 m) ilə sağdan keçəndə bütün qala düzbucaqlı sahədə solurdu. Yeni sınaq köhnə variantda uğursuz oldu. İndi 256×82 piksellik təkrar istifadə olunan maska yalnız müşahidə edilən döyüşçünün və ya atın ətrafındakı divarı yumşaq açır. Fiziki sərhədlər `Battle.sightWalls` əsasında işıqlanır. İlkin maskada tağın arxasındakı əsgər damda dayanırmış kimi görünürdü. Keçiddə döşəməni bir qədər aydınlaşdırdım.
- Sağ cinah, içəri giriş, qısa divar, tək piyada, boş at, sıx döyüş, qayıdış və gizli hərəkət müqayisə edildi. Eyni kamera ilə ilkin c679ce3b və son variantın kadrları ayrıca saxlanıldı.
- Təmiz müvəqqəti qovluqda Node 24 ilə `node check.js` 296/296 və `node check.js --release` 296/296. Buraxılan 0. Bunlar bir dəstin iki yoxlamasıdır. Yerli yığımın HTML ölçüsü 140 786 bayt, SHA-256 `7862758723908374d34c8128d7e319f60a0a9fa0a5616f4f6d4c98197ba12799`. Chromium 141-də 390×844 və 1280×800, Dar döngə, oxçuya keçid, yayı gərib buraxma və xəritə, 7 ox qaldı. Konsol və səhifə xətası olmadı.
- PM üçün son qəbuldan a0ade744 sonra vizual qat, `world-aim.test.js` və `world-obstacles.test.js` yenilənib. Buraxılış HTML-i rəhbərin inteqrasiyasında hazırlanır. Son qəbul edilmiş oyunun qaydaları və digər rol faylları saxlanılıb. Alış 0 AZN, Meshy 0 kredit.
- Qalan risklər izdihamda işarənin hansı əsgərə aid olduğunu izləmək, dar ekranda oxun yanındakı işarənin başqa əsgərlə kəsişməsi və fiziki cihazdakı sürətdir. Bu nəticə Windows/RTX 3050 Ti, beş nəfərlik istifadəçi sınağı və ya tam 3D qəbulu vermir.
