# Qala qapısı · M1 döyüşündə at və süvari

Godot 4.8 Stable ilə [project.godot](../project.godot) layihəsini açın. **F5** əsas [döyüş səhnəsini](../main.tscn) işə salır. **Enter** ilə döyüşə başlayın və **F** basın. Qarovulçu ilə üzbəüz gələndə sol düymə ilə qılınc zərbəsi endirin, sağ düymə ilə müdafiə olun. [Tam idarəetmə cədvəli](../README.md).

![M2 · K4 və şəhər, eyni kameradan əvvəl və sonra](proof/passage.jpg)

[Bakı girişinin mərhələləri və təkrar yoxlama](../../../docs/m1/baki/WORLD.md) · [M1 kadrı](proof/preview.jpg)

## Modellər

| GLB | Üçbucaq | Blender mənbəyi | Funksiya |
|---|---:|---|---|
| [horse.glb](../assets/horse.glb) | 80 338 | [horse.blend](../assets/source/horse.blend) | 28 sümük, 5 klip. Yəhər, cilov, örtük, nallar və hərəkətli quyruq |
| [rider.glb](../assets/rider.glb) | 82 245 | [rider.blend](../assets/source/rider.blend) | 26 sümük, 13 klip. Zireh, dəbilqə, geyim, qılınc, qalxan, yay və üzəngi |
| [enemy.glb](../assets/enemy.glb) | 81 737 | [enemy.blend](../assets/source/enemy.blend) | Qırmızı geyimli qarovulçu. Eyni skelet və hərəkət dəsti. Döyüşdə piyadadır |
| [gate.glb](../assets/gate.glb) | 46 944 | [gate.blend](../assets/source/gate.blend) | Tək keçidli oxvari tağ, iki bürc, radial daşlar, dəmir bərkidicilər, darvaza və fənərlər |
| [mahalla.glb](../assets/mahalla.glb) | 34 806 | [mahalla.blend](../assets/source/mahalla.blend) | Yeddi həcm qrupu, örtülü ticarət yeri, pilləli damlar, eyvan, günbəz və minarə. Oyun sərhədindən kənardadır |
| [landscape.glb](../assets/landscape.glb) | 92 604 | [landscape.blend](../assets/source/landscape.blend) | Yol, çınqıl, yamaclar, söyüd, kol və çöl bitkiləri |

Blender-də +Z yuxarı, +Y irəlidir. glTF 2.0 ixracından sonra +Y yuxarı, −Z irəli, +X sağdır. İkinci dəfə çevirməyin. GLB-lərdə xarici şəkil asılılığı yoxdur. `assets/source/.gdignore` mənbə fayllarının mühərrikə yenidən idxalına mane olur.

Bir vahid bir metrdir. Blender mənbələri 4.3.2-də hazırlanıb. Godot GL Compatibility, 2× MSAA və 2048 piksel istiqamətli kölgə xəritəsi istifadə edir. İdxal zamanı mühərrik səthlər üçün LOD hesablayır.

## Hərəkət və fizika

[Animasiya kodu](../game/costume.gd) hər fizika addımında döyüşün verdiyi sürət, silah, zərbə, yay və qalxan vəziyyətlərini oxuyur. Atın və insanın skeletləri ayrıdır. Oturacağın başlanğıcı (0, 1.60, 0) m-dir. Atın `Back` sümüyünün dəyişməsi süvariyə ötürülür. Minmə klipi 0,7 saniyədir. Düşəndə həmin klip tərsinə oynayır. Hərəkətin başlanğıc və son nöqtələri keçilə bilən yerə görə seçilir.

[Turn](turn.gd) nallar yerə basanda üfüqi koordinatları saxlayır, dönəndə ayaqları diaqonal cütlərlə qaldırır. [Trail](trail.gd) addım fazasına görə toz çıxarır. Minilmiş və boş at eyni GLB-dən yaradılır. Eyni anda yalnız biri görünür. Boş atın cilovu aşağı düşür. Qılınc və müdafiə zamanı cilov sol əli izləyir. Yay çəkiləndə cilov yəhərə söykənir.

[courtyard.tscn](courtyard.tscn) düz döşəmə, 3,2 metrlik keçid və tağın formasını izləyən toqquşma səthləri verir. Kamera, işıq və zərər hesabı oyuna məxsusdur. Daş, torpaq və bitki örtüyündə yerli rəng fərqləri, relyef və səth kobudluğu nəzərə alınıb.

## Çəkilişi təkrarlamaq

Layihə qovluğunda əvvəlcə `godot --headless --path . --import` işlədin. Qrafik ekran olan kompüterdə çıxış üçün boş qovluq seçin.

```sh
godot --path . --fixed-fps 24 --resolution 1920x1080 --script tests/capture_battle.gd -- poses /tmp/m1-images
godot --path . --fixed-fps 24 --resolution 1280x720 --script tests/capture_battle.gd -- video /tmp/m1-video
ffmpeg -framerate 24 -i /tmp/m1-video/%04d.jpg -frames:v 360 -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart M1_Doyus_15s.mp4
```

Skript əsas səhnəyə düymə və siçan hadisələri göndərir. Kamera oyunun öz kamerasıdır. Can, zərər, rəqibin qərarları və nəticə oyunda hesablanır. 24 kadr/s çəkiliş vaxtıdır. RTX 3050 Ti üzərində FPS ölçülməyib.

## Əlavə baxış

[mounted_review.tscn](mounted_review.tscn) modelin ilkin miqyasda, təbii relyefdə yoxlanması üçündür. Bu səhnəni **F6** ilə açın. Aşağıdakı düymələr yalnız həmin baxışa aiddir.

| İdarəetmə | Nəticə |
|---|---|
| F | Eyni 15 saniyəlik gedişi yenidən başlat |
| 1 / 2 / 3 / 4 | Süvari / arxa kamera / portret / qala panoramı |
| R, sonra 2 | Süvarini başlanğıca qaytar və qapıya yönəlt |
| W, A və D | Addımla irəli get, sola və sağa dön |
| Siçanın sağ düyməsini çək, təkəri fırlat | Süvarinin ətrafına bax, məsafəni dəyiş |
| Space, R, Esc | Fasilə, sıfırlama, baxışdan çıxış |

[Mənbələr](../assets/ASSET_LICENSES.md) · [Döyüşə inteqrasiya](../../../docs/m1/INTEGRATION.md) · [Sınaqlar](../../../docs/m1/WORLD_QA.md)
