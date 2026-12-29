# Qala qapısı · 49 rolun sınağı

[İstifadə qaydası](../../STUDIO.md) · [Codex-in nəticələri](studio-codex.json) · [Oyun bazası](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/c3aab9636d4bceb720a220125c7d3938cabcf534/prototype/ue5)

30 dekabr 2026 · M2 · Linux · Python 3.12 · Codex CLI 0.172.0-alpha.2

Codex 49 rolu da siyahıya aldı. Hər biri üçün ayrıca icra başladı, düzgün rol təlimatı çatdı və cavab qayıtdı. Sınaq üçlük qruplarla aparıldı. Lokal xidmət əvvəlcədən müəyyən edilmiş cavab verdi. Bu, həqiqi modelin 49 ayrı tapşırıqda keyfiyyətini ölçmür. Aşağıdakı mənbə icmalı ayrıca aparılıb.

| Yoxlama | Nəticə |
|---|---|
| Codex `skills/list` | 75 studiya iş axını və 6 əlavə bacarıq aktiv göründü. Hər axının bütün mərhələləri işə salınmayıb. |
| Studiya | 41 sınaq keçdi. 276 yaradılmış fayl mənbəyə uyğun gəldi. Layihənin 8 JSON faylı oxundu. |
| C++20 | 36 döyüş, 182 model, 31 səhnə və 10 şəhər qaydası yoxlaması keçdi. Döyüş sınağı 40 000 əlavə addım işlətdi. |
| Səhnə arxivi | Bərpa, təkrar işə salma, yarımçıq arxiv, itmiş hissə və yerli faylın qorunması yoxlandı. |
| Şəhər alətləri | 12 paket və 19 hazırlıq sınağı keçdi. Jurnal oxuyucusu 12 süni ssenarini keçdi. |
| Oflayn xəritə | Chromium-da beş məkan, axtarış, miqyas, sürüşdürmə, məsafə ölçmə və telefon görünüşü keçdi. Kənar sorğu qeydə alınmadı. |
| UE 5.8 | Mühərrik bu mühitdə yoxdur. Editor, real 3D Bakı, Windows paketi və FPS yoxlanmayıb. |

## Təkrar sınaq

[Studiya əmrlərini](../../STUDIO.md) repozitoriyanın kökündə işə sal. Aşağıdakı əlavə sınaqlar Bash, C++20, Python, Playwright və yerli Chromium istifadə edir. Chromium standart yolda deyilsə `QALA_CHROMIUM` dəyişənini qur.

```bash
cd prototype/ue5
bash Tests/run.sh
d=$(mktemp -d)
c++ -std=c++20 UE_Baki/test_policy.cpp -o "$d/policy" && "$d/policy"
python3 -B Tests/Archive.py
python3 -B Tests/Packs.py
python3 -B Tests/Readiness.py
python3 -B Tests/CityRun.py --test
python3 -B Tests/AtlasBrowser.py
```

## Açıq qalan yoxlamalar

1. Windows paketində `K` ilə xəritəni aç. [Kod](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) diskdə `Atlas/Baki.html` axtarır. [Paket ayarlarında](../../prototype/ue5/Config/DefaultGame.ini) `Scene` qeyd olunub. Atlas fayllarının paketə düşməsi ayrıca təsdiq tələb edir.
2. Yerli UE 5.8 ilə [əsas işəsalma sınağını](../../prototype/ue5/Tests/OXU.md) və sonra [şəhər sınağını](../../prototype/ue5/UE_Baki/OXU.md) icra et. Səs və görüntü üçün ayrıca interaktiv baxış lazımdır.
3. Fasilə və atdan enmə ipuclarını faktiki idarəetmə ilə tutuşdur. Aşağıda `ux-designer` və `writer` qeydlərinə bax.

## Hər rol üzrə mənbə icmalı

İki köməkçi agent 49 rolun təlimatlarını üç qrupa bölüb ardıcıl tətbiq etdi. Aşağıdakı qeydlər fayllardan alınan müşahidələrdir. Godot və Unity rollarında məqsəd UE5 koduna yanlış mühərrik qaydalarının tətbiq edilmədiyini yoxlamaqdır.

