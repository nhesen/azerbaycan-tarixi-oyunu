# M1 · Müstəqil QA qəbul meyarları

**Başlanğıc** · `bd514e793b15d78234f1decb8568af940cd80fac` · 29 dekabr 2026

**Qərar · M1 vizual və oynanış qəbulundan keçmir.** [İkinci yoxlamanın sübutları və 12 yeni tapıntı](R02/README.md) · [Kadrlar və vizual təhlil](R02/ART.md) · [Təkrar əmrləri](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/tests/QA_R02.md)

Qala döyüş səhnəsinə yüklənir. Nümayişdəki at və süvari döyüşə qoşulmayıb. Qarovulçu yeni Game versiyasında və AI paketində müstəqil sınaqdan keçdi. PM-in yoxlanmış versiyası əvvəlki məntiqi saxlayır. Game 2 üçün üç P1 qalır. Bunlar döyüş modelləri, yerində dönərkən nalların sürüşməsi və ləğvdən sonra atılan oxdur. Windows, real oyun kadrları və RTX 3050 Ti 4 GB göstəriciləri ayrıca sübut tələb edir.

| Qol | Son görünən və yoxlanan SHA | Yoxlama və qalan asılılıq |
|---|---|---|
| m1-integration | `fc7010e30968d653f442efc81607f8ede25157f9` | Əvvəlki `eeaafef0` yalnız iş qaydalarını dəyişmişdi. Sonrakı 91 fayl rol qolları ilə eynidir. Təmiz idxal, model bağlanması və tağda ox sınağı. Hazır döyüş görüntüsü açıqdır. |
| m1-world | `ed54ec75464ad88689f40675c22dcfc45bf3dc66` | GLB, 17 yoxlama, təmas, dönmə, dörd Godot PNG-si və 15 s nümayiş. Qarşılaşma və hərəkətdə cilov tutuşu açıqdır. |
| m1-game | `d3850f98fb0d228a4477114d01e301a765a24cba` | İlkin `38275cc3` və yeni AI versiyası. Yeni versiyada dəyişmiş 147 yoxlama keçdi. Yay, kamera və paketdə tağ xətası qalır. |
| m1-ai | `f2e5e214ab29d31551be4d1374c89b3c4b79e148` | İki fizika mühərrikində 76 ssenari, yamac, müşahidə yükü. Ayrıca modul və Game 2 nəticələri ayrılıb. |

**Əvvəlki tapıntılar** · [P2 · M1-QA-001](M1-QA-001/README.md) ilk animasiya kadrını ötürən ixrac yoxlaması PM-də açıqdır. [P3 · M1-QA-002](M1-QA-002/README.md) piyada kartındakı istinadlar Game 2-də düzəlib, PM və AI qollarında əvvəlki versiya qalır. Əvvəlki [SHA cədvəli](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/289dcfd8f8d05cdc3bd013bc638856f12f212f88/docs/m1/qa/README.md) saxlanır.

[M1 üzrə ortaq tələblər](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/fc7010e30968d653f442efc81607f8ede25157f9/docs/m1/TEAM.md) · [Praktik sınaq kartları](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/tests/QA_ACCEPTANCE.md) · [Əvvəlki oyun qərarları](../../decisions/M0.md) · [Əvvəlki performans protokolu, §6](../../qa/M0_QA_Decision_v1.md)

**M1-in əhatəsi** · Bir süvari, bir rəqib, Bakı qalasından ilhamlanan kiçik meydan, darvazadan keçid, dönüş, hücum və müdafiə. M1-də hədəf **1920×1080 və 60 FPS**-dir. Yekun vizual qərarı layihə sahibi verir. Əlavə yerişlər və kütləvi döyüş yalnız müvafiq funksiya təhvilə daxil olduqda yoxlanır.

## 1. Nə vaxt qəbul verilir

