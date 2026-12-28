# Azərbaycan tarixi oyunu üçün mühərrik seçimi

**Texniki hesabat · 29 dekabr 2026 · PC · Game Developer**

> **Tövsiyəm Unity 6.7 LTS, URP və C# ilə başlamaqdır.** URP Unity-də müxtəlif gücdə kompüterlər üçün görüntü keyfiyyətini tənzimləməyə imkan verən qrafika sistemidir. İlk sınaq üçün əsas meyar döyüşün fasiləsiz davam etməsidir. Atlı sərkərdədən oxçuya keçəndə eyni döyüşü axıcı, aydın və idarəolunan saxlaya bilirikmi? Unity bu sualı mövcud kompüterdə yoxlamaq üçün əlverişli başlanğıc verir. Unreal Engine 5.9 yaxın döyüş animasiyaları və böyük məkan alətləri ilə ən güclü alternativdir. Godot 4.8 tam açıq mühərrik və lisenziya müstəqilliyi üstünlük qazandıqda önə keçir.

**Qərarın statusu.** Bu sənəd texniki tövsiyədir. Mühərrik və ilk səhnə layihə sahibi tərəfindən hələ təsdiqlənməyib. Oyunun adı da açıqdır. Heç bir mühərrik quraşdırılmayıb, oyun kodu yazılmayıb, model yaradılmayıb, kredit xərclənməyib və GitHub-da dəyişiklik edilməyib. HP Victus-da oyun və redaktor işə salınmayıb. Hesabatdakı saylar ya sənəd məlumatıdır, ya açıq göstərilən hesablamadır, ya da gələcək sınaq üçün təklifdir.

**Oxu bələdçisi.** Seçimi və onu dəyişə biləcək şərtləri 1, 2 və 13-cü bölmələrdə, cihaz və döyüş imkanlarını 3–7-ci bölmələrdə, modelləri, xərcləri və komanda işini 8–10-cu bölmələrdə tapa bilərsən. 11-ci bölmə proqram quruluşunu, 12-ci bölmə isə yoxlama üsulunu izah edir. Mənbələr aid olduqları fikirlərin yanında verilib.

## 1. Reponun vəziyyəti və qərarın əsası

