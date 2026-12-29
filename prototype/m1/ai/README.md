# M1 · Bir rəqib üçün Godot 4 modulu

**Oyun səhnəsi ilə əlaqə.** Aşağıdakı mətn ayrıca modulun ilkin təhvilidir. İndi `m1-integration` qolundakı `main.tscn` səhnəsi bu modulu 0,20 saniyəlik gecikmə, 22 m görmə həddi və maneələr üçün ayrıca marşrut hesabı ilə işlədir. [Oyunda qoşulma və balans sınaqları](../../../docs/m1/INTEGRATION.md#6-ai-inteqrasiyası-və-maneələr) sənədinə baxın.

Giriş nöqtəsi [opponent.gd](opponent.gd) faylındakı `tick()` metodudur. Eyni modul piyada keşikçini və atlı rəqibi idarə edir. Hər duel üçün yeni instansiya yaradın. [Vizual və tarixi kataloq](../../../docs/m1/history/README.md) personaj və meydan üçün istinadları verir.

## Sınağı təkrar etmək

Repo kökündə Python 3 və Godot 4.8 stable ilə aşağıdakı əmri işlədin. Əlavə paket, internet, Blender, oyun layihəsinin digər qolları və model tələb olunmur.

```sh
python3 prototype/m1/ai/tests/run.py
```

Windows-da `py -3 prototype/m1/ai/tests/run.py` işlədin. Proqram `godot4` və ya `godot` adı ilə tapılmırsa, `GODOT` mühit dəyişənində icra faylının tam yolunu verin. Windows üçün konsol versiyası uyğundur.

[İşəsalma faylı](tests/run.py) hər fizika mühərriki üçün ayrıca müvəqqəti layihə qurur. `GodotPhysics3D` və `Jolt Physics` üzrə hərəsi bir dəfə `M1 AI PASS 81` verməli, proses 0 kodu ilə bitməlidir. Təmiz qovluqda `project.godot` olmadan birbaşa `--script` çağırışı bu quruluşda redaktor rejimi açır və sınaq cisimlərinin yeri fizika serverində yenilənmir. Yoxlayıcı buna görə həmin rejimi qəbul etmir.

## Oyuna qoşulma

Layihə kökü `prototype/m1/`, ölçü vahidi metr, yuxarı +Y, irəli −Z-dir. Aşağıdakı nümunə oyun tərəfindəki `CharacterBody3D` üçün köməkçi metoddur. Onu aktiv fizika addımında bir dəfə çağırın. `visible_pose` parametri yalnız ekranda başlamış animasiyanın mərhələsini qaytaran parametrsiz funksiyadır. Oyunçu hərəkətini düymə basılan anda ötürməyin.

```gdscript
extends CharacterBody3D

const Opponent = preload("res://ai/opponent.gd")
var opponent := Opponent.new(0.25)

func request_action(delta: float, player: PhysicsBody3D, visible_pose: Callable,
		my_state: Dictionary) -> Dictionary:
	return opponent.tick(delta, self, player, visible_pose, my_state)
```

[İşlək qoşulma nümunəsində](tests/run.gd) `_first_duel` müşahidəni, `_drive` oyun tərəfinin hərəkətini, `_block_duel` təsdiqli bloku göstərir. Oyun tərəfi sürəti məhdudlaşdırır, cazibəni saxlayır, istiqaməti tətbiq edir, `move_and_slide()` çağırır. Modelin kökü yerdə yerləşməlidir. Modelin özünü döndərsəniz, fizika gövdəsinin −Z oxunu da eyni istiqamətdə saxlayın.

| Giriş | Qayda |
|---|---|
| `body`, `subject` | Rəqibin öz `CharacterBody3D` gövdəsi və oyunçunun toqquşma gövdəsi. Təkcə vizual model kifayət etmir. Oyunçu görünməyəndə eyni gövdəni saxlayın. Hədəfi dəyişmək və ya silmək əvvəlki müşahidələri və öyrənilmiş meyilləri təmizləyir. |
| `pose` | Görünən hazırlıq `windup`, zərbə `strike`, qalxan `guard`, zərbədən sonrakı fasilə `recover`. Digər hallarda boş sətir. Hədəf divar arxasındadırsa funksiya çağırılmır. |
| `own.health`, `own.stamina` | Yalnız rəqibin öz canı və dözümü, 0–1 aralığı. Hər ikisinin ilkin qiyməti 1-dir. Can sıfırdırsa hərəkət dayanır, müşahidələr və növbədəki siqnallar silinir. Fasiləni canı sıfırlamaqla bildirməyin. |
| `own.mounted`, `own.shield` | İlkin dəyərlər `false` və `true`. Birincisi AI-nin atlı olmasını, ikincisi qalxan daşımasını göstərir. |
| `own.ready`, `own.busy` | İlkin dəyərlər `true` və `false`. Silah hazır deyilsə `ready=false` verin. Sərsəmləmə kimi bütün hərəkəti bağlayan halda `busy=true` verin. |
| `own.blocked` | Oyun rəqibin öz qalxanı ilə zərbəni saxladığını təsdiq etdiyi addımda `true` verin. Düymənin basılı qalması yeni hadisə yaratmır. |
| `opponent.sight` | Gözdən döşə tək şüa. `eye_height=1.55`, `target_height=1.10` metrdir. Atlıda hündürlükləri modelə və gövdəyə uyğunlaşdırın. `mask` divarları, darvazanı və oyunçunu əhatə etməlidir. Şüanın ilk təması məhz `subject` olmalıdır. |
| `opponent.steering` | Gövdənin `collision_mask` dəyəri maneələri əhatə etməlidir. Kənardan düşmə riski varsa, `ground_mask` üçün yalnız yer səthinin qatlarını verin. 0 əlavə dayaq yoxlamasını söndürür. |

**Qayıdan istək.** `velocity` dünya oxlarında üfüqi sürətdir (m/s), `facing` baxış vektorudur. `guard` qalxan istəyidir. `attack` yalnız bir fizika addımında doğrudur. `action` qərarın adıdır. `counter` eyni zərbə istəyinin növüdür. `obstructed` ilkin yolun bağlı olduğunu bildirir. Hücum məsafəsi, aktiv kadrda silahın həqiqi təması, maneə, müdafiə və zərər oyun tərəfindən bir dəfə yoxlanır. Animasiya ayrıca zərər verməməlidir. Düşmən son müşahidədən sonra pərdə arxasına keçsə, gecikmiş istək boşa çıxa bilər.

## Qərarların quruluşu

1. [Görmə](sight.gd) 24 m, tam 120° baxış sahəsi və fizika şüası ilə hədəfi süzür. Qərar moduluna yalnız görünən nöqtə və poza keçir. Oyunçunun canı, gizli əmri, gələcək mövqeyi və idarəetmə düymələri ötürülmür.
2. [Müşahidələr](observations.gd) saniyədə ən çox 30 nümunəni vaxt sırası ilə gecikdirir. Gecikmə duel üzrə sabitdir, 180–420 ms aralığında seçilir. Standart 250 ms-dir. Nümunə götürmə və fizika addımı əlavə vaxt yarada bilər. Hədəf itəndə son nöqtə müşahidə anından 1,6 s saxlanılır, sonra silinir. Bunlar oyun parametrləridir. [Williams və Walmsley](https://pubmed.ncbi.nlm.nih.gov/11235010/) reaksiya ilə hərəkət müddətini ayırır. [Gutiérrez-Davila və b.](https://pubmed.ncbi.nlm.nih.gov/28562182/) işıq siqnalı və real hücumun fərqini araşdırır. Sınaq hədləri tarixi ölçü kimi verilməyib.
3. [Qərar modulu](duel_brain.gd) zərbə, qalxan və yan keçidi qiymətləndirir. Ardıcıl görünən hücum başlanğıcları ehtiyatı artırır. Davamlı qalxan rəqibi yandan mövqe tutmağa sövq edir. Yaddaş zamanla zəifləyir. Təsdiqli blokdan sonra əks-hücum üçün 0,16–0,62 s aralığı var. Dözüm 18%-dən aşağı düşəndə geri çəkilmə başlayır və 45%-ə çatanda bitir. Can 20% və ya daha aşağı olarsa məsafə saxlanılır.
4. [M0-dan köçürülmüş seçim funksiyası](utility.gd) [Commander.choose](../../m0/commander.js) alqoritminin 45/30/15/10 çəkilərini, tam ədəd hesabını, etibarsız variantların kənarlaşdırılmasını, bərabərlik sırasını və 5 000 ballıq keçid həddini qoruyur. Yeni meyarlar fürsət, təhlükəsizlik, dözüm və təşəbbüsdür. [M0 R04](../../m0/commander.test.js) sərhəd nümunələri GDScript sınaqlarına daxil edilib. M0-ın müşahidəni qərardan ayıran qaydası saxlanıb. Dəstə əmrləri və altı nəfərlik heyət təkbətək səhnəyə daşınmayıb.
5. [Hərəkət](steering.gd) gövdəni yerindən tərpətmədən mümkün yolları sınayır. Atlı hədəfə yandan yaxınlaşır, zərbədən sonra hərəkətini davam etdirir və qövs üzrə dönür. Sürət tələbi ən çox 6,5 m/s, sürətlənmə 4,5 m/s², dönmə 2,15 rad/s-dir. Yaxınlaşma ilə yan addım arasında 28 sm ehtiyat zolağı var. Bu, piyada üçün 2,05 m və atlı üçün 2,65 m üfüqi zərbə həddini artırmır.

## Təkrar sınağın nəticəsi

Godot 4.8 stable `6b1d9928d`, Linux x86-64, Python 3.12.16. Hər iki fizika mühərrikində **81/81**. Eyni yoxlamalar iki dəfə sayılmır.

| Yoxlama | Müşahidə |
|---|---|
| Bir rəqib, fiziki gövdələr, 60 Hz | Piyada 8 m-dən 15-ci addımda reaksiya verdi. 4 saniyədə iki hücum istədi. Ən yaxın zərbə istəyi 2,038 m-də gəldi. |
| Qapı, QA S06/S07 | A və B-də divar arxasındakı mövqe və poza dəyişsə də qərar eyni qaldı. C-də 40-cı addımda qapı açıldı, gecikmədən sonra rəqib yaxınlaşıb zərbə istədi. |
| Qalxan | 26-cı addımda sınaq səhnəsi bloku qeydə aldı, 27-də təsdiqi ötürdü, 37-də əks-hücum gəldi. |
| Maneə və at | Piyada 1,4 m enli alçaq maneənin yanından təxminən 1,19 m kənara çıxaraq keçdi. 11 m-dən başlayan atlı 535 addımda iki hücum istədi. Yaralı atlı təxminən 6,96 m aralandı. |
| [Cüt qərar ssenariləri](tests/scenarios.gd) | Toxum 1478, 30/60/120 Hz, 1 024 cüt × 3 s. 214 920 addım cütündə gizli sahələr dəyişdirildi. Qərar fərqi 0, məsafə, sürət, vaxt və eyni anda blok-zərbə pozuntusu 0. Bunlar sadələşdirilmiş qərar sınaqlarıdır. |
| Əlavə müqayisə | Başlanğıc `bd514e79` versiyasındakı M0 JavaScript seçimi ilə ayrıca 4 096 girişdə eyni plan alındı. Müvəqqəti nüsxədə şüanın hədəfə dəyməsi şərtini siləndə hər iki mühərrikdə dörd yoxlama uğursuz oldu. |

### Əsas səhnə ilə əlavə sınaq

`prototype/m1` daxilində təmiz idxaldan sonra `python3 ai/tests/run.py --scene` işlədin. Bu, eyni 81 yoxlamanı hər iki mühərrikdə işlədir, sonra bir dəfə layihənin öz fizikasında [11 səhnə yoxlamasını](tests/scene_memory.gd) icra edir. Nəticə `M1 AI SCENE PASS 11` olmalıdır. Real rəqib `game/combat.gd` daxilində 0,20 s gecikmə və 22 m məsafə ilə yaradılır. Divar ləğv ediləndən 12 fizika addımı sonra qalxanla qaçışın fərqini görür. Nəticə ekranında Enter səhnəni yenidən yükləyir. Eyni obyektin təkrar istifadəsi ayrıca modul sınağıdır.

**Modul sınağının məhdudiyyəti.** Yayınma yerli istiqamət axtarışıdır. U şəkilli dalan və ya uzun labirint üçün tam marşrut zəmanəti yoxdur. Tək şüa qismən görünən hədəfi ötürə bilər. Sınaq qutuları real atın toqquşma formasını əvəz etmir. Səhnə sınağı oyun sürətini və animasiyanın bədii keyfiyyətini ölçmür.

### M2 · Həqiqi tağ və kamera

Eyni `python3 ai/tests/run.py --scene` əmri sonda [daş keçidi](tests/arch_sight.gd) ayrıca yoxlayır. `M2 AI ARCH PASS 18` üç gediş üzrə 18 şərtdir. Piyada iki fərqli tərəfdən A və D ilə girişin ortasına gəlir. Qarovulçunun gözü ilə sinə hündürlüyü arasında daşa dəyən şüa açılanadək qərar izi eyni qalmalıdır. Sonra oyunçu hərəkətdə ikən ilk qəbul edilən mövqe 12 addım əvvələ aid olmalıdır. Nümunə iki addımda bir götürülür. Üçüncü gedişdə piyada dayandıqdan sonra oyun kamerası dönür. Sınaq kameraların həqiqətən fərqləndiyini, eyni yol üzrə rəqibin yaddaş və hərəkət izlərinin dəyişmədiyini yoxlayır. Başlanğıc mövqeləri yalnız sınaqda seçilir. Canlı oyuna əlavə divar, kamera məlumatı və ya davranış qaydası verilmir.
