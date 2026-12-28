# Qala qapısı · QA qüsur dəftəri

**29 dekabr 2026, 03:17 Bakı · oynanılan M0 üçün qəbul açıqdır.** Bu sənəd müstəqil yoxlamadır. Başlıqdakı vaxt son sübutun vaxtıdır. Sıra P0, P1, P2, P3-dür. P0 əsas qaydanı pozur, P1 prototipin qəbulunu saxlayır, P2 inkişaf zamanı düzəlir, P3 təkmilləşdirmədir. Tapıntılar aşağıdakı konkret versiyalara aiddir.

| Qol | Sınanmış SHA | Yoxlama |
|---|---|---|
| m0-night | `839e3d72a438059060dd3ed4ba68ecbf047760de` | Təmiz qovluqda `node check.js --release`, 130 keçdi, 0 buraxıldı. 87 548 bayt HTML. |
| m0-game, m0-world, m0-ai | `c679ce3b3be74f39ca7b2000580a6c3c6c168f92` | Eyni SHA bir dəfə sınandı. Ayrı surətdə `node check.js`, 130 keçdi, 0 buraxıldı. |
| m0-qa | `c679ce3b3be74f39ca7b2000580a6c3c6c168f92` | QA qeydlərindən əvvəlki baza. |

İki nüsxədə oyun mənbələri və HTML eynidir. Yoxlama əmri, README və DAVAM fərqlidir. Node v24.24.0. Paket SHA-256 `e6e7a1377c5262559803e807e53c6dc83e10afd4895128e407c04959836f2a8e`. Hər iki nüsxədə aşağıdakı davranışlar təkrarlanıb. UI yoxlamaları HTML-dəki real skriptlər və sadələşdirilmiş DOM ilə aparılıb. Canlı brauzer, Victus, 3D və beş iştirakçı üzrə nəticə yoxdur.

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

## P2 · Açıq

### QA-104 · P ilə davam əmri işləmir

**GD · README, idarəetmə cədvəli · app.js 220–234.** Oyuna başla, 100 ms, P, 500 ms, P, 100 ms. İkinci P-dən sonra hələ fasilədir. Eyni gedişdə Esc → Esc davam edir. Ekrandakı təlimat və README ilə düymə davranışını eyniləşdir. Təkrar keydown fasiləni özbaşına açmamalıdır.

## Növbəti yoxlama

Hər düzəlişdə eyni giriş və nəzarət variantları yeni SHA-da təkrar işlədiləcək. Təkcə mövcud sınaqların yaşıl olması ilə bu qeyd bağlanmır. Sınaq mənbələri və əlavə nəticələr bu qolda ayrıca veriləcək.
