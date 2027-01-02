# Qala qapısı · Fəth

İçərişəhərin üç yerində iki orta əsr ordusu qarşılaşır. Xəritədə məkanı seç və **Döyüşə başla** düyməsini bas. Altı dəqiqə ərzində rəqibin bütün döyüşçülərini sıradan çıxar və ya meydanı fasiləsiz 30 saniyə rəqibsiz saxla. Bu döyüşlər bədii ssenarilərdir.

**Məkanı gör** seçimi ilə döyüş başlamadan küçəyə üç nöqtədən baxa bilərsən. **1–3** və ya **← →** ilə baxış nöqtəsini seç, **↑ ↓** və ya təkərlə yaxınlaş və uzaqlaş. **Kamera turu** və ya **Space** ilə kameranı hərəkətə gətir və istədiyin yerdə saxla. **Esc** səni xəritəyə qaytarır. Baxış zamanı oyun saatı işləmir. **H** həm burada, həm də döyüşdə göstəriciləri gizlədir və geri gətirir.

## İlk döyüş

1. **Qoşa qala qapısı** məkanında **E** bas. Piyadalar sol tağa, süvari sağ tağa gedəcək. Sərkərdəni **W** ilə sol tağdan keçir. Ayrı əmr üçün **2**, sonra **E** ilə piyadaları, **3**, sonra **E** ilə süvarini göndər.
2. **Tab** ilə oxçuya keç. Oxun qarşısına dostun və ya daş çıxırsa, kənara çəkil. **Space** düyməsini sıxıb saxla, sonra burax. Özün nişan almaq üçün sol kliklə eyni hərəkəti et.
3. **Tab** ilə sərkərdəyə qayıt. Dəstələrin son əmri qüvvədə qalır. **WASD** ilə meydana gir. **Space** yaxın rəqibə zərbə vurur. **Shift** və ya sağ klik müdafiədir.
4. **M** ilə meydanı yuxarıdan gör. Yenidən basanda kamera döyüşçüyə qayıdır. **← →** ilə dön, **↑ ↓** və ya siçan çarxı ilə məsafəni dəyiş. **Esc** və ya **P** ilə fasilə ver.

**1–4** müvafiq olaraq bütün dəstəni, piyadanı, süvarini və oxçunu seçir. **Q** mövqeyi saxlayır, **E** irəli göndərir. Sərkərdə yıxılanda sağ qalan ən kiçik nömrəli döyüşçü onun yerini tutur. Ox bitəndə oxçu qılıncla vuruşur.

| Məkan | Tapşırıq |
|---|---|
| Qoşa qala qapısı | Hər iki ordunun yeri xəritədə görünür. Sol tağ və sağ tağ arasında qüvvəni böl. |
| Qız qalası | Sərkərdənin gördüyü yan yola diqqət et. Süvarini və piyadaları əvvəl, oxçunu təxminən 10 saniyə sonra göndərməyi sına. |
| Şirvanşahlar sarayı | Sərkərdənin görə bilmədiyi döngəni oxçu yoxlayır. Rəqib süvarisi yan yolda və ya ehtiyatda ola bilər. Təkrar döyüşdə eyni düzülüş qalır. |

Qoşa qala qapısında **Klassik meydanda məşq et** seçimi əvvəlki təktağlı planı açır. Məşqdə qələbə xəritədə yer qazandırmır. Qazanılan yerlər cari brauzerin yerli yaddaşında qeyd edilir. Sayt və oflayn fayl ayrı yaddaşdan istifadə edə bilər. **Yenidən başla** qələbə qeydini təsdiqdən sonra sıfırlayır. Hər matç ilkin şərtlərdən başlayır.

## Brauzer nüsxəsi

