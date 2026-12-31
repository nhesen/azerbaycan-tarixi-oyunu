# M1 · Qala qapısı

> **M1 arxivi.** Godot əmrləri [əvvəlki versiyaya](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1) aiddir. Cari [UE 5.8 layihəsini](../../prototype/ue5/README.md) aç.

İlk qərar üçün bir süvari, bir rəqib və Bakı qalasından ilhamlanan kiçik meydan kifayətdir. Oyunçu atla darvazadan keçir, istiqaməti dəyişir, hücum edir və müdafiə olunur. Geniş xəritə və kampaniya yalnız layihə sahibi bu səhnəni gördükdən və təsdiqlədikdən sonra müzakirə olunur.

## Ortaq iş qaydası

[Daimi GitHub qaydası](../../AGENTS.md) bütün mərhələlərə aiddir. Yeni işlər üçün ortaq qol `m1-integration`-dır. Yeni mərhələ, rol və ya düzəliş üçün qol açılmır. Aşağıdakı rol qolları ilk təhvillərin mənbələridir.

Başlanğıc `m0-night@bd514e793b15d78234f1decb8568af940cd80fac`. `m0-*` və `prototype/m0/` toxunulmazdır. Hər müstəqil dəyişikliyi sınaqları ilə birlikdə hazır olan kimi ayrıca commit ilə göndərin. `main` qolunu yalnız QA/RELEASE koordinatoru [ortaq qaydaya](../../AGENTS.md) uyğun yoxlanmış hissə ilə yeniləyir. M0-ın testləri M1 üçün keçid sübutu sayılmır.

| İlk təhvilin mənbə qolu | Sahə | Təhvil |
| --- | --- | --- |
| m1-game | `prototype/m1/project.godot`, oyun səhnələri, idarəetmə, kamera, döyüş | `docs/m1/INTEGRATION.md` içində giriş səhnəsi, qoşulma nöqtələri, düymələr və sınaq əmri |
| m1-world | `prototype/m1/assets/`, `prototype/m1/world/` | At, süvari, qapı, işıq və materiallar, model mənbələri və lisenziya qeydi |
| m1-ai | `prototype/m1/ai/`, `docs/m1/history/` | Bir rəqibin qərarları, oyunla əlaqə nümunəsi, tarixi istinadlar |
| m1-qa | `prototype/m1/tests/`, `docs/m1/qa/` | Yoxlanılmış SHA, təkrar addımları, oyun kadrı və nəticə |
| m1-integration | `docs/m1/TEAM.md`, `tools/m1/` və qəbul edilmiş birləşmələr | Mənbə SHA-ları, sınaq nəticəsi, açıq risklər, istifadəçiyə təqdim edilən kadrlar |

Mövcud təhvil qəbul edilənədək həmin iş öz qolunda qalır. PM yoxlanmış dəyişiklikləri `m1-integration` qoluna götürür. Sonrakı işlərdə rollar ortaq qolda öz fayllarını dəyişir. Paralel dəyişiklik varsa, son SHA ilə tutuşdurub sınağı yeniləyin. Hər təhvil üçün real fayl yollarını, işləyən əmri və ən böyük məlum qüsuru göstərin. İş bitdikdə dayanın. Başqa qoldan asılılıq varsa onu bir dəfə qeyd edin. Ödəniş, yerləşdirmə və avtomatik sorğulama yoxdur.

## Godot və Blender

Cari ortaq versiyalar Godot 4.8 stable və Blender 4.3.2-dir. [İşləyən model və klip cədvəli](INTEGRATION.md) və [sınaq vəziyyəti](STATUS.md) bütün rollar üçündür. Hazırkı atın 1,60 m oturacağını yeni modellər üçün ilkin 1,49 m nümunəsi ilə əvəz etməyin.

- Oyun kökü `prototype/m1/`. Godot 4 stable, GDScript, Blender və glTF 2.0 binary (`.glb`). İstifadə edilən dəqiq versiyaları təhvilə yazın. `.godot/` keşini göndərməyin. Godot-un təmiz importu yerli Blender quraşdırmasından asılı qalmamalıdır.
- 1 vahid = 1 metr. Blender-də +Z yuxarı, +Y irəli. GLB-də və Godot oyun kökündə +Y yuxarı, −Z irəli, +X sağa. Blender ixracında +Y Up aktiv olsun. Fərqli baxışlı model üçün bir dəfə adapter düyünü istifadə edin. Oyun kodunda ikinci dəfə çevirməyin.
- Hərəkət və toqquşmanı oyun idarə edir. Modelin kökü yer səviyyəsində, miqyası 1-dir. Atın gediş klipləri yerində oynayır. Süvari yəhərin hərəkətinə bağlanır. İxracda yəhər, sağ və sol əl, silah və qalxanın bağlandığı sümük və ya düyün adlarını qeyd edin. Kliplərin faktiki adlarını dayanma, addım, çapma, zərbə və müdafiə vəziyyətlərinə uyğunlaşdırın. Çatışmayan klipi ayrıca göstərin.
- Xarici fayla bağlı material qoymayın. Rəng xəritəsi sRGB, normal və material kanalları xətti olmalıdır. Yüksək ölçülü mənbələri layihə kökündən kənarda saxlayın. Çatışmayan asılılığı gizlədən müvəqqəti modelləri ayrıca işarələyin.
- AI müşahidə etdiyi məlumat üzrə istədiyi hərəkəti bildirir. Oyun sürəti, məsafəni, vurma anını, zərəri və müdafiəni yoxlayır. AI və animasiya eyni hadisəni ikinci dəfə tətbiq edə bilməz.

