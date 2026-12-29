# Qala qapısı · M1 sınaq nüsxəsi

**29 dekabr 2026 · Oynanıla bilən prototip.** İlk səhnə vizual təsdiq gözləyir. Qala XV əsrin ikinci yarısının Bakısından ilhamlanıb. Bədii seçimlər və mənbələr [tarix qovluğunda](history/) göstərilir. Geniş xəritə və kampaniya bu mərhələyə daxil deyil.

[Oyunu açmaq və idarə etmək](../../prototype/m1/README.md) · [Model və klip cədvəli](INTEGRATION.md) · [İlkin QA](qa/R02/README.md) · [Bədii rəy](qa/R02/ART.md)

## Qəbul edilən mənbələr

| Qol | Dəqiq SHA | Nəticə |
|---|---|---|
| m0-night | `bd514e793b15d78234f1decb8568af940cd80fac` | M0 baza nüsxəsi qorunur |
| m1-integration | `fc7010e30968d653f442efc81607f8ede25157f9` | Bu təhvilə qədərki ortaq baza |
| m1-game | `d3850f98fb0d228a4477114d01e301a765a24cba` | Döyüşdə Opponent, marşrut, tarix istinadları və sınaqlar qəbul edildi |
| m1-qa | `a8f7ef49650e71f5cd060fd4f6bd041518553331` | R02 sübutları, 12 tapıntı və təkrar sınaqları qəbul edildi. Əvvəlki hesabat həmin dövrün müşahidəsidir |
| m1-world | `ed54ec75464ad88689f40675c22dcfc45bf3dc66` | Ortaq bazada idi. Yeni rol təhvili yoxdur. Həyət, at, geyim və materiallar əsas döyüşə qoşuldu |
| m1-ai | `f2e5e214ab29d31551be4d1374c89b3c4b79e148` | Ortaq bazada idi. Yeni rol təhvili yoxdur. Game-in keçidi ilə qarovulçunu idarə edir |

## QA üzrə təkrar yoxlama

| M1-QA | Sübut və qərar |
|---|---|
| 001 | Blender 4.3.2 → GLB → Godot 4.8 stable ilə koordinatlar, 1 s klip və 10 sm qalxma keçdi. İlk açar oxunur. Qəsdən əlavə edilmiş 5 sm xəta rədd edilir |
| 002 | `history_test.py` ilə 20 mənbə kodu birmənalı tapıldı. Bu yoxlama mətnin tarixiliyinə hökm vermir |
| 003 | Əvvəl döyüşdə ehtiyat fiqurlar işləyirdi. İndi `qa_binding.gd` və `pm_models.gd` görünən zirehi, 25 sümüklü atı, yəhəri, qılınc, yay və blok keçidini təsdiqləyir. İnsan hissələri oynaq üzrə birləşdirilib. Tam skeletli insan, sürətli yeriş, əl–cilov təması və fasiləsiz hərəkətin vizual qəbulu açıqdır |
| 004 | `Opponent` və `GuardSteering` aktivdir. İki gizli sınaqda 90 addım qərarlar eyni qaldı. Açıq sınaqda 102-ci addımda gördü, 429-da vurdu |
| 005 | Yerində dönmə sınağında 3 sm həddini keçən 4 haldan 0 qaldı. 120 Hz dayaq ölçüsündə ən çox 1,07 sm sürüşmə, ən azı iki dayaq və hər ayaqda hər istiqamət üzrə ən azı üç qaldırma qeydə alındı |
| 006 | Sağ düymə ilə ləğvdən sonra hər iki buraxma ardıcıllığında 8 ox qaldı. Növbəti atışdan sonra 7 |
| 007 | Daşın içindən keçən iki ox problemi təkrarlandı. Düzəlişdən sonra yan sınaqlarda 0 keçid, mərkəzdə açıq yol |
| 008 | Kamera üzrə problemli bucaqda 15/338 haldan 0/338-ə düşdü. Nəzarət bucağında da 0/338 |
| 009 | 5° yamacda ilişmə düzəldi. Həm ayrıca, həm oyun adapteri ilə 0°, +5°, −5° üzrə 162, 164, 161-ci addımlarda hücum başladı. Divar, uçurum və həddən dik yamac rədd edildi |
| 010 | Qismən. Göz parıltısı, əlcək konturu və dəri materialı dəyişdi. Yaxın planda üz, barmaq oynaqları, üzəngi və cilov üzərində əlavə iş lazımdır |
| 011 | Quyruq uca doğru daralır və hərəkətə gecikmə ilə cavab verir. Arxa kadr yoxlandı. Sürətli dönmə videosu ilə qəbul açıqdır |
| 012 | Fənərlər, daşın alt sıraları, ot və kollar dəyişdi. Hər iki səhnədə 2 işıq, 14 daş materialı, ot örtüyü və 50 kol elementi yoxlandı. Təkrar tətbiq sayları dəyişmədi. Uzaq divar təkrarı hələ seçilir |
| 013 | Görünən, gizli və məğlub vəziyyətlərdə poza oxunuşları 30/0/60 əvəzinə 30/0/0 oldu |
| 014 | [Game](../../prototype/m1/game/ASSET_LICENSES.md) və [World](../../prototype/m1/assets/ASSET_LICENSES.md) qeydləri yoxlandı. Layihə işi, CC0 resursları, Noto OFL və Godot bildirişləri paketə daxil edilir. PM kredit və ödəniş işlətməyib |

