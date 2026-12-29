# M1 · İkinci yoxlamanın təkrarı

[Qəbul meyarları və SHA-lar](../../../docs/m1/qa/README.md) · [Qüsur kartları və çıxışlar](../../../docs/m1/qa/R02/README.md)

Bu əmrlər müvafiq düzəliş gələndə qüsuru təkrarlamaq üçündür. Hər girişdə sənəddəki SHA ilə dəyişən yolları müqayisə et. Dəyişiklik olmayan təhvili yenidən işə salma. Heç bir skripti başqa agentin işçi qovluğuna yazma. Hər rol üçün müvəqqəti mənbə nüsxəsi yarat, həmin sınaq üçün göstərilən QA skriptlərini orada `prototype/m1/tests/` altına kopyala. Oyun kökü `prototype/m1`-dir. Godot 4.8 stable və Python 3.12.16 istifadə edilib. Təkcə statik GLB təması NumPy 2.3.5 tələb edir.

**Çıxışı oxu.** Proses kodu ilə yanaşı son nəticə sətrini və `ERROR`/`SCRIPT ERROR` qeydlərini yoxla. Şərt pozulması 1, bəzi ssenarilərdə nəzarətin pozulması 2 verir. Son sətir olmayan erkən çıxışa qəbul vermə. `--fixed-fps` simulyasiyanı sabitləyir. İcranın real FPS-ni vermir.

## Oyun və PM

Game mənbəyində ayrıca təmiz idxal et. Game 2-də `qa_guard_gate.gd` üçün dəyişmiş `combat.gd` lazımdır. `qa_binding.gd` və `qa_arch_arrow.gd` PM-in World həyəti olan nüsxəsinə aiddir.

```sh
godot --headless --path . --import
godot --headless --fixed-fps 60 --path . --script res://tests/qa_bow_cancel.gd
godot --headless --fixed-fps 60 --path . --script res://tests/qa_camera_guard.gd
godot --headless --fixed-fps 60 --path . --script res://tests/qa_guard_gate.gd --quit-after 800
```

```sh
godot --headless --path . --import
godot --headless --fixed-fps 60 --path . --script res://tests/qa_binding.gd --quit-after 400
godot --headless --fixed-fps 60 --path . --script res://tests/qa_arch_arrow.gd --quit-after 100
```

| Skript | Hazırkı müşahidə | Bağlama şərti |
|---|---|---|
| [qa_bow_cancel.gd](qa_bow_cancel.gd) | Hər iki Game versiyasında sağ düymənin əvvəl buraxılması bir ox sərf edir | İki sıra üçün ləğv 8 → 8, yeni klik 8 → 7 |
| [qa_camera_guard.gd](qa_camera_guard.gd) | 14, sonra 15 kəsişmə | Hər iki bucaqda rəqib yaxınlaşmalı və 338 nümunənin heç birində kamera onun daxilində olmamalıdır |
| [qa_guard_gate.gd](qa_guard_gate.gd) | Game 2 mənbə və AI PCK keçdi. Eyni zaman axını, fərqli gizli poza, yalnız açıq qapıda reaksiya | Müdaxiləsiz kod 0, `combat.gd`-də yalnız yerli nəzarət nüsxəsində görmə maskasından `ENVIRONMENT` çıxarılsa kod 1. 200 ms parametrinə və ilk zərərin 29 olmasına bağlıdır |
| [qa_binding.gd](qa_binding.gd) | PM və AI PCK-da həyət var, fiqurlar müvəqqətidir | Həqiqi modellər və kliplər qoşulmalıdır. Skript hazırkı adapteri yoxlayır, yeni adapterdə identifikatorlar uyğunlaşdırılmalıdır. Keşə düşən AI faylı qərar sübutu vermir |
| [qa_arch_arrow.gd](qa_arch_arrow.gd) | PM və AI PCK-da iki yan atış daşdan keçir | 0 səhv keçid, mərkəz keçir, divar saxlayır. Görünən qapı həndəsəsi dəyişərsə ±1,4 m xəttində daşın hələ mövcud olduğunu da yoxla |

Orijinal Game-də `motor_test`, `combat_test`, `rig_test`, `scene_test`, Game 2-də `combat_test`, `scene_test`, `navigation_test`, `pursuit_test`, `balance_test` eyni başsız əmrlə çağırıldı. Tarix sınağı üçün tam sənəd ağacı ilə `python3 tests/history_test.py` işlədildi.

## AI

Yalnız AI təhvilinin nüsxəsində oyun kökünə `ai/` və aşağıdakı iki sınaq faylı kifayətdir. Orijinal dəst üçün `python3 ai/tests/run.py` iki mühiti özü yaradır. Əlavə sınaqlar üçün iki ayrı boş layihədə aşağıdakı `project.godot` məzmununu istifadə et. İkincidə `GodotPhysics3D` yerinə `Jolt Physics` yaz.