Araşdırmadan əvvəl [nhesen/azerbaycan-tarixi-oyunu](https://github.com/nhesen/azerbaycan-tarixi-oyunu) reposunun məlumatlarını və README sənədini GitHub üzərindən oxudum. Repo açıqdır, əsas budaq `main`-dir. Yoxlama anındakı [fc4e3f7 versiyasının README sənədi](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/fc4e3f70a3f4f0c4a000c798a8c0e909288cf693/README.md) konsepsiya mərhələsini, ilk oynanılan versiyanın hələ hazırlanmadığını, səhnə və mühərrik seçiminin açıq olduğunu bildirir. Yazma əməliyyatı ilə giriş sınağı aparılmayıb.

Müqayisə [Unreal Engine 5.9](https://www.unrealengine.com/news/unreal-engine-5-9-is-now-available), [Unity 6.7 LTS](https://unity.com/blog/unity-6.7-lts-is-now-available) və [Godot 4.8 stable](https://godotengine.org/download/archive/) buraxılışlarına əsaslanır. LTS uzunmüddətli dəstək deməkdir. Unity 6.7 üçün iki il ərzində müntəzəm xəta düzəlişləri və vacib platforma yeniləmələri elan edib. Konkret düzəliş versiyası, qrafika sürücüsü və əlavə paketlər ilk quraşdırma zamanı uyğunluq yoxlamasından sonra sabitlənməlidir.

Bu sənəddə **CPU** prosessoru, **GPU** videokartın hesablama hissəsini, **VRAM** onun öz yaddaşını, **FPS** saniyədə göstərilən kadr sayını bildirir. **LOD** obyektə ayrılan detal səviyyəsidir. Məsələn, kamera uzaqlaşanda zirehin xırda halqaları sadələşdirilə bilər, əsgərin döyüşdəki rolu isə saxlanır.

### Seçimi dəyişən üç müşahidə

1. **İlk döyüşdə kamera çətinliyi dəyişir.** At üstündən görünən meydan oxçunun göz səviyyəsində qalxanların arxasında qala bilər. İşıqlandırma qədər silahın oxunaqlı hərəkəti, oxun həqiqi yolu və kameranın maneədən çıxması vacibdir.
2. **Meydanın qaydası kameradan asılı ola bilməz.** Uzaqdakı əsgərin animasiyasını sadələşdirmək olar. O, yenə meydanı tuta, yaralana və əmr icra edə bilməlidir.
3. **İlkin cihaz seçimə ciddi təsir edir.** 32 GB sistem yaddaşı ilə 4 GB videoyaddaş müxtəlif ehtiyacları qarşılayır. Böyük xəritədəki teksturalar, kölgələr və görüntü üçün ayrılmış yaddaş 4 GB həddinə yaxınlaşa bilər. Digər tərəfdən, dar keçiddə yaranan sıxlıq prosessoru daha çox yükləyə bilər. Hansı məhdudiyyətin əvvəl yaranacağı ölçülməlidir.

### Qiymətləndirmə üsulu

Aşağıdakı çəkiləri layihənin prioritetlərinə və ilkin kompüterə əsasən özüm təklif etmişəm. Tarixi mənbələrin etibarlılığı, Azərbaycan dilinin düzgünlüyü və döyüş qaydalarının ardıcıllığı bütün namizədlər üçün məcburi keyfiyyət tələbləridir. Onlara mühərrik adı əsasında əlavə bal vermirəm.

Hər sahədə 5 bal bu iş üçün güclü hazır alətləri, 4 bal əlverişli tətbiq yolunu, 3 bal əhəmiyyətli əlavə işi, 2 bal mövcud şəraitdə yüksək riski, 1 bal isə ciddi maneəni ifadə edir. Çəkili nəticə hər balı müvafiq çəkiyə vurub cəmi 5-ə bölməklə hesablanıb. **Ballar mühəndis mühakiməsidir. Onlarla sürət, FPS və ya uğur ehtimalı ölçülmür.**

| Meyar | Çəki | UE 5.9 | Unity 6.7 | Godot 4.8 |
|---|---:|---:|---:|---:|
| Yaxın döyüş, at və skelet animasiyası | 23% | 5 | 4 | 3 |
| Victus-da işləmək və 4 GB VRAM üçün qrafikanı tənzimləmək | 22% | 2 | 4 | 4 |
| Böyük ordu, süni intellekt və marşrutlar | 16% | 4 | 4 | 3 |
| Realistik görüntü və işıq | 12% | 5 | 4 | 3 |
| Kiçik komanda, GitHub və proqramlaşdırma agentləri | 12% | 3 | 4 | 5 |
| Açıq dünya və xəritənin hissələrlə yüklənməsi | 7% | 5 | 4 | 3 |
| Hazır materiallar və 3D idxalı | 4% | 5 | 5 | 3 |
| Kommersiya şərtləri və uzunmüddətli xərc | 3% | 4 | 3 | 5 |
| Gələcək şəbəkə oyunu | 1% | 5 | 4 | 3 |
| **Cəmi** | **100%** | **78,2** | **80,2** | **70,4** |

**Fərq kiçikdir.** Victus meyarından 4 faiz bəndini yaxın döyüş və animasiyaya keçirsək, Unreal 80,6, Unity 80,2 alır. Daha güclü iş kompüteri təmin olunarsa və ya eyni səhnədə UE-nin yaddaş riski aşağı çıxarsa, Unreal seçimi yenidən qiymətləndirilməlidir. Bu həssaslıq yüksək keyfiyyətli atlı döyüşün layihə üçün nə qədər vacib olduğunu göstərir.

## 2. On beş meyar üzrə müqayisə

| № | Meyar | Unreal Engine 5.9 | Unity 6.7 LTS | Godot 4.8 |
|---:|---|---|---|---|
| 1 | Realistik qrafika | Lumen ilə dinamik işıq, Nanite ilə detallı səthlər. Victus üçün sadə işıq profili lazımdır. | URP ilə mərhələli keyfiyyət nəzarəti. HDRP yüksək səviyyəli PC üçün ayrıca seçimdir. | Forward+ və əvvəlcədən hesablanmış işıq. İşıq və materialların hazırlanmasına əlavə vaxt ayırmaq lazımdır. |
| 2 | Böyük ordu | MassEntity məlumatları qruplaşdırır. MassGameplay fərqli təsvir və simulyasiya səviyyələri verir. | Adi personajlarla başlayıb ağır hesabları Jobs və Burst-a, lazım gəlsə Entities-ə keçirmək olur. | Fərdi səhnələr, qruplaşdırılmış hesablamalar və uzaq modellər üçün MultiMesh. Keçid qaydalarını komanda qurur. |
| 3 | 50–1000+ döyüşçü | Yaxında fərdi Actor, uzaqda Mass və sadə təsvir. Animasiya büdcəsi üçün hazır vasitələr var. | Yaxında Animator, uzaqda sadələşdirilmiş model. Entities Graphics-də skelet deformasiyasına aid məhdudiyyət var. | Görünən dəstələri məkan üzrə qruplaşdırmaq olar. Fərdi skelet və davranış yükünü ayrıca azaltmaq lazımdır. |
| 4 | At sürmə və atlı döyüş | Sümüyə bağlanma nöqtələri və əl-ayaq düzəlişləri güclüdür. | At üçün Generic, insan üçün Humanoid skeleti, cilov və üzəngi üçün Animation Rigging uyğundur. | BoneAttachment3D və TwoBoneIK3D ilə əlaqə qurmaq olur. Atın yerişlərini süvarinin hərəkəti ilə uzlaşdırmaq lazımdır. |
| 5 | Skelet və animasiya | IK Rig, hərəkəti başqa skeletə köçürmə, Montage və Animation Sharing. | Animator, animasiya qatları, bədən maskaları və Animation Rigging. | Skeleton3D, AnimationTree, BoneMap və skelet profilləri. |
| 6 | İstiqamətli qılınc | Montage bölmələri və hərəkət boyunca həcm yoxlamaları əlverişlidir. | Animasiya qatları ilə üst bədəni ayırmaq və silahın keçdiyi yolu fizika sorğuları ilə yoxlamaq olur. | AnimationTree və ShapeCast3D işlədilə bilər. Zərbənin mərhələləri layihədə yazılır. |
| 7 | Açıq dünya | World Partition hazır hüceyrə sistemi verir. Naviqasiya əlavəsinin yetkinliyi ayrıca yoxlanır. | Səhnələrin arxa planda birlikdə yüklənməsi mümkündür. Bölgə idarəsini layihə qurur. | Arxa planda resurs yükləmə var. Hüceyrələr, koordinatlar və keçidlər daha çox əl işi tələb edir. |
| 8 | Süni intellekt və yol tapma | StateTree, davranış ağacları, EQS, NavMesh və Detour Crowd. | AI Navigation keçilən səthi və yolları verir. Qoşun taktikası C# məntiqində saxlanır. | NavigationServer3D və NavigationAgent3D. Yaxın toqquşmadan yayınma imkanları var. |
| 9 | Onlayn oyun | Serverin səlahiyyəti, personaj idarəsini ötürmə və Replication Graph. | GameObjects və Entities üçün fərqli Netcode paketləri var. | ENet, yüksək səviyyəli şəbəkə vasitələri və görünmə filtrləri. |
| 10 | Blender və Meshy | Skelet üçün FBX, uyğun səhnələr üçün glTF/GLB. | FBX əsas yol, glTFast ilə GLB alternativi. | glTF/GLB tövsiyə olunur. FBX və Blender ilə birbaşa iş mümkündür. |
| 11 | Hazır materiallar | Fab, animasiya və mühit nümunələri. Yüksək detallı paketlərin yaddaşını ölçmək vacibdir. | Unity Asset Store. URP, skelet və mühərrik versiyasına uyğunluq seçimi vacibdir. | Rəsmi Asset Store və açıq əlavələr. Konkret at və döyüş paketinin uyğunluğu yoxlanmalıdır. |
| 12 | Lisenziya | Bu tip kommersiya oyununda gəlirdən asılı royalti. | Maliyyə həddinə görə istifadəçi başına abunə. | MIT şərtləri, mühərrik üzrə abunə və royalti yoxdur. |
| 13 | AI ilə proqramlaşdırma | C++ mətn kimi yoxlanır. Blueprint üçün redaktor dəstəyi vacibdir. Unreal MCP eksperimentaldır. | C# və ayrılmış qaydalar agentlə işləmək üçün əlverişlidir. Redaktora giriş üçün Unity CLI mövcuddur. | Mətn əsaslı səhnələr, GDScript və C#, interfeyssiz icra rahatdır. |
| 14 | GitHub əməkdaşlığı | İkili səhnələr üçün iş bölgüsü və Git LFS. One File Per Actor xəritə konfliktlərini azaldır. | Mətn formatı, .meta faylları, səhnə bölgüsü və Smart Merge. | .tscn və .tres fayllarının dəyişiklikləri sətir üzrə yoxlanır. |
| 15 | Optimallaşdırma | Unreal Insights, animasiya büdcəsi, məsafəyə uyğun detal. | Profiler, Frame Debugger, URP parametrləri və paralel hesablamalar. | Profiler, görünən sahənin məhdudlaşdırılması, model detalları və MultiMesh. |

Aşağıdakı bölmələrdə bu cədvəldəki imkanların hansı problemi həll etdiyi, hansı işin komandaya qaldığı və sənədlərin keçidləri verilir.

## 3. HP Victus-da realistik görüntü və yaddaş

**Məlum cihaz** HP Victus, 32 GB RAM, NVIDIA RTX 3050 Ti Laptop GPU, 4 GB VRAM. Prosessorun dəqiq modeli, videokartın noutbuk istehsalçısı tərəfindən qoyulan güc limiti, boş SSD sahəsi, soyutma, sürücü və davamlı yükdə temperatur təsdiqlənməyib. Buna görə eyni adlı GPU ilə başqa noutbukda alınan nəticəni bu kompüterə aid etmək olmaz.

| Rəsmi sənəd | Sənəd nə bildirir? | Bu layihə üçün nəticə |
|---|---|---|
| [Epic-in aparat tövsiyəsi](https://dev.epicgames.com/documentation/en-us/unreal-engine/hardware-and-software-specifications-for-unreal-engine) | 32 GB RAM və ən azı 8 GB qrafik yaddaşı tövsiyə olunur. | Sistem yaddaşı tövsiyəyə uyğundur. Videoyaddaş tövsiyə olunan miqdarın yarısıdır. Bu, mühərrikin açılmayacağı anlamına gəlmir. |
| [Unity 6.7 sistem tələbləri](https://docs.unity.com/en-us/engine/6000.7/manual/get-started/install-and-upgrade/getting-started-installing-unity/system-requirements) | Redaktor üçün tövsiyə edilən minimum RAM 8 GB-dır. Tələb layihədən asılıdır. | Victus-da ilkin URP səhnəsini planlamaq əsaslıdır. Sənəd 4 GB-da böyük süvari ordusuna zəmanət vermir. |
| [Godot sistem tələbləri](https://docs.godotengine.org/en/stable/about/system_requirements.html) | Sadə layihənin masaüstü redaktoru üçün tövsiyə 8 GB RAM, Forward+ üçün ayrıca uyğun GPU-dur. | Redaktorun baza tələbi əlverişlidir. Çoxlu skelet və dinamik kölgənin yükünü ayrıca ölçmək lazımdır. |

### Eyni darvaza üç mühərrikdə necə qurular?

**Unreal.** [Nanite](https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine) yonulmuş daşlar və mürəkkəb memarlıq üçün faydalıdır. 5.9 sənədində skeletli modellərə də dəstək göstərilir. Yenə də materiallar, teksturalar, kölgə və animasiya hesaba daxildir. [Lumen](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-performance-guide-for-unreal-engine) işığın səthlər arasında yayılmasını dinamik hesablaya bilir. Victus üçün ilkin profildə Lumen və aparat səviyyəli şüa izləməni söndürər, kölgə məsafəsini azaldar, statik işıq və sadə əksolunmalardan başlayardım. 5.9-da orta keyfiyyət bəzi platformalarda Lumen Irradiance Fields işlədə bilər. Ona görə yalnız menyudakı “Medium” yazısına əsaslanmaq təhlükəlidir.

**Unity.** [URP və HDRP](https://docs.unity.com/en-us/engine/6000.7/manual/render-pipelines/choose-a-render-pipeline/pipeline) görüntünü hesablamaq üçün iki ayrı üsuldur. URP müxtəlif cihazlarda keyfiyyəti tənzimləməyə, HDRP yüksək səviyyəli kompüterlərdə mürəkkəb işıq və materiallara yönəlib. Eyni anda ikisini işlətmək olmur. Sonradan HDRP-yə keçid materialların, işıqlandırmanın və xüsusi görüntü effektlərinin yenidən işlənməsinə səbəb ola bilər. Təklifim URP-də iki keyfiyyət profili saxlamaqdır. Hər ikisi eyni materiallardan istifadə etsin. [URP optimallaşdırma təlimatı](https://docs.unity.com/en-us/engine/6000.7/manual/render-pipelines/universal-render-pipeline/introduction/configure-for-better-performance) kölgə xəritələri, əlavə işıqlar, kənarların hamarlanması və aralıq görüntü buferlərini ayrıca tənzimləməyi göstərir.

**Godot.** [Forward+](https://docs.godotengine.org/en/4.8/tutorials/rendering/renderers.html) ilə [LightmapGI](https://docs.godotengine.org/en/4.8/tutorials/3d/global_illumination/introduction_to_global_illumination.html) daş divarlara düşən statik işığı əvvəlcədən hesablamağa imkan verir. Hərəkətli əsgərlərə yaxın məsafədə dinamik kölgə saxlamaq olar. Daha sadə Mobile görüntü rejimi ayrıca müqayisə edilə bilər. 4.8-in [tekstura axını](https://docs.godotengine.org/en/4.8/tutorials/rendering/texture_streaming.html) eksperimentaldır. Oradakı yaddaş limiti yalnız hissələrlə yüklənən teksturaları əhatə edir. Modellər, başqa teksturalar, kölgələr və görüntü buferləri də VRAM tutur.

### 4 GB üçün konkret material qərarı

Zirehin metal parıltısını, köhnəlmiş daşı və atın tük istiqamətini göstərmək üçün eyni materialları müxtəlif əsgərlər arasında paylaşmaq vacibdir. Fərqi rəng, naxış, geyim hissələri, qalxan işarələri və kiçik dəyişən detallarla yaratmaq olar. Üz və silah kimi kameraya yaxın hissələrə daha çox yaddaş ayırmaq məqsədəuyğundur.

**Yaddaş hesabı.** Məsələn, [BC7 sıxılmasında](https://learn.microsoft.com/windows/win32/direct3d11/texture-block-compression-in-direct3d-11) 4 × 4 piksel bloku 16 baytdır. Uzaqdan göstərmək üçün eyni teksturanın kiçik nüsxələri də saxlanır. [Tam ölçü zənciri](https://docs.unity.com/en-us/engine/6000.7/manual/materials-and-shaders/textures/textures-getting-started/texture-mipmaps-introduction) təxminən 33% əlavə yer tutur.

| Bir teksturanın ölçüsü | Yalnız əsas BC7 səviyyəsi | Bütün ölçülər yaddaşda | Belə üç xəritədən ibarət bir dəst |
|---|---:|---:|---:|
| 1024 × 1024 | 1 MiB | ≈ 1,33 MiB | ≈ 4 MiB |
| 2048 × 2048 | 4 MiB | ≈ 5,33 MiB | ≈ 16 MiB |
| 4096 × 4096 | 16 MiB | ≈ 21,33 MiB | ≈ 64 MiB |

48 nəfərin hərəsinə tam ayrı üç 4K tekstura versək, yalnız bu dəstlər təxminən **3072 MiB** tutar. Eyni 48 nəfər altı ortaq 2K dəst istifadə etsə, təqribən **96 MiB** alınar. Bu, iki fərqli material planının nəzəri müqayisəsidir. Eyni teksturanın paylaşılması yaddaşda hər əsgərə bir tam nüsxə yaratmır. Həqiqi formatlar, [hissəli yükləmə](https://docs.unity.com/en-us/engine/6000.7/manual/materials-and-shaders/textures/texture-loading/texture-streaming/introduction), əlavə materiallar və sürücü xərci nəticəni dəyişir.

İlkin sınaqda ortaq 1K–2K materiallar, bir əsas günəş işığı, qısa kölgə məsafəsi, əvvəlcədən hesablanmış mühit işığı və az sayda şəffaf toz effekti təklif edirəm. İlk baxılacaq vizual qüsurlar atın yer üzərində sürüşməsi, qılıncın qalxandan keçməsi və qapının kölgəsində tərəflərin seçilməməsidir.

## 4. 48 nəfərdən 1000+ döyüşçüyə

### Əsgər sayı nəyi ölçür?

Üç rəqəm ayrıca saxlanmalıdır. Birincisi tarixi mənbənin verdiyi ordu sayıdır. İkincisi oyunda fərdi vəziyyəti izlənən döyüşçülərdir. Üçüncüsü hazırda ekranda tam animasiya ilə göstərilən personajlardır. Tarixi döyüşdə miqyas azaldılanda mümkün qədər tərəflərin say nisbəti və qoşun payları qorunmalıdır.

“Qala qapısı” təklifində hər tərəf 1 sərkərdə, 11 piyada, 6 oxçu və 6 süvaridən ibarətdir. İki tərəf birlikdə 48 nəfərdir. Hər iki sərkərdə də atlı olarsa 12 süvari atına daha 2 at əlavə olunur. Bütün modellər ayrıca skeletlə göstərilsə, **48 insan və 14 at olmaqla 62 animasiyalı bədən** alınır. Atlar döyüşçü sayını artırmır. Sursat, qalxan, toz və kölgə xərcləri də qalır.

### Hansı mühərrikdə miqyası necə artırmaq olar?

**Unreal.** [MassGameplay](https://dev.epicgames.com/documentation/unreal-engine/overview-of-mass-gameplay-in-unreal-engine) əsgərin görünüşünü, simulyasiya tezliyini və şəbəkə məlumatını fərqli detal səviyyələrində idarə etməyə imkan verir. Yaxın döyüşçü tam fərdi obyekt, uzaqdakı daha sadə model ola bilər. [Animation Budget Allocator](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-budget-allocator-in-unreal-engine) prosessor yükünə görə skelet yenilənməsini məhdudlaşdırır, [Animation Sharing](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-sharing-plugin-in-unreal-engine) eyni vəziyyətdəki personajların pozalarını paylaşır. Mass sənədi qruplaşdırılmış statik modellərin animasiyasını eksperimental adlandırır. [5.9 buraxılış qeydləri](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes) ilə konkret əlavələrin statusu ayrıca yoxlanmalıdır.

**Unity.** İlk mərhələdə hər döyüşçünün görünüşü adi GameObject və Animator ilə verilə bilər. [Jobs və Burst](https://docs.unity.com/en-us/engine/6000.7/manual/scripting/programming-distribute-work-threads/job-system/overview) qonşu axtarışı və düzülüş hesabları kimi müstəqil işi prosessor nüvələrinə bölməyə kömək edir. Bunun üçün bütün oyunu əvvəlcədən [ECS](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/feature-sets/ecsfeature) üzərində qurmaq lazım gəlmir. ECS eyni tip məlumatları birlikdə emal etməyə imkan verən yanaşmadır. [Entities Graphics](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-core/com-unity-entities-graphics) oxşar modellərin birlikdə çəkilməsini və məsafəyə görə detal dəyişməsini təmin edir. **6.7-də bu paketin [skeletə uyğun model deformasiyası](https://docs.unity3d.com/Packages/com.unity.entities.graphics@6.7/manual/mesh_deformations.html) hələ eksperimentaldır.** Bu məhdudiyyət adi Animator-a aid deyil. Uzaq ordunun bütün planını həmin funksiyadan asılı etmək risklidir.

**Godot.** [MultiMesh](https://docs.godotengine.org/en/4.8/classes/class_multimesh.html) eyni həndəsəni bir çox yerdə birlikdə göstərməklə videokarta göndərilən ayrı çəkmə əmrlərini azaldır. Bütün dəst görünmə baxımından bir obyekt sayılır. Bir küçədə görünən əsgər üzündən qarşı məhəllədəki yüzlərlə modelin çəkilməməsi üçün qrupları məkan üzrə bölmək lazımdır. Fərdi skelet, silah təması, süni intellekt və marşrut xərclərinə ayrıca baxılmalıdır. [3D optimallaşdırma təlimatı](https://docs.godotengine.org/en/4.8/tutorials/performance/optimizing_3d_performance.html) görünməyən sahələrin çıxarılmasını və modeli sadələşdirmə üsullarını izah edir.

### Təklif olunan yük sınaqları

Aşağıdakı saylar **hər iki ordudakı döyüşçülərin ümumi sayıdır**. Bunlar üç mühərrikin heç biri üçün ölçülmüş tutum həddi deyil. Hər pillədə əvvəl eyni qaydalarla işləyən variant, sonradan isə dəyişdirilmiş bir parametr yoxlanmalıdır.

| Ümumi say | Səhnə və ölçmənin məqsədi | Unreal yolu | Unity yolu | Godot yolu |
|---:|---|---|---|---|
| **48** | Əsas 24 + 24 qarşılaşması. Əmr, at, blok, oxçu və bayraq birlikdə. | Fərdi personajlar və idarəçilər | GameObject və Animator | Fərdi personaj səhnələri |
| **50** | 25 + 25 ayrıca yük sınağı. 48-lik ssenarinin məlumatı dəyişməsin. | Fərdi animasiya vaxtını ölç | AI, animasiya və fizika vaxtını ayır | Hər personajın emal vaxtını ölç |
| **100** | Eyni anda qarşılıqlı hərəkət, dar keçid, yaylım atəşi | Animasiya büdcəsi və Detour həddi | Marşrut sorğularını böl, ox obyektlərini təkrar istifadə et | Aktiv yayınma dairəsini və yol sorğularını məhdudlaşdır |
| **500** | Geniş meydanla sıx keçidi müqayisə et. Uzaqdan idarə edilən əsgərə keç. | Ətraflı obyektlər və Mass arasında keçid | Qruplaşdırılmış Jobs, görünüş üçün təkrar istifadə olunan obyektlər | Məkan hüceyrələri, qrup marşrutu və uzaq MultiMesh |
| **1000** | Bütün ordu kamerada, sonra sıx təmas. Ekrandan kənardakı bayrağı da yoxla. | Görünüş və simulyasiya detallarını ayır | Lazım gələrsə ölçülmüş ağır hissəni Entities-ə keçir | Qruplaşdırılmış məlumat, sadə uzaq animasiya və seçilmiş yaxın toqquşmalar |
| **1000+** | Məsələn, 1500 və 2000. Hər artımda ilk pozulan meyarı qeyd et. | Bölük, hüceyrə və fərdi personaj keçidini ölç | Fərdi qeydləri qoruyub uzaq yürüşü qrup üzrə hesabla | Bahalı hesabları ayrıca optimallaşdır, qrupdan fərdi vəziyyətə qayıdışı ölç |

**Niyə 500-dən sonra təkcə modeli sadələşdirmək kifayət etmir?** Hər kəs hər kəsi yoxlasa, 50 nəfərdə 1225, 100-də 4950, 500-də 124 750, 1000-də 499 500 unikal cüt alınır. Bu, n × (n − 1) / 2 hesabıdır və faktiki mühərrik yükünün ölçüsü deyil. Meydanı hüceyrələrə bölüb yalnız yaxın namizədləri yoxlamaq orta işi azaldır. Dar qapıda çox adam eyni hüceyrəyə yığıldığı üçün həmin sınaq ayrıca vacibdir.

### Sadələşdirmənin sərhədi

- **Yaxın təmasda** oyunçu, bilavasitə rəqib, zərbə məsafəsində olanlar, nişan alınan əsgər və nəzarət sərhədini keçənlər dəqiq hesablanır. Bu siyahını təkcə kameraya olan məsafə müəyyən etməməlidir.
- **Orta məsafədə** fərdi yer, sağlamlıq, sursat və bölük əmri saxlanır. Pozaların yenilənməsi seyrəldilə bilər. Təmas təhlükəsi yarananda dəqiqlik əvvəlcədən artırılır.
- **Uzaq yürüşdə** bölüyün marşrutu ümumi hesablanır. Fərdi kimlik, sıradakı yer və itkilər saxlanır. Gözlənilməz ox, hücum və ya idarəetmə tələbi gələndə müvafiq əsgərin vəziyyəti bərpa edilməlidir.
- **Kütlə tam təmasdadırsa** sadələşdirməyə uyğun əsgər sayı azala bilər. 1000 nəfər uzaq planda görünürsə, bu nəticəni 1000 nəfərin bir-biri ilə dəqiq qılınc döyüşünə aid etmək olmaz.

**İstehsal təcrübəsindən dəlil.** [Stunlock Studios-un V Rising təcrübəsi](https://unity.com/resources/stunlock-studios-v-rising) məlumatların qruplaşdırılması və səhnə hissələrinin yüklənməsinin istehsalda işlədiyini göstərir. [Unity-nin DOTS materialında](https://unity.com/blog/engine-platform/dots-bootcamp-resources) Door407 komandasının minlərlə vahidlik strategiya döyüşləri də müzakirə olunur. Bu nümunələrin kamera məsafəsi, fizika qaydaları və cihazları fərqlidir. Bu məlumatlar Victus üçün FPS proqnozu verməyə kifayət etmir.

## 5. At, skelet, qılınc və kamera

**Skelet** modelin hansı hissəsinin necə hərəkət etdiyini müəyyən edən sümük quruluşudur. **IK** ilə animasiyaya son düzəliş verilir. Məsələn, at döndükdə süvarinin əlini cilovun dəyişən mövqeyinə uyğunlaşdırmaq olur. Bu düzəliş yaxşı çəkilmiş yeriş və döyüş animasiyasını tamamlayır.

| Hissə | Unreal Engine | Unity | Godot |
|---|---|---|---|
| Süvari və at | [Sümük üzərində bağlanma nöqtələri](https://dev.epicgames.com/documentation/en-us/unreal-engine/skeletal-mesh-sockets-in-unreal-engine) və [IK Rig](https://dev.epicgames.com/documentation/en-us/unreal-engine/ik-rig-animation-retargeting-in-unreal-engine) ilə yəhər, əl və ayaq əlaqəsi | [Humanoid və Generic](https://docs.unity.com/en-us/engine/6000.7/manual/assets-and-media/asset-types/models/importing/fbximporter-rig) skeletləri, [Two Bone IK](https://docs.unity3d.com/Packages/com.unity.animation.rigging@6.7/manual/constraints/TwoBoneIKConstraint.html) ilə cilov və üzəngi hədəfləri | [BoneAttachment3D](https://docs.godotengine.org/en/4.8/classes/class_boneattachment3d.html) ilə yəhər, [TwoBoneIK3D](https://docs.godotengine.org/en/4.8/classes/class_twoboneik3d.html) ilə qol və ayaq |
| Hərəkətləri birləşdirmək | [Montage](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-montage-in-unreal-engine) ilə hücum bölmələri və üst bədən hərəkəti | [Animasiya qatları](https://docs.unity.com/en-us/engine/6000.7/manual/animation-section/animation-mecanim/animation-animator-controller/animation-state-machines/animation-layers) ilə yerişin üstünə qılınc və ya yay hərəkəti | [AnimationTree](https://docs.godotengine.org/en/4.8/tutorials/animation/animation_tree.html) ilə vəziyyətlər və qarışdırma, [skelet uyğunlaşdırması](https://docs.godotengine.org/en/4.8/tutorials/assets_pipeline/retargeting_3d_skeletons.html) |
| Silahın keçdiyi həcm | [Həcm boyunca toqquşma sorğuları](https://dev.epicgames.com/documentation/en-us/unreal-engine/traces-in-unreal-engine---overview) | [SphereCast](https://docs.unity.com/en-us/engine/6000.7/script-reference/unityengine/physics/spherecast) və əlavə başlanğıc təmas yoxlaması | [ShapeCast3D](https://docs.godotengine.org/en/4.8/classes/class_shapecast3d.html) ilə qısa hərəkət hissələrinin yoxlanması |

### Atın idarəsi

At və süvari ayrıca sağlamlıq, hərəkət və skelet vəziyyətinə malik ola bilər. At üstündə yerləşməni bir sistem idarə etməlidir. Məsələn, atın hərəkəti dünyadakı yeri müəyyən edir, süvarinin oturuşu yəhərdən hesablanır. Animasiya da personajı eyni istiqamətdə ikinci dəfə irəli aparsa, dırnaq sürüşməsi və yəhərdən ayrılma yaranar.

Addım, yortma və çapma arasında keçidi sürətə uyğunlaşdırmaq, döngədə hərəkətin enini nəzərə almaq lazımdır. Dar qapıdan keçidi qiymətləndirəndə təkcə süvarinin gövdəsini nəzərə almaq kifayət etmir. Atın başı, süvarinin hündürlüyü, qalxan və dönmə sahəsi də vacibdir. Sınaqda geniş yoldan qapıya gəliş, kəskin dayanma, yamac, aşağı tağ və qarşıdan gələn at ayrıca yoxlanmalıdır. Qarabağ atının bədən quruluşuna uyğunlaşma üçün ümumi at animasiyası ayrıca nəzərdən keçirilməlidir.

### İstiqamətli qılınc və yay

1. Oyunçu zərbə istiqamətini seçir. Kameraya görə verilən niyyət personajın həmin andakı istiqamətinə çevrilir. Hücumun hansı ana qədər dəyişdirilə biləcəyi sazlanan qaydadır.
2. Hazırlıq, təmas və bərpa mərhələləri görünən hərəkətlə uyğunlaşdırılır. Rəqib çiyin, bilək və silahın hərəkətindən hücum istiqamətini anlaya bilməlidir.
3. Silahın ucu ilə gövdəsi əvvəlki və cari vəziyyət arasında yoxlanır. Sürətli qövs bir neçə qısa hissəyə bölünür. Başlanğıcda artıq təmasda olan hədəf də nəzərə alınır. Divar və qalxan rəqibdən əvvəl dəyə bilər.
4. Hər hücum və hədəf cütü ayrıca izlənir. Bir zərbənin bir neçə kadr davam etməsi eyni insana təkrar zərər verməməlidir. Müdafiənin tərəfi, vaxtı, qalxanın vəziyyəti və hündürlük nəzərə alınır.
5. Zərər, blok, yayınma və maneəyə dəymə eyni qərardan səsə, animasiyaya və nəticəyə ötürülür. Qan görüntüsü söndürülsə də fərq aydın qalır.
6. Oxçu üçün kamera nişanı təyin edir, ox yaydan çıxır. Səddin üstündən görünən hədəfə atılan ox səddə dəyə bilər. Ox buraxılan anda bir dəfə silinir. Gərməni yarımçıq dayandırma, dost atəşi və zireh üzrə konkret qaydalar təsdiq gözləyir.

### Sərkərdədən oxçuya keçid

Unreal-da [Possess](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/AController/Possess) idarəçini mövcud personaja bağlayır. Unity-də girişin yeni personaja yönəldilməsi ilə [Cinemachine](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-core/com-unity-cinemachine) kamera hədəfinin dəyişməsi ayrı saxlanıla bilər. Godot-da ayrıca idarəçi və kamera qovşağı ilə eyni davranış qurmaq mümkündür. Heç biri şəxsi sursatın və əmrlərin qorunmasını öz-özünə təmin etmir.

Əvvəl oxçunun uyğunluğu və mövcudluğu təsdiqlənir. Sonra idarəetmə bir məntiqi addımda ötürülür. Yeni hədəf son anda sıradan çıxsa, əvvəlki etibarlı idarəetmə saxlanır. Əvvəlki personajın müvəqqəti davranışı ayrıca qaydaya tabedir. Onu eyni anda həm insan, həm kompüter idarə etmir. Basılı qalmış hücum düyməsi oxçuya keçən kimi özbaşına ox buraxmamalıdır.

Kamera keçidi atın hündürlüyündən oxçuya enərkən baxış istiqamətini mümkün qədər qorumalıdır. Qayıdış zamanı sərkərdənin indiki mövqeyi istifadə olunur. Sərkərdənin yıxılması halında bayraqdar seçimi açıq qalır. İlk kamera namizədi üçüncü şəxs görünüşüdür. Birinci şəxs və taktiki baxış ayrıca qiymətləndiriləcək.

## 6. Süni intellekt və yol tapma

**NavMesh** əsgərin haradan keçə biləcəyini bildirən səth xəritəsidir. O, keçidə hansı bölüyün birinci daxil olacağını, harada sıralanacağını və qarşısı alınanda nə qədər gözləyəcəyini müəyyən etmir.

| Mühərrik | Sənədləşdirilmiş imkan | “Qala qapısı” üçün məhdudiyyət |
|---|---|---|
| Unreal | [StateTree](https://dev.epicgames.com/documentation/en-us/unreal-engine/state-tree-in-unreal-engine) qərar mərhələləri, [EQS](https://dev.epicgames.com/documentation/unreal-engine/environment-query-system-quick-start-in-unreal-engine) mövqe qiymətləndirilməsi, [RVO və Detour Crowd](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-avoidance-with-the-navigation-system-in-unreal-engine) hərəkətli maneələrdən yayınma | RVO keçilən sahənin xaricinə çıxa bilər. Detour Crowd üçün agent həddi sazlanır. Hər ikisini eyni personajda paralel tətbiq etməmək lazımdır. |
| Unity | [AI Navigation](https://docs.unity.com/en-us/engine/6000.7/manual/packages-list/packages-all/pack-safe/com-unity-ai-navigation) müxtəlif agent növləri, keçidlər və maneələr üçün baza verir. | [CalculatePath](https://docs.unity.com/en-us/engine/6000.7/script-reference/unityengine/ai/navmeshagent/calculatepath) sinxron işləyir. Uzun sorğuları eyni kadra toplamaq ləngimə yarada bilər. Qismən tapılmış yolun həqiqətən hədəfə çatdığı ayrıca yoxlanır. |
| Godot | [NavigationAgent3D](https://docs.godotengine.org/en/4.8/classes/class_navigationagent3d.html) yol izləmə və qarşılıqlı yayınma verir. | Sinif 4.8 sənədində eksperimental işarələnib. [Təlimat](https://docs.godotengine.org/en/4.8/tutorials/navigation/navigation_optimizing_performance.html) bütün agentlərin yolunu eyni kadrda yeniləməməyi tövsiyə edir. |

**Təklif olunan qərar sırası**

- **Sərkərdə** görünən təhdidləri, ehtiyatını və keçidlərin dəyərini qiymətləndirir. Geniş yola əlavə qüvvə göndərirsə, hansı mövqeyi zəiflətdiyi görünməlidir.
- **Bölük** ümumi marşrut və düzülüş seçir. Dar keçidə çatmazdan əvvəl sıra daralır, çıxışda yenidən açılır. Keçidin tutumu və əsgərlərin daxili növbəsi ayrıca hesablanır.
- **Əsgər** öz yerini tutur, qonşularından yayınır, qarşısındakı hədəfə reaksiya verir. Yol bağlananda alternativ marşrut axtarılır və ya əmrə maneə olduğu göstərilir.
- **Müşahidə** rəqibin həqiqətən gördüyü məlumatla məhdudlaşdırılır. Sınaqda eyni cinah hücumunu bir dəfə açıq küçədə, bir dəfə divar arxasında təkrarlamaq rəqibə gizli məlumat ötürülüb-ötürülmədiyini üzə çıxarar.

Bu yanaşmada xəritəyə keçid və müdafiə məlumatı əlavə etmək önəmlidir. Creative Assembly-nin [GDC-də qala mühasirəsi üzrə texniki təqdimatı](https://media.gdcvault.com/gdc2016/Presentations/Arsenault_Andre_Have_Fun_Storming.pdf) hücum istiqamətlərinin, şəhər daxilində əlaqələrin və bölük bölgüsünün necə ayrıldığını göstərir. Bizim xəritədə dar keçid və geniş küçə belə iki ayrı qərar nöqtəsi ola bilər.

Əsgər, Döyüşçü, Sərkərdə, Hökmdar və Əfsanə pillələri gələcəkdə müşahidəni qiymətləndirmə, ehtiyat saxlama və alternativ plan qurma keyfiyyəti ilə fərqlənə bilər. Rəqibin taktiki yaddaşı ilə İmperiyada xilas edilmiş əsgərin şəxsi xatirəsi ayrı saxlanır. İlk sınaqda maşın öyrənməsi modeli və ya ödənişli dil modeli tələb edən texniki səbəb görmürəm.

## 7. Azərbaycan xəritəsi və gələcək onlayn oyun

### İki miqyas və iki görünüş

Ölkə səviyyəsində yollar, bölgələr, karvanlar və yürüş vaxtı sadələşdirilə bilər. Yaxın döyüşdə isə bir tağın hündürlüyü, səkinin eni və oxçunun baxış xətti personaj ölçüsünə uyğun qalmalıdır. İlk gündən bütün ölkəni bir fasiləsiz 3D səhnədə saxlamaq layihənin əsas riskini yoxlamır.

- **Unreal** [World Partition](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine) ilə böyük xəritəni hüceyrələrə ayırıb lazım olan hissələri yükləyir. [World Partitioned Navigation Mesh](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partitioned-navigation-mesh) ayrıca eksperimental funksiyadır. Hüceyrə dəyişəndə yarımçıq qalan bölük marşrutu yoxlanmalıdır.
- **Unity** [LoadSceneAsync](https://docs.unity.com/en-us/engine/6000.7/script-reference/unityengine/scenemanagement/scenemanager/loadsceneasync) ilə qonşu səhnəni arxa planda əlavə olaraq yükləyə bilir. Hansı hüceyrənin nə vaxt boşaldılması və əsgərin hansı bölgədə qalması üçün idarəçi lazımdır. [Megacity Metro](https://unity.com/demos/megacity-competitive-action-sample) məkan yükləməsi və şəbəkə üzrə faydalı nümunədir. Onun nəqliyyat sınağı süvari ordusu üçün ölçmə sayıla bilməz.
- **Godot** [resursları arxa planda yükləyir](https://docs.godotengine.org/en/4.8/tutorials/io/background_loading.html). Hazır olmayan nəticəni dərhal tələb etmək yenə gözləmə yarada bilər. [Böyük koordinatlarda ikiqat dəqiqlik](https://docs.godotengine.org/en/4.8/tutorials/physics/large_world_coordinates.html) artırılmış yaddaş və xüsusi mühərrik yığımı tələb edə bilər. Bölgə daxilində yerli koordinatlardan başlamaq daha sadədir.

Tarixi və müasir görünüşlərdə hadisənin tərəfləri və silahlar eyni qalır. Darvazanın mövqeyi, personajların başlanğıc nöqtələri, keçilən səth, maneələr və görmə xətləri hər görünüşdə ayrıca təsdiqlənir. Müasir şəhərdə gündəlik avtomobil axını yoxdur. Mülki şəxslərdən bəhs edən fəsillərin əhalisi və məqsədi həmin fəslin özündə müəyyən olunur.

### Gələcək 1v1

İlk rəqib kompüterdir. Sonrakı 1v1-də iki insanın hərəsi öz ordusuna rəhbərlik edir. İlk prototipə hesab, server, reytinq və rəqib axtarışı əlavə etməyə ehtiyac yoxdur. Əmrlərin kim tərəfindən verildiyini və səlahiyyətlərini ayırmaq sonradan keçidi asanlaşdırar.

| Mühərrik | Şəbəkə imkanları | Əsas gələcək iş |
|---|---|---|
| Unreal | [Replication Graph](https://dev.epicgames.com/documentation/en-us/unreal-engine/replication-graph-in-unreal-engine) hər oyunçuya ötürülən obyektləri seçir. Personaj idarəsinin ötürülməsini səlahiyyətli tərəf aparır. | Yaxın döyüş üçün gecikmə düzəlişi və kütləvi simulyasiya ilə fərdi personaj arasında uyğunluq |
| Unity | [Netcode for GameObjects və Netcode for Entities](https://docs.unity.com/en-us/multiplayer/netcode/netcode) fərqli məlumat modellərinə xidmət edir. [Entities şəbəkəsi](https://docs.unity3d.com/Packages/com.unity.netcode@6.7/manual/index.html) server qərarı və müştərinin qabaqcadan hərəkət hesabını dəstəkləyir. | Seçimi simulyasiyanın son quruluşuna görə etmək, iki şəbəkə sisteminin eyni döyüşçü üzərində işləməsinin qarşısını almaq |
| Godot | [Yüksək səviyyəli şəbəkə](https://docs.godotengine.org/en/4.8/tutorials/networking/high_level_multiplayer.html), ENet və [MultiplayerSynchronizer](https://docs.godotengine.org/en/4.8/classes/class_multiplayersynchronizer.html) ilə görünmə süzgəcləri | Bölük məlumatının sıxlaşdırılması, gecikmənin kompensasiyası və səlahiyyət yoxlaması |

İlkin şəbəkə təklifində oyunçu əmri və hərəkət niyyətini göndərir. Server sursatı, zərbəni, əsgər dəyişməni, bayrağı və qalibi təsdiqləyir. Yaxındakı personajın yeri daha tez, uzaq bölüyün istiqaməti və düzülüşü daha seyrək göndərilə bilər. Hər sümüyün hər kadrdakı yerini ötürmək lazım deyil. İki oyunçunun eyni anda fərqli bölgələrə baxması kamera əsasında bütün dünya üçün vahid sadələşdirmə aparmağın niyə riskli olduğunu göstərir.

## 8. Blender, Meshy və hazır materiallar

**Təklif olunan iş axını.** World & Graphics mənbə və istifadə hüququnu qeyd edir, modeli hazırlayır, Blender-də düzəliş edir və sınaq üçün ixrac edir. Game Developer həmin faylı eyni ölçülü nümunə səhnəsinə gətirir, animasiyanı, fiziki sərhədi və yükü yoxlayır. Critic & QA eyni versiyada vizual qüsuru və idarəetməyə təsirini təkrarlayır. Meshy hesabı və model yaratmaq World & Graphics-in məsuliyyətində qalır. Bu araşdırmada hesabın cari balansı və yükləmə hüquqları yoxlanılmayıb.

| Mühərrik | İlk idxal namizədi | Yoxlanacaq əsas risk |
|---|---|---|
| Unreal | [Skeletli FBX](https://dev.epicgames.com/documentation/en-us/unreal-engine/fbx-skeletal-mesh-pipeline-in-unreal-engine) və uyğun mühit obyektlərinə [GLB](https://dev.epicgames.com/documentation/en-us/unreal-engine/importing-gltf-files-into-unreal-engine) | Epic FBX 2020.2 idxal xəttini qeyd edir. Blender ixracında ölçü, sümük istiqaməti, kök hərəkəti və materiallar ayrıca sınaqdan keçməlidir. |
| Unity | [Birbaşa ixrac edilmiş FBX](https://docs.unity.com/en-us/engine/6000.7/manual/assets-and-media/asset-types/models/importing/importing-model-files), uyğun paketlə [glTFast](https://docs.unity3d.com/Packages/com.unity.cloud.gltfast@6.15/manual/ImportEditor.html) | Skelet növü, materialın URP ilə uyğunluğu, yenidən idxalda animasiya istinadları və əlavə paketin versiyası |
| Godot | [glTF 2.0 və GLB](https://docs.godotengine.org/en/4.8/tutorials/assets_pipeline/importing_3d_scenes/available_formats.html), alternativ FBX | Birbaşa .blend idxalı quraşdırılmış Blender-i çağırır. Komanda üçün eyni ixrac faylını paylaşmaq fərqli Blender versiyalarından yaranan riski azaldır. |

[Meshy-nin format siyahısı](https://help.meshy.ai/en/articles/9991884-what-3d-file-formats-does-meshy-support-full-export-list) GLB və FBX daxil olmaqla bir neçə çıxış verir. [Skelet yaratma sənədi](https://docs.meshy.ai/en/api/rigging) həm insana, həm də dördayaqlı heyvana dəstək göstərir. Bu, konkret atın yerişlərinin, Qarabağ atına uyğun anatomiyanın və süvarinin oturuşunun avtomatik hazır olması demək deyil. At və insan ayrıca ixrac edilib birgə yoxlanmalıdır.

### İlk modelin qəbul meyarları

1. **Mənşə və hüquq.** Müəllif, mənbə keçidi, yaradılma tarixi, istifadə edilən plan, lisenziya, dəyişiklik və paylaşma icazəsi qeyd olunur. Tarixi bərpa ilə sənədli təsvir ayrılır.
2. **Miqyas.** Dəstlər arasında müqayisə üçün Blender-də bir metrlik yoxlama obyekti təklif edirəm. Ayaq, dırnaq, yəhər, darvazanın altı və yer səviyyəsi eyni səhnədə yoxlanır. Mühərrikin daxili vahidinə çevrilmə yalnız bir dəfə tətbiq olunur.
3. **Animasiya.** Çiyin, dirsək, bilək, diz, boyun və dırnaq ətrafındakı əyilmələr, qılınc tutacağı, qalxan, yay, cilov və üzəngi təmasları yavaş hərəkətdə yoxlanır.
4. **Görünüş və fizika.** Daş tağın görünən boşluğundan ox, piyada və at ayrıca keçirilir. Qılıncın toxunduğu daş ilə görünən sərhəd uyğun gəlməlidir.
5. **Yük.** Üçbucaqlarla yanaşı sümük sayı, hər nöqtəyə təsir edən sümüklər, material sayı, tekstura yaddaşı, kölgə və eyni modelin çox nüsxədə çəkilmə xərci müqayisə edilir.
6. **Təkrar idxal.** Fayl yenilənəndə əlin silaha bağlanması, animasiya adları, material əlaqələri və variantların ölçüsü qorunmalıdır. Önizləmə yalnız konsepti təsdiqləyir.

### Hazır material ekosistemi

Unreal üçün **Fab** məkan parçaları, materiallar və animasiya nümunələri baxımından əlverişlidir. **Unity Asset Store** modul alətlər və hazır idarəetmə sistemləri təklif edir. Eyni layihədə bir neçə paketin kameranı, girişi və personaj hərəkətini paralel idarə etməsi ciddi inteqrasiya xərci yarada bilər. [Godot Asset Store](https://docs.godotengine.org/en/4.8/community/asset_store/what_is_asset_store.html) redaktor daxilindən də açılır və 4.8 sənədində beta kimi göstərilir. Godot üçün tələb olunan at, silah və animasiya dəstinin uyğunluğu ayrıca yoxlanmalıdır. Konkret paket alınmayıb və heç bir mağazada layihəyə tam uyğun Azərbaycan ordusu dəsti təsdiq edilməyib.

İlk satınalma qərarını eyni kiçik siyahı ilə qiymətləndirmək məqsədəuyğundur. Paketə yerişdən çapmaya keçid, süvarinin uyğun hərəkəti, sağ və sol hücum, blok, yaralanma və aşağı detallı variantlar daxildirmi? Bunları başqa skeletə köçürmək və kommersiya oyununda istifadə etmək hüququ varmı? Azərbaycan geyimi və memarlığının dövrə uyğunluğunu AI & History yoxlamalıdır.

## 9. Lisenziya və gələcək kommersiya xərci

Aşağıdakı şərtlər öz PC oyununu hazırlayıb oyunçulara yayımlayan komanda üçündür. Məbləğlər ABŞ dolları ilədir. Vergi, mağaza komissiyası, xarici xidmətlər və regiona görə son satış qiyməti ayrıca hesablanır. Müqavilə və qiymət buraxılışdan, maliyyələşmədən və abunə yenilənməsindən əvvəl təkrar yoxlanmalıdır.

| Mühərrik | İlkin istifadə | Gəlir artanda |
|---|---|---|
| **Unreal** | Royalti tətbiq olunan bu tip oyun üzərində işə görə ayrıca redaktor yeri haqqı tələb edilmir. | Standart dərəcə 5%-dir. Məhsul üzrə ömürlük ilk 1 milyon dollar ümumi gəlir və müqavilədəki digər istisnalar çıxılır. |
| **Unity** | Personal uyğun istifadəçi üçün pulsuzdur. Son 12 aylıq müqavilə üzrə maliyyə göstəricisi 200 000 dolları aşmamalıdır. | Hədd aşılarsa uyğun ödənişli plana keçilir. Pro illik əvvəlcədən ödənişlə bir istifadəçi üçün 2310 dollardan başlayır. 25 milyon dollar və yuxarıda Enterprise tələb olunur. |
| **Godot** | MIT lisenziyası ilə mühərrik pulsuzdur. | Gəlirdən asılı mühərrik haqqı yoxdur. Müəllif hüququ, lisenziya və üçüncü tərəf bildirişləri saxlanır. |

**Unreal hesabı.** [Epic EULA və Royalty Addendum](https://www.unrealengine.com/eula/unreal) məhsula aid dünya üzrə ümumi gəliri əsas götürür. Mağaza komissiyasını avtomatik çıxmaq olmaz. Məhsulun rüblük ümumi gəliri 10 000 dollardan az olan rüblər və Epic Games Store satışları üçün ayrıca istisnalar var. “Launch Everywhere with Epic Release” eyni vaxtda və ya daha erkən buraxılış, məzmun, funksiyalar və marketinq üzrə uyğunluq tələbləri ödənəndə uyğun dövrdə 3,5% dərəcəsinə imkan verir. Gəlir gətirəcək yayım başlamazdan əvvəl Epic-ə buraxılış forması təqdim edilməlidir. [Epic lisenziya icmalı](https://www.unrealengine.com/license).

**Unity hesabı.** [Editor Software Terms](https://unity.com/legal/editor-terms-of-service/software) üzrə öz oyununu yaradan hüquqi şəxsdə ümumi gəlir və maliyyələşmə, fərdi istifadəçidə isə proqramdan istifadə ilə əlaqəli məbləğ nəzərə alınır. Müştəriyə xidmət göstəriləndə hesablama dəyişə bilər. Unity 6 üçün ayrıca quraşdırma haqqı, gəlir payı və runtime haqqı tətbiq edilmir. [İllik qiymət](https://unity.com/products) ilə [aylıq ödənişli illik plan](https://unity.com/products/unity-pro) fərqlənir. İkinci variantda göstərilən 210 dollar × 12 ay = 2520 dollar edir. Dörd çatın olması özü-özlüyündə dörd redaktor abunəsi demək deyil. Faktiki istifadəçilər və avtomatlaşdırma hüquqları nəzərə alınmalıdır.

**Godot hesabı.** [MIT lisenziyası](https://godotengine.org/license/) öz oyun kodunu ayrıca lisenziyalaşdırmağa imkan verir. Mühərrikin hüquq və lisenziya məlumatlarının, [üçüncü tərəf bildirişlərinin](https://docs.godotengine.org/en/stable/about/complying_with_licenses.html) paylanması təşkil edilməlidir. Öz alətlərimizin hazırlanmasına sərf olunan vaxt ayrıca istehsal xərcidir.

### Üç maliyyə ssenarisi

Fərz edək ki, öz oyununu hazırlayan studiyanın başqa maliyyəsi yoxdur, bütün gəlir ilk 12 ayda bir rübdə yaranır, adi üçüncü tərəf PC mağazasından gəlir və əlavə istisna tətbiq edilmir. Unity üçün hədd keçildikdən sonrakı bir tam illik Pro abunəsinin büdcəsi götürülüb. Unreal üçün göstərilən rəqəm həmin məhsulun bu gəlirinə görə standart royalti hesabıdır.

| Məhsulun ümumi gəliri | Unreal 5% | Unity, 1 / 4 faktiki Pro istifadəçisi | Godot |
|---:|---:|---:|---:|
| 100 000 dollar | 0 | Personal uyğun olarsa 0 / 0 | 0 |
| 300 000 dollar | 0 | 2310 / 9240 dollar | 0 |
| 1 500 000 dollar | 25 000 dollar | 2310 / 9240 dollar | 0 |

Son sətirdə Unreal hesabı 500 000 × 5%-dir. Bütün həmin məbləğ azaldılmış dərəcəyə uyğun gəlsə, 17 500 dollar alınardı. Unity-də eyni komandanın abunə xərci uyğun plan tələb olunan növbəti illərdə də davam edə bilər. Hələ satış gəliri olmayan studiyanın investisiya alması Unity həddinə təsir edə bilər.

### Açıq repoya nə qoymaq olar?

- [Fab Standard License](https://www.fab.com/eula) layihə üzərində işləyən əməkdaşlarla məhdud paylaşmaya imkan verir. Xam paketin açıq repoda ayrıca yayılması bu icazənin hüdudunu aşa bilər.
- [Unity Asset Store EULA](https://unity.com/legal/as-terms) materialların yenidən yayılmasına, bəzi əlavələrin hər istifadəçi üzrə lisenziyalaşmasına və materialların AI modellərinə giriş kimi verilməsinə məhdudiyyət qoyur. İcazəsiz mağaza fayllarını agentə ötürməmək lazımdır.
- [Meshy kommersiya qaydaları](https://help.meshy.ai/en/articles/16102098-can-i-use-meshy-assets-commercially) pulsuz planda yaradılan modellər üçün [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) göstərir. Müəllif istinadı, lisenziya keçidi və edilən dəyişikliklər qeyd olunmalıdır. Ödənişli planda yaradılan materialın şərtləri fərqlənir. İlkin istinad şəklinin hüququ ayrıca yoxlanmalıdır.
- Godot mühərrikinin MIT lisenziyası başqa müəllifin modelinə avtomatik şamil olunmur. Hər material öz şərtinə tabedir. [GitHub-da görünmə ilə açıq mənbə lisenziyası](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) da ayrı qərarlardır.

**Təklif.** Açıq repoda özümüzə aid paylaşılması təsdiqlənmiş kod, qayda sənədləri, ölçü məlumatları və sadə əvəzedici modellər saxlanılsın. Məhdud paketlər icazəli şəxslər üçün ayrıca qapalı saxlanma yerindən verilsin. Açıq nüsxə həmin paketlərsiz ən azı mexanika sınağını aça bilsin. Mühərrikin məhdud mənbə faylları, şəxsi açarlar və ödənişli xidmət məlumatları açıq tarixçəyə düşməsin.

## 10. Proqramlaşdırma agentləri və GitHub-da komanda işi

Oyunda sərkərdənin qərar verən süni intellekti ilə layihə fayllarını redaktə edən proqramlaşdırma agentləri fərqli sistemlərdir. İkincinin seçimi birincinin davranışını müəyyənləşdirmir.

| Mühərrik | Agentlə iş | GitHub-da əməkdaşlıq |
|---|---|---|
| Unreal | C++ məntiqini və [avtomatik sınaqları](https://dev.epicgames.com/documentation/en-us/unreal-engine/run-automation-tests-in-unreal-engine) nəzərdən keçirmək olur. [Unreal MCP](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor) agentlə redaktor arasında əlaqə yaradır, amma eksperimentaldır. | [.uasset və .umap](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-perforce-as-source-control-for-unreal-engine) ikili fayllardır. Paralel dəyişiklikləri sətir üzrə birləşdirmək çətindir. [One File Per Actor](https://dev.epicgames.com/documentation/en-us/unreal-engine/one-file-per-actor-in-unreal-engine) xəritədə ayrı obyektlərin müstəqil işlənməsini asanlaşdırır. Eyni Blueprint üçün yenə bir məsul redaktor seçilməlidir. |
| Unity | C# ilə döyüş qaydalarını redaktordan ayrı yoxlamaq olur. [Unity CLI](https://docs.unity.com/en-us/unity-cli/replace-mcp-server-unity-cli) əmrlərlə redaktora qoşulma üsuludur. [Unity Test Framework](https://docs.unity.com/en-us/engine/6000.7/manual/programming-environment/test-framework-introduction) redaktor və oyun rejimi sınaqlarını ayırır. | [Force Text](https://docs.unity.com/en-us/engine/6000.7/manual/unity-editor/editor-settings-reference/comp-manager-group/class-editor-manager) və [Smart Merge](https://docs.unity.com/en-us/engine/6000.7/manual/get-started/project-configuration/version-control/smart-merge) səhnə və hazır obyekt şablonlarının dəyişikliklərini birləşdirməyə kömək edir. [.meta](https://docs.unity.com/en-us/engine/6000.7/manual/assets-and-media/import-assets/asset-metadata) faylı aid olduğu resursla birlikdə daşınmalıdır. |
| Godot | GDScript, C# və [qrafik interfeyssiz iş rejimi](https://docs.godotengine.org/en/4.8/tutorials/editor/command_line_tutorial.html) agent və avtomatik sınaq üçün əlverişlidir. | [TSCN mətn formatı](https://docs.godotengine.org/en/4.8/engine_details/file_formats/tscn.html) dəyişikliklərin yoxlanmasını asanlaşdırır. [Versiya nəzarəti təlimatı](https://docs.godotengine.org/en/4.8/tutorials/best_practices/version_control_systems.html) .godot keşinin kənarda saxlanmasını və böyük fayllar üçün Git LFS-i izah edir. |

**Unity üzrə vacib şərt.** Agentin öz C# fayllarımızı nəzərdən keçirməsi ilə Unity redaktorunu və xidmətlərini birbaşa idarə etməsi ayrı işlərdir. [Unity Terms of Service](https://unity.com/legal/terms-of-service) avtomatlaşdırılmış giriş üçün Unity CLI və ya təyin edilmiş digər icazəli üsulları göstərir. [CLI təhlükəsizlik tövsiyəsinə](https://docs.unity.com/en-us/unity-cli/unity-cli-security) əsasən sınaq mühiti məhdud girişlə qurulmalıdır. Ayrıca Unity Build Server abunəsi [Editor Terms-in 2.5-ci bölməsinə](https://unity.com/legal/editor-terms-of-service/software) tabedir və Personal ilə istifadə edilə bilməz. İlk mərhələdə müstəqil qayda sınaqları ilə redaktor tələb edən sınaqları ayırmaq xərci və asılılığı azaldır.

### Açıq repoda təklif olunan iş bölgüsü

| Məsul | Verdiyi material | Birləşdirmədən əvvəl yoxlama |
|---|---|---|
| Game Developer | Qaydalar, idarəetmə, texniki uyğunlaşdırma, oynanıla bilən versiya | Əsgər dəyişmə, təmas, nəticə və təkrar başlanğıc |
| World & Graphics | Ölçülmüş mühit, skelet və animasiya, material hüquqları | Darvazadan keçid, cilov və üzəngi, silahın bağlanması, yaddaş |
| AI & History | Müşahidə qaydası, taktiki seçimlər, mənbə və qeyri-müəyyənlik | Rəqibin görmədiyi mövqedən xəbər tutması, dövrə uyğun heyət, bədii məlumatın işarələnməsi |
| Critic & QA | Versiyaya bağlı müstəqil sınaq qeydi | Eyni başlanğıc vəziyyəti, addımlar, müşahidə, sübut və düzəlişdən sonrakı nəticə |

Hər dəyişiklik ayrıca qısa budaqda hazırlanıb əsas budağa baxış üçün təqdim edilə bilər. Səhnənin hamısını bir faylda dəyişmək əvəzinə darvaza, işıq, başlanğıc mövqeləri və döyüş qaydalarını ayrı saxlamaq məqsədəuyğundur. Bir agentin bütün səhnəni yenidən saxlaması digərinin toxunmadığı faylları da dəyişə bilər. Birləşdirmə zamanı dəyişmiş fayllar siyahısı və səhnənin redaktorda həqiqətən açılması yoxlanmalıdır.

Unity seçilərsə `Assets`, onun `.meta` faylları, `Packages` daxilində paket siyahısı və kilid faylı, habelə `ProjectSettings` izlənməlidir. Yenidən yaranan `Library`, `Temp`, jurnal və şəxsi ayar qovluqları layihə mənbələrindən kənar saxlanmalıdır. Bu, gələcək üçün təklifdir. Hazırkı repoda belə quruluş yaradılmayıb.

**Böyük fayllar.** GitHub adi Git vasitəsilə [100 MiB-dan böyük faylları bloklayır](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github). Git LFS böyük faylı ayrıca saxlayıb Git tarixçəsində kiçik istinad saxlayır. [GitHub Free-də bir LFS faylı üzrə hədd 2 GB-dır](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage). [Pulsuz həcm nümunəsi](https://docs.github.com/en/billing/concepts/product-billing/git-lfs) 10 GiB saxlanma və ayda 10 GiB ötürmədir. Hesabın faktiki planı ayrıca yoxlanmalıdır. Məsələn, 1 GiB-lıq bir modelin altı fərqli tam versiyası təxminən 6 GiB saxlanma tələb edə bilər. LFS məxfilik vermir. Açıq repodakı LFS obyektləri də müvafiq paylaşma hüququ tələb edir.

## 11. Təklif olunan proqram arxitekturası

**Əsas prinsip.** Hər əsgərin daimi kimliyi var. Onun sağlamlığı, mövqeyi və sursatı həmin kimliyə bağlıdır. Kamera, 3D model və insanın həmin anda idarə etdiyi personaj dəyişə bilər. Bunlar əsgərin vəziyyətini yenidən yaratmamalıdır.

Unity seçilərsə, başlanğıcda eyni oyun daxilində məsuliyyətləri ayrılmış bir neçə C# modulu kifayətdir. Məqsəd sadə qaydaları qrafikasız sınaqdan keçirmək və səhnədə yalnız görüntü, fizika, səs və idarəetməyə aid əlaqələri saxlamaqdır. İlk versiyada ayrıca serverlər və bütün sistemi əhatə edən ECS keçidi təklif etmirəm.

| Hissə | Nəyə sahibdir? | Sərhəd və yoxlama |
|---|---|---|
| **Tarixi məlumat** | Hadisə, dövr, tərəflər, mənbələr, tarixi nəticə, bədii əlavələr | Oyunçunun qələbəsi tarixi nəticəni dəyişə bilməz. |
| **Ssenari və məkan** | Rejim, görünüş, məqsəd, qoşun tərkibi, yerləşmə və keçidlər | Tarixi və müasir variantların başlanğıc nöqtələri ayrı yoxlanır. |
| **Döyüş vəziyyəti** | Fərdi kimlik, bölük, yer, sağlamlıq, avadanlıq, ox, atla əlaqə və döyüş vaxtı | Hər məlumatın bir sahibi var. Modelin uzaqda gizlənməsi vəziyyəti silmir. |
| **İdarəetmə və səlahiyyət** | İnsan və ya kompüter idarəçisi, seçilmiş personaj, rol və icazəli əmrlər | Eyni əsgəri yalnız bir aktiv idarəçi yönəldir. Kamera hədəfi ayrıca dəyişə bilər. |
| **Əmr və taktika** | Əmrin mənbəyi, bölüyü, hədəfi, qüvvəyə minməsi, icrası və maneə səbəbi | Son əmrin sahibi bölükdür. Oxçuya keçid onu ləğv etmir. |
| **Müşahidə və AI** | Görülən düşmən, məlumatın vaxtı, əvvəlki müşahidələr, qərar və səbəbi | Rəqibə bütün döyüşün gizli koordinatları ötürülmür. |
| **Hərəkət və təmas** | Piyada, at, yol, maneə, silahın yolu, ox və qalxan təması | Mühərrik təmas dəlilini verir. Zərər və blok qərarı ortaq qaydadan çıxır. |
| **Məqsəd və nəticə** | Meydanda iştirak, fasiləsiz nəzarət, ümumi müddət, qalib, səbəb və bölgə | Ekran və nəticə eyni vaxt hesabından istifadə edir. Hər döyüşün nəticəsi yalnız bir dəfə tətbiq olunur. |
| **Görüntü və səs** | Kamera, animasiya, effektlər, Azərbaycan dilində mətn, səs və menyular | Bu hissə nəticəni göstərir. Gizli obyektə görə bayraq hesabı dayanmır. |
| **Yaddaş** | Fəth nəticəsi, xronoloji irəliləyiş, İmperiya münasibətləri və əsgər xatirələri | Rejimlər üzrə məlumat ayrılır. Yeni döyüş köhnə ox ehtiyatı və vaxtını götürmür. |
| **Ölçmə və təkrar yoxlama** | Versiya, ssenari, giriş əmrləri, qayda hadisələri, kadr vaxtı və yaddaş | QA eyni ssenarini aça və ilk fərqli nəticənin hansı anda yarandığını görə bilir. |

### Bir əmrin başdan sona işləməsi

1. Atlı sərkərdə piyadalara keçidi saxlamaq əmri verir. İdarəetmə hissəsi səlahiyyəti və bölüyü yoxlayır. Bölük əmrin hədəfini və vəziyyətini saxlayır.
2. Naviqasiya keçidi yoxlayır. Piyadalar sıranı daraldır. Yol tam bağlıdırsa oyunçu əmrin niyə icra edilmədiyini görür.
3. Oyunçu mövcud oxçuya keçir. Kamera və idarəçi dəyişir. Sərkərdənin atı və sağlamlığı özündə qalır. Piyadaların əmri və rəqibin müşahidəsi davam edir.
4. Oxçu 8 oxdan birini buraxır. Ox ehtiyatı 7 olur. Oxun yolda qalxana, divara və ya rəqibə dəyməsi ayrıca qeydə alınır. Sonradan eyni oxçuya qayıtdıqda arada dəyişiklik olmayıbsa 7 ox qalır.
5. Oyunun daxili vaxtı ilə meydanın vəziyyəti yoxlanır. Qalib müəyyən edildikdə nəticə həmin döyüşün unikal qeydinə bağlanır. Nəticə ekranının yenidən açılması ikinci mükafat yaratmır.

Döyüş qaydaları üçün sabit vaxt addımı təklif edirəm. Görüntü kadrlarının sayı dəyişsə də, vaxtölçən real döyüş müddətinə uyğun irəliləməlidir. Eyni anda baş verən hadisələrin ardıcıllığı sənədləşdirilməlidir. Eyni başlanğıc və əmrlər müxtəlif kompüterlərdə bütün fiziki təmasların tam eyniliyinə zəmanət vermir. Buna görə QA üçün vacib hadisələri və aralıq vəziyyətləri də qeyd etmək faydalıdır.

### Rejimlər və oyun tarixi

**Fəthdə** bölgə uğrunda qarşılaşma aparılır. Təkrar döyüşə şəxsi bacarıq bonusları daşınmır. **İmperiyada** bölgələr, münasibətlər və şəxsi xatirələr gələcək yürüşlərə təsir edə bilər. **Xronoloji fəsildə** oyunçu tarixdəki məğlub tərəflə qalib gəlsə belə növbəti tarixi hadisə öz başlanğıc şərtlərini saxlayır. **Ayrıca hadisə seçimi** həmin hadisənin səbəbini və məqsədini əvvəlki fəsillərsiz göstərməlidir.

Zaman xəttinin yuxarı həddi 1995-ci ildir. Son kampaniya Birinci Qarabağ müharibəsidir. Qılınc, yay və at hər döyüşçü üçün məcburi avadanlıq kimi qurulmamalıdır. 20 Yanvar kimi şahid hekayələri üçün ayrıca məqsəd və hadisə ardıcıllığı nəzərdə tutulmalıdır. Bədii “Qala qapısı” ssenarisinə tarixi qalib yazılmır.

## 12. Ölçmə və qəbul planı

Bu bölmə gələcək sınaq protokoludur. Hələ nəticə yoxdur. Bir mühərrikdə boş səhnənin, digərində isə bütün effektlər açıq döyüşün FPS göstəricisini müqayisə etmək yanıltıcı olar.

### Ədalətli müqayisə

1. **Eyni material.** Bir darvaza, dar keçid, geniş yol, bayraq meydanı, eyni insan və at modelləri, eyni animasiya klipləri və kamera marşrutu. Hər mühərrikdə görünən detal, aktiv kölgə məsafəsi, işıq və toz sıxlığı qeyd edilsin. Sadəcə “orta keyfiyyət” adlarının üst-üstə düşməsi kifayət etmir.
2. **Eyni cihaz.** Prosessor, videokartın güc rejimi, sürücü, RAM, boş disk, Windows versiyası, adapterlə işləmə, temperatur və fon proqramları qeyd edilsin. Eyni səhnənin qızmış noutbukda təkrarı ayrıca göstərilsin.
3. **Eyni görünüş.** Təklif olunan əsas müqayisə 1920 × 1080, daxili ölçü 100%, şaquli sinxronlaşma, dinamik ölçü və süni kadr yaratma söndürülmüş vəziyyətdir. 1600 × 900 ayrıca diaqnostik variantdır. Ekran uyğun gəlməsə, əlçatan ortaq ölçü seçilib qeyd olunsun.
4. **İki fərqli ölçmə.** Redaktorun açılışı, model idxalı və dəyişiklikdən sonra oynamağa qədər vaxt komanda məhsuldarlığına aiddir. Oyunun axıcılığı ayrıca yığılmış PC versiyasında, eyni sazlamalarla ölçülməlidir. Dərin profil toplamanın əlavə yükü ayrıca qeyd edilsin.
5. **Təkrar.** Soyuq açılış ayrıca qeydə alınsın. Sonra bir isinmə dövründən sonra eyni 90 saniyəlik marşrut ən az üç dəfə təkrarlansın. 6 dəqiqəlik döyüş və təkrar başlanğıc yaddaşın tədricən artmasını və istilik təsirini üzə çıxarmaq üçün ayrıca sınaqdır.
6. **İki müqayisə mərhələsi.** Əvvəl eyni material və bənzər keyfiyyətlə baza xərcini ölçmək, sonra hər mühərrikə eyni optimallaşdırma vaxtı ayırmaq lazımdır. Hər qənaətin görüntüyə və oyun qaydasına təsiri göstərilsin. Üç tam oyun prototipi hazırlamaq tələb olunmur.

### Sınaq ardıcıllığı

| Yoxlama | Nəyi ayırırıq? | Qəbul üçün dəlil |
|---|---|---|
| Boş küçə → 1 piyada → atlı sərkərdə | Mühit, skelet və kamera xərci | Eyni kamera marşrutu üzrə ölçmə və müqayisəli görüntü |
| Birəbir istiqamətli döyüş | Blok, hazırlıq, divar, pillə və eyni hədəfə təkrar təmas | Bir hücumun nəticəsi həm hərəkətdən, həm hadisə qeydindən anlaşılır |
| Atla geniş yoldan dar qapıya | Sürüşmə, dönmə, tağ, kamera və görünməyən fiziki sərhəd | Sərkərdə yəhərdə qalır, kamera maneəni keçirib divarın içində ilişmir |
| 24 + 24 və idarəetmə keçidi | Şəxsi yaddaş və bölük davamlılığı | 48 fərdi kimlik qalır, bir ox sərf olunur, sərkərdə yeni mövqeyində tapılır |
| Eyni heyət, kamera uzaqda | Görünüşlə simulyasiyanın əlaqəsi | Ekrandan kənarda əmrlər, xəsarət və meydan nəzarəti davam edir |
| 50, 100, 500, 1000 və yuxarı | Animasiya, yol, sıxlıq, toqquşma, görüntü | Hər pillədə ümumi say, görünən say, tam təmasda olanlar və aktiv atlar ayrı yazılır |
| Döyüşün sonu və yenidən başlama | Köhnə nəticə, əmr, kamera, sursat və yaddaş qalığı | Bölgə bir dəfə yenilənir, yeni döyüş başlanğıc vəziyyətindən açılır |
| Azərbaycan dili və əlçatanlıq | Şrift, subtitr, əmr menyusu və zəif qan effekti | Əə, Ğğ, Iı, İi, Öö, Şş, Üü, Çç tam göstərilir. Menyu zamanı təsadüfi hücum yaranmır. |

### “Qala qapısı” seçilərsə, vaxt qaydasının yoxlanması

| Hadisə | Təklif edilmiş qaydaya görə gözlənilən nəticə |
|---|---|
| 100-cü saniyədə A təkdir, 129-da B içəri girir | A-nın 29 saniyəsi itir. Ekran və daxili sayğac birlikdə sıfırlanır. |
| 129–135 aralığında hər iki tərəf meydandadır | Heç bir tərəfin fasiləsiz tək nəzarəti artmır. |
| 135-də B çıxır, A tək qalır | Başqa dəyişiklik yoxdursa yeni 30 saniyə 165-də tamamlanır. |
| Bir tərəf tam 30 saniyə sahəni tək saxlayır | Qələbə bir dəfə qeydə alınır və xəritədə bir bölgə yenilənir. |
| 360 saniyədə heç kim şərti ödəməyib | Əvvəlki sahib və rəng saxlanır. Bölgə avtomatik neytrallaşmır. |

**Açıq sərhəd halları.** Tam boş meydan, yaralılar, sahibsiz at, tək oxçu, sərhədi ölçən nöqtə, sərkərdənin yıxılması, bütün qoşunun sıradan çıxması, fasilə və seçim menyusunda vaxt hələ müəyyən edilməyib. Xüsusilə 330-cu saniyədə başlayan tək nəzarət düz 360-da tamamlanarsa, qələbə ilə vaxtın bitməsinin üstünlük sırası əvvəlcədən razılaşdırılmalıdır. Bu hal üçün hələ “düzgün cavab” elan edilmir.

### Hansı göstəriciləri toplayacağıq?

- **Kadr müddəti** üçün median, 95-ci və 99-cu persentil, həmçinin ən uzun ləngimələr. Məsələn, 99-cu persentil kadrların 99%-nin həmin vaxtda və ya daha tez hazırlandığı həddi göstərir. Orta FPS qısa donmaları gizlədə bilər.
- **Prosessor** üzrə əsas iş, animasiya, fizika, yol sorğuları, süni intellekt və yaddaş təmizləməsinə sərf olunan vaxt. Yol gözləyən bölüklər, növbə uzunluğu və qapıdan keçənlərin sayı da yazılmalıdır.
- **Videokart** üzrə kadr vaxtı, kölgə, materiallar, şəffaflıq, ayrılmış və istifadə olunan videoyaddaş. Sistem RAM-ı və yaddaşın təkrar döyüşlərdə artması ayrıca qeyd olunmalıdır.
- **İdarəetmə** üzrə əmrin daxil olmasından təsdiqinə qədər vaxt və kamera keçidində sıçrayışlar. Proqramın daxili gecikməsini düymədən ekrana tam fiziki gecikmə kimi təqdim etmək olmaz.
- **İş sürəti** üzrə redaktorun açılış müddəti, dəyişiklikdən sonra səhnəyə qayıdış və bir modelin təkrar idxal vaxtı. Kiçik komanda üçün bu müddət gündəlik inkişaf xərcinə çevrilir.

Alətlər [Unreal Insights](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-insights-in-unreal-engine), [Unity Profiler](https://docs.unity.com/en-us/engine/6000.7/manual/analysis/profiler/profiling-applications/profiling-target-device) və [Godot Profiler](https://docs.godotengine.org/en/4.8/tutorials/scripting/debug/the_profiler.html) ola bilər. Hər alətin göstərdiyi vaxt və yaddaş eyni anlayışı ölçməyə bilər. Müqayisə üçün cihaz səviyyəsində ortaq ölçmə də saxlanmalıdır.

**Əvvəlcədən razılaşdırıla bilən meyar.** 60 FPS hədəfi seçilsə bir kadr üçün təxminən 16,67 ms, 30 FPS seçilsə 33,33 ms vaxt var. Bunlar 1000-in hədəf FPS-ə bölünməsidir. Victus üçün nəticə və ya təsdiqlənmiş tələb deyil. Məsələn, 60 FPS sınaq hədəfi seçilsə, əvvəlcədən müəyyən edilmiş marşrutda kadrların ən azı 95%-nin 16,67 ms daxilində qalması ayrıca qəbul meyarı ola bilər. Nadir donmaların ölçüsü və oyun qaydalarının düzgünlüyü ayrıca yoxlanmalıdır.

### Problem çıxanda qərar ardıcıllığı

| Müşahidə | İlk yoxlama | Qorunmalı xüsusiyyət |
|---|---|---|
| Görüntü ölçüsü aşağı salınanda böyük fərq yaranır | Videokart vaxtı, kölgələr, şəffaf effektlər və ekran buferləri | Silahın istiqaməti və tərəflərin seçilməsi |
| Yeni küçəyə dönərkən kəskin donma olur | Tekstura yüklənməsi, disk, materialın ilk hazırlanması, VRAM təzyiqi | Hazır olan səhnədə əsgərin mövqeyi |
| Dar qapıda sıxlıq artanda ləngiyir | Marşrutların eyni anda yenilənməsi, yaxın qonşular və fizika | Düzülüş, növbə və əmrin icra nəticəsi |
| Kamera uzaqlaşanda sürət yaxşılaşır, əmr dayanır | Görünməyən modelin yenilənməsi ilə qaydanın səhv bağlanması | Bayraq, sursat, zərər və bölük yaddaşı |
| Oxçuya keçiddə sıçrayış və ya gözləmə yaranır | Modelin ilk aktivləşməsi, kamera istiqaməti və eyni anda iki idarəçi | Mövcud personajın kimliyi və fasiləsiz döyüş |

## 13. Yekun seçim

**Bu gün qərar verməli olsaq, Unity 6.7 LTS + URP + C# seçərdim.** At və insan üçün ayrı skeletlər, istiqamətli hücumlar üçün bədən qatları, əlçatan naviqasiya və sonradan yalnız ağır hesabları paralelləşdirmək imkanı ilk döyüşə uyğun gəlir. Açıq GitHub reposunda qaydaları mətn kimi yoxlamaq və sınaqları səhnədən ayırmaq da komandanın xeyrinədir.

**Seçimin əsas bədəli** böyük məkanların hissə-hissə yüklənməsini və kütləvi animasiya keçidlərini özümüzün təşkil etməyimizdir. Başlanğıcda realistik görüntü üçün material, işıq və animasiya üzərində məqsədli iş lazım olacaq. Maliyyə həddi keçilərsə, hələ gəlir az olsa belə abunə büdcəsi tələb oluna bilər.

| Hansı yeni dəlil qərarı dəyişər? | Nəticə |
|---|---|
| Eyni 48 nəfərlik səhnədə UE 5.9 Victus-da razılaşdırılan kadr müddətinə, yaddaşa və redaktor rahatlığına çatır. Atlı döyüş və kamera açıq üstünlük göstərir. | **Unreal Engine 5.9** üstün seçimə çevrilə bilər. |
| Mühərrikin bütün mənbələrinə sərbəst çıxış və gələcək lisenziya xərcinin sıfır olması əsas tələblərə çevrilir. Komanda əlavə 3D və ordu alətlərini hazırlamağa hazırdır. | **Godot 4.8** yenidən əsas namizəd kimi qiymətləndirilər. |
| Unity-də 48 nəfərlik sınaq düzgündür, ancaq 500-də dar keçid ləngiyir. | Əvvəl marşrut, toqquşma və animasiya ölçülür. Həmin yükün səbəbi müəyyən edilmədən mühərrik dəyişikliyi əsaslandırılmır. |

**İlk təsdiq üçün təklifim** mühərrik namizədi kimi Unity 6.7 LTS və URP-ni, texniki müqayisə səhnəsi kimi bədii “Qala qapısı”nı qəbul etməkdir. Ən kiçik mənalı sınaqda sərkərdə atla darvazaya yaxınlaşır, piyadaya əmr verir, oxçuya keçir, bir ox atır və sərkərdəyə qayıdır. Bu keçiddə əmrin, ox ehtiyatının və döyüş vaxtının qorunması ilk texniki qərarı əsaslandıracaq. Tam 24 + 24 qarşılaşması və daha ağır sınaqlar bundan sonra gəlir.

Bu hesabatla araşdırma mərhələsi tamamlanır. Tövsiyənin icrası və repoda dəyişiklik növbəti göstərişə saxlanılır.
