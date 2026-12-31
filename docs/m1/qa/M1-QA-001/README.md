# M1-QA-001 · P2 · İlk animasiya kadrındakı sapma yoxlamadan keçir

**Açıq** · Məsul rol PM / inteqrasiya · P01 · [m1-integration@298aa959](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/298aa959d827f10cf68e9dafa2064e2f2706c129/tools/m1/check_pipeline.py#L49-L75)  
**Mühit** · Linux, Blender 4.3.2, Godot 4.8.stable.official.6b1d9928d, başsız idxal. Tam SHA `298aa959d827f10cf68e9dafa2064e2f2706c129`.

**Təsir.** Alət 10 sm qalxmanı təsdiqləsə də, səhv ilk açar kadrı olan nümunədə Godot-un ölçdüyü qalxma 4,84 sm-dir. Statik poza ilə klipin başlanğıcı fərqlənəndə sıçrayış gözdən qaça bilər. P2 seçdim, çünki səhv diaqnostik nümunədədir. Hazır oyunda süvarinin sıçradığına dair sübut yoxdur.

## Təkrar

1. İnteqrasiya qolunun göstərilən SHA-sını və QA qolunu ayrı qovluqlarda aç. İnteqrasiya kökündən `python tools/m1/check_pipeline.py` işə sal. Dəyişilməmiş nümunə uğurla bitir.
2. QA qovluğunun adını `m1-qa` götürdükdə inteqrasiya kökündən aşağıdakı əmri işlət. [Reqressiya sınağı](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/tests/qa_probe_start.py) təhvilin öz ixrac kodunu çağırır və yalnız müvəqqəti GLB-də `Saddle` animasiyasının ilk Y qiymətini 1,50 m-dən 1,55 m-ə dəyişir. Statik poza, vaxtlar, orta və son açarlar saxlanır.

```sh
python ../m1-qa/prototype/m1/tests/qa_probe_start.py tools/m1/check_pipeline.py
```

3. **Gözlənilən** · Alət 1 mm həddini aşan 50 mm fərqi rədd etməlidir. **Faktiki** · Orijinal alət `M1_PROBE_OK` verir. QA sınağı bunu tutub kod 1 ilə bitir. Eyni nasazlıq ayrıca birbaşa GLB dəyişməsi və QA skripti ilə müşahidə olundu.
4. Müstəqil diaqnostikada eyni GLB üçün animasiyadan əvvəl 1,500 m, 0 saniyədə 1,550 m, 0,5 saniyədə 1,598426 m, 1 saniyədə 1,500 m ölçüldü. Buna görə başlanğıcdan ortaya fərq 0,048426 m-dir.

![Diaqnostika jurnalının ekran görüntüsü](probe.png)

[Godot jurnalı](probe.txt) · Bu, mətn pəncərəsində açılmış jurnalın ekran görüntüsüdür. Oyun və ya Blender kadrı yoxdur.

## Səbəb, düzəliş və bağlanma

54-cü sətir statik vəziyyəti yoxlayır. 68–72-ci sətirlərdə klipin ilk ölçməsi 0,5 saniyəyə düşür. `player.play(clip)` çağırışından dərhal sonra, orta nöqtəyə keçməzdən əvvəl əlavə et.

```gdscript
player.seek(0.0, true)
check_position(saddle, Vector3.UP * 1.5)
```

**Müvəqqəti düzəliş sınağı** · Ayrı yerli nüsxədə normal nümunə kod 0 ilə keçdi. Nasaz nümunə 1,50 əvəzinə 1,55 m səbəbi ilə rədd edildi və QA sınağı kod 0 ilə bitdi. İnteqrasiya qoluna düzəliş yazılmayıb.

**Qəbul şərti** · Yeni inteqrasiya SHA-sında normal nümunə keçsin, 5 sm dəyişdirilmiş ilk kadr məhz mövqe xətasına görə rədd edilsin, `M1_PROBE_OK` çap edilməsin. Tərs ox, yanlış müddət və azaldılmış qalxma da rədd edilməlidir. QA skriptində kod 2 və ya asılılıq xətası uğur sayılmır.

## Eyni təhvil üzrə digər P01 sübutları

Hər dəyişiklik ayrıca müvəqqəti nüsxədə edilib. Əsas nüsxə təmiz qalıb.

| Variant | Tək dəyişiklik | Alətin faktiki nəticəsi |
|---|---|---|
| Orijinal | 24 kadr/s, 0–24 | 0, keçdi |
| İrəli ox | Blender-də Front Y qiyməti +2 əvəzinə −2 | 1, Godot Z −2 əvəzinə +2, düzgün rədd |
| Qalxma | Hər iki istiqamətdə 0,10 əvəzinə 0,05 m | 1, orta Y 1,549213 m, düzgün rədd |
| Müddət | 24 əvəzinə 20 kadr/s | 1, 1,20000005 s, düzgün rədd |
| Başlanğıc sürüşməsi | 24 kadr/s, 1–25 və açarlar 1, 13, 25 | 1, 1,04166663 s, düzgün rədd |
| İlk açar | Yalnız GLB-də ilk Y 1,55 m | 0, yanlış qəbul, M1-QA-001 |