1. Hər qolun son SHA-sını son qeydə alınmış təhvillə müqayisə et. İlk dəfə yuxarıdakı bazanı götür. Eyni SHA-nı yenidən sınağa salma. Yeganə fərq sənəddirsə, yalnız dəyişən iddianı yoxla. Eyni məzmun başqa qola keçəndə yeni inteqrasiya riskini ayrıca göstər. Yeni təhvil yoxdursa dayan.
2. Dəyişmiş qolu təmiz nüsxədə SHA-ya bağla. Godot versiyası, render üsulu, giriş səhnəsi, asılılıqlar, paket və aktivlərin identifikatorlarını saxla. Əvvəl verilmiş paketi dəyişmədən yoxla. Mənbəni ayrıca boş idxal keşi ilə yığ. Nəticələri qarışdırma. Digər agentlərin nəticələrini “agentin hesabatı” kimi saxla.
3. Nəticəni hər meyar üzrə **keçdi**, **qaldı**, **yoxlanmayıb** və ya **tətbiq edilmir** kimi yaz. Sonuncuya səbəb və əhatə qərarı əlavə et. Çatışmayan səhnə, istinad, cihaz və ya sübut müsbət nəticə vermir. Müəyyən edilməmiş qayda üzrə hər iki davranışı qeyd et və qərarı açıq saxla.
4. İncəsənət, oyun mexanikası və AI, Windows paketi, performans və istifadə hüquqları üzrə ayrıca hökm ver. Sahələr bir-birinin çatışmazlığını balla kompensasiya edə bilməz. M1-in tam qəbulu üçün inteqrasiya versiyasında bütün məcburi yoxlamalar keçməli, P0/P1 açıq qalmamalı, qalan risklər sahib və qəbul şərti ilə görünməlidir. Tək model üzrə rəy inteqrasiya hökmü vermir.
5. Düzəlişi yalnız yeni SHA-da eyni kamera, hərəkət, toxum və profillə yoxla. Qüsurlu nümunəni aşkar edən yoxlamanı və qonşu normal halı göstər. Təsir edən fayllar yenidən dəyişibsə əvvəlki sübutu avtomatik köçürmə.

### Prioritetlər

| Kod | Təsirə görə seçim | Nümunə və qərar |
|---|---|---|
| P0 | İşi və ya konkret yayımı dayandırır | Əsas səhnə heç açılmır, bütün paket çökür, paylaşılması qadağan olunmuş model paketə düşüb. Həmin paketi saxla. |
| P1 | M1 nümayişini və ya əsas qəbul şərtini pozur | Oyun kamerasında təkrarlanan yəhərdən ayrılma, divardan keçid, gizli rəqibə dəqiq reaksiya, təsdiqlənmiş performans hədəfinin pozulması. Düzəliş və təkrar tələb olunur. |
| P2 | Məhdud halda nəzərə çarpır, əsas axın davam edir | Yalnız yaxın planda zireh kəsişməsi, bir məsafədə kölgə sıçrayışı. Sahibi və düzəliş meyarını yaz. |
| P3 | Əsas hərəkət və oxunaqlılıq qorunur | Uzaqda təkrarlanan xırda dekor və ya aşağı təsirli cilalama işi. Müqayisə kadrı ilə təklif et. |

Sübutun olmaması özlüyündə məhsul qüsuru deyil. Lisenziya sübutu çatışmırsa paylaşımı saxla, hüquq pozuntusu baş verdiyini iddia etmə. Bir qüsura bir əsas prioritet ver, dəyişəndə səbəbini saxla.

## 2. Vizual qəbul

**Mənbə nişanları** · `OYUN–PAKET` real ixracda oyunçu kamerası, `OYUN–REDAKTOR` mühərrikdə işə salınmış səhnə, `DİAQNOSTİKA` sərbəst kamera və ya skelet, `BLENDER` ayrıca render, `İSTİNAD` başqa oyunun real gedişidir. Kadrı yaradan şəxs və SHA göstərilir. Model baxışı və Blender formaya dair dəlildir. Tam vizual qəbul real işləyən oyun, normal kamera və hərəkət tələb edir.

**Hər təhvil üçün minimum vizual sübut.** Eyni marşrutdan üç orijinal 1920×1080 PNG ver. K1 yandan süvarini bütün dırnaqları ilə, K2 arxadan qapıya girişi, K3 yaxın döyüşdə hər iki tərəfi və zərbənin istiqamətini göstərir. Ən yaxın qanuni oyun kamerasında təmas detalları ayrıca çəkilir. Mümkünsə ən az 15 saniyəlik fasiləsiz video saxla. Hərəkət sübutu üçün vaxt kodlu kadr ardıcıllığı da istifadə edilə bilər. Təklif olunan müvəqqəti modelləri və çatışmayan klipləri adlandır. Başsız icra və tək render vizual qəbul vermir.