```ini
config_version=5
[application]
config/name="M1 QA"
[physics]
3d/physics_engine="GodotPhysics3D"
common/physics_ticks_per_second=60
```

```sh
godot --headless --path . --fixed-fps 60 --script res://tests/qa_slope.gd --quit-after 1400
godot --headless --path . --fixed-fps 60 --script res://tests/qa_pose_rate.gd --quit-after 1400
```

[qa_slope.gd](qa_slope.gd) düz səthdə və ±5° yamaclarda 300 addım ərzində hücumu yoxlayır. Eyni 5° yamac gövdənin həddi 2° olduqda bağlı qalmalıdır. Divar və uçurum üzrə keçid də rədd edilməlidir. Tam Game layihəsində marşrut adapterini ölçmək üçün aşağıdakı əmri ayrıca işlət.

```sh
godot --headless --path . --fixed-fps 60 --script res://tests/qa_slope.gd --quit-after 1400 -- --host
```

[qa_pose_rate.gd](qa_pose_rate.gd) ilkin sınaqda canlı, gizli və ölü müşahidəçi hallarında 30/0/60 nəticəsi verib. İndiki sınaq yalnız görünən hədəf üçün 30, gizli hədəf üçün 0 və ölü müşahidəçi üçün 0 çağırışı qəbul edir.

## World

`python3 tests/qa_mount_contact.py` yalnız [ed54ec75](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/ed54ec75464ad88689f40675c22dcfc45bf3dc66/prototype/m1) versiyasının sabit torları üçündür. İndiki skeletli modellərdə əl və yəhər bağlamalarını `actors.gd`, minmə və düşməni `transitions.gd` ölçür. Bu nöqtələr barmaqların və üzənginin səth təmasını tam təsdiqləmir.

Ayrı World nüsxəsində oyunçu layihəsi yoxdursa nümunədən istifadə et.

```sh
test -f project.godot || cp world/project.godot.example project.godot
godot --headless --path . --import
godot --headless --path . --fixed-fps 60 --script res://world/check_mount.gd
godot --headless --path . --script res://tests/qa_world_turn.gd
godot --headless --path . --fixed-fps 60 --script res://world/check_hooves.gd
godot --headless --path . --fixed-fps 60 --script res://tests/qa_hoof_stance.gd
godot --headless --path . --fixed-fps 60 --script res://tests/actors.gd
godot --headless --path . --fixed-fps 60 --script res://tests/pm_models.gd
godot --headless --path . --fixed-fps 60 --script res://tests/qa_daylight.gd
```

[qa_world_turn.gd](qa_world_turn.gd) hər yarım saniyənin başlanğıc və son nöqtələrini tutuşdurur. Qısa sürüşüb əvvəlki yerinə qayıtmanı və dayaq fazasının bir hissəsini ötürə bilər. Sıfır xəta təkbaşına kifayət etmir, ölçülən dönüş də ±0,55 rad-a çatmalıdır. [qa_mount_contact.py](qa_mount_contact.py) konkret material və tor quruluşuna bağlı statik diaqnostikadır. Uğurlu çıxış bütün yəhər təmasının düzgün olduğu demək deyil.

Ekranlı sistemdə yalnız nümayiş üçün sabit kadr əmri aşağıdadır. QA bu mühitdə başsız icra etdi, vizual rəy üçün təhvil verilən kadrları açdı.

```sh
godot --path . --resolution 1920x1080 --fixed-fps 24 res://world/mounted_review.tscn -- --stills=/tmp/m1-world-qa
```

## İxrac edilmiş paket

ZIP-i təmiz qovluqda aç. [Həş](../../../docs/m1/qa/R02/SHA256SUMS.txt) uyğun olmalıdır. `PCK` və `QA` dəyişənlərini müvafiq tam fayl və QA skriptləri qovluğuna bağla. Aşağıdakı əlavə skriptlər yalnız ikinci, AI paketinə tətbiq edilib.

```sh
godot --headless --main-pack "$PCK" --quit-after 15
for probe in qa_binding qa_arch_arrow qa_guard_gate qa_bow_cancel qa_camera_guard
do
    godot --headless --main-pack "$PCK" --fixed-fps 60 --script "$QA/$probe.gd" --quit-after 1200
    echo "$probe rc=$?"
done
```

Bu üsul PCK-nı Linux mühərrikində açır. Windows EXE-si, qrafika sürücüsü, təqdimat intervalları və GPU yaddaşı ayrıca fiziki cihazda ölçülməlidir.