## İcra və məhdudiyyətlər

Godot 4.8 stable, Linux x86-64, GodotPhysics3D. Təmiz idxaldan sonra 22 skript icrası keçdi. Buraya `qa_slope.gd` üçün iki rejim daxildir. Eyni ssenarilər ayrı-ayrı yeni test kimi toplanmır.

- Oyun dəstində hərəkət 27/27, döyüş 38/38, oynaq yoxlamaları 2295/2295, səhnə 54/54, marşrut 12/12, təqib 16/16, balans 27/27 keçdi.
- Atın ayrıca yoxlaması 17/17, PM qapı və idarəetmə 23/23, model bağlantısı 37/37 keçdi. `pm_route.gd` başlanğıcdan F, D, W və Shift ilə tağı keçdi, 8,92 m/s sürətə çatdı, dayandı və atdan düşdü.
- [R02](../../prototype/m1/tests/QA_R02.md) üzrə bağlı sınaqlar yuxarıdadır. Yeni `qa_daylight.gd` və `qa_hoof_stance.gd` də eyni layihədən işə salınır. AI dəsti GodotPhysics3D və Jolt Physics mühərriklərinin hər birində eyni 76/76 yoxlamanı keçdi.
- Godot WebGL 2, Chromium, 1920×1080. Eyni sınaq ardıcıllığı ilə piyada, yan, arxa və duel kadrları çıxarıldı. Əvvəlki variant Game və World-un düzəlişsiz birgə nüsxəsidir. F ilə minmə və düşmə tətbiq edildi. Yaxın duel üçün rəqib sınaq kodu ilə qarşıya yerləşdirildi. Baxış bucaqları eynidir. Minik kamerası 4,65 m-dən 5,50 m-ə çəkildi və səma yeniləndi. Bu kadrlar Windows performans ölçüsü deyil.
- Windows x64 ixracı uğurlu oldu. PCK başsız Godot-da 15 kadr açıldı. Windows-da EXE, RTX 3050 Ti-də FPS, VRAM və fasiləsiz hərəkətdə təmaslar təsdiqlənməyib.

Növbəti qərar ilk görüntü üzrə oyunçu rəyidir. World üçün üz və əl quruluşu, Game üçün sürətli yeriş və bilək–cilov uyğunluğu, QA üçün həmin hərəkətlərin Windows-da yaxın planda yoxlanması qalır.