## Modeli açıq GitHub-a göndərməzdən əvvəl

Hər model, animasiya və tekstura üçün rolun öz qovluğunda `ASSET_LICENSES.md` saxlayın. Hər sətirdə fayl yolu, yaradıcı, dəqiq mənbə, lisenziya və keçidi, dəyişiklik, açıq mənbə faylını yaymaq icazəsi və tələb olunan müəllif qeydi olsun. Öz işinizi də qeyd edin. Paketdəki üçüncü tərəf materiallarını ayrıca yoxlayın.

- CC0 və orijinal işə üstünlük verin. CC BY üçün müəllifi, mənbəni, lisenziyanı və dəyişiklikləri göstərin. CC BY-SA materialının uyğunlaşdırılmış versiyasını eyni şərtlərlə paylaşın.
- [0 A.D.](https://github.com/0ad/0ad/blob/master/binaries/data/mods/public/art/LICENSE.txt) faylı daxil edilirsə, [Wildfire Games](https://www.wildfiregames.com/) və [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) qeydini saxlayın. [Poly Haven](https://polyhaven.com/license) üçün CC0 yalnız resursun özünə aiddir.
- Pulsuz yükləmə açıq yayım icazəsini sübut etmir. Fab Standard və Mixamo xam fayllarını, icazəsi qeyri-müəyyən paketləri, belə faylları içində saxlayan GLB və ZIP-i açıq repoya qoymayın. Muzey fotosunun istinad kimi işlədilməsi tekstura kimi yayılmasına icazə vermir.

## Vizual qəbul

1. Təmiz nüsxəni import edin və oyunda eyni marşrutu keçin. Yandan süvari, arxadan qapıya giriş və yaxın döyüş üçün üç 1920×1080 kadr göstərin. Mümkündürsə 15 saniyəlik fasiləsiz hərəkət videosu əlavə edin. Blender renderini ayrıca adlandırın.
2. Ən yaxın kamera məsafəsində üzəngini, əlləri, cilovu, yəhəri, zirehi və dırnaqların yerlə təmasını yoxlayın. Sürüşmə, havada qalma, ciddi kəsişmə və kameranın divardan keçməsi qəbulun qarşısını alır.
3. Qala silueti, daşın ölçüsü, aşınma, işıq və kölgə bir-birinə uyğun olmalıdır. Eyni dövrün sənədli nümunələri ilə bədii seçimləri ayırın. Qəhrəman, rəqib və zərbənin istiqaməti aydın seçilməlidir.
4. Hücum, blok, məsafədən kənar zərbə, toqquşma və yenidən başlama yoxlanmalıdır. Cihaz, qrafik rejimi, ölçü və ölçülmüş kadr vaxtını qeyd edin. 1080p/60 FPS hədəfdir. Başsız sınaq vizual qəbul və ya cihaz ölçümü vermir.
5. PM yalnız yoxladığı SHA və yolları birləşdirir. Lisenziya sübutu olmayan fayl, boş qol və ya tək render işlək səhnə kimi qəbul edilmir. Son vizual qərarı layihə sahibi verir.

## İxracın ilkin yoxlaması

Repo kökündə `python tools/m1/check_pipeline.py` işlədin. Python 3, Blender və Godot 4 lazımdır. Əmrlər PATH-də deyilsə, `BLENDER` və `GODOT` mühit dəyişənlərində tam yolları verin. Yoxlama müvəqqəti qovluqda üç nişan yaradır, GLB-ni ixrac edir və Godot-a import edir. Bu kiçik nümunə yalnız ölçü, oxlar və bir hərəkət klipini yoxlayır. Oyun modellərinin və vizual keyfiyyətin ayrıca baxışı qalır.

Blender 4.3.2 və Godot 4.8 stable ilə 24 kadr/s sürətində 1–25 kadrlarını ixrac etdikdə bu nümunədə müddət 1,04167 saniyə oldu. 0–24 ilə 1,000 saniyə alındı. Klipi sıfırdan başladın və ya ixracda başlanğıc sürüşməsini düzəldin. Sınaq 10 sm yəhər hərəkətini orta nöqtədə 2 mm, sabit mövqeləri 1 mm, müddəti 0,01 saniyə dəqiqliklə yoxlayır. İrəli nişanı tərs çevriləndə də sınaq xətanı tutdu.
