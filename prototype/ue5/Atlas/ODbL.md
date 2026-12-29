# Bakı xəritəsi

Baki.html və Data.js eyni qovluqda qalmalıdır. Chrome-da Baki.html açılır. Fayl oflayn işləyir. Nöqtələr müasir Bakını göstərir. Şəhər planında fasadlar və yer səthinin yüksəklikləri modelləşdirilmir.

**© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Overture Maps Foundation](https://overturemaps.org/), Microsoft Global ML Building Footprints.** Dəyişdirilmiş coğrafi baza [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) ilə Data.js içində təqdim olunur. Hündürlüklərin bir qismi [3D-GloBFP, Che və başqaları, 2024](https://doi.org/10.5281/zenodo.11391077), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Bəziləri mərtəbə sayına və ya tipik hündürlüyə görə təxmin edilib. Mənbədəki hündürlüklər yuvarlaqlaşdırılıb, ekranda kölgə və həcmlər oxunaqlılıq üçün şərti verilib.

Baku Drive by orzazade, https://github.com/orzazade/baku-drive

[Mənbə məlumatları və əhatə](https://github.com/orzazade/baku-drive/tree/6a50df41aa42acbf262da17757cb0d3e80486e2b/mapdata) · [Kreditlər](../UE_Baki/CREDITS.md). Beş OSM çıxarışı və beş əlavə bina faylı istifadə olunub. Buraya şəhərin mərkəzi, qərb, şərq, cənub-qərb hissələri və aeroport istiqamətində zolaq daxildir. Konturların sayı unikal ünvan sayını bildirmir. Yol hissələrinə cığırlar və hava limanı zolaqları da daxildir. [Abşeron 1:1 müəllifinin texniki izahı](https://tedroid.com/meqale/baki-simulyasiyasi-brauzerde) metr əsaslı ölçü, açıq məlumat və koordinat fərqlərinin saxlanması üçün istinad olub. Həmin oyunun kodu və modelləri götürülməyib.

## Yenidən yaratmaq

Layihənin UE qovluğundan Python 3 ilə aşağıdakı əmri işlət. Giriş qovluğunda [on faylın siyahısı və Git identifikatorları](../Tools/atlas_inputs.json) ilə eyni məlumat olmalıdır. Birinci parametr kimi --local versən, yalnız Data.js-dən tək fayl yığılır.

```sh
python3 -B Tools/Atlas.py /yol/baku-drive/mapdata/source /yol/Baki_Xeritesi.html
```

Məlumat bazasının formatı açıqdır. Base64 və gzip açıldıqdan sonra QBM1 imzası, 10 həndəsə qrupu və UTF-8 JSON axtarış indeksi gəlir. Hər qrupda say, hər elementdə nöqtə sayı, hündürlük və ardıcıl XY fərqləri saxlanır. Ədədlər ULEB128, işarəli fərqlər ZigZag kodludur. Bir vahid 25 sm, sıfır nöqtəsi 49.8425° E və 40.37° N, müsbət X şərq, müsbət Y cənub istiqamətidir. Hər dərəcəyə düşən xətti məsafə mərkəzə görə götürülüb. Ölçü təxminidir, geodeziya ölçüsü kimi istifadə etmə.
