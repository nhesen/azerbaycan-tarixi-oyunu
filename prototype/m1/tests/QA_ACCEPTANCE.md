# M1 · QA sınaq kartları

[Qəbul meyarları və sübut forması](../../../docs/m1/qa/README.md) · **Təlimatdır. Kartlar hələ icra edilməyib.** Bu fayl avtomatik sınaq sayına daxil edilmir.

## Başlanğıc

Təhvilin tam SHA-sını, Godot versiyasını, giriş səhnəsini, idarə düymələrini, təqdim edilmiş paket həşini və fayl siyahısını qeyd et. Təhvil verilmiş Windows paketini olduğu kimi saxla. Mənbə üçün ayrıca təmiz nüsxə götür. Layihənin kökündə `project.godot` yoxdursa başlatma əmri icra edilmiş sayılmır. Komandaları repozitoriyanın kökündən, göstərilən Godot 4 icra faylı ilə işlət.

```sh
godot --version
godot --headless --path prototype/m1 --import
godot --path prototype/m1
```

Birinci əmrlə versiyanı, ikinci ilə boş keşdən idxalı, üçüncü ilə görüntülü açılışı yoxla. Çıxış kodu ilə yanaşı xəta jurnalını və açılan səhnəni yoxla. Təhvildə ayrıca giriş əmri varsa onu da olduğu kimi saxla. Hər əks nümunə ayrıca müvəqqəti nüsxəyə aiddir. Mənbə qoluna yazma.

### P01 · İxracın ilkin yoxlaması

`m1-integration` qolunun təmiz nüsxəsində `python tools/m1/check_pipeline.py` işlət. Sağ, irəli və yuxarı nişanları, 24 kadr/s ilə 0–24 aralığında 1 s klip, 0,5 s-də +10 sm və sonda başlanğıca qayıdış yoxlanır. Sabit mövqedə 1 mm, orta nöqtədə 2 mm, müddətdə 0,01 s dözümlülük verilir. Ayrı müvəqqəti nüsxələrdə irəli oxunu tərsinə çevir, müddəti uzat və qalxmanı azaldıb qaytar. Hər dəyişikliyin fərqli səbəblə rədd edildiyini yoxla. Bu yoxlama yalnız sınaq nişanlarına aiddir. At modeli, oyun səhnəsi və Windows paketi ayrıca sübut tələb edir.

## Oyun kamerası və vizual təkrar

| Kart | Addımlar | Nəticə və həssaslıq yoxlaması |
|---|---|---|
| K1 · V01–V05 | Süvarini yandan kadra al. Dayanma → addım → çapma → yavaşıma. Əks tərəfdən təkrarla. Hər dövri klipdən ardıcıl üç dövr saxla. Üzü ön, profil və ¾ görünüşdə çək. | Kadrda üz, əl, cilov, çanaq, yəhər, üzəngi və dırnaqlar seçilir. Oyun planına əlavə olaraq yaxın plan ver. Süni olaraq 5 sm sürüşdürülmüş üzəngi dayağını 0,25 s saxladıqda təmas yoxlaması bunu tutmalıdır. |
| K2 · V06–V08 | Arxadan qapıya yaxınlaş. Kölgəyə keç, hər iki dirəyə yaxın dön, geriyə bax, sonra işığa çıx. Eyni marşrutu yavaş və sürətli keç. | Arxa kamera daşdan keçmir, üfüq əsassız sıçramır, at və rəqib fonla birləşmir. Divar arxası görünmür. Birbaşa günəş və kölgədə daşın ölçüsü və tikişləri müqayisə olunur. |
| K3 · V03–V08 | Yaxın döyüşdə hər iki tərəfdən hücum və blok et. Silahın hazırlıq, təmas və geri dönüş fazalarını çək. Hərəkəti yarıda kəsib döndər. | Zərbənin mənbəyi və istiqaməti aydındır. Əl silaha bağlanır, cilovu buraxma fazası qeyd edilir. Zireh, plaş, yəhər və at bir-birindən keçmir. İlk, təmas və son kadrı yanaşı saxla. |
| K4 · Müqayisə | K1, K2, K3-ün hər biri üçün uyğun peşəkar oyun kadrının URL-i və vaxt kodunu tap. Perspektiv, faza, obyektin ekran payı, işıq və kamera fərqini qeyd et. | Hər cütdə konkret görünən fərqi, oyunçuya təsiri və düzəlişdən sonra yenidən baxılacaq nöqtəni göstər. Naməlum bucağı dəqiq kimi yazma. Blender və oyun sübutu ayrı qalır. |

