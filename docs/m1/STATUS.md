# Qala qapısı · M1 sınaq nüsxəsi

> **M1 arxivi.** Godot əmrləri [əvvəlki versiyaya](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1) aiddir. Cari [UE 5.8 layihəsini](../../prototype/ue5/README.md) aç.

**29 dekabr 2026 · Oynanıla bilən prototip.** İlk səhnə vizual təsdiq gözləyir. Qala XV əsrin ikinci yarısının Bakısından ilhamlanıb. Bədii seçimlər və mənbələr [tarix qovluğunda](history/) göstərilir. Geniş xəritə və kampaniya bu mərhələyə daxil deyil.

[Oyunu açmaq və idarə etmək](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/README.md) · [Model və klip cədvəli](INTEGRATION.md) · [İlkin QA](qa/R02/README.md) · [Bədii rəy](qa/R02/ART.md)

## Son birləşmə

| Mənbə | Qəbul edilən iş |
|---|---|
| `m1-integration@1e3126f2423d3d384d16586ec94fffa2706b009d` | Əvvəlki ortaq nüsxə, QA qeydləri, qapı, marşrut, yamac, müşahidə və dayaq sınaqları |
| `m1-world@4a05f6a2ae37da3e3c2da3300ce4916d7e8b0687` | İki yeni commit. Üç skeletli GLB, geyim, atın beş hərəkəti, keçidlər, kamera, toqquşma, gün işığı, AI və sınaqlar. [World təhvili](WORLD_QA.md) |
| `m1-game@d3850f98fb0d228a4477114d01e301a765a24cba` | Döyüş, idarəetmə, Opponent, maneə marşrutu və tarix istinadları əvvəlki bazadadır |
| `m1-ai@f2e5e214ab29d31551be4d1374c89b3c4b79e148` | Qərar, müşahidə və tarix işi əvvəlki bazadadır |
| `m1-qa@a8f7ef49650e71f5cd060fd4f6bd041518553331` | R02 hesabatı və təkrar sınaqları əvvəlki bazadadır |
| `m0-night@bd514e793b15d78234f1decb8568af940cd80fac` | M0 olduğu kimi qorunur. [M0 üçün son müstəqil QA qeydi](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/833cbb5c696502b69cef183ea2b355f53f140610/prototype/m0/QA.md) ayrıca saxlanır |

Əvvəlki hissəli zireh və at adapterlərini skeletə bağlanmış GLB modelləri əvəz etdi. İki insan skeletinin hərəsində 26, atda 28 sümük var. Əvvəlki zireh, onun ixrac skripti və köhnə hərəkət və işıq adapterləri repoda saxlanılıb. Yeni döyüş səhnəsi yalnız yeni skelet və işıq sistemini işlədir. `pm_models.gd` və `qa_daylight.gd` yeni modelləri və hər iki səhnənin işığını yoxlayır. Mənbələr [Game](../../prototype/m1/game/ASSET_LICENSES.md) və [World](../../prototype/m1/assets/ASSET_LICENSES.md) siyahılarındadır.

## Birləşdirilmiş nüsxənin yoxlanması

Godot 4.8 stable, Linux x86-64, təmiz idxal. **27 skript icrasının hamısı keçdi.** Yamac sınağı müstəqil və oyun adapteri ilə işə salındı. Alt yoxlamalar bu saya əlavə edilməyib.

- Döyüş 38/38, hərəkət 27/27, səhnə 54/54, oynaq hesabı 2295/2295, marşrut 12/12, təqib 16/16 və balans 27/27 keçdi.
- `actors.gd` 363/363, `pm_models.gd` 17/17, `pm_gate_test.gd` 23/23 və `world/check_mount.gd` 31/31 keçdi. Tağın görünməz maneəsi 14 sərhəd şüası ilə yoxlandı. Atla dönüş, sürətlənmə, qapıdan keçid, dayanma və düşmə işlədi.
- Dönüşdə üçölçülü dayaq yerdəyişməsi ən çox 1,19 sm oldu. `actors.gd` yəhəri 256 dəfə ölçdü. Ölçmələrin 44-ü at havada olarkən aparıldı. Qılınc, müdafiə və minikdə əl ilə cilovun bağlama nöqtələri 1 mm daxilində qaldı.
- Buraxılan düymələrin hər iki ardıcıllığında ox ləğvi sursatı saxladı. Sınaq oxları daşdan keçmədi. Kamera iki bucağın hər birində 338 addımda qarovulçu ilə kəsişmədi. ±5° yamac, gizli və məğlub rəqib sınaqları keçdi.
- Blender 4.3.2 → GLB → Godot yoxlaması keçdi. İlk açarı 5 sm sürüşdürən mənfi nümunə rədd edildi. Tarix kataloqunda 20 istinad tapıldı. Eyni 76 AI sınağı GodotPhysics3D və Jolt Physics-də ayrıca keçdi.
- World Windows x64 arxivindəki PCK üçün SHA-256 `2d6045ef798b0b30fc487866968f1447b83591ea8b3a7e0b5951a1ff6728f8a9`. Linux Godot ilə bu paketdə aktyor, keçid, işıq, model, qapı və marşrut üzrə altı icra keçdi. Bu nəticələr mənbə sınaqlarına əlavə edilmir.

## Açıq qalanlar

Skeletin bağlama nöqtələri barmaqların, geyimin və üzənginin bütün səthlərdə düzgün oturduğunu göstərmir. Üz, geyim, quyruq və ətrafın bədii qəbulu, həmçinin Windows-da EXE və hədəf cihazda kadr sürəti açıqdır. İlk səhnəni layihə sahibi təsdiqləyənədək xəritə və kampaniya genişləndirilmir.

Əvvəlki sınaqlar [1e3126f2 tarixçəsində](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/1e3126f2423d3d384d16586ec94fffa2706b009d/docs/m1/STATUS.md) saxlanır.
