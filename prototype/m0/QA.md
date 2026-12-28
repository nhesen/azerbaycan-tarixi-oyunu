# Qala qapısı · QA qüsur dəftəri

**29 dekabr 2026, 03:18 Bakı · oynanılan M0 üçün qəbul açıqdır.** Bu sənəd müstəqil yoxlamadır. Başlıqdakı vaxt son sübutun vaxtıdır. Sıra P0, P1, P2, P3-dür. P0 əsas qaydanı pozur, P1 prototipin qəbulunu saxlayır, P2 inkişaf zamanı düzəlir, P3 təkmilləşdirmədir. Tapıntılar aşağıdakı konkret versiyalara aiddir.

| Qol | Sınanmış SHA | Yoxlama |
|---|---|---|
| m0-night | `839e3d72a438059060dd3ed4ba68ecbf047760de` | Təmiz qovluqda `node check.js --release`, 130 keçdi, 0 buraxıldı. 87 548 bayt HTML. |
| m0-game, m0-world, m0-ai | `c679ce3b3be74f39ca7b2000580a6c3c6c168f92` | Eyni SHA bir dəfə sınandı. Ayrı surətdə `node check.js`, 130 keçdi, 0 buraxıldı. |
| m0-qa | `c679ce3b3be74f39ca7b2000580a6c3c6c168f92` | QA qeydlərindən əvvəlki baza. |

İki nüsxədə oyun mənbələri və HTML eynidir. Yoxlama əmri, README və DAVAM fərqlidir. Node v24.24.0. Paket SHA-256 `e6e7a1377c5262559803e807e53c6dc83e10afd4895128e407c04959836f2a8e`. Hər iki nüsxədə aşağıdakı davranışlar təkrarlanıb. UI yoxlamaları HTML-dəki real skriptlər və sadələşdirilmiş DOM ilə aparılıb. Canlı brauzer, Victus, 3D və beş iştirakçı üzrə nəticə yoxdur.

## P0 · Açıq

### QA-105 · Müxtəlif anlarda dəyən son iki ox süni heç-heçə yaradır

**GD · R01b, R06 · battle.js 450–468, 537–545.** Son iki oxçu A05=(14,−5), B05=(14,5), hərəsində 30 can. Digər insanları itki kimi çıxar, botları bağla. Hər biri digərinə yönəlib. Eyni anda A05 1,00 və B05 0,98 güclə ox buraxsın. Səthədək məsafə 10−0,39−0,045=9,565 m-dir. Təmaslar 9,565/28≈0,341607 və 9,565/27,8≈0,344065 saniyələrindədir. Bunlar ayrı anlardır.

| Güc A / B | 20 ms addımda faktiki | 1 ms addımda faktiki | M0-v1 gözləntisi |
|---|---|---|---|
| 1 / 0,98 | 0,36-da ikiqat itki | 0,342-də A | A |
| 0,98 / 1 | 0,36-da ikiqat itki | 0,342-də B | B |
| 1 / 1 | İkiqat itki | İkiqat itki | Qalibsiz |
| 1 / 0,4 | A | A | A |

Eyni addımda ilk təmas əmsalları itir, hər iki zərbə addım sonuna yazılır. 1 ms diaqnostik müqayisədir. Oyun standart 20 ms-də bu fərqi itirir. Həqiqi təmas anına görə qrupla, yalnız eynianlı zərbələri birgə həll et. İlk tam itkidən sonra gələn zərbə ikinci hökm yaratmasın. Qəbul üçün hər iki istiqamətdə qalib addımdan asılı olmamalıdır. Bütün bir addımı eyni an saymaq ayrıca texniki siyasət olardı və M0-v1-in vaxt sırasına ziddir.

## P1 · Açıq

### QA-101 · Tab döyüş saatının vaxtını silir

**GD · R01, QA-07, M0-07c/d · app.js 67–69, 145–148, 270, 277–283.** `ui-tests.js` daxilindəki `host()` ilə başla. Hər biri 16 ms olan 21 kadr ver. İlk kadrdan sonra hər kadrın qabağında Tab basıb burax. Eyni kadrları keçidsiz təkrarla. Hər iki sonda A01 seçilib, fasilə yoxdur.

| Giriş | Gözlənti | Faktiki |
|---|---|---|
| 21 × 16 ms, keçidsiz / 20 keçid | Hər ikisi 0,32 s | 0,32 / **0,00 s** |
| 21 × 39 ms, keçidsiz / 20 keçid | Hər ikisi 0,80 s | 0,80 / **0,42 s** |

Təhvil zamanı düymələr təmizlənərkən sabit addımın yığılmış qalığı da sıfırlanır. Təkrarlanan seçim saatı dayandıra bilir. İdarə düymələrinin təmizlənməsini zaman qalığından ayır. Eyni vaxt izində könüllü keçid və məcburi təhvil döyüş və nəzarət vaxtını dəyişməməlidir.

