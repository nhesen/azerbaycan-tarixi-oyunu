# M1 · Süvari və qala üzrə bədii rəy

**Realistik görünüş üçün qəbul vermirəm.** Turkuaz üst geyimi, naxışlı yəhər örtüyü, dairəvi qalxan və tək tağ silueti seçilir. Yaxında isə əlcək barmaqları, gözlər və saç tutamları fiqurun qəlibdən çıxmış oyuncaq kimi görünməsinə səbəb olur. Əsas problem hərəkətdədir. Dönüşdə yerə basılı nallar sürüşür.

**Sübut növü** · World `ed54ec75464ad88689f40675c22dcfc45bf3dc66`, [mounted_review.tscn](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/ed54ec75464ad88689f40675c22dcfc45bf3dc66/prototype/m1/world). Agentin Godot nümayişindən 4 orijinal 1920×1080 PNG və 1280×720, 360 kadr, 15 s video. [Fayl həşləri](SHA256SUMS.txt). Aşağıda yalnız baxış üçün JPEG surətləri, kəsiklər və video kadrı verilib. Orijinallar dəyişdirilməyib. Bu materialları özüm çəkməmişəm. Səhnə mənbəyi arxivlə uyğunlaşır. PNG-lərin eyni yığımdan çıxdığını müstəqil yenidən renderlə təsdiqləmədim. Blender təsvirlərindən istifadə etmədim.

Döyüşdəki `courtyard.tscn` fərqlidir. Qapı x/y/z oxlarında təxminən 0,711 / 0,716 / 0,600 miqyaslanır. Döşəmə düzləşir, işığı Game qurur. Nümayişin kamera, ot, işıq, kölgə və təmas nəticələri avtomatik olaraq oraya daşınmır.

## K1 və V01–V04 · Siluet, yəhər və dayaq

![World nümayişindən ümumi görünüş. Sağ profilə yaxın bucaq və tək tağ](arch.jpg)