**Ölçmə qaydası.** Tutuş fazasında ovucdakı təmas nöqtəsi ilə cilovun tutulan hissəsi, çəkmə altı ilə üzənginin dayaq səthi arasındakı ən yaxın məsafəni eyni dünya koordinatlarında ölç. Sümük mərkəzlərini səthlə qarışdırma. Hər tərəfi və ən uzun fasiləsiz pozuntunu ms ilə yaz. Dırnaq dayaq fazasının başlanğıcından sonuna qədər yer səthinə paralel maksimum yerdəyişməni ölç. Dayaq olmayan fazanı çıxar. Markerlər, kalibrlənmiş səhnə və ya vaxt məlumatı yoxdursa vizual müşahidəni saxla, sm/ms hökmünü açıq qoy.

## Sistemlər və əks nümunələr

| Kart | Addımlar | Keçid və ya gözlənilən rədd |
|---|---|---|
| S01 · T01 | Yerli Blender asılılığı olmayan təmiz idxal et. GLB-də ölçü etalonu, +X sağ, +Y yuxarı, −Z irəli və kökün yer səviyyəsində 1 miqyası ilə səhnəni yoxla. Atı düz 10 m hərəkət etdir. | Model əks istiqamətə baxmır, idxal adapteri iki dəfə tətbiq edilmir. Yerində oynayan klip kökə ikinci yerdəyişmə əlavə etmir. Skelet, yəhər, hər iki əl, silah, qalxan və klip adlarını real düyünlərə tutuşdur. |
| S02 · T01/V05 | GLB-nin daxili şəkillərini, xarici asılılıqlarını, rəng xəritəsini sRGB, normal və material kanallarını xətti rejimdə yoxla. Eyni səhnəni paketdə aç. | Təzə maşında material itkisi və tərs işıq yoxdur. Müvəqqəti nüsxədə istinad olunan GLB-ni çıxar və keşi sıfırla. Əsas modeli əvəzləyən ehtiyat primitiv qəbuldan keçməməlidir. |
| S03 · T02 | Darvazanın mərkəzi, hər iki kənarı, maili təmas, künc və rəqiblə qarşılaşmanı dayanaraq, addımla, maksimum sürətdə və geri dönərək keç. Kameranı yaxınlaşdırıb tam döndər. | Açıq yol keçilir, bağlı daşdan və rəqibdən keçilmir. İdarəni əks istiqamətə çevirəndə daimi ilişmə qalmır. Kamera xətasını obyekt kollayderindən ayrı tut. |
| S04 · T03 | Effektiv zərbə məsafəsini və aktiv vaxt pəncərəsini təhvil qaydasından götür. İçəridə, sərhəddə və kənarda, bloklu, bloksuz və arada daş olduqda eyni zərbəni vur. | Qanuni təmasda bir hadisə və bir zərər hesablanır. Məsafədən kənarda və bütöv divar arxasında zərər sıfırdır. Blokun nəticəsi oyun qaydası ilə tutuşur. Eyni hadisəni AI və animasiyadan təkrarladıqda əlavə zərər yaranmır. |
| S05 · T03 | Hücumdan bloka, blokdan hərəkətə keç. Aktiv kadrdan əvvəl və sonra oyunu yenidən başlat. Düyməni basılı saxla, fokus itir və qaytar. | Köhnə zərbə, zərər, hədəf və ya basılı giriş yeni döyüşə daşınmır. Oyunçu, rəqib, kamera, can, idarə və başlanğıc pozası ilkin vəziyyətə bir dəfə qayıdır. |
| S06 · T04 | A və B-də toxum, AI-yə çatan hadisələr, müşahidə tarixi, naviqasiya və vaxt eynidir. Görünməyən, eşidilməyən və yola təsirsiz oyunçunu yalnız B-də dəyiş. C-də onu qanuni görünüşə çıxar. | İlk qanuni fərqədək A/B qərarı, hədəfi və istiqaməti eynidir. C-də müşahidə yenilənir, təhlükəyə uyğun davranış mümkündür. Həmişə eyni qərar verən passiv bot da bu yoxlamadan keçmir. |
| S07 · T04 | Bir rəqibi darvaza arxasında saxla, birbaşa yolu bağla, sonra aç. Məsafə sərhədində irəli və geri hərəkət et. | Rəqib divardan zərbə vurmur, yol açılarkən köhnə hədəfdə ilişmir və qərarları hər addımda səbəbsiz dəyişmir. Müşahidə, istək və oyunun tətbiq etdiyi nəticəni ayrı saxla. |
| S08 · T05 | Fiziki Windows-da boşluq və Azərbaycan hərfləri olan qovluğa aç. Redaktorsuz işə sal, döyüşə gir, Alt+Tab et, ekran rejimini dəyiş, yenidən başlat, bağla və təkrar aç. | İtmiş asılılıq, məcburi redaktor, qara ekran, itmiş idarə və köhnə proses yoxdur. Əməliyyat sistemi, paket həşi, başlanğıc jurnalı və K1–K3 faylları eyni icraya bağlanır. |
| S09 · T06 | İdxal və paket siyahısını bütün ASSET_LICENSES.md sətirləri ilə iki istiqamətdə tutuşdur. GLB-yə gömülmüş teksturanı və klipi ayrıca izlə. Orijinal lisenziyanı aç. | Hər istifadə olunan komponentin mənbəyi, müəllifi, dəyişiklikləri, kreditləri, kommersiya, oyun paketi və xam yayım hüquqları aydındır. Bir sətir çıxarıldıqda həmin komponentin sübutsuz qaldığı aşkar olunmalıdır. |