Hazır səhifədə **Oflayn endir** görünürsə, bir HTML faylı alırsan. ZIP almısansa, əvvəl HTML faylını çıxar. Yeni Chrome və ya Edge, WebGL 2 və aktiv qrafik sürətləndiricisi tövsiyə olunur. **Qrafika → Yüksək** üç abidənin bütün üçbucaqlarını və orijinal JPEG səthlərini saxlayır. Yüksək rejimdə məkan açılarkən bütün məhəllənin kölgə xəritəsi bir dəfə çəkilir. Döyüş meydanındakı kölgələr hər kadrda yenilənir. Uyğun qrafik kartında həcm hissini gücləndirmək üçün ekranın dərinlik məlumatı ilə təmas kölgələri də hesablanır. **Orta** sadələşdirilmiş abidələrdən və dinamik kölgələrdən istifadə edir. Sağ və sol keçidin tavanı hər üç rejimdə qorunur. **Yüngül** rejimdə küçə kölgələri bir dəfə hesablanır. Avtomatik seçim qrafik prosessoru və mövcud yaddaş barədə brauzerin verdiyi məlumatlara əsaslanır. Kompüter zəifdirsə, yüngül rejimi seç. Xəritədə qrafika rejimini dəyişəndə seçdiyin məkan və qələbələrin qalır. Yeni keyfiyyət növbəti baxışda və ya döyüşdə tətbiq olunur. Brauzer yerli yaddaşı bağlayıbsa, seçim və qələbələr səhifə açıq qaldığı müddətdə saxlanır. Oyunu brauzer kompüterinin qrafik kartında çəkir. Unreal Engine və şəhər arxivlərini kompüterə yükləməyə ehtiyac yoxdur.

Yükləmə ekranındakı üç xətt modellərin, məkanın və ilk kadrın hazırlığını göstərir. MB sayğacı brauzerin bu keçiddə şəbəkədən aldığı oyun fayllarının ölçüsünü göstərir. Keşdən və ya oflayn fayldan oxunan məlumatlar bu rəqəmə daxil edilmir.

**Mənbədən hazırlamaq** üçün Python 3.11+, NumPy, `pyooz==0.0.8`, ffmpeg (WebP və MP3), Node.js 22+ və npm istifadə et. Aşağıdakı nümunə repozitoriyanın kökündən işləyir. Girişlər [Bakı paketlərindən](../UE_Baki/OXU.md) açılmış model qovluğu, `Content/City` qovluğu (Baku.umap, Data, Tiles, Surfaces) və `Content/Sounds/airwind_0.wav` faylıdır. Çıxış üçün Git-dən kənarda ayrıca qovluq seç.

```sh
python3 -m pip install numpy pyooz==0.0.8
python3 -B prototype/ue5/Feth/build.py /tmp/qala-feth --offline \
  --art /workspace/baku-drive/art --content /workspace/Qala_UE58/Content
python3 -m http.server 8000 --bind 127.0.0.1 --directory /tmp/qala-feth
```

Brauzerdə `http://127.0.0.1:8000/` aç. `--offline` seçimi eyni qovluqda `Qala-Qapisi-Baki.html` yaradır. Veb qovluğundakı `index.html` HTTP tələb edir. Hazır npm asılılıqlarının qovluğunu `--deps` ilə göstərmək olar. Əks halda proqram versiyaları [package.json](package.json) üzrə müvəqqəti yerdə quraşdırır. Yığılmış modellər və HTML repozitoriyaya əlavə edilmir.

Yükləmə fonları üçün əvvəlcə oyunu yuxarıdakı kimi yerli serverdə işə sal. Chromium və Python Playwright quraşdırılmış mühitdə aşağıdakı əmri ayrıca terminalda işlət. Sonrakı yığım zamanı `build.py` üçün `--views /tmp/qala-views` seçimini əlavə et. Bu seçim olmadan oyun sadə fonla açılır.

```sh
python3 -B prototype/ue5/Feth/prepare_views.py http://127.0.0.1:8000/ /tmp/qala-views
```

## Şəhər və döyüş