**Təkrar.** World nümunə layihəsində 4-cü kamera ilə ümumi siluetə, 1-ci ilə oturuşa, 3-cü ilə üzə bax. Eyni fazanı almaq üçün [sabit kadr əmri](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/tests/QA_R02.md) daha uyğundur. 4-cü bucaq tam ortoqrafik profil deyil. Atın boynu, cidovu, bel və sağrı xətti seçilir. Başın buruna doğru daralması, iri göz və qulağın qalın kənarı diqqəti çəkir. Qabaq ayaqların aşağı hissəsi xeyli hamar, oynaqların və vətərlərin relyefi zəifdir. Bu, rəssam müşahidəsidir. [Qarabağ atı haqqında məlumat](https://www.agro.gov.az/az/heyvandarliq/atciliq/qarabag-ati) ümumi istinaddır. Perspektivli kadrdan cins, cidov hündürlüyü və ya tarixi dövr haqqında dəqiq hökm çıxarmıram.

| Nümayiş, kamera 1 | GLB ilkin pozası, ölçü jurnalı |
|---|---|
| ![Sağ çəkmə və üzəngi](seat.jpg) | ![Təmas ölçülərinin mətn pəncərəsi](contact.png) |

- [17 yoxlamada](stock.txt) yəhər düyününün hesablanmış mövqedən ən böyük sapması 0,002 mm, şaquli gediş 31,75 mm-dir. Çanağın və parçanın bütün hərəkət boyu yəhərə oturduğu bundan çıxmır.
- [Müstəqil kəsik sınağı](contact.txt) `Saddle_coat` torunda hər iki tərəfdə x=±0,415 m, z=−0,18 m nöqtəsini ölçür. Dayaq üstü 0,837500 m, çəkmə altı 0,828004 m. Yerli nüfuzetmə 9,50 mm-dir. Çəkməni riyazi olaraq 30 mm qaldıran nəzarət 20,50 mm boşluq göstərir. Oyun kamerasında görünməsi hələ sübut edilməyib. Çəkmənin pəncəsi və dabanına da şüalar ver, daxili səthləri yana baxışda yoxla.
- `Rein_arm` sahəsində iki yerdə cilov tilləri əl üçbucaqlarını kəsir. İlkin pozada lokal təmas var. Hərəkətdə barmaq sıxlığı və əl–cilov məsafəsi açıqdır. Hər iki üzdən bilək, barmaq və üzəngi yaxın planı lazımdır. Çəkmə ilə üzənginin eyni sərt torun hissələri olması müstəqil ayaq animasiyasını təsdiqləmir.
- Sağ qolda qılınc və əl bir torla hərəkət edir. Sinə lövhələri və dizlik bu kadrlarda seçilir. Zirehin qaçış, minmə, zərbə və blok zamanı parçadan keçməməsinə qəbul verilmir. Demo həmin keçidləri təqdim etmir. [005-in dönüş dəlili](turn.png) mərhələdə daha ciddi qüsurdur.

### M1-QA-010 · P2 · World · İnsan üzü, barmaqlar və atın gözü

![Zireh PNG-sindən 800×695 piksel kəsik, böyüdülməyib](face.jpg)

**Təkrar və təsir.** `M1_Godot_Zireh.png` faylını 100% ölçüdə aç, (625,260) başlanğıclı 800×695 sahəyə bax. Göz qapağı ilə yanaq arasında keçid zəifdir. Saqqalın aşağı kənarı bərk pazlar kimi bitir. Dörd barmaq eyni qalınlıqda yumru silindrlər kimi üst-üstə düzülür. Atın yaxın gözü dairəvi parlaq muncuq təsiri yaradır. Dəbilqə və sinədə metal işıq tutur, kənar və geniş səthlərdə aşınma fərqi azdır. Yaxın planda üslub hədəfə çatmır.

**Düzəliş və qəbul.** İlk variantda işığı dəyişmədən göz qapağının göz kürəsini örtməsini, əlcəyin oynaq qatlarını, baş barmaq dayağını, saqqal və yalın uclarını düzəlt. Sonra ayrıca dəri, parça və metalın kobudluğunu dəyişib nəticəni müqayisə et. 3-cü kamerada ön və ¾ baxışda göz konturu, barmaq bükümü və qılınc tutuşu seçilməli, yan işıqda üç material aydın fərqlənməlidir. Zərbə zamanı əl ilə dəstəyin ayrılmaması oyun kadrında təsdiqlənməlidir.

### M1-QA-011 · P2 · World · Arxadan quyruq sərt lentlərə ayrılır

![World, kamera 2. Sarkmış quyruq və qapıya arxa yanaşma](rear.jpg)

**Təkrar və təsir.** `M1_Godot_Kecid.png`-də sağrıdan yerə qədər uzanan paralel parlaq zolaqlara bax. Videoda 2–4 və 12–14-cü saniyələrdə oxşar arxa bucağı tutuşdur. Quyruğun xarici silueti bir neçə sərt, arası açıq uzun zolaq kimi görünür. Dırnaq və quyruq eyni sahəyə düşür. Adi izləmə bucağında problem portret qədər nəzərə çarpır.

**Düzəliş və qəbul.** Kökdə sıxlıq, uca doğru daralma, müxtəlif uzunluq və əyrilik ver. Hərəkəti sağrıdan uca gecikdir. İlk sınaqda kamera, işıq və məsafə dəyişməsin. 1080p-də dayanma, addım və dönüşün arxa planında iri düz yarıqlar, dırnaqla davamlı kəsişmə və ani istiqamət sıçrayışı görünməməlidir.

## K2 · Peşəkar oyunlarla eyni istiqamətdən baxış

![World videosundan 14-cü saniyə. Qapıya üçüncü şəxs görünüşü](t14.jpg)

| Cüt | Uyğunluq və hədd | Praktik fərq |
|---|---|---|
| World 00:14,00 və [Red Dead Online, yarış zamanı arxa oyun kamerası](https://media.vandal.net/m/11-2018/201811301021564_3.jpg) | Hər ikisi 16:9, arxadan, at tam görünür. World-da lələkdən quyruğa kadrın təxminən 53%-i, istinadda təxminən 55–60%-i. World-un kamera kodu bu anda təxminən 46,7° FOV verir. İstinad sabit HUD kadrıdır, zaman və FOV məlum deyil. | World-da yandan günəş, tağ altında kölgə və tünd quyruq var. İstinadda arxa-yan işıq və toz fonunda ayaqlar daha aydın ayrılır. Yarışın hərəkət fazası fərqlidir. Ancaq arxa siluet, işıq və yol dərinliyi tutuşdurulur. |
| World kamera 2 və [RDR2, qala girişinə yaxınlaşma](https://gameranx.com/wp-content/uploads/2018/11/Unique-Hats-Red-Dead-Redemption-2-2018-11-04-20-05-01.mp4_000474676.jpg) | Arxa 16:9. World 46°, süvari təxminən 71%. [Gameranx](https://gameranx.com/features/id/164784/article/red-dead-redemption-2-unique-hats-locations-secret-customization-guide/) kadrında alt hissə kəsilir. Qarşı tərəfin FOV və dəqiq vaxtı məlum deyil. | Tağ və taxta girişin işıqlı fondan ayrılması müqayisə olunur. RDR2-də yol kənarında iri qaya və alçaq otların ölçü keçidi daha müxtəlifdir. World-da qızılı qalxan oxunur, qılıncın incə xətti daş tikişlərində itir. |

**Məhdudiyyət.** Bunlar eyni istiqamətdən təxmini kompozisiya müqayisələridir. İstinadlarda bucaq və meyli ±5° dəqiqliklə təsdiqləmək mümkün olmadı. Eyni addım fazasında tam kalibrlənmiş K1, K2, K3 müqayisəsi açıqdır. Reklam renderi, foto rejimi və modlu xəritə etalon götürülməyib. Başqa oyunların şəkilləri repoya köçürülməyib.

### M1-QA-012 · P3 · World · Qala səthləri və yol kənarı təkrarlanır

**Təkrar.** [Kamera 4](arch.jpg) ilə tağ üstündə rozetləri, [kamera 2](rear.jpg) ilə divar dibini və yol kənarını, [00:14](t14.jpg) ilə keçidin kölgəsini tutuşdur. Daş fakturası və tağın kənar relyefi oxunur. Divarın aşağı və yuxarı hissələrində rəng və köhnəlmə oxşardır. Bir neçə rozet eyni dərinlikdədir. Otların çoxu oxşar sarı-yaşıl dəstələrlə bitir. İşıqlı tərəfdə belə fənərlər eyni aydın sarı səth verir. Tünd hissədə qılıncın görünüşü zəifləyir.

**Düzəliş və qəbul.** Daşın aşağı sıralarına az miqdarda toz və axıntı izi, bitkilərə qrup ölçüsü və hündürlük fərqi, fənərə gün işığına uyğun emissiya ver. İlk keçiddə təkrarı azalt, növbəti keçiddə işığı ayrıca yoxla. Eyni marşrutda yol–ot sərhədi, daşın aşağı hissəsi və keçidin işıqlı/kölgəli tərəfi seçilməlidir. Kölgə titrəməsi, sızma və real rəqibin oxunması yalnız döyüş videosu ilə qiymətləndirilə bilər.

**Memarlıq.** [Əvvəlki V07 istinadları](../M1-QA-002/README.md) tək keçid seçimini dəstəkləyir. Qoşa girişin müasir görünüşünü XV əsr səhnəsinə avtomatik daşımaq düzgün olmaz. İki dairəvi bürc, rozetlər, fənərlər və asma parça bədii seçimlərdir. Layihə konkret tarixi ölçülü rekonstruksiya kimi qəbul edilmir.

## Növbəti vizual təhvil

K1-də eyni döyüş süvarisini yandan, K2-də tağa yaxınlaşan anda, K3-də isə qarşılıqlı zərbə və blokda göstər. Hər birində 1920×1080 orijinal PNG, oyun SHA-sı, paket həşi və kamera məlumatı saxla. Bir fasiləsiz videoda yerində dönmə, keçid, zərbə, müdafiə və dayanma görünsün. Yalnız bu çəkilişlərdən sonra üz, material, işıq, təmas və keçidlərə yekun hökm vermək olar.


## GLB-lərin texniki inventarı

Dörd GLB-nin JSON bölməsində indeks saylarını üçə bölüb topladım. Xarici şəkil ünvanı tapılmadı. Bu saylar bütün səhnənin bir kadrda çəkilən üçbucaq yükünü və ya VRAM sərfini göstərmir.

| Fayl | Tor | Üçbucaq | Daxili şəkil | Skeletə bağlı dəst | Klip |
|---|---:|---:|---:|---:|---:|
| gate.glb | 10 | 44 992 | 10 | 0 | 0 |
| horse.glb | 1 | 77 480 | 2 | 1 | 2 |
| landscape.glb | 8 | 92 604 | 11 | 0 | 0 |
| rider.glb | 6 | 57 382 | 17 | 0 | 0 |