**Eyni bucaq qaydası.** Müqayisədən əvvəl hərəkəti və kameranı seç. Atın yan profilini RDR2-də, döyüşçü və qapı miqyasını Bannerlord-da, yaxın geyim və daş səthini KCD II-də, yan işıqda silueti Ghost of Tsushima-da uyğun oyun kadrı ilə müqayisə etmək olar. Bunlar namizədlərdir. Reklam renderi, kinematik səhnə, foto rejimi və modlu kadrı etalon kimi götürmə.

- Hər cüt üçün mənbə URL-i, vaxt kodu, hərəkət fazası, görünüş tərəfi, işıq istiqaməti, ekran nisbəti, obyektin kadr hündürlüyündə payı və kamera parametrlərini yaz. Kadrı dartma. Müqayisə üçün eyni nisbət, ölçülən bucaqlarda ±5° istiqamət və meyl, obyekt payında ≤5 faiz bəndi fərq təklif olunur. FOV məlum deyilsə “təxmini” yaz. Kalibrlənməmiş görüntüdən santimetr çıxarma.
- Hər cütdə siluet, çəki və təmas, material, işıq və məkan üzrə konkret fərq göstər. Görünən problemin bir səbəb fərziyyəsini və bir dəyişikliklə yoxlama yolunu yaz. Eyni bucaq tapılmırsa müqayisə açıq qalır. Tarixi düzgünlüyün mənbəyi başqa oyun ola bilməz. Başqa oyunun kadrını yayım icazəsi olmadan repoya əlavə etmə.
- Adi oyun məsafəsində və yaxın diaqnostikada ayrıca bax. Səhnəni həm normal sürətlə, həm tək-tək kadrlarla izlə. İşıq, kamera və ya post-emal vasitəsilə qüsuru gizlətmə. Təmas üçün aşağıdakı rəqəmlər ilkin QA hədləridir.

| ID | Zəruri müşahidə | Keçid şərti |
|---|---|---|
| V01 | İnsan, üz və əllər. Ön, profil, ¾, danışmayan üz, boyun dönüşü və silah tutuşu | Anatomik istinadla yaş və bədən quruluşu uyğun görünür. Göz qapağı, baxış, çənə, qulaq, barmaqlar, bilək və dirsək deformasiyası pozulmur. Yaxın və oyun planında ayrıca rəy var. |
| V02 | Atın hər iki yanı, önü, arxası və ¾. Cins və quruluşu göstərilən anatomik istinad | Boyun–cidov–bel xətti, sinə, sağrı, oynaqlar, ayaq uzunluğu və dırnaq dayağı yoxlanır. İstiqamət dəyişəndə ayaq tərs bükülmür, bədən kütləsi dayaqla uyğun hərəkət edir. |
| V03 | Yəhər, cilov və üzəngi. Hər iki tərəfdə dayanma, addım, yortma, çapma, sərt dönüş və dayanma | Çanaq hərəkəti yəhərə bağlıdır, məqsədli qalxma ayrıca fazadır. Tutuşda ovuc–cilov və dayaqda çəkmə–üzəngi boşluğu 2 sm-dən çox 100 ms-dən uzun qalmır. Yerdə dayanan dırnaq bir dayaq fazasında 3 sm-dən çox sürüşmür. |
| V04 | Zireh, geyim, saç, silah, bədən, at və yəhər. Hücum, müdafiə, oturuş və dönüş | Adi kamerada bədən parçanı deşmir, zireh əyilib yumşalmır, qayış və qılınc bədəndən keçmir. Təkrarlanan görünən kəsişməni statik düzgün poza ilə bağlama. |
| V05 | Dəri, parça, metal, daş, torpaq. Eyni bucaqla kölgə və yana sürüşən işıq | Materiallar əksolunma, nahamarlıq və səth quruluşu ilə seçilir. UV dartılması, tikiş, tərs normal, parıldayan incə detallar, bulanıq üz və qəfil detal itkisi yoxlanır. |
| V06 | Günəşə qarşı, yandan və qapının altından açıq həyətə keçid | Ayaqlar və dırnaqlar yerə oturur. Kölgə cisimdən qopmur, divardan işıq sızmır. Üzlər yanmır, rəqib silueti kölgədə itmir, ekspozisiya titrəmir. |
| V07 | Azərbaycan memarlığı və təbii mühit. Uzaq siluet, qapı, tağ, daş sırası, yol kənarı | Məkanın dövrü və tarixi iddianın hüdudu yazılır. Plan və tarixli təsvirlə qapı eni, tağ, divar, daş ölçüsü tutuşdurulur. Müasir bərpa, bədii seçim və dövr sübutu ayrılır. Üzən daş, eyni məsafəli bitki sırası və yolun material keçidləri nəzərdən keçirilir. |
| V08 | Kamera və animasiya. Çiyin, piyada, süvari, dar giriş, istiqamət dəyişikliyi | Kamera divarın o biri tərəfini açmır, başın içinə girmir, idarə təhvilində əsassız sıçramır. Dayaq, zərbə, dönüş və dayanma arasında poza donmur, yeriş fazası və çəki qorunur. |