- [Baku Drive](https://github.com/orzazade/baku-drive) layihəsinin v1 şəhər paketindən orijinal küçə, döşəmə və bina səthləri, yerləşdirmə matrisləri, üç abidə, Alov qüllələrinin üç müxtəlif modeli və onların ümumi əsası oxunur. Xəritənin mərkəzi və istiqaməti hər məkan üçün [site_layout.json](site_layout.json) faylındadır. Uzaqdakı tikililər və relyef sadələşdirilir. Qrafika rejiminə görə modellərin detalları, teksturalar və işıq dəyişir.
- Yüksək rejimdə üç abidənin mənbədəki 3 375 440 üçbucağı, zirvə mövqeləri, normalları, rəngləri və tekstura koordinatları eynilə saxlanılır. İşıqlandırma zamanı uzunluğu sıfır olan normal vektorlar üçün qonşu üzlərdən istiqamət hesablanır. [prepare_gate.py](prepare_gate.py) daha yüngül iki rejim üçün darvazanın ayrıca nüsxəsini hazırlayır.
- Şəhərdə yaxın plan üçün 232 m radiusda bina və küçələr seçilir. [prepare_skyline.py](prepare_skyline.py) orta və yüksək rejimdə uzaqdan görünən 33 əlavə tikilini mənbə fayllarından hazırlayır. İkiqat divar yaranmaması üçün onlarla üst-üstə düşən sadə konturlar həmin baxışlarda gizlənir.
- Qoşa qala qapısında 16 × 36 m döyüş sahəsi şəhərin mövcud yolunun üzərindədir. Sol tağın ortası yerli (0, 0) nöqtəsidir. Sağ tağ 10,2 m sağdadır. Hər tağda 3,2 m enin iki tərəfindən daş çıxıntıları üçün 4 sm saxlanılır. Torpağın hündürlüyü ərazinin üçbucaqlarından götürülür. Örtükdəki kiçik boşluqlarda qonşu nümunə işlədilir. Toqquşma hesabı üfüqi müstəvidədir. Kamera tağın altından keçəndə alçalır, divara yaxınlaşanda yuxarı çəkilir. Döyüşçü yenə görünmürsə, kamera ilə onun arasına düşən səth qismən gizlənir.
- Orta və yüksək qrafikada bəzi fasadlar Baku Drive-ın altı divar teksturasından və modelin öz səth koordinatlarından istifadə edir. 96–232 metr aralığında ağac və kollar ilkin xəritənin əkin yerlərində sadələşdirilmiş formada göstərilir. Xəzərin rəngi və səthinin nahamarlığı mənbədəki dəniz materialına əsaslanır. Əkslər brauzerdə səma işığından hesablanır.
- **Məkanı gör** ilkin şəhər planını göstərir. Qız qalası və Şirvanşahlar sarayı döyüşləri üçün həmin mənzərədə 28 × 56 m taktiki meydan, yan küçələr və müdafiə divarı yerləşdirilir. Bunlar müasir Bakıda bədii qarşılaşmalardır. Veb nüsxə üç məhəlləyə yönəlib. Tam şəhər, nəqliyyat və UE 5.8-də işıqlandırma ayrıca [Unreal layihəsinə](../README.md) aiddir.
- [M0 qaydaları](../../m0/README.md) 20 ms addımla işləyir. [gate_rules.py](gate_rules.py) iki tağlı döyüş üçün kompilyasiya zamanı ayrıca variant yaradır. Başlanğıc düzülüşü, meydan, toqquşmalar və marşrutlar uyğunlaşdırılır. Əmrlər, atış, zərər və qələbə qaydaları ortaqdır. M0 faylları yerində qalır. [M1 modellərindən](../../m1/assets/ASSET_LICENSES.md) iki detal səviyyəsi hazırlanır. Atın addım ritmi sürətə, ayaqlar və kölgələr yolun səviyyəsinə uyğunlaşır.
- Orzazade və iştirakçılarının modelləri [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ilə uyğunlaşdırılıb. Poly Haven səma və səthləri CC0 lisenziyalıdır. Məkan məlumatları © OpenStreetMap iştirakçıları, Overture Maps Foundation, Microsoft, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Hündürlüklərin bir qismi [Che və b., 2024](https://doi.org/10.5281/zenodo.11391077), CC BY 4.0. **Mənbələr** bölməsində `assets/map.json` və tam müəllif qeydləri var. Şəhər qatlarının hazırlanması [prepare_district.py](prepare_district.py) və [prepare_survey.py](prepare_survey.py) fayllarındadır.

## Əlavə işıq hesablaması

Əsas yığımda HDR səma, günəş və kölgələr var. Dolayı işığı əvvəlcədən hesablamaq üçün Linux-da Embree 4 başlıqları (`libembree-dev`), OpenMP dəstəkli g++, Chromium və Python Playwright lazımdır. Hesablamanın müddəti seçilən şüa sayından asılıdır. Yekun yığımda hər nöqtəyə 4096 istiqamət ayrılır. Qısa yoxlama üçün `--samples 32` seçmək olar. Səhnənin həndəsəsi və ya günəşin mövqeyi dəyişərsə, işıq fayllarını yenilə.

```sh
python3 -B prototype/ue5/Feth/bake_light.py /tmp/qala-feth --samples 4096 --jobs 3
python3 -B prototype/ue5/Feth/build.py /tmp/qala-final --offline \
  --art /workspace/baku-drive/art --content /workspace/Qala_UE58/Content \
  --lighting /tmp/qala-feth/assets/world
```

## Yoxlama

```sh
node --test prototype/ue5/Feth/engine.test.mjs prototype/ue5/Feth/gate.test.mjs
python3 -B prototype/ue5/Feth/verify_baku.py /tmp/qala-feth
node prototype/m0/check.js --release
python3 -B prototype/ue5/Feth/smoke.py http://127.0.0.1:8000/
python3 -B prototype/ue5/Feth/smoke.py /tmp/qala-feth/Qala-Qapisi-Baki.html
python3 -B prototype/ue5/Feth/playthrough.py http://127.0.0.1:8000/
python3 -B prototype/ue5/Feth/playthrough.py /tmp/qala-feth/Qala-Qapisi-Baki.html
```

`verify_baku.py` yüksək detallı abidələri orijinal GLB faylları ilə müqayisə edir. Üçbucaq sırası, zirvələrin mövqeyi, tekstura koordinatları, rənglər, normallar, orijinal şəkillərin baytları və məkan çevirmələri yoxlanılır. Proqram yüngül darvazanın üzlərini, şəhər qatlarını və yığıma daxil olan işıq fayllarını da yoxlayır. Bu yoxlama UE görüntüsünün piksel uyğunluğunu ölçmür.

M0 yoxlaması üçün Node.js 24, brauzer yoxlaması üçün Python Playwright və Chromium lazımdır. Brauzerin yolunu `--chromium` ilə göstər. `smoke.py` nəticə pəncərələrini açmaq üçün tərəflərin itkilərini qayda modulu vasitəsilə yaradır. Əmrlərlə qələbə və məğlubiyyət ayrıca Node.js döyüş sınağında hesablanır. Oflayn yoxlama HTML məzmununu şəbəkəsi söndürülmüş boş səhifəyə yükləyir. Cihazda faylın iki kliklə açılmasını və kadr tezliyini ayrıca yoxlamaq lazımdır.

`playthrough.py` üç döyüşü ardıcıl olaraq klaviatura ilə oynayır. Hər döyüşün nəticəsini və xəritədə üç qələbənin qeyd olunmasını yoxlayır. Onlayn sınaqda səhifə yeniləndikdən sonra nəticənin saxlanması, oflayn sınaqda isə HTTP sorğusu olmadan qələbə qazanılması yoxlanılır. Sınaq əmrlərin vaxtını sabit saxlamaq üçün döyüşün hər kadrında oyun saatını 200 ms irəli aparır. Kadrları saxlamaq üçün `--images /tmp/qala-kadrlar` əlavə et.

## Baku Drive modellərini oyunla müqayisə etmək

[İxrac aləti](comparison/export.py) Qoşa qala qapısını, Qız qalasını və Şirvanşahlar sarayını iki mənbədən oxuyur. Solda Baku Drive-ın orijinal GLB modeli, sağda oyunun **Yüksək** rejimində yüklədiyi model görünür. Hər ikisi eyni kamera ilə öndən, arxadan və yuxarıdan çəkilir. Nəticə şəkilləri və müəllif qeydləri ilə birlikdə bir oflayn HTML faylına yazılır.

Əvvəl yuxarıdakı `build.py` əmri ilə veb nüsxəni hazırla. Python Playwright və WebGL 2 dəstəkli Chromium lazımdır. Yeni HTML faylı üçün Git-dən kənarda yol seç. Hazır faylı brauzerdə aç və ayırıcı xətti sürüşdür.

```sh
python3 -B prototype/ue5/Feth/comparison/export.py /tmp/qala-feth /tmp/qala-muqayise.html \
  --art /workspace/baku-drive/art
python3 -B prototype/ue5/Feth/comparison/check.py /tmp/qala-muqayise.html
```

**İşıqsız səth** rejimində hər modelin öz teksturası və zirvə rəngləri eyni üsulla göstərilir. Sınaq doqquz baxışda RGB və piksel örtüyü fərqlərini yoxlayır. **İşıq və materiallar** rejimində hər model öz materiallarını saxlayır və rəng fərqi yarana bilər. Bu müqayisə üç abidəyə aiddir. Bütün şəhərin Unreal Engine-də necə görünəcəyini ölçmür.