### QA-102 · Buraxılmış düymədən sonra eyni kadrda keçid atışı itirir

**GD · R02, X01, M0-11b/12d · app.js 145–148, 234, 240, 250–269, battle.js 65–75, 418–424.** Başla, Tab, Space basılı 300 ms, Space burax, növbəti kadrdan əvvəl Tab, 60 ms gözlə. Gərmə müsbətdir, itki, blok və açıq ləğv yoxdur. A01 idarədədir. Gözlənti A05-in bir oxu və 7 qalıqdır. Faktiki 0 ox, 8 qalıqdır. Buraxılışla Tab arasına tək 20 ms addım qoyanda 1 ox, 7 qalıq alınır.

Buraxılış niyyətini atıcı və gərmə dövrü ilə saxla. Giriş növbəsini itki və ləğvdən sonra bir dəfə həll et. Qəbul üçün burax→Tab hər iki vaxtda 7/1, hələ gərərkən Tab və buraxılış anında itki 8/0 olmalıdır.

### QA-103 · Dost qarşıya çıxanda bot son anda ox sərf edir

**GD + AI · R06 · battle.js 345–368, 401, 418–424.** `bend`, adaptiv bot. Hər insanı əvvəlcə (2×n, A üçün −24, B üçün 27) nöqtəsinə yerləşdir. B05=(12,10), A01=(7,752,−3), B03=(12,42,4). A01 sağa 36 × 0,02 s hərəkət edir. 0,70-də ilk hədəf A01, 0,72-də B03-dür. Bot dostu görüb yayı endirməli, 8 ox qalmalıdır. 0,74-də B05 ox buraxır, 7 qalır. Dost və hədəf zərər almır.

Nəzarət üçün B03-ün X-i 12,37 olanda bir addım əvvəl bağlanır və 8/0 alınır. X=12,50 olanda niyyət anında xətt açıqdır və 7/1 alınır. Gərmə həddinə çatdıqda da ilk təması yenidən yoxla. Hər iki orduda 0,72-dəki maneə 8/0 verməlidir.

### QA-106 · Yeni komandirə göndərilməmiş planın təsiri keçir

**AI + GD · R02, R04 · commander.js 109,128–140, battle.js 510–520.** Adaptiv bend. Hər iki gedişdə başlanğıc (2×n, A üçün −24, B üçün 29), sonra B01=(14,5), A01=(−5,5), A06=(14,−24) və ya (14,−13). Meydanı yenilə, A01-i 1,02 s sola apar, B01-i sıradan çıxar. İlk 8 saniyə ərzində B01 tərəfindən heç bir əmr verilməyib.

Hər iki gedişdə B02 üçün yaddaş boş, zona eyni, ballar 68000/63750/62500-dür. B01-in əvvəlki şəxsi müşahidəsindən asılı olaraq varisə `previous=commit` və ya `split` keçir. Saat 8-də B05 bir halda irəliləyir, digərində dayanır. Bu nəticə gizli koordinatın birbaşa oxunmasını göstərmir. Fərq icraya verilməmiş qərarın təsirindən yaranır. Yeni liderdə göndərilməyən şəxsi planı sıfırla, bölüklərin artıq qəbul etdiyi əmri saxla. Qəbul üçün bu cütdə B02-nin planı və B05-in əmri eyni olmalıdır. Gerçək çatmış xəbərli nəzarət nümunəsi ayrıca qalsın.

## P2 · Açıq

### QA-104 · P ilə davam əmri işləmir

**GD · README, idarəetmə cədvəli · app.js 220–234.** Oyuna başla, 100 ms, P, 500 ms, P, 100 ms. İkinci P-dən sonra hələ fasilədir. Eyni gedişdə Esc → Esc davam edir. Ekrandakı təlimat və README ilə düymə davranışını eyniləşdir. Təkrar keydown fasiləni özbaşına açmamalıdır.

### QA-107 · Ekran nəzarət tamamlanmadan 30,0 yazır

**GD + WG · R01 · app.js 190, world.js 346.** Paket UI-də “Dar döngə” və ya “Açıq yol” seçib giriş vermədən 20 ms kadrlarla irəlilə. 1912–1914-cü kadrlarda (38,24–38,28 s) faktiki nəzarət 29,9501449275–29,9901449275-dir. Ekranda “30,0 / 30 s” görünür, yekun hələ yoxdur. B yalnız 38,2898550725-də qalibdir. Bu halda səhv göstəricidədir. Nəzarətin onda birini aşağı kəs, 29,96-da rəqib girişi və normal tamamlama ilə yenidən yoxla.

## Növbəti yoxlama

Hər düzəlişdə eyni giriş və nəzarət variantları yeni SHA-da təkrar işlədiləcək. Təkcə mövcud sınaqların yaşıl olması ilə bu qeyd bağlanmır. Sınaq mənbələri və əlavə nəticələr bu qolda ayrıca veriləcək.