## 3. Texniki qəbul

| ID | Sahə | Tələb olunan dəlil |
|---|---|---|
| T01 | Godot və GLB | Təmiz idxal jurnalı, mühərrik versiyası, asılılıqlar, model ölçüsü və oxlar. 1 vahid = 1 m, +Y yuxarı, −Z irəli layihə konvensiyası səhnədə yoxlanır. Skelet, bind pozası, animasiyalar, materiallar və teksturalar paketdə də açılır. |
| T02 | Toqquşma və kamera | Piyada, at, dar qapı, künc, pillə, eniş, maneə və əks axında oyun kamerası ilə kollayder görüntüsü eyni anda yoxlanır. Maneədən keçmə, divar arxasından məlumat, daimi ilişmə və idarəsiz sıçrayış yoxdur. |
| T03 | Döyüş və keçidlər | Giriş, animasiya, zərbə pəncərəsi, ilk təmas, zərər və resurs bir jurnaldadır. Etibarlı zərbə bir dəfə işləyir. Ləğv edilmiş hərəkət, ölən aktyor və köhnə əmr ikinci təsir yaratmır. M0 qaydaları həmin qarşılaşma M1-də saxlanılıbsa tətbiq olunur. |
| T04 | AI | Eyni toxum və müşahidə ilə gizli düşmənin mövqeyini dəyiş. Yeni qanuni məlumatadək qərar və hədəf eyni qalmalıdır. Görünən təhlükə, gecikən əmr, bağlı yol, sıxlıq və varis ayrıca yoxlanır. |
| T05 | Windows | Təmiz fiziki Windows mühitində redaktorsuz paket açılır, səhnəyə daxil olunur, idarə, fokus, ekran rejimi, təkrar başlanğıc və çıxış işləyir. Konsol jurnalı, paket həşi və real kadr saxlanır. Linux və proqram renderi ayrıca diaqnostikadır. |
| T06 | Lisenziya | Rolun öz qovluğundakı `ASSET_LICENSES.md` faylında model, skelet, klip, tekstura, səs və asılılıqlar üzrə müəllif, mənbə URL-i, versiya, lisenziya mətni və tarixi, dəyişiklik, kredit, kommersiya, paketdə və açıq repoda xam paylaşım hüququ ayrılıqda sənədləşdirilir. Pulsuz endirmə təkbaşına yayım sübutu deyil. |

## 4. Performans protokolu

**1080p/60 FPS** ortaq M1 hədəfidir. Aşağıdakı p95, p99, keçid, təmas və təkrar hədləri QA təklifidir. Bunlar ölçülmüş nəticələr deyil.

