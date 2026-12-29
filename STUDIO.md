# Qala qapısı · Codex Game Studios

[Mövcud oyun](prototype/ue5/README.md) · [Texniki sınaq](docs/qa/STUDIO-49.md) · [49 rolun GPT sınağı](docs/qa/STUDIO-GPT-49.md) · [Əmrlər](docs/codex-workflows.md) · [İş qaydası](AGENTS.md)

Codex-də `m1-integration` qolunun kök qovluğunu aç. Agentlər və iş axınları bu layihəyə aiddir. Mövcud sessiya yeni rolları görmürsə, həmin qovluqda yeni sessiya başlat. Oyun öz başlatma faylları ilə işləyir.

İlk tapşırıq üçün bu mətni istifadə edə bilərsən.

```text
$studio-help Qala qapısının M2 mərhələsində Bakı keçidinin vəziyyətini yoxla.
unreal-specialist şəhərə girişi, qa-tester isə geri dönüş sınağını araşdırsın.
Heç nə dəyişmədən hər nəticə üçün faylı, dəlili və açıq qalan sınağı göstər.
```

## Mövcud layihənin yolları

| Sahə | Fayllar | Uyğun rollar |
|---|---|---|
| Oyun və döyüş | [QalaPlay.cpp](prototype/ue5/Source/QalaQapisi/QalaPlay.cpp), [QalaDuel.h](prototype/ue5/Source/QalaQapisi/QalaDuel.h) | gameplay-programmer, ai-programmer |
| Bakı | [UE_Baki](prototype/ue5/UE_Baki/OXU.md), [Atlas](prototype/ue5/Atlas/ODbL.md) | unreal-specialist, world-builder, level-designer |
| Modellər və hərəkət | [QalaMesh.h](prototype/ue5/Source/QalaQapisi/QalaMesh.h), [Content/Scene](prototype/ue5/Content/Scene) | technical-artist, art-director |
| Görüntü və idarəetmə | [QalaVisual.h](prototype/ue5/Source/QalaQapisi/QalaVisual.h), [QalaPlay.cpp](prototype/ue5/Source/QalaQapisi/QalaPlay.cpp) | ui-programmer, ux-designer |
| Sınaqlar | [Tests](prototype/ue5/Tests/OXU.md), [şəhər qaydaları](prototype/ue5/UE_Baki/test_policy.cpp) | qa-lead, qa-tester, performance-analyst |

- Mühərrik [QalaQapisi.uproject](prototype/ue5/QalaQapisi.uproject) üzrə UE 5.8-dir. Əsas modul `prototype/ue5/Source/QalaQapisi/` altındadır. Şablondakı `Source/` və `Content/` yollarını `prototype/ue5/` qovluğuna nəzərən oxu.
- GAME, WORLD, AI və QA işlərini ayrı fayllara böl. [Mövcud qaydalar](AGENTS.md) və istifadəçinin tapşırığı əsasdır. Qorunan qollara və köhnə prototiplərə toxunma. Mənbə kodunu köçürmə. Eyni fayla paralel yazma.
- M2 cari layihə mərhələsidir. Studiya sənədinin olmaması layihəni sıfırdan başlatmaq və ya mərhələni qəbul etmək üçün əsas vermir. Mərhələni faktiki oyun, sınaqlar və təsdiqlər üzrə qiymətləndir.
- Yalnız tapşırığa aid rolları işə sal. Godot və Unity rollarını müvafiq mənbə və miqrasiya işlərinə saxla. GAS, UMG və şəbəkə imkanlarını əvvəl modul və kod üzrə yoxla.
- 49 rolun təlimatı `.codex/agents/` altındadır. Müştəri xüsusi rol seçimini dəstəkləməyəndə uyğun TOML faylındakı `developer_instructions` bölməsini köməkçi agentin tapşırığına daxil et. Paralel işləmək mümkün deyilsə, rolları ardıcıl tətbiq edib bunu hesabatda göstər.
- İcra üçün [project.yaml](project.yaml) faylında `standard` və `guided` seçilib. Yerli parametrlər `project.local.yaml` faylında qala bilər. Model və icazələr istifadəçinin Codex parametrlərindən gəlir. Avtomatik hook və uzaq yeniləmə qurulmayıb.

## Təkrar yoxlama

Git, Bash və Python 3.11+ lazımdır. Əmrləri repozitoriyanın kökündə icra et. Windows-da Git Bash və `python3` əmrindən istifadə et.

```bash
python3 -B tools/codex/qala.py check
python3 -B tools/codex/qala.py native
python3 -B -m unittest discover -s tools/codex/tests -v
python3 -B tools/codex/studio.py validate --staged
bash prototype/ue5/Tests/run.sh
```

`check` mühərriki, modul yollarını, rolları, iş axınlarını və JSON fayllarını yoxlayır. `native` əlavə olaraq Codex CLI tələb edir. O, yalnız rol və SKILL.md fayllarını müvəqqəti qovluğa köçürür. Cavabları lokal test xidməti verir. Codex-in agent seçimini, təlimatı ötürməsini və cavabın qayıtmasını yoxlayır. Real model keyfiyyətini ayrıca tapşırıqla qiymətləndir.

C++ sınaqları C++20 kompilyatoru tələb edir. UE 5.8 quraşdırılmış Windows və ya macOS sistemində `python3 tools/codex/qala.py smoke` mövcud başlatma faylını `--smoke` ilə çağırır. `run` oyunu açır. [Tam Bakı sınağı](prototype/ue5/UE_Baki/OXU.md) ayrıca aparılır.

## Mənbə və yeniləmə

[WebWork-rrs versiyası](https://github.com/WebWork-rrs/Codex-Game-Studios/tree/8d1a915d1d230bfb687f38cabfa48374e369a51b) əsasında hazırlanıb. [Müəlliflər və lisenziyalar](tools/codex/CREDITS.md) qorunub. MIT şərtləri studiyaya, Apache-2.0 şərtləri əlavə altı bacarığa aiddir. Oyunun və xəritənin mövcud hüquqları dəyişmir.

Rol və iş axını mənbələrini `.claude/agents/` və `.claude/skills/` altında saxla. Bu qovluqlar şablon və yoxlama vasitələrini də daşıyır. Dəyişiklikdən sonra `python3 -B tools/codex/studio.py sync` və `python3 -B tools/codex/qala.py check` işlət. Yaradılmış fayllara birbaşa düzəliş etmə.