| Rol | Əsas fayl | Müşahidə |
|---|---|---|
| [accessibility-specialist](../../.codex/agents/accessibility-specialist.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | Kameranı ox düymələri ilə də çevirmək olur. Hücum və müdafiə birbaşa siçanın sol və sağ düymələrinə bağlanıb. |
| [ai-programmer](../../.codex/agents/ai-programmer.toml) | [QalaDuel.h](../../prototype/ue5/Source/QalaQapisi/QalaDuel.h) | Qarovulçu 22 metrədək görünən oyunçunun mövqeyini hər 12 addımda yeniləyir. Son mövqeyi 150 addım, yəni 2,5 saniyə yadda saxlayır. |
| [analytics-engineer](../../.codex/agents/analytics-engineer.toml) | [CityRun.py](../../prototype/ue5/Tests/CityRun.py) | Jurnal yoxlaması məntəqə seçimi, piyadanın hazır olması, yerə enmə və geri dönüş hadisələrini sıra ilə gözləyir. Yalnız 1-ci məntəqə tələb olunur. |
| [art-director](../../.codex/agents/art-director.toml) | [QalaVisual.h](../../prototype/ue5/Source/QalaQapisi/QalaVisual.h) | Daylight funksiyası günəşə isti RGB (1, 0,873, 0,701) rəngi verir. Günəşin intensivliyi 8,8, səma işığının intensivliyi 1,25 götürülüb. |
| [audio-director](../../.codex/agents/audio-director.toml) | [CityRun.py](../../prototype/ue5/Tests/CityRun.py) | Şəhər sınağı Unreal-ı -nosound ilə başladır. Avtobus, metro və addım səslərinin eşidilməsini bu sınaqla yoxlamaq olmur. |
| [community-manager](../../.codex/agents/community-manager.toml) | [OXU.txt](../../prototype/ue5/OXU.txt) | Təlimat K ilə oflayn xəritənin açıldığını, U üçün isə əvvəl Baki-Qos.cmd ilə 19,6 GB endirmə və ən azı 53 GB disk yeri lazım olduğunu bildirir. |
| [creative-director](../../.codex/agents/creative-director.toml) | [OXU.md](../../prototype/ue5/UE_Baki/OXU.md) | Oyunçu Bakı küçələrini piyada gəzir. Döyüş qala həyətində qalır. F10 şəhərdən əsas menyuya qayıdışı təmin etmək üçün nəzərdə tutulub. |
| [devops-engineer](../../.codex/agents/devops-engineer.toml) | [run.sh](../../prototype/ue5/Tests/run.sh) | Skript səhnələri hazırlayır, Duel, Mesh və Stage sınaqlarını C++20 ilə yığır. -Werror kompilyator xəbərdarlığı zamanı yığmanı dayandırır. |
| [economy-designer](../../.codex/agents/economy-designer.toml) | [QalaDuel.h](../../prototype/ue5/Source/QalaQapisi/QalaDuel.h) | Döyüş 8 oxla başlayır. Atış bir ox aparır, yayı müdafiə ilə boşaltmaq ehtiyatı azaltmır. reset() ilkin ehtiyatı bərpa edir. |
| [engine-programmer](../../.codex/agents/engine-programmer.toml) | [QalaVisual.h](../../prototype/ue5/Source/QalaQapisi/QalaVisual.h) | Səhnə hissəsinin materialı /Game/Qala/I%03d ünvanından yüklənir. Material tapılmasa Free() çağırılır və jurnal --prepare əmrini göstərir. |
| [game-designer](../../.codex/agents/game-designer.toml) | [QalaDuel.h](../../prototype/ue5/Source/QalaQapisi/QalaDuel.h) | Meydanı tutmaq üçün 1800 addım (30 saniyə) tək qalmaq lazımdır. Rəqib də sahəyə girəndə sayğac sıfırlanır. Qarşılaşma limiti 6 dəqiqədir. |
| [gameplay-programmer](../../.codex/agents/gameplay-programmer.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | Tullanma və ata minmə düymələri 1/60 saniyəlik növbəti döyüş addımına qədər yadda qalır. Fight.tick çağırışından sonra hər ikisi sıfırlanır. |
| [godot-csharp-specialist](../../.codex/agents/godot-csharp-specialist.toml) | [QalaQapisi.Build.cs](../../prototype/ue5/Source/QalaQapisi/QalaQapisi.Build.cs) | C# faylı UnrealBuildTool üçün ModuleRules sinfidir. Godot düyünlərinə aid partial class tələbi bu yığma qaydasına tətbiq olunmur. |
| [godot-gdextension-specialist](../../.codex/agents/godot-gdextension-specialist.toml) | [QalaQapisi.cpp](../../prototype/ue5/Source/QalaQapisi/QalaQapisi.cpp) | QalaQapisi C++ modulu IMPLEMENT_PRIMARY_GAME_MODULE ilə Unreal-da qeydiyyatdan keçir. Godot üçün GDExtension qeydiyyatı burada tələb olunmur. |
| [godot-gdscript-specialist](../../.codex/agents/godot-gdscript-specialist.toml) | [Snapshot.gd](../../prototype/ue5/Tools/Snapshot.gd) | GDScript yalnız həndəsənin ixracına xidmət edir. SceneTree üç səhnəni .raw və .json fayllarına yazıb bağlanır. UE oyun dövrü bu skriptdə işləmir. |
| [godot-shader-specialist](../../.codex/agents/godot-shader-specialist.toml) | [Prepare.py](../../prototype/ue5/Tools/Prepare.py) | Material qrafını Unreal MaterialEditingLibrary qurur. ORM xəritəsinin G kanalı səthin kobudluğunu, B kanalı metallığı verir. Godot şaderi burada icra olunmur. |
| [godot-specialist](../../.codex/agents/godot-specialist.toml) | [Snapshot.gd](../../prototype/ue5/Tools/Snapshot.gd) | Godot SceneTree burada yalnız statik həndəsə və teksturaları ixrac edir. Oyunun icra modulu QalaQapisi.uproject daxilindədir. |
| [lead-programmer](../../.codex/agents/lead-programmer.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | FQalaSession::Step menyunu, girişi, fizika addımını və kameranı eyni funksiyada idarə edir. Duel hesablaması ayrıca Fight.tick çağırışında qalır. |
| [level-designer](../../.codex/agents/level-designer.toml) | [QalaDuel.h](../../prototype/ue5/Source/QalaQapisi/QalaDuel.h) | Darvazanın eni 3,2 m-dir. Radiusu 0,39 m olan piyadanın mərkəzi keçid oxundan ən çox 1,21 m kənara çıxa bilər. |
| [live-ops-designer](../../.codex/agents/live-ops-designer.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | R ilə yenidən başlayanda Reset(true) döyüşü sıfırlayır. Nəticə ekranında növbəti sessiyaya keçən mükafat və ya irəliləyiş göstərilmir. |
| [localization-lead](../../.codex/agents/localization-lead.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | «İçərişəhəri gəz» birbaşa TEXT ilə yazılıb. HUD mətnlərini tərcüməyə çıxarmaq üçün lokallaşdırma açarları lazımdır. |
| [narrative-director](../../.codex/agents/narrative-director.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | «Meydan sənindir» və «Qarovulçu meydanı aldı» sonluqları ərazini qoruma məqsədini göstərir. Süvarinin bu yeri niyə qoruduğu girişdə izah olunmur. |
| [network-programmer](../../.codex/agents/network-programmer.toml) | [Brauzer.md](../../prototype/ue5/Brauzer.md) | Pixel Streaming görüntü və idarəetməni 127.0.0.1 üzərindən ötürür. 8080 brauzer portudur. Bu rejim ikinci oyunçunun qoşulmasını təmin etmir. |
| [performance-analyst](../../.codex/agents/performance-analyst.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | Döyüş addımı 1/60 s, animasiyanın yenilənmə həddi 1/30 s-dir. Simulyasiya hər kadr üçün ən çox 0,12 s qəbul edir. Faktiki FPS ayrıca ölçülməlidir. |
| [producer](../../.codex/agents/producer.toml) | [packs.json](../../prototype/ue5/UE_Baki/packs.json) | 8 şəhər və 3 model hissəsi birlikdə 19 585 259 520 baytdır. Real şəhər sınağı planında bu yükləmə və ayrıca 53 GB boş sahə nəzərə alınmalıdır. |
| [prototyper](../../.codex/agents/prototyper.toml) | [AtlasBrowser.py](../../prototype/ue5/Tests/AtlasBrowser.py) | Sınaq oflayn xəritədə beş yeri növbə ilə seçir və mərkəzin dəyişməsini yoxlayır. Bu, 3D şəhəri yükləmədən məkan seçimini sınamağa imkan verir. |
| [qa-lead](../../.codex/agents/qa-lead.toml) | [CityRun.py](../../prototype/ue5/Tests/CityRun.py) | Şəhər sınağı giriş, piyada, yerə çatma və qayıdış qeydlərinin sırasını tələb edir. --test yalnız süni jurnalları yoxlayır. |
| [qa-tester](../../.codex/agents/qa-tester.toml) | [Duel.cpp](../../prototype/ue5/Tests/Duel.cpp) | Sərhəd sınağında 1799-cu addımda qələbə olmamalı, 1800-cü addımda meydan alınmalıdır. İki tərəf içəridə olduqda sayğacın sıfırlanması da yoxlanır. |
| [release-manager](../../.codex/agents/release-manager.toml) | [DefaultGame.ini](../../prototype/ue5/Config/DefaultGame.ini) | 0.1.0 üçün Scene qovluğu paketə daxil edilir. Atlas/Baki.html üçün burada ayrıca qayda görünmür. Hazır paketdə K düyməsi ayrıca sınanmalıdır. |
| [security-engineer](../../.codex/agents/security-engineer.toml) | [packs.py](../../prototype/ue5/UE_Baki/packs.py) | Yüklənən hissələrin ölçüsü və SHA-256 dəyəri yoxlanır. Arxiv açılarkən simvolik keçidlər və eyni ada çevrilən təkrar fayllar rədd edilir. |
| [sound-designer](../../.codex/agents/sound-designer.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | Yayın dartılma gücü D.draw ilə ekranda göstərilir. Bu faylda yayın buraxılması üçün səs çağırışı görünmür. Səs hadisəsini oxun yaranmasına bağlamaq olar. |
| [systems-designer](../../.codex/agents/systems-designer.toml) | [QalaDuel.h](../../prototype/ue5/Source/QalaQapisi/QalaDuel.h) | Qarovulçunun 94 canı var. Bloklanmayan qılınc zərbəsi piyada 29, at üstündə 39 can aparır. Başqa zərər yoxdursa, müvafiq olaraq 4 və 3 zərbə kifayətdir. |
| [technical-artist](../../.codex/agents/technical-artist.toml) | [Prepare.py](../../prototype/ue5/Tools/Prepare.py) | sRGB yalnız əsas rəng teksturası üçün aktivdir. Normal xəritəsinin yaşıl kanalı çevrilir, ORM teksturasına TC_MASKS sıxılması tətbiq olunur. |
| [technical-director](../../.codex/agents/technical-director.toml) | [connected.py](../../prototype/ue5/UE_Baki/connected.py) | Şəhər modulunu qoşmazdan əvvəl mühərrik versiyaları tutuşdurulur. BakuDrive köməkçi modul olur, əsas oyun rejimi QalaGameMode qalır. |
| [tools-programmer](../../.codex/agents/tools-programmer.toml) | [Scenes.py](../../prototype/ue5/Tools/Scenes.py) | Bərpa zamanı skript hər arxiv hissəsinin və açılmış səhnənin SHA-256 dəyərini yoxlayır. Fərqli yerli .qgm faylı tapılsa, üzərinə yazmadan dayanır. |
| [ue-blueprint-specialist](../../.codex/agents/ue-blueprint-specialist.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | Qala döyüşünü C++ daxilində Fight.tick idarə edir. Şəhərə keçid üçün OpenCity əvvəlcə BP_VehicleAdvGameMode Blueprint paketinin mövcudluğunu yoxlayır. |
| [ue-gas-specialist](../../.codex/agents/ue-gas-specialist.toml) | [QalaDuel.h](../../prototype/ue5/Source/QalaQapisi/QalaDuel.h) | Qılınc zərbəsindən sonra 37, ox atışından sonra 52 addım gözləmə var. Bunları GAS effektləri əvəzinə Duel sinfinin reload sayğacı idarə edir. |
| [ue-replication-specialist](../../.codex/agents/ue-replication-specialist.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | BeginPlay yalnız yerli idarəçi üçün FQalaSession yaradır. Döyüşü PlayerTick irəlilədir. Bu axında serverə nəticə göndərən RPC yoxdur. |
| [ue-umg-specialist](../../.codex/agents/ue-umg-specialist.toml) | [QalaPlay.h](../../prototype/ue5/Source/QalaQapisi/QalaPlay.h) | AQalaHUD birbaşa AHUD sinfindən törəyir və DrawHUD metodunu yenidən təyin edir. Burada UMG vidcet iyerarxiyası qurulmur. |
| [ui-programmer](../../.codex/agents/ui-programmer.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | HUD miqyası enin 1280-ə və hündürlüyün 720-yə nisbətlərindən kiçiyini götürür. Mərkəzlənən yazıların eni GetTextSize ilə ölçülür. |
| [unity-addressables-specialist](../../.codex/agents/unity-addressables-specialist.toml) | [DefaultGame.ini](../../prototype/ue5/Config/DefaultGame.ini) | Unreal paketləmə qaydaları /Game/Qala materiallarını və Scene qovluğunu paketə daxil edir. Bu axında Unity Addressables kataloqu istifadə edilmir. |
| [unity-dots-specialist](../../.codex/agents/unity-dots-specialist.toml) | [QalaDuel.h](../../prototype/ue5/Source/QalaQapisi/QalaDuel.h) | C++ simulyasiyası oyunçu, at və qarovulçunu üç Body obyekti ilə saxlayır. Oxlar üçün iki elementlik massiv var. Unity DOTS sorğusu tətbiq edilmir. |
| [unity-shader-specialist](../../.codex/agents/unity-shader-specialist.toml) | [Prepare.py](../../prototype/ue5/Tools/Prepare.py) | M_Qala materialı Unreal-da BLEND_MASKED rejimi və 0,5 alfa həddi ilə yaradılır. Unity Shader Graph parametrləri bu materiala şamil olunmur. |
| [unity-specialist](../../.codex/agents/unity-specialist.toml) | [QalaQapisi.Target.cs](../../prototype/ue5/Source/QalaQapisi.Target.cs) | QalaQapisiTarget C# kodu UnrealBuildTool üçün Game hədəfini və Unreal5_8 başlıq sırasını seçir. Unity MonoBehaviour qaydaları tətbiq olunmur. |
| [unity-ui-specialist](../../.codex/agents/unity-ui-specialist.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | Can göstəriciləri Unreal HUD-da DrawRect və DrawText ilə çəkilir. Unity UI Toolkit üçün UXML və USS sənədləri bu ekrana aid deyil. |
| [unreal-specialist](../../.codex/agents/unreal-specialist.toml) | [QalaQapisi.uproject](../../prototype/ue5/QalaQapisi.uproject) | UE 5.8 layihəsində ProceduralMeshComponent aktivdir. PythonScriptPlugin və EditorScriptingUtilities yalnız Editor hədəfi ilə məhdudlaşdırılıb. |
| [ux-designer](../../.codex/agents/ux-designer.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | Fasilədə Enter və Esc oyunu davam etdirir. Ekrandakı izah yalnız Enter seçimini göstərir. R döyüşü yenidən başladır, M menyunu açır. |
| [world-builder](../../.codex/agents/world-builder.toml) | [ODbL.md](../../prototype/ue5/Atlas/ODbL.md) | Atlas müasir Bakını təsvir edir. Fasadlar və relyef modelləşdirilməyib. Təxmini bina hündürlüklərini tarixi qala memarlığına sübut saymaq olmaz. |
| [writer](../../.codex/agents/writer.toml) | [QalaPlay.cpp](../../prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | Döyüş mətnləri TEXT makrosu ilə birbaşa yazılıb. Atı saxlayanda da eniş yeri bağlıdırsa, «Enmək üçün dayan» ipucunda boş yer tələbi görünmür. |
