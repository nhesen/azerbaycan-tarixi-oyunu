# Qala qapısı · M1 oyun resursları

Yollar `prototype/m1/` kökündəndir. Game üçün əsas mənbə `m1-game@d3850f98`, World üçün `m1-world@ed54ec75`-dir. Layihə üçün hazırlanmış orijinal işi sahibinin göstərişi ilə bu açıq repoda və oyun paketində paylaşırıq. Bu qeyd həmin işə ayrıca açıq lisenziya vermir. Aşağıdakı kənar mənbələrin şərtləri öz materiallarına aiddir.

| Fayl | Müəllif və mənbə | Dəyişiklik, açıq yayım və paket |
| --- | --- | --- |
| `game/rig.gd`, `game/rig_mesh.gd`, `game/costume.gd` | M1 Game Developer | Ehtiyat piyada, süvari, at, avadanlıq, oynaq torları və poza kodu layihənin orijinal işidir. Yeriş və qalxan üçün aşağıdakı hərəkət məlumatları ayrıca göstərilib. |
| `game/rig_motion.gd` | Quaternius, [Universal Animation Library 1](https://quaternius.com/packs/universalanimationlibrary.html) Standard və [Universal Animation Library 2](https://quaternius.com/packs/universalanimationlibrary2.html) Standard | Birinci paketdən `Walk_Loop`, `Sprint_Loop`, ikincidən `Shield_OneShot`, `Idle_Shield_Loop`. Oynaq trayektoriyaları seçilib, Y ətrafında 180° çevrilib və yerli koordinatlara uyğunlaşdırılıb. Maneken daxil edilməyib. Giriş məlumatları [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), açıq və kommersiya yayımı mümkündür. Quaternius bildirişi könüllü saxlanılır. |
| `game/gate_rosette.glb`, `game/courtyard.gd`, `game/masonry.gdshader`, `game/cloth.gdshader` | M1 Game Developer | Blender 4.3.2-də hazırlanmış bürünc medalyon, ehtiyat meydan, daş, yol və parça materialları orijinal işdir. Medalyon kənar şəkil yükləmir. |
| `gate.svg`, `game/hud.gd` | M1 Game Developer | Qala nişanı və interfeys layihə üçün hazırlanıb. Şriftlərə aşağıdakı şərtlər aiddir. |
| `ui/NotoSans-Regular.ttf`, `ui/NotoSerif-Bold.ttf`, [ui/OFL.txt](../ui/OFL.txt) | [Noto](https://github.com/googlei18n/noto-fonts), Google LLC, hər iki şrift 2.004. Şrift metadatasında istehsalçı Monotype Imaging Inc. | Oyuna uyğun məhdud simvol dəsti, hər faylda 113 Unicode kodu. SIL Open Font License 1.1 açıq yayımı və oyuna əlavə etməyi mümkün edir. Müəllif hüququ və OFL mətni birlikdə saxlanmalıdır. Şrifti ayrıca satmaq olmaz. Dəyişdirilmiş şrift də OFL altında qalır. |
| `assets/armor.glb` | M1 World və PM, [assets/source/rider.blend](../assets/source/rider.blend) əsasında [tools/m1/split_armor.py](../../../tools/m1/split_armor.py) ilə Blender 4.3-də hazırlanıb | Geyim və qol hissələri səkkiz tora ayrılıb. Mənbə UV-ləri saxlanılıb, ayrıca şəkil daxil edilməyib. Materiallar `assets/rider.glb` mənbəyindən götürülür. Layihənin yayım qaydası və [World qeydi](../assets/ASSET_LICENSES.md) qüvvədədir. |
| `assets/{rider,horse,gate,landscape}.glb`, `assets/source/*.blend`, `assets/sky.hdr`, `world/` | M1 World & Graphics, MakeHuman və Poly Haven. [Müəlliflər və dəyişikliklər](../assets/ASSET_LICENSES.md), [səthlər və SHA-256](../assets/texture_manifest.json) | Orijinal model və səhnələr layihəyə aiddir. Siyahıdakı MakeHuman üz məlumatı, Poly Haven səthləri və HDRI CC0 1.0 ilə dəyişdirilib paylaşıla bilər. Orijinal CC0 materiallarının hər birinin adını World qeydi saxlayır. |
| Godot 4.8 stable icra faylı və ona daxil edilən kitabxanalar | [Godot Engine contributors](https://godotengine.org/license/), müvafiq üçüncü tərəflər | Mühərrik MIT lisenziyası ilə yayılır. İxrac versiyasına uyğun müəllif, lisenziya və üçüncü tərəf bildirişlərini paketdə saxlayın. |

## Windows paketi

`Notices/` daxilində Godot-MIT.txt, Godot-ThirdParty.txt, Noto-OFL.txt (tam `ui/OFL.txt`), Quaternius-CC0.txt, World_ASSET_LICENSES.md və bu sənədin Game_ASSET_LICENSES.md adlı surətini saxlayın. Şriftlərin daxili qeydi “Copyright 2015 Google LLC. All Rights Reserved.” mətnidir. Mənbə, lisenziya və dəyişiklik qeydlərini yeni resurs əlavə edildikcə yeniləyin.

[İlkin Game qeydləri](../../../docs/m1/INTEGRATION.md) · [M1-QA-014](../../../docs/m1/qa/R02/README.md)