## Performans marşrutu

**F01.** Bir süvari və bir rəqiblə 0–15 s yandan gediş, 15–30 s arxadan qapıya giriş, 30–45 s kölgədən çıxış və dönüş, 45–60 s yaxınlaşma və məsafədən kənar zərbə, 60–75 s hücum və blok, 75–90 s kameranı çevirərək uzaqlaşma. Giriş faylı və ya əmrlərin vaxtını, kamera keçidlərini və real müddəti saxla. Oyun erkən bitərsə süni boş kadr əlavə etmə. Dəyişdirilmiş marşrutun nəticələrini əvvəlki ilə birləşdirmə.

**F02.** V1080 və V900 üzrə ayrı xam kadr jurnalı saxla. Hər sətirdə gediş, zaman, kadr müddəti, marşrut hissəsi və keçid işarəsi olsun. CPU, GPU, RAM, yerli istifadə, büdcə və paylaşılan yaddaşın ölçmə zamanını kadrlarla əlaqələndir. Boş və ya mənfi intervalı sıfır kimi sayma. Hər icra üçün profil, metod, fasilələr, düşmüş nümunələr, p95, p99, orta FPS və maksimum kadr müddətini göstər.

**F03.** Hesablama üçün nəzəri əks nümunə götür. 95 interval 16 ms, 5 interval 33 ms olduqda cəm 1685 ms, p95 16 ms, p99 33 ms, orta 100000/1685 ≈ 59,35 FPS edir. Faiz hədləri keçsə də 60 FPS ödənmir. Bu nümunə cihaz ölçməsi deyil.

**F04.** On təkrar başlanğıcda eyni sabitləşmə anında yaddaşı, səhnə obyektlərini və resurs sayını yaz. Sonra 20 dəqiqəlik yükdən sonrakı eyni 90 s marşrutu isti baza ilə müqayisə et. Birinci yükləmə, isti, qızmış və video çəkilən gedişlərin göstəricilərini ayrı saxla.