- Fiziki Windows noutbukunda RTX 3050 Ti 4 GB, CPU, RAM, sürücü, güc rejimi, temperatur, GPU güc həddi, aktiv adapter, Godot versiyası, render üsulu və ölçmə alətini qeyd et. Şəbəkə qidalanması və eyni ixrac saxlanır. Redaktor, ekran yazısı və profiler yükünü ayrıca göstər.
- Çıxış 1920×1080. **V1080** daxili 1920×1080, **V900** daxili 1600×900. Faktiki buferi, miqyaslama üsulunu və qrafika parametrlərini yaz. VSync, limit, dinamik ölçü və kadr yaratma söndürülür. Profillər arasında yalnız daxili ölçünü dəyiş. 900p nəticəsini 1080p adına yazma.
- Eyni toxum, səhnə, say, kliplər, marşrut və kamera ilə hər profilə ilk açılış, ayrıca 90 s isinmə və 3 × 90 s isti gediş. 20 dəqiqə fasiləsiz yükdən sonra eyni marşrutu yenidən ölç. Erkən bitən gediş ayrıca qeyd olunur. Sakit səhnə sıx döyüşü əvəz etmir.
- Xam təqdimat intervallarını ms ilə saxla. Orta FPS = 1000 × interval sayı / intervalların cəmi. Artan sıralamada p95 və p99 üçün 1-dən sayılan ceil(p × N) mövqeyini götür. İcraları birləşdirmə, faiz göstəricilərini ortalama. Hər gedişin ən uzun kadrını, 50 və 100 ms-dən uzun kadr sayını, CPU və GPU müddətini imkan daxilində ayrıca yaz.
- V1080 üçün hər isti və qızmış gedişdə orta ≥60 FPS tələb olunur. Kadr sabitliyi üçün p95 ≤1000/60 ms, p99 ≤1000/30 ms və hər kamera, idarə və animasiya keçidinin ±1 saniyəsində maksimum ≤50 ms təklif olunur. Orta hədəfin və kadr sabitliyinin hökmlərini ayır. İlk açılış ayrıca qiymətləndirilir. V900 yalnız yükün mənbəyini ayırmağa kömək edir və M1 hədəfini bağlamır.
- RAM üçün prosesin işçi dəsti və özəl ayrılmış yaddaşını ayır. GPU üçün yerli istifadə, cari büdcə, paylaşılan yaddaş və pikləri ayrı yaz. 4 GB etiketindən boş VRAM hesablaması çıxarma. On yenidən başlanğıcda eyni sabitləşmə nöqtələrini müqayisə et. Davamlı artımı saxlanmış obyektlərlə, büdcə aşımını kadr ləngiməsi və yaddaş köçürülməsi ilə tutuşdur. Tək pik sızma sübutu vermir.
- Xam jurnal və uyğun cihaz yoxdursa həmin göstəriciyə **ölçülməyib** yaz. Başqa GPU-dan FPS proqnozunu qəbul cədvəlinə daxil etmə.

## 5. Tapıntı və təhvil forması

Hər real problem üçün `docs/m1/qa/<ID>/` altında sənəd və paylaşılmasına icazə verilmiş sübut saxla. Orijinal PNG dəyişməz qalır. İşarələnmiş surəti ayrıca ver. Hərəkət qüsuruna əvvəl, qüsur anı və sonrakı kadrları, vaxt kodunu və mümkün olduqda qısa video əlavə et. Ekran yaranmırsa xəta pəncərəsi və ya terminal görüntüsü ilə xam jurnalı ver. Görüntü almaq mümkün deyilsə səbəbi açıq göstər.

| Sahə | Məzmun |
|---|---|
| Kimlik | M1-QA-NNN, P0–P3, təsir, məsul rol, qol və tam SHA, kart ID-si |
| Mühit | Paket həşi, səhnə, cihaz, versiya, profil, kamera, toxum, gediş, təkrar sayı |
| Təkrar | Başlanğıc vəziyyəti, nömrəli girişlər, vaxt və ya fizika addımı, gözlənilən və faktiki nəticə, tezlik |
| Dəlil | Kadrın növü, PNG, vaxt kodu, jurnal, istinad URL-i, ölçü vahidi, müqayisə və məhdudiyyət |
| Düzəliş | Müşahidəni ehtimal olunan səbəbdən ayır. Dəyişəcək resursu və ya sistemi, konkret müdaxiləni və qəbul həddini göstər. |
| Bağlanma | Köhnə və yeni SHA, əvvəl və sonra eyni bucaq, mənfi nəzarət, qonşu ssenari, nəticə və qalan risk |

Sonrakı təhvil qeydi üzrə hər qolun **son görünən SHA**, **son yoxlanan SHA**, **sınaq sahəsi**, **nəticə** və **açıq asılılıq** sahələri ayrı saxlanır. Eyni commitə dair başqa agentin “keçdi” qeydi müstəqil QA sütununa yazılmır.
