# Qala qapısı · Fəth

İçərişəhərin üç yerində iki orta əsr ordusu qarşılaşır. Xəritədə məkanı seç və **Döyüşə başla** düyməsini bas. Altı dəqiqə ərzində rəqibin bütün döyüşçülərini sıradan çıxar və ya meydanı fasiləsiz 30 saniyə rəqibsiz saxla. Bu döyüşlər bədii ssenarilərdir.

## İlk döyüş

1. **2**, sonra **E** bas. Üç piyada darvazaya irəliləyəcək. **3**, sonra **E** ilə süvarini sağ yola göndər.
2. **Tab** ilə oxçuya keç. Oxun qarşısına dostun və ya daş çıxırsa, kənara çəkil. **Space** düyməsini sıxıb saxla, sonra burax. Özün nişan almaq üçün sol kliklə eyni hərəkəti et.
3. **Tab** ilə sərkərdəyə qayıt. Dəstələrin son əmri qüvvədə qalır. **WASD** ilə meydana gir. **Space** yaxın rəqibə zərbə vurur. **Shift** və ya sağ klik müdafiədir.
4. **M** ilə meydanı yuxarıdan gör. Yenidən basanda kamera döyüşçüyə qayıdır. **← →** ilə dön, **↑ ↓** və ya siçan çarxı ilə məsafəni dəyiş. **Esc** və ya **P** ilə fasilə ver.

**1–4** müvafiq olaraq bütün dəstəni, piyadanı, süvarini və oxçunu seçir. **Q** mövqeyi saxlayır, **E** irəli göndərir. Sərkərdə yıxılanda sağ qalan ən kiçik nömrəli döyüşçü onun yerini tutur. Ox bitəndə oxçu qılıncla vuruşur.

| Məkan | Tapşırıq |
|---|---|
| Qoşa qala qapısı | Hər iki ordunun yeri xəritədə görünür. Dar qapı və sağ cinah arasında qüvvəni böl. |
| Qız qalası | Sərkərdənin gördüyü yan yola diqqət et. Süvarini və piyadaları əvvəl, oxçunu təxminən 10 saniyə sonra göndərməyi sına. |
| Şirvanşahlar sarayı | Sərkərdənin görə bilmədiyi döngəni oxçu yoxlayır. Rəqib süvarisi yan yolda və ya ehtiyatda ola bilər. Təkrar döyüşdə eyni düzülüş qalır. |

Qazanılan yerlər cari brauzerin yerli yaddaşında qeyd edilir. Sayt və oflayn fayl ayrı yaddaşdan istifadə edə bilər. **Yenidən başla** qələbə qeydini təsdiqdən sonra sıfırlayır. Hər matç ilkin şərtlərdən başlayır.

## Brauzer nüsxəsi

Hazır səhifədə **Oflayn endir** görünürsə, bir HTML faylı alırsan. ZIP almısansa, əvvəl HTML faylını çıxar. Yeni Chrome və ya Edge, WebGL 2 və aktiv qrafik sürətləndiricisi tövsiyə olunur. **Qrafika → Yüngül** model detallarını azaldır və dinamik kölgələri söndürür. Oyunçunun kompüterində Unreal Engine və şəhər arxivləri lazım deyil.

**Mənbədən hazırlamaq** üçün Python 3.11+, NumPy, ffmpeg (WebP və MP3), Node.js 22+ və npm istifadə et. Aşağıdakı nümunə repozitoriyanın kökündən işləyir. Girişlər [Bakı paketlərindən](../UE_Baki/OXU.md) açılmış model qovluğu, `Content/City/Data/city.json` və `Content/Sounds/airwind_0.wav` faylıdır. Çıxış üçün Git-dən kənarda ayrıca qovluq seç.

```sh
python3 -B prototype/ue5/Feth/build.py /tmp/qala-feth --offline \
  --art /workspace/baku-drive/art --content /workspace/Qala_UE58/Content
python3 -m http.server 8000 --bind 127.0.0.1 --directory /tmp/qala-feth
```

Brauzerdə `http://127.0.0.1:8000/` aç. `--offline` seçimi eyni qovluqda `Qala-Qapisi-Baki.html` yaradır. Veb qovluğundakı `index.html` HTTP tələb edir. Hazır npm asılılıqlarının qovluğunu `--deps` ilə göstərmək olar. Əks halda proqram versiyaları [package.json](package.json) üzrə müvəqqəti yerdə quraşdırır. Yığılmış modellər və HTML repozitoriyaya əlavə edilmir.

## Nələr birləşdirilib

- [M0 qaydaları](../../m0/README.md) və rəqibin əmr sistemi dəyişdirilmədən 20 ms addımla işləyir. [M1 mənbə modelləri](../../m1/assets/ASSET_LICENSES.md) və animasiyaları iki detal səviyyəsinə çevrilir.
- [Baku Drive](https://github.com/orzazade/baku-drive) layihəsindən 27 model, seçilmiş teksturalar, külək səsi və abidələrin koordinatları götürülür. Orzazade və iştirakçılarının modelləri [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ilə uyğunlaşdırılıb. Alov qüllələri bir modelin üç fərqli miqyasda nüsxəsidir.
- Küçələr şəhər paketindən, su və bina konturları [Atlas](../Atlas/ODbL.md) məlumatlarından oxunur. **Mənbələr** bölməsindən yığılmış xəritənin `assets/map.json` faylı və müəllif qeydləri endirilir. © OpenStreetMap iştirakçıları, Overture Maps Foundation, Microsoft Global ML Building Footprints, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Hündürlüklərin bir qismi [Che və b., 2024](https://doi.org/10.5281/zenodo.11391077), CC BY 4.0.
- Hər məkanın fonu onun ətrafındakı konturlardan qurulur. Döyüş sahəsi M0-ın 28 × 56 metrlik planıdır. Binalar və döyüş maneələri oyun üçün yenidən yerləşdirilib. Tam şəhər, nəqliyyat, UE xəritəsinin işlədilməsi və tarixi rekonstruksiya bu WebGL nüsxəsinə daxil deyil. [Unreal layihəsi](../README.md) ayrıca işləyir.

## Yoxlama

```sh
node --test prototype/ue5/Feth/engine.test.mjs
node prototype/m0/check.js --release
python3 -B prototype/ue5/Feth/smoke.py http://127.0.0.1:8000/
python3 -B prototype/ue5/Feth/smoke.py /tmp/qala-feth/Qala-Qapisi-Baki.html
```

M0 yoxlaması üçün Node.js 24, brauzer yoxlaması üçün Python Playwright və Chromium lazımdır. Brauzerin yolunu `--chromium` ilə göstər. Brauzer sınağı nəticə pəncərələrini açmaq üçün tərəflərin itkilərini qayda modulu vasitəsilə yaradır. Əmrlərlə qələbə və məğlubiyyət ayrıca Node.js döyüş sınağında hesablanır. Oflayn yoxlama HTML məzmununu şəbəkəsi söndürülmüş boş səhifəyə yükləyir. Cihazda faylın iki kliklə açılmasını və kadr tezliyini ayrıca yoxlamaq lazımdır.
