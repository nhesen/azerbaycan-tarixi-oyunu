# Bakı xəritəsi

Baki.html, Data.js, Passages.js, Relief.js, Trees.js, Landmarks.js və City3D.js fayllarını bir qovluqda saxla. Chrome və ya Edge-də Baki.html aç. Xəritə oflayn işləyir. 3D üçün WebGL 2 lazımdır.

Küçə adını axtar, Enter bas və **Bakını 3D gəz** seç. Kiçik ekranda əvvəlcə **+** ilə paneli aç. 1–5 ilə məkan seç, F ilə yerə en, WASD ilə hərəkət et. Siçanı sürüşdürərək ətrafa bax. M və ya Esc ilə plana qayıt.

Toxunma ekranında **Piyada gəz** seç. Sol altdakı dairəni getmək istədiyin istiqamətə çək. Digər barmağınla görüntünü sürükləyib ətrafa bax. Dayanmaq üçün dairəni burax. **Xəritə** düyməsi plana qaytarır.

**5 → F** Olimpiya stadionunu küçədən göstərir. Ot örtüyünün dörd küncü OSM 615735310 konturundan götürülüb. Şüşəli girişlər, kölgəliklər, fasad panelləri və meydançanın döşəməsi şərtidir. Qapılar bağlıdır.

Plan müasir Bakını göstərir. Metr miqyasında küçə və bina konturları, hamarlanmış yüksəkliklər və şərti memarlıq birlikdə göstərilir. Qız qalası, Şirvanşahlar kompleksi, Filarmoniya və stadionun həndəsəsi bu layihə üçün müstəqil qurulub. Fəvvarələr meydanındakı hovuzlar xəritədəki su konturlarını izləyir. Fasadlar, bəzəklər və bitki örtüyünün bir hissəsi bədii təxmindir. Bu, tam tarixi rekonstruksiya və ya işləyən Unreal şəhərinin görüntüsü deyil.

**© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Overture Maps Foundation](https://overturemaps.org/), Microsoft Global ML Building Footprints.** Dəyişdirilmiş coğrafi baza [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) ilə Data.js içində təqdim olunur. Hündürlüklərin bir qismi [3D-GloBFP, Che və başqaları, 2024](https://doi.org/10.5281/zenodo.11391077), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Bəziləri mərtəbə sayına və ya tipik hündürlüyə görə təxmin edilib. Mənbədəki hündürlüklər yuvarlaqlaşdırılıb, ekranda kölgə və həcmlər oxunaqlılıq üçün şərti verilib.

Trees.js daxilindəki ağac nöqtələri və sıraları eyni OSM çıxarışlarının ODbL məlumatlarıdır. Parklarda əlavə ağaclar proqramla yerləşdirilir. Atlas/Landmarks.js daxilində işlədilmiş konturların identifikatorları verilir.

Passages.js eyni beş OSM çıxarışından ODbL 1.0 əsasında götürülüb. Hər sətirdə yolun OSM nömrəsi, giriş və çıxışın metr koordinatları, növ və ad var. Yalnız iki nöqtəli, yer səviyyəsindəki `tunnel=building_passage` yolları nəzərə alınır. Özəl və piyadaya qapalı yollar buraxılır. Xəritə hər iki nöqtəni eyni binanın konturunda tapmalı və keçidin hər iki tərəfində bütöv divar saxlamalıdır. Tağ profili, material və ölçülər bədii seçimdir. Bu xəritə küçədə keçid hüququna zəmanət vermir.

Relief.js üçün mənbə [NASA Shuttle Radar Topography Mission, SRTM GL1, 2013, OpenTopography](https://doi.org/10.5069/G9445JDF) açıq yüksəklik məlumatıdır. İki 30 m rastr hamarlanıb, mərkəzə nəzərən 25 m addımla yenidən nümunələnib. 0,1 m yuvarlaqlaşdırma ölçmə dəqiqliyi göstərmir. Hər sətrin ilk qiyməti və sonrakı fərqlər int16 LE formatındadır. Dənizin səthi körfəz daxilində bir nümunəyə görə düzləşdirilir. Yaxınlıqdakı təməllər hamarlanır.

Baku Drive by orzazade, https://github.com/orzazade/baku-drive

[Mənbə məlumatları və əhatə](https://github.com/orzazade/baku-drive/tree/6a50df41aa42acbf262da17757cb0d3e80486e2b/mapdata) · [Kreditlər](../UE_Baki/CREDITS.md). Beş OSM çıxarışı və beş əlavə bina faylı istifadə olunub. Buraya şəhərin mərkəzi, qərb, şərq, cənub-qərb hissələri və aeroport istiqamətində zolaq daxildir. Konturların sayı unikal ünvan sayını bildirmir. Yol hissələrinə cığırlar və hava limanı zolaqları da daxildir. [Abşeron 1:1 müəllifinin texniki izahı](https://tedroid.com/meqale/baki-simulyasiyasi-brauzerde) metr əsaslı ölçü, açıq məlumat və koordinat fərqlərinin saxlanması üçün istinad olub. Həmin oyunun kodu və modelləri götürülməyib.

Planda 9 stansiyanın 13 metro nişanı [metro-signs.json](https://github.com/orzazade/baku-drive/blob/6a50df41aa42acbf262da17757cb0d3e80486e2b/mapdata/metro-signs.json) faylındakı `moves[].to` üzrə göstərilir. © OpenStreetMap contributors, Baku Drive by orzazade, ODbL 1.0. Baki.html daxilində `metroSigns` mənbənin şərq və şimal metrlərini alır, ikinci oxu cənuba çevirir. Nömrələr eyni stansiyanın nişanlarını siyahı sırasına görə ayırır. Rəsmi çıxış nömrələri deyil. “Neftçilər metro” axtarışı hər iki nişanı tapır. 3D-də F ilə yaxın yola en. Nişanların dördüzlü forması, 3,5 m hündürlüyü və rəngləri şərtidir.

Hava limanında [25 dekabr OSM çıxarışı](https://github.com/orzazade/baku-drive/blob/6a50df41aa42acbf262da17757cb0d3e80486e2b/mapdata/source/osm-more-airport-2026-12-25.json.gz) üzrə 24498049 və 24498125 zolaqlarının eni 60 və 45 m-dir. Boya xətləri şərtidir. QBM1 daxilindəki 169 təyyarə hərəkət yolu və iki zolaq piyada başlanğıcı kimi seçilmir. Baki.html bunları ilk və son nöqtələrin ardıcıl XY qiymətləri ilə tanıyır. Vahid 25 sm-dir. 355493544 xəttinin orta təpəsi kəsimdən kənardadır və Data.js-də yoxdur. © OpenStreetMap contributors, ODbL 1.0.

## Yenidən yaratmaq

Layihənin UE qovluğundan Python 3 ilə aşağıdakı əmri işlət. Giriş qovluğunda [on faylın siyahısı və Git identifikatorları](../Tools/atlas_inputs.json) ilə eyni məlumat olmalıdır. Relyefi yaratmaq üçün eyni mənbənin srtm-30m-n40e049.tif və srtm-30m-n40e050.tif faylları, numpy, scipy və Pillow lazımdır. Hazır verilənlərdən istifadə edərkən təkcə `python3 -B Tools/Atlas.py --local Baki_Xeritesi.html` kifayətdir.

```sh
python3 -B Tools/Relief.py /yol/baku-drive/mapdata/source
python3 -B Tools/Trees.py /yol/baku-drive/mapdata/source
python3 -B Tools/Passages.py /yol/baku-drive/mapdata/source
python3 -B Tools/Atlas.py /yol/baku-drive/mapdata/source /yol/Baki_Xeritesi.html
```

Məlumat bazasının formatı açıqdır. Base64 və gzip açıldıqdan sonra QBM1 imzası, 10 həndəsə qrupu və UTF-8 JSON axtarış indeksi gəlir. Hər qrupda say, hər elementdə nöqtə sayı, hündürlük və ardıcıl XY fərqləri saxlanır. Ədədlər ULEB128, işarəli fərqlər ZigZag kodludur. Bir vahid 25 sm, sıfır nöqtəsi 49.8425° E və 40.37° N, müsbət X şərq, müsbət Y cənub istiqamətidir. Hər dərəcəyə düşən xətti məsafə mərkəzə görə götürülüb. Ölçü təxminidir, geodeziya ölçüsü kimi istifadə etmə.
