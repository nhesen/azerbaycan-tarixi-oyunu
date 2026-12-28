# Qala qapısı · qərar və yoxlama cədvəli

**M0-v1 · AI & History · 29 dekabr 2026 · Təhvil 1**  
**İstifadəçilər** — oyun tərtibatçısı, dünya və qrafika qrupu, müstəqil yoxlayıcı. **Status** — sənəd üzərində hesablanmış gözləntilər. İcra, müşahidə və ölçmə aparılmayıb.

Əsas sual budur. Sərkərdə piyadaları saxladıqdan sonra oxçuya keçmək hansı yeni dəlili verir və geri qayıdan oyunçu əmri niyə dəyişir?

- **Əmrlə həll.** Sərkərdə geniş yolun açıq qaldığını özü görür. Piyadalar qapını saxlayır, 06-ya “İrəlilə” verilir. Hazırkı mövqelərdən hərəkət başlanır. Oxçuya keçmədən, bir ox da sərf etmədən meydanı qorumaq mümkündür.
- **Baxışın faydası.** Eyni başlanğıcda döngə sərkərdənin görmə xəttini kəsir. 05-in göz səviyyəsində dost qalxanı atış xəttini bağlayır və yandakı boşluqdan geniş yol görünür. Oyunçu yayı endirir, geri qayıdır, 06-nı geniş yola göndərir, keçidi tutan piyadaların əmrini saxlayır. Başqa variantda yalnız ön dəstəni əvvəlcədən seçilən açıq mövqeyə irəlilədir. Səbəb soruşulanda “qalxan”, “yol” və ya başqa konkret dəlil qeydə alınır. Geri dönüş heç kimi yerindən tərpətmir.

Bir bədii Bakı qapısı, dar piyada keçidi, geniş süvari yolu, eyni səviyyəli bir meydan, yerli rəqib. Hər tərəfdə 01 atlı sərkərdə, 02–04 piyada, 05 piyada oxçu, 06 süvari. Cəmi 12 insan, 4 at, hər oxçuya 8 ox. İki əmr, bir istiqamətdə zərbə, blok, keçid və yenidən başlama. M1-in 48 insanı və 14 atı ayrıca yükdür. Tarixi döyüş bu sınağa daxil deyil.

## 1. Hansı qərar qüvvədədir?

**Sahibin təsdiqi** yalnız R01a (330-dan fasiləsiz 30 saniyə 360-da qalib gəlir), R01b (tam itki dərhal yekundur, ikitərəfli tam itkidə qalib yoxdur) və R02-dir (varis komandanlığı götürür və hər iki tərəf yeni əmr verə bilir). Audit §7.1, 315-ci sətirdəki əmr və planlayıcı qadağası ləğv edilib. Burada və aşağıda sənəd yerləri **sətir** nömrələridir. Qalan ortaq texniki seçimlər M0-v1 işçi variantıdır. “Təklif” yazılan hədlər əlavə yoxlama üçün seçilib.

**Bir zaman xətti.** Real vaxt ayrıca qeyd olunur. Giriş, hazırlıq, açıq fasilə və yerli fokus itkisi döyüş saatını və nəzarəti birlikdə saxlayır. Seçim, təhvil, kamera və görüntünün gecikməsi saxlamır. Simulyasiya 360-ı keçmir. 30 saniyəni ekranın yuvarlaq rəqəmi ilə ölçmə. Addım sərhədi aşırsa, əvvəl həqiqi giriş, çıxış və son hədd anlarını ayır. Eyni zaman damğalı hadisələri birlikdə emal et.

**Cədvəldəki ardıcıllıq işarələri** aşağıdakı tam sıranın dəyişən hissələridir. Hər sətirdə göstərilməyən mərhələlər də eyni sıra ilə keçir.

1. **H** — əvvəlki vəziyyətdə etibarlı hərəkətləri, təmasları, giriş niyyətlərini və artıq uçan oxun dəyməsini topla. Bir-birini eyni anda vuran iki şəxs də zərbə vura bilər.
2. **İ** — bütün həmin zərbələri əvvəlki vəziyyətdən hesabla, bütün itkiləri bir dəfə tətbiq et.
3. **V** — sağ qalanlar üzrə komandanı, idarəçini və qayıdışı həll et. İtirilmiş hədəfə keçidi rədd et. Keçmiş basışı təkrarlama.
4. **O** — itki və açıq ləğvi nəzərə al, qanuni buraxılışı sursatla birlikdə bir dəfə yaz. **M** — son sağ heyət, hərəkət izi və mərtəbə üzrə meydanı yenilə. Eyni anda rəqibin girişi 30-un təsdiqindən əvvəldir.
5. **T → N → Z** — tam itkilər, sonra fasiləsiz 30, sonra ümumi 360. İlk uyğun səbəb yekundur. **Y** — döyüş nömrəsinə bir yekun və ən çox bir bölgə dəyişikliyi. Sonrakı girişlər rədd edilir. Yekun anındakı göstərici arxivdə saxlanır.

Döşəmə eyni olmalıdır. Piyadanın gövdə kökü, atlının yəhərindəki sürücü nöqtəsinin yerə proyeksiyası və sərhədin özü daxildir. Silah ucu, at gövdəsi, sürücüsüz at, ox və sıradan çıxmış insan sayılmır. Döyüşə qadir yaralı sayılır. Hər iki tərəf daxil olduqda və ya meydan boşaldıqda sayğac sıfırdır. Eyni tərəfin boşluqsuz əvəzlənməsi başlanğıcı saxlayır.

## 2. R01 və R02 · müstəqil gözləntilər

**Oxunuş.** Hər əsas hal sıfırdan başlayır. “Sonra” yazılan alt-sətirlər işarələnən başlanğıcın davamıdır. Başqa göstəriş yoxdursa A izlənir, hər iki tərəf sağdır, meydan boşdur, sahib və rəng B-dir. Şəxs sütunlarında tərəfsiz rəqəm A-ya aiddir. İ hərəkətə nəzarəti, K komandanlığı, Q qayıdış düyməsini, G kamera hədəfini bildirir. “S” qüvvədəki “Mövqeyi saxla”, “İr” yeni “İrəlilə”dir. “S son” son qəbul edilmiş əmrin arxividir, artıq icra olunmur. Ox sütunu **ehtiyat / yeni uçan ox** sayıdır, 8/0 standart başlanğıcdır. İtirilmiş oxçunun rəqəmi son uçotdur. Uçuş sayı ayrıca dəymə hadisəsinədək verilir. B→A bir yazı, B isə əvvəlki sahib və rəngin saxlanmasıdır. Tire tətbiq olunmayan sahədir. δ bir sabit addımdır. “Davam” yalnız göstərilən anı bildirir.

### 2.1. Vaxt, sərhəd və yekun

| Hal və giriş | Sıra | Nəzarət, oyun saniyəsi | Gözlənilən nəticə və səbəb | İ | K | Q | G | Əmr | Ox | Bölgə | Faktiki nəticə |
|---|---|---|---|---|---|---|---|---|---|---|---|
| M0-01a · 100 A, 129 B girir | H→M→N | A29→0 | Davam, mübahisəli | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-01b · sonra 135 B çıxır | H→M | A0 | Yeni başlanğıc 135 | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-01c · sonra 165 | M→N→Y | A30 | A, fasiləsiz 30 | 01 | 01 | 01 | 01 | S son | 8/0 | B→A | yoxlanmayıb |
| M0-02a · 329 A | M→N→Y | 359-da A30 | A 359-da, 360-a çatmır | 01 | 01 | 01 | 01 | S son | 8/0 | B→A | yoxlanmayıb |
| M0-02b · 330 A | M→N→Y | 360-da A30 | A, R01a vaxtdan əvvəl yoxlanır | 01 | 01 | 01 | 01 | S son | 8/0 | B→A | yoxlanmayıb |
| M0-02c · 331 A | M→N→Z→Y | 360-da A29 | Qalib yoxdur, vaxt bitdi | 01 | 01 | 01 | 01 | S son | 8/0 | B | yoxlanmayıb |
| M0-03a · 330 A, B 360−δ | H→M→Z→Y | 30−δ→0 | 360-da qalib yoxdur, B içəridə | 01 | 01 | 01 | 01 | S son | 8/0 | B | yoxlanmayıb |
| M0-03b · B 360-da xəttə çatır | H→M→N→Z→Y | 360-da 0 | Qalib yoxdur, sərhəd daxildir | 01 | 01 | 01 | 01 | S son | 8/0 | B | yoxlanmayıb |
| M0-03c · B 360+δ üçün nəzərdə tutulub | M→N→Y | 360-da A30 | A, gec giriş emal edilmir | 01 | 01 | 01 | 01 | S son | 8/0 | B→A | yoxlanmayıb |
| M0-04a · 100 A02, 115 çıxır, A03 eyni anda girir | H→M→N→Y | 115-də 15, 130-da 30 | A 130-da, boşluq yoxdur | 01 | 01 | 01 | 01 | S son | 8/0 | B→A | yoxlanmayıb |
| M0-04b · A03 115+δ-də | H→M, H→M→N→Y | 115-də 0, 115+δ-də A0 | A 145+δ-də, yeni 30 | 01 | 01 | 01 | 01 | S son | 8/0 | B→A | yoxlanmayıb |
| M0-04c · 115-dən boş | H→M→Z→Y | 0 | 360-da qalib yoxdur | 01 | 01 | 01 | 01 | S son | 8/0 | B | yoxlanmayıb |
| M0-05a · yalnız boş at | H→M | 0 | Davam, insan yoxdur | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-05b · yalnız qadir yaralı A02 | H→M | A0-dan artır | Davam, 30 qalsa A qalib | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-05c · yalnız sıradan çıxmış A02 | İ→V→M | 0 | Davam, fəaliyyətsizdir | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-05d · A05 üst keçiddə | H→M | 0 | Davam, aşağı qat boşdur | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-05e · B06 iki ölçü arasında kəsir, X02 | H→M giriş, H→M çıxış | girişdə 0, çıxışda A0 | Davam, A ən tez çıxış+30-da qalib | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-05f · eyni B06 üst qatda | H→M | A vaxtı saxlanır və artır | Alt qatda rəqib yoxdur | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-06a · 120 A, 150-də son B itir | H→İ→V→M→T→Y | A30 | A, tək səbəb B-nin tam itkisidir | 01 | 01 | 01 | 01 | S son | 8/0 | B→A | yoxlanmayıb |
| M0-06b · eyni anda son A və B itir | H→İ→V→M→T→Y | 30 həddində boş→0 | Qalib yoxdur, ikiqat tam itki | — | — | — | — | — | — | B | yoxlanmayıb |
| M0-07a · 100 A, 129 fasilə | dayan→bərpa→M→N→Y | real 134-də oyun 129, A29 | Oyun 130, real 135-də A | 01 | 01 | 01 | 01 | S son | 8/0 | B→A | yoxlanmayıb |
| M0-07b · 129 fokus itkisi | dayan→bərpa→M→N→Y | real 134-də oyun 129, A29 | Oyun 130, real 135-də A | 01 | 01 | 01 | 01 | S son | 8/0 | B→A | yoxlanmayıb |
| M0-07c · 129 seçim, 5 s sonra qəbul | M→N→Y | real və oyun 130, A30 | A, 134-də sorğu gecdir | 01 | 01 | 01 | 01 | S son | 8/0 | B→A | yoxlanmayıb |
| M0-07d · 129 dərhal qəbul, 5 s görüntü | V→M→N→Y | real və oyun 130, A30 | A, kamera vaxtı dayandırmır | 05 | 01 | 01 | 05 | S son | 8/0 | B→A | yoxlanmayıb |

M0-05e üçün giriş və çıxış anları hərəkət parçasının sərhədlə kəsişməsindən alınır. Məsələn, 129,2–129,4 arasında keçid 100-dən yığılan vaxtı silir, A ən tez 159,4-də qazanır. Giriş artıq yekundan sonradırsa nəzərə alınmır. M0-07-də real saatın başlanğıcı döyüşlə eyni götürülüb, əlavə fasilə yoxdur. Seçimin təsdiq anı verilmədiyindən c və d fərqlidir.

### 2.2. İdarə, varis, buraxılış və təkrar

B tərəfi üçün İ həmin şəxsin yerli bot idarəsidir. Q məntiqi qayıdış ünvanıdır. Botda insan kamerası yoxdur. G sütununda mötərizə daxilində yalnız tərəflər dəyişdirilib B-ni insan idarə etsə görünəcək hədəf verilir. M0-11–12-də gərmə 05-dədir. M0-15-də 06 əmr alan sağ dəstə kimi seçilib.

| Hal və giriş | Sıra | Nəzarət | Gözlənilən nəticə və səbəb | İ | K | Q | G | Əmr | Ox | Bölgə | Faktiki nəticə |
|---|---|---|---|---|---|---|---|---|---|---|---|
| M0-08a · qəbuldan əvvəl 05 itir | İ→V→O | 0 | Keçid rədd, 01 qalır | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-08b · 05-dən qadir yaralı 01-ə | V | 0 | Qayıdış qəbul, yara qalır | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-08c · yol bağlı, 01 sağ | V | 0 | Qayıdış qəbul, fiziki yol lazım deyil | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-08d · 01 modeli gec, 05 sağ | V gözlə→V | 0 | Təhlükəsiz gözlə, hazır olanda bir təhvil | 05→01 | 01 | 01 | 05→01 | S | 8/0 | B | yoxlanmayıb |
| M0-08e · gözləyən 05 də itir | İ→V | 0 | 01 dərhal məntiqi idarədə, müvəqqəti görünüş | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-09a · 05 sağ, 01 itir | İ→V | 0 | A02 varis, 05-də qal, yeni əmr mümkündür | 05 | 02 | 02 | 05 | S, gec 01 rədd | 8/0 | B | yoxlanmayıb |
| M0-09b · B05 sağ, B01 itir | İ→V | 0 | B02 varis, bot planlamağa davam edir | B05 | B02 | B02 | — (B05) | S, gec B01 rədd | 8/0 | B | yoxlanmayıb |
| M0-10a · idarədəki 05 itir | İ→V→O | 0 | Sağ 01-ə məcburi dönüş | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-10b · 05 və 01 itir, yalnız 03/04 sağ | İ→V→O | 0 | Bir seçim, varis 03, 04 əmr ala bilər | 03 | 03 | 03 | 03 | S | 8/0 | B | yoxlanmayıb |
| M0-10c · A-da heç kim qalmır | İ→V→O→T→Y | 0 | B dərhal qalib, A varissiz | — | — | — | — | — | 8/0 | B | yoxlanmayıb |
| M0-11a · 05-dən 01-ə, gərmə ləğvi | V→O ləğv | 0 | Avtomatik atış yoxdur | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-11b · eyni giriş, etibarlı buraxılış | V→O qəbul | 0 | Bir ox, ilk sahibi A05 | 01 | 01 | 01 | 01 | S | 7/1 A05 | B | yoxlanmayıb |
| M0-12a · 05 itkisi t−δ, t-də qayıt və burax | İ→V, V→O rədd | 0 | İdarə artıq 01-də, atıcı yoxdur | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-12b · itki, qayıdış və buraxılış t-də | H→İ→V→O rədd | 0 | İtki üstündür, bir təhvil | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-12c · itki t+δ | V→O qəbul, İ→V | 0 | t-də ox çıxır, itkidən sonra da A05-indir | 01 | 01 | 01 | 01 | S | 7/1 A05 | B | yoxlanmayıb |
| M0-12d · t-də açıq ləğv, 05 sağ | V→O rədd | 0 | Ləğv buraxılışı qabaqlayır | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-13a · A06 itir, at qapıda və ya xəttdə | İ→V→M | 0 | Fiziki maneə ola bilər, payı sıfır | 01 | 01 | 01 | 01 | S | 8/0 | B | yoxlanmayıb |
| M0-13b · itirilən sürücü idarədəki A01-dir | İ→V→M | 0 | A02 varis, boş at əmr almır | 02 | 02 | 02 | 02 | S | 8/0 | B | yoxlanmayıb |
| M0-13c · yalnız atın sıradan çıxması | giriş bağlı | — | M0-da bağlı, təhlükəsiz piyada keçidi tələb edir | — | — | — | — | — | — | — | yoxlanmayıb |
| M0-14a · 165 A, ekran iki dəfə | N və ya T→Y | A30 və ya 0 | Bir A qələbəsi, ikinci açılış yalnız oxuyur | 01 | 01 | 01 | 01 | S son | 8/0 | B→A | yoxlanmayıb |
| M0-14b · sonra iki təkrar basışı, gec əmr | Y→yeni döyüş→rədd | 0, oyun 0 | Bir yeni döyüş, köhnə nömrə keçmir | 01 | 01 | 01 | 01 | yeni S | A8/0, B8/0 | A¹ | yoxlanmayıb |
| M0-15a · A01 və A02 itir, 05 idarədə | İ→V | 0 | İlk varis A03 | 05 | 03 | 03 | 05 | S | 8/0 | B | yoxlanmayıb |
| M0-15b · sonra İr, ardınca gec A01 | V→qəbul→rədd | 0 | A03-ün 06-ya əmri qalır | 05 | 03 | 03 | 05 | 06 İr, qalan S | 8/0 | B | yoxlanmayıb |
| M0-15c · sonra A03 itir | İ→V | 0 | A04 ikinci varis, əmr təkrarlanmır | 05 | 04 | 04 | 05 | 06 İr, qalan S | 8/0 | B | yoxlanmayıb |
| M0-15d · B01/B02 itir | İ→V | 0 | İlk varis B03 | B05 | B03 | B03 | — (B05) | S | 8/0 | B | yoxlanmayıb |
| M0-15e · sonra B03 İr, gec B01 | V→qəbul→rədd | 0 | Botun B06-ya yeni əmri qüvvədədir | B05 | B03 | B03 | — (B05) | B06 İr, qalan S | 8/0 | B | yoxlanmayıb |
| M0-15f · sonra B03 itir | İ→V | 0 | B04 ikinci varis, planlayıcı işləyir | B05 | B04 | B04 | — (B05) | B06 İr, qalan S | 8/0 | B | yoxlanmayıb |
| M0-16a · tək 05, 7 ox, B≥2 | V→M | A10 | Özü komandirdir, qayıdış yerində, ünvan yoxdur | 05 | 05 | 05 | 05 | S, başqa alıcı yox | 7/0 | B | yoxlanmayıb |
| M0-16b · 05 və 06 sağ, B kənarda | V→M | A10 | 05 komandir, 06-ya yeni əmr açıqdır | 05 | 05 | 05 | 05 | S, 06 seçilə bilir | 7/0 | B | yoxlanmayıb |

¹ **Qərar boşluqları.** M0-14-də qələbənin səbəbi verilməyib. A 135-dən təkdirsə N, meydan boşkən son B 165-də itirsə T yazılır. Yeni döyüş üçün təklif əvvəlki yazını daşımaqdır (A). Müstəqil sınaq şablonu seçilərsə başlanğıc B ola bilər. Hər ikisində bitmiş döyüşün B→A yazısı bir dəfə qalır. Təkrar düyməsi köhnə ekranın döyüş nömrəsini daşıyır, ilk qəbul o nömrə üçün təkrarı bağlayır. Yeni döyüşdə gec əmr, yol, ox, itki, tutulmuş düymə və ekran yeniləməsi qüvvəsizdir. X06-da yazıdan əvvəl bərpada çatışmayan bir yazını tamamla, yazıdan sonra mövcudu oxu.

**Digər fərziyyələr.** M0-08d üçün göstərilən üsul sağ 05-i hazır modelədək saxlamaqdır. Alternativ, sağ 01 üçün etibarlı müvəqqəti görüntü varsa dərhal 01-ə keçməkdir. Görüntü üçün təhlükəsiz əvəz və qəbul anı qərar tələb edir. M0-13-də sürücünün kimliyi, M0-15-də əmrin ünvanı girişə yazılmalıdır. 06 əvəzinə sıradan çıxan tək 03 seçilmiş olsaydı həmin fərdi əmr alıcısız bitərdi. M0-16b-də oyunçu 06-nı idarə etsəydi K və Q yenə 05, İ və G isə qayıdanadək 06 olardı. Hər iki 16-da müdaxiləsiz daha 20 oyun saniyəsi kifayətdir, ümumi həddə qədər 20 saniyə qalması şərtilə.

**Menyu mətni.** “Komandir sizsiniz. Əmr alacaq başqa döyüşçü qalmayıb.” Əmr düyməsi səbəblə sönür, şəxsi hərəkət, blok və etibarlı atış qalır. 06 sağdırsa menyu ünvanı seçməyə imkan verir. Qayıdış cari şəxslə üst-üstə düşürsə kamera sıçramır.

**Təhvil müqaviləsi.** Hər tərəfin döyüşə qadir sağ insanları arasından ən kiçik sabit nömrə bütün eynianlı itkilər silinəndən sonra bir dəfə seçilir. Yenidən nömrələmə aparılmır. İtirilmiş komandanın səlahiyyət dövrü bağlanır. Əvvəldən qəbul edilmiş dəstə əmri öz nömrəsi ilə yaşayır. Gec sorğu köhnə dövrə bağlı olduğu üçün qəbul edilmir. Eyni düymə basışı yenidən əmrə çevrilmir. Yeni komandirin menyusu dərhal işləyir. İdarə dəyişəndə köhnə şəxs öz yerindən və mövcud əmrindən davam edir, at, silah, yara, mərmi, bərpa müddəti və mövqe sıfırlanmır. Varisə ötürülən yalnız alınmış dəstə xəbərləri, açıq status və öz yaddaşıdır. Ölən şəxsin demədiyi müşahidə itir. Yolda olan etibarlı xəbər faktiki çatdığı anda və ilkin yaşı ilə işlənir.

## 3. Bir çətinlik · Sərkərdə

Bot əvvəl hüququnu, mövcud dəstələri, qorunan ehtiyatı, yolun açıq və profilə uyğun olmasını, əmrin mümkünlüyünü yoxlayır. Bağlı yön, itirilmiş dəstə və bölünməyən tək nəfərlə bölmə çıxarılır. Naməlum təhlükə üçün son etibarlı müşahidənin yaşı və qeyri-müəyyənlik saxlanır. Xəbər yoxdursa təhlükəni sıfır yazıb üstünlük vermə. Eyni ilkin neytral qiyməti və səbəbi qeyd et. Heç bir yol mümkün deyilsə təhlükəsiz yerdə dayan və yeni hadisə gözlə.

Audit 194-də “mövqe dəyişmək” geniş anlayışdır. 207-də “hamısını göndər” həmin anlayışın yalnız bir halıdır. Bu cədvəldə üçüncü plan **bütün sərbəst ehtiyatı bir istiqamətə göndərir**. Məcburi mühafizə dəstəsi yerində qalır. Hər plan oyunçunun iki əmrindən uyğun olanını ünvanlı verir.

| Sabit sıra və plan | Meydan × 0,45 | Məlum təhlükəni qarşılama × 0,30 | Çatma × 0,15 | Qalan ehtiyat × 0,10 | Cəm |
|---|---:|---:|---:|---:|---:|
| 1. Saxla | 1,00 | 0,30 | 1,00 | 1,00 | 0,790 |
| 2. Böl | 0,90 | 0,80 | 0,80 | 0,50 | 0,815 |
| 3. Hamısını göndər | 0,20 | 1,00 | 0,70 | 0,00 | 0,495 |

Sütunlar vurulmamış girişlərdir. Məsələn, Böl üçün 0,405 + 0,240 + 0,120 + 0,050 = 0,815. Saxla üçün təhlükəyə cavab 0,65-ə qalxsa cəm 0,895 olar. Təhlükənin çəkisindən meydan çəkisinə x köçürüləndə Böl üstünlüyü 0,025 − 0,60x olur. Təxminən 4,17 faiz bəndi ilk seçimi dəyişə bilir. Bu hesablar sınaq nümunəsidir.

| Giriş | Qərar və səbəb | Faktiki nəticə |
|---|---|---|
| Cari yoxdur, cədvəldəki üçü mümkündür | Böl. İlk bərabərlikdə nömrə sırası işləyir | yoxlanmayıb |
| Cari Saxla 0,790, Böl 0,790 | Saxla, fərq 0 | yoxlanmayıb |
| Cari Saxla 0,790, Böl 0,815 | Saxla, 0,025 kifayət etmir | yoxlanmayıb |
| Cari Saxla 0,790, Böl 0,840 | Saxla, düz 0,050 həddi aşmır | yoxlanmayıb |
| Cari Saxla 0,790, Böl 0,841 | Böl, 0,051 ciddi şəkildə böyükdür | yoxlanmayıb |
| Cari Böl mümkünsüz, Saxla 0,790, Hamısını göndər 0,495 | Saxla, dəyişmə həddi tətbiq edilmir | yoxlanmayıb |

Müqayisə ekranda yuvarlaqlaşdırmadan əvvəl eyni dəqiqlikdə aparılır. Hər qərarda çıxarılan planların səbəbi, cari, birinci və ikinci namizəd, dörd giriş, fərq və əmr nömrəsi yazılır.

**Bölük.** Əmri tanı → uyğun yanaşma nöqtəsi tap → sıranı daralt → yer al → keç → çıxışı boşalt → yenidən düzül. Müdafiə zamanı növbə yerini əsassız tutma. Qısa yerli müdafiə bitəndə eyni nömrəli qüvvədəki tapşırığa qayıt. Ləğv və ya itkidə ayrılmış yeri və köhnə yol sorğusunu burax.

| Əsgər vəziyyəti | Giriş və icazə | Çıxış və kəsilmə |
|---|---|---|
| Gözləmə və müdafiə | S və ya çatıb, yerini saxla, təhlükəyə dön | İr və açıq yol → hərəkət, təmas → blok |
| Hərəkət | Etibarlı yol, öz növbəsi, idarəçi təkdir | Məqsəd → gözlə, maneə → dayan və səbəbi göstər |
| Hazırlıq və zərbə | Silah hazır, bir niyyət, bir istiqamət | İlk uyğun təmas və ya boş zərbə → bərpa, itki → son |
| Blok | Vaxtında müdafiə, uyğun istiqamət | Təmasın nəticəsini bir dəfə yaz, təhlükə bitəndə cari əmrə qayıt |
| Bərpa | Təkrar hücum bağlı, qalan müddət təhvildə qalır | Müddət bitəndə mövcud əmri yenidən yoxla |
| Sıradan çıxıb | Hər aktiv vəziyyətdən, idarə və yer buraxılır | Eyni döyüşdə çıxış yoxdur |

### 3.1. Yayın səkkiz vəziyyəti

| Hal | Giriş | İcazə və çıxış | Ləğv və ya itki |
|---|---|---|---|
| Hazır | Qadir şəxs, yay, ox, bərpa bitib | Yeni niyyət → Gərmə | Silah yox → Silahsız, ox yox → Oxsuz, itki → son |
| Gərmə | Tək qüvvədəki atış niyyəti | Qanuni buraxılış, sursat, ayıq atıcı və sərbəst çıxış → Buraxılış | Könüllü dayandırma, yıxılma, bağlı çıxış → Endirmə. İtki dərhal son |
| Endirmə | Gərmə buraxılmadan kəsilir | Müddət bitənədək atma bağlıdır. Sonra sıra ilə itki → Sıradan çıxıb, yay yox → Silahsız, yay var və ox yox → Oxsuz, hər ikisi var → Hazır | İkinci ləğv təsirsizdir. Yeni gərmə üçün təzə giriş lazımdır. İtki gözləmir |
| Buraxılış | Əvvəlcədən etibarlı niyyət son yoxlamadan keçir | Eyni hadisədə bir ox yaranır, 8→7, sonra Bərpa | Eyni anda itki və ya açıq ləğv varsa bu hala daxil olma. Sonrakı ləğv oxu silmir |
| Bərpa | Buraxılış qeydi var | Müddət bitəndə yay və ehtiyata görə Hazır, Oxsuz və ya Silahsız | Keçid vaxtı sıfırlamır, itki → son |
| Oxsuz | Yay var, ehtiyat 0 | Atmaq bağlı, qanuni ehtiyat yaranarsa Hazır | Yay itərsə Silahsız, insan itərsə son |
| Silahsız | Yay yoxdur | Atmaq bağlı, yay qayıdarsa ehtiyata görə Hazır və ya Oxsuz | Təhvil silah yaratmır, itki → son |
| Sıradan çıxıb | Qabiliyyət itirilib | Atış və idarə bağlı, çıxış yoxdur | Əvvəlki oxun uçuşu müstəqildir |

Gərilmiş yayın idarəçisini dəyişmək özlüyündə buraxılış yaratmır. Əvvəlki etibarlı buraxılış niyyəti eyni addımda bir dəfə qiymətləndirilir. Belə niyyət yoxdursa təhlükəsiz endirmə təklif olunur. Atış nömrəsi döyüş, ilkin atıcı və niyyətə bağlıdır. 8→8 zamanı uçan ox yoxdur. 8→7 zamanı kamera, animasiya, təkrar giriş və sonrakı itki ikinci ox yarada bilməz. Çıxış nöqtəsi divarın içindədirsə buraxılış rədd olunur. Ox artıq ayrıldıqdan sonra qalxana dəyirsə ehtiyat 7 qalır, ilk təmasda dayanır. Bot dost qalxanını görürsə atışı saxlayır.

## 4. R04 · bot hansı məlumatı oxuyur?

| Qat | İcazəli məlumat | Bağlı məlumat |
|---|---|---|
| Komandir | Öz sağ heyəti, rol və əmr nömrələri, alınan bölük xəbərləri, öz görmə və səsləri, bilinən yollar, məqsəd, açıq saat | Ötürülməmiş fərdi görmə, gizli yol sıxlığı, rəqibin girişi və nişangahı |
| Bölük | Öz üzvləri, son qüvvədəki əmr, paylaşılmış xəbər, müşahidə edilən keçid, öz növbəsi və ayrılmış yerlər | Başqa dəstənin gizli xəbəri, bütün xəritədə canlı düşmən siyahısı |
| Fərd | Öz gözü, eşitdiyi istiqamət və qeyri-dəqiqlik sahəsi, yaxın təmas, silah, yara, sursat, alınmış əmr | Kamera arxasından görmə, divar arxasında canlı obyektə keçid, səsdən dəqiq kimlik |

İctimai meydan siqnalı yalnız **status, tərəf və vaxt** daşıyır. Gizli iştirakçının kimliyi, sayı və yeri açıqlanmır. Tam həqiqət yalnız QA-nın ayrı qeydinə gedir. Botun oxuduğu yaddaşda gizli obyekt ünvanı belə saxlanmır. Yerli fizika maneəni həll edə bilər. Yaxın təmas xəbəri yarananadək uzaq planlayıcı həmin gizli yüklə işləyə bilməz.

Aşağıdakı rəqəmlər qurulmuş oyun saniyələridir. Hər qərarın qeydində döyüş, tərəf, qat, qərar nömrəsi, müşahidəçi, ilkin hadisə və müşahidə nömrəsi, vasitəçi zənciri, dörd an, yaş, inam, son məlum sahə, istifadə olunan xəbər və seçim səbəbi saxlanır. **Yaş = qərar − müşahidə.** Ötürmə yaşı sıfırlamır. Hər cütdə müşahidə axını, başlanğıc və qərar üçün təsadüfi seçim ardıcıllığı eynidir. Gizli hərəkətin adı yalnız yoxlayıcıdadır.

| Qərar və QA girişi | Şahid · hadisə/müşahidə | Müşahidə | Göndərmə | Çatma | Qərar | Yaş | Bot üçün gözlənti | Faktiki nəticə |
|---|---|---:|---:|---:|---:|---:|---|---|
| D1 sol / D2 sağ, divar arxası | B02 · E1/G1 | 10 | 11 | 12 | 14 | 4 | Hər ikisində son görünən döngə eynidir, yeni koordinat yoxdur | yoxlanmayıb |
| D3 sol / D4 sağ, eyni səs | B04 · E2/S1 | 12 | 12,2 | 13 | 14 | 2 | Eyni eşitmə sahəsi, gizli istiqamətə görə plan ayrılmır | yoxlanmayıb |
| D5 səssiz gediş / D6 yerində qalır | B02 · E1/G1 | 10 | 11 | 12 | 14 | 4 | Yeni səs və xəbər yoxdur, son mövqe donur | yoxlanmayıb |
| D7 kamera qalxır / D8 sabit | B02 · E1/G1 | 10 | 11 | 12 | 14 | 4 | Göz nöqtəsi, qərar sayı və plan eyni | yoxlanmayıb |
| D9 gizli yol dolu / D10 boş | B02 · E1/G1 | 10 | 11 | 12 | 14 | 4 | Uzaq yol qiyməti və hədəf eyni | yoxlanmayıb |
| D11 həqiqi ikinci şahid | B03 · E1/G2 | 12,5 | 13 | 14,5 | 14 | 1,5 | G2 hələ çatmayıb, yalnız G1 işləyir | yoxlanmayıb |
| D12 eyni şahid çatdıqdan sonra | B03 · E1/G2 | 12,5 | 13 | 14,5 | 15 | 2,5 | G2 müstəqil təsdiq və yeni yer verə bilər, hücum bir dənədir | yoxlanmayıb |
| D13 iki xəbərçi B03/B04 | B02 · E1/G1 | 10 | 11/11,5 | 12/13 | 15 | 5 | Bir müşahidə, iki çatdırma, əlavə inam bonusu yoxdur | yoxlanmayıb |
| D14 gec köhnə xəbər | B02 · E1/G1 | 10 | 11 | 16 | 17 | 7 | G2 daha yenidir, G1 mövqeni geri qaytarmır | yoxlanmayıb |
| D15 gizli iştirak | meydan · E3/M1 | 13 | 13 | 13 | 14 | 1 | Yalnız mübahisəli, tərəf yoxdur, 0 saniyə | yoxlanmayıb |

D11-də çatma anını yalnız QA sonradan tamamlayır. Bot gələcək çatma vaxtını oxumur. Yeni sübut plan həddini keçməsə plan eyni qala bilər. D1-də düzgün istiqaməti təsadüfən seçmək görmə sübutu sayılmır. İlk fərqli qərardan geriyə doğru giriş, çatmış xəbər, təsadüfi seçim və səbəb müqayisə edilir. Xəbərsiz düzgün təxmin “təxmin”, vaxtında alınmış G2-yə söykənən seçim “müşahidə” kimi qeyd olunur.

## 5. R05 · qapı və yol

**WG-dən minimum ölçü paketi.** Eyni metr etalonu və xəritə versiyası ilə hər iki yolun ən dar xalis eni, tağın ən aşağı keçid hündürlüyü, divar və açıq qanad qalınlığı, döngənin iç və çöl radiusu, pillə hündürlüyü, yamac, döşəmə qatları, meydan sərhədi, giriş, çıxış, gözləmə və geriçəkilmə sahələrinin eni və uzunluğu lazımdır. Hər ölçünün xəta payını, görünən səthlə toqquşma səthinin fərqini, göz və ox çıxış nöqtələrini əlavə edin. Təsdiqli metr qiymətləri yoxdur.

| Profil | Ölçüləcək zərf | Keçid şərti |
|---|---|---|
| Piyada, qalxanlı, oxçu | Gövdə eni, qalxanla hərəkət eni, boy, addım, yamac, dönmə və dayanma məsafəsi | Dar və geniş yolu ayrıca yoxla. Tək nəfər keçirsə belə iki nəfərlik sıra avtomatik açılmır |
| At və sürücü | Bir trayektoriya, atın eni və uzunluğu, yəhərdən yuxarı sürücü, dönərkən tutulan sahə, yamac və dayanma məsafəsi | Yalnız geniş yol. Piyada profilinə salma, ayrıca ikinci yol izləyicisi yaratma |
| Boş at | Faktiki bədən maneəsi və boşalan sahə | Əmr və meydan payı yoxdur. Yol bağlıdırsa dayandır və səbəbi göstər |

Keçid eninin xəta çıxılmış aşağı həddi ən böyük hərəkət enini və iki yan boşluğu ödəməlidir. Hündürlükdə üst boşluq, döngədə bütün hərəkət zərfi yoxlanır. Boşluqlar və ölçü səhvləri bilinməyincə “10 sm yetər” qərarı verilmir. Ölçülməyən sahə sərbəst keçid kimi işarələnmir.

**Aşağıdakı hədlər təklifdir.** Hər gözləmə səbəbi ayrıca sayılır.

| Giriş | Qərar və buraxma qaydası | Qəbul dəlili | Faktiki nəticə |
|---|---|---|---|
| Eyni istiqamətdə dəstələr | Çatma vaxtı, bərabərlikdə sabit nömrə. Çıxış boşdursa bir dar yerə bir sahib | Ayrılma və buraxılma vaxtı, eyni anda iki sahib yoxdur | yoxlanmayıb |
| Dost əks axını | İçəridəki əvvəl çıxır. Qarşıda gözləyən varsa ən çox iki ardıcıl keçiddən sonra istiqaməti dəyiş. 4 s gözləyən varsa yeni eyni istiqamətli girişi dərhal kəs | Keçid boşaldıqdan sonra ən köhnə uyğun sorğuya növbə, səbəbsiz ötürmə sıfır | yoxlanmayıb |
| Hər iki ucdan səhv giriş | Son daxil olan əvvəlcədən ölçülmüş geriçəkilmə nöqtəsinə qayıdır. Yer yoxdursa hər iki axını saxla, “çıxış bağlıdır” göstər | Geri yol təhlükəsizdir, sıçrayış və zorla keçirmə yoxdur | yoxlanmayıb |
| Ləğv, ölüm, yeni əmr və ya çağırış | Rezervi həmin anda qaytar. İçəridə bədən varsa fiziki doluluq ayrıca qalır. Girişə gəlməyən sorğuya 2 s sonra yenidən bax | Boş və sahibsiz yer tutulmuş qalmır, keçiddəki cismə ikinci yer verilmir | yoxlanmayıb |
| Düşmən bloklayır, S, qanuni növbə | Döyüş, müdafiə və ya gözləmə səbəbini yaz. Dost növbəsi düşmənə yol açmır | İlişmə sayğacı artmır, növbə yaşı ayrıca görünür | yoxlanmayıb |
| Azad İr, 2 oyun saniyəsində məqsədə doğru irəliləyiş 0,25 m-dən az | Qalan yolun azalmasını ölç, yana yellənməni sayma. Maneəni yoxla, yeri yenilə, sonra alternativ yol axtar. İki nəticəsiz yenidən axtarışdan sonra izahlı dayan | 0,249 m siqnal, 0,250 m siqnal deyil. Üçüncü sonsuz sorğu yoxdur | yoxlanmayıb |
| Qismən yol | Son nöqtənin düzgün qatda, tələb olunan tərəfdə və məqsəd sahəsində olmasını yoxla. Çatmırsa son təhlükəsiz yerdə dayan | Qapının bu tərəfi o biri tərəfə çatma kimi yazılmır | yoxlanmayıb |
| Sorğu 12, bölük 2, əmr 7, xəritə 4. Cari əmr 8 və ya xəritə 5 | Döyüş, bölük, əmr, xəritə, profil və ən son sorğu nömrəsinin hamısı uyğun olmalıdır. Uyğunsuzu at | Hər sahəni bir-bir dəyişən rədd qeydi. Köhnə cavab S-ni poza bilmir | yoxlanmayıb |
| Qapı açıldı | Xəritə versiyasını artır, cari İr varsa yeni yol istə, S varsa dayan. Ləğv edilmiş İr qayıtmır | Açılmadan əvvəl və sonra eyni cari əmr nömrəsi | yoxlanmayıb |
| X03 · eyni məqsədə 100 və 97 dəyərli yollar növbələşir | Etibarlı cari yolu saxla. Alternativ ən az 10% ucuz olub 2 s sabit qalanda dəyiş. Bağlanma dərhal yenidən hesablanır | 100→91 saxla, 100→90 iki saniyədən sonra dəyiş, bağlı yola gözləmə tətbiq etmə | yoxlanmayıb |

Maneə davam edirsə keçidə vaxt zəmanəti verilmir. Dörd saniyəlik hədd növbəni yenidən bölüşdürmək üçündür. Yeni əmr, boşalan çıxış və ya dəyişən xəritə dayanmış sorğunu oyada bilər. Planın 0,05 həddi ilə yolun nisbi 10% həddi ayrı ölçülərdir.

## 6. Sonrakı mərhələlər · M0-a daxil edilmir

### 6.1. R17 · müşahidə və çətinlik

İki yola birər ilkin pay verildikdə görünən iki geniş hücum (1+2)/(2+2) = **3/4** edir. Sonra iki uyğun dar hücumla (1+2)/(2+4) = **3/6** olur. Geniş yolu iki nəfər, dar yolu heç kim görmürsə, 3/4 yalnız görünən hadisələrin bölgüsüdür. Atın gedə bilmədiyi yolu alternativ saymaq da eyni səhvdir. Hər iki istiqamətin eyni bölük növünə açıq olduğu və eyni müşahidə pəncərəsində müqayisə edilə bildiyi təsdiqlənməyincə bu rəqəmlə ehtiyatı dəyişmə. Görünmə müddəti, maneələr, xəbər itkisi, hücum və şahid nömrəsi saxlanır. İki şahid eyni hücumu iki etmir.

| Cüt | Yeganə fərq | Gözlənilən müqayisə | Faktiki nəticə |
|---|---|---|---|
| A–B | A-da iki çatmış geniş hücum, B-də tarixçə yoxdur | Uyğun müşahidədə 3/4 və 1/2. Geniş yolun çəkisi arta bilər, qərar dəyişməsə səbəbi yaz | yoxlanmayıb |
| C–B | C-də həqiqətən iki hücum olub, heç bir xəbər və ictimai iz çatmayıb | Eyni giriş, bal, vaxt və plan. Fərq gizli məlumat araşdırması açır | yoxlanmayıb |
| D–A | D-də sonradan iki təsdiqli dar hücum da var | Eyni yaş çəkisində 3/6 və 3/4. Geniş istiqamətin üstünlüyü azalır | yoxlanmayıb |

Gələcək təklif olaraq 30 cüt gedişdə hər cütün daxilində eyni təsadüfi başlanğıc, cütlər arasında müxtəlif başlanğıclar seçilsin. Əmr vaxtı, istiqamətə ayrılan adam, boş qalan yer, bal fərqi və dəyişkənlik verilsin. Eyni xəritənin təkrarları müstəqil xəritələr sayılmır. Köhnəlmə ayrıca variantdır. Məsələn, hər 60 oyun saniyəsində köhnə müşahidənin çəkisini yarıya endir, ilkin birər payı sabit saxla. Bu zaman yuxarıdakı bərabər çəkili 3/6 nəticəsini gözləmə.

Hər gedişdə yalnız seçilmiş pillənin qərar qaydası işləyir. Əvvəl hamıda eyni hüquq və mümkünlük süzgəci, sonra həmin pillənin üstünlüyü, sonda sabit bərabərlik qaydası. Sağlamlıq, sürət, zərər, görünüş və xəbərlər eynidir.

| Qonşu pillələr | Fərqli qərar verən giriş və bədəl | Eyni qərar verən nəzarət girişi | Faktiki nəticə |
|---|---|---|---|
| Əsgər / Döyüşçü | Yerli təmas yoxdur, əvvəl genişdən iki hücum. Birinci Saxla, ikinci genişə ehtiyat ayırır, dar yol zəifləyir | Tək açıq dar yolda yaxın təmas, hər ikisi oranı müdafiə edir | yoxlanmayıb |
| Döyüşçü / Sərkərdə | İki təsdiqli təhlükə, əvvəl geniş üstün olub. Birinci sərbəst ehtiyatı genişə göndərir, ikinci Böl seçir, genişdə sayı azalır | Bir təhlükə və bir yararlı yol, hər ikisi ora yönəlir | yoxlanmayıb |
| Sərkərdə / Hökmdar | İki istiqamət, genişdə atlı dayanır. Birinci bölgünü saxlayır, ikinci bir nəfəri geri saxlayır, yenidən sürətlənməyə gecikə bilər | Hər iki dəstə irəliləyir, hər ikisi Böl seçir | yoxlanmayıb |
| Hökmdar / Əfsanə | Boşaldılacaq meydanda 2 s qalır, dönüş 5 s. Birinci fürsətə yönəlir, ikinci Saxla seçir və fürsəti itirir | Meydan mübahisəlidir, yeganə təcili təhlükə eynidir, ikisi də ona dönür | yoxlanmayıb |

Fərq oyunçunun müşahidəsində və qərar qeydlərində ayrılmırsa pillələri birləşdirmək təklif olunur. M0-da yalnız Sərkərdə var.

### 6.2. R19 · nə yadda qalır?

- **Fəth.** Yürüş daxilində bölgə sahibliyi və tək nəticə qalır. Ayrı cəhdin şəxsi gücü, gizli taktiki yaddaşı, oxu və əmri daşınmır.
- **İmperiya.** Rejim, dünya, ssenari versiyası, şəxs, hadisə və təsir növü birlikdə yoxlanır. Eyni ad və ya geyim eyni şəxs demək deyil. Məsələn, xilas E8 üçün bir dəfə şərti +2 etibar, eyni xilasın təkrarı, iki xəbərçi və yükləmə üçün əlavə 0. Ayrı xilas E9 ayrıca qiymətləndirilir. Eşidilən xəbər şəxsən görülmüş kimi danışılmır. Təsdiqsiz xəbər bonus yaratmır. Birbaşa təsdiq sonradan gəlirsə eyni qeyd yenilənir.
- **Köhnəlmə təklifi.** Təsdiqlənmiş fakt və bir dəfə tətbiq edilmiş təsir qeydi qalır. Dialoqda aktuallıq hər iki tamamlanmış yürüşdən sonra yarıya enir. Xəbərçi yaşı sıfırlamır. Bu sınaq əmsalı sədaqəti özü-özünə artırmır. Köhnə ana qayıdış gələcək hadisəni gətirmir. Uyğunsuz nüsxə ayrılır və sağlam nüsxə qorunur.
- **Tarixi fəsil.** İrəliləyiş və oyunçu nəticəsi ayrıca saxlanır. Növbəti hadisənin başlanğıcı, fakt kartı və anım məzmunu oyunçunun qələbəsindən asılı deyil.

Öyrədilən model, şəbəkə, uzunmüddətli fərdi yaddaş və digər dörd pillə M0 planına salınmır. Sonradan model yalnız eyni məlumatı alan qaydalı rəqiblə, qərar vaxtı, davranış keyfiyyəti, əlavə xərc və əvvəlki üsula dönüş imkanı üzrə ayrıca müqayisə oluna bilər.

## 7. Yoxlama və təhvil

**Mənbə açarı.** A — Game_AI_Report.md, H — Azerbaijan_History_Report.md, audit — QA_Cross_Agent_Audit.md, §3.3, §5–9, §11–12, Əlavə C. Hamısı 29.12.2026-da baxılan ilkin nüsxələrdir. Bu sənəddə mühərrik versiyası və xarici məhsul barədə yeni iddia yoxdur. R01–R02-nin əsası sahibin həmin tarixli tapşırığıdır.

| İlkin yer və audit | Problem və düzəliş | Qəbul üçün ayrıca dəlil |
|---|---|---|
| A15–21, 310–312, 327 · §7, R01 P0 | M1 yükü və vaxtın üstünlüyü qarışmasın. M0 kiçikdir, T→N→Z | §2.1-in zaman izləri, bir nəticə və bir yazı |
| A43–51, 69–79 · §5.2, §7.1/315, R02 P0, A1⑤ −1 | Qadağa ləğv, varis sağdır, Endirmə tamamlanır, bir buraxılış | §2.2, §3.1, X01, X04, eyni addımda tək idarəçi |
| A23–35, 87–97, 187–194 · §5.1–3, R04 P1 | Plan adları, ciddi hədd və müşahidə sərhədi sabitdir | Üç bal, iki alternativ, D1–D15 üzrə giriş fərqi |
| A125–131, 158, 308–309 · §5.4, R05 P1, A1④ −1, O6④ −1 | Növbənin daimi geridə qalması və yersiz yol dəyişikliyi ayrılır | Növbə yaşı, yer, son nöqtə, yol nömrəsi və X03 |
| A179–194, 226–238 · §5.5, R17 P2, O3④ −1, A2③ −1 | Qeyri-bərabər müşahidədə 3/4 istifadə olunmur, pillələr ayrı seçilir | A–B, C–B, D–A və dörd qonşu cüt |
| A198–224 · §7.3, R19 P2, A2④ −1 | Hər ilkin hadisəyə bir təsir, köhnəlmə və ötürmə ayrıdır | E8/E9, iki xəbərçi, iki dünya, yükləmə |
| A198–224, 260–292, H242, 340–352 · §12, R18/R09, O5① −1, ② −2, ③ −1 | İş, təkrar, aylıq xidmət və hüquqlar ayrılır | §8 və tarix sənədinin icazə siyahısı |

İlkin ortaq nəticə 51+33 = 84/100, itki 16-dır. O1 tamdır. O2, O4, A3 və A4 tarix sənədindədir. O5 iki sənəddə ortaqdır, ikinci dəfə çıxılmır. Yeni bal verilməyib.

### 7.1. Kodların tutuşdurulması

| İlkin AI kodu | Əlaqəli ilkin kodlar | Bu təhvilin dəlili |
|---|---|---|
| AI-01, AI-02, AI-03, AI-04 | AH-01/02/03/10, GD-11/13, WG-02/03, QA-06 | §4 və xəritə, görmə, yol versiyaları |
| AI-05, AI-06 | AH-04/05, GD-06/07, WG-07, QA-03/04, X01 | M0-08–12, 15–16 |
| AI-07, AI-08, AI-09, AI-10 | AH-06/07/08, GD-02, WG-05/06/10, QA-06/20, X03, X05 | §3, §5, M0-13 |
| AI-11, AI-12, AI-13 | AH-12, GD-08/09/10, WG-13/17, QA-07/08/09/10/12, X02, X06 | M0-01–07, 14. AI-13 vaxtdır, AH-13 şəxs yaddaşıdır |
| AI-14, AI-15 | AH-09/10/11, GD-11, QA-20 | §6.1 |
| AI-16, AI-17 | AH-13/14/19, GD-14, QA-12/22 | §6.2 |
| AI-18, AI-19 | GD-12/15, WG-14/15, QA-07, AH-12, X04 | Keçid kadrı və dəyişməyən hadisə vaxtı |
| AI-20 | AH-15–20, WG-18, QA-24, X08 | Mənbə, yer, təqvim, miqyas və anım tarix təhvilindədir |
| X07 | WG-09/14 | Materialın təkrar idxalı WG-dədir, AI nəticəsi çıxarılmır |

### 7.2. Gələcək ölçmə ardıcıllığı

| İş | Gələcək yoxlama və qəbul dəlili | Faktiki nəticə |
|---|---|---|
| R01/R02, R06 | Əvvəl §2-ni iki tərəfdə təkrarla. X01, X04-də kadr və AI tezliyini ayrı dəyiş. İlk təmas, divar, boş zərbə, düzgün və səhv blok, itki, ox və nəzarət anları dəyişməsin | yoxlanmayıb |
| R03 | Beş yeni iştirakçının ilk 60 saniyəsi köməksiz. Üçündə əvvəl keçid, ikisində əvvəl yalnız əmr. Sonrakı qrupda sıranı çevir. Məqsəd, tərəf, səhv seçim, ilk əmr və könüllü təkrar ayrı yazılır. İlkin siqnal ən az 4/5 məqsəd və əmr, 3/5 konkret səbəblə qərar dəyişikliyidir | yoxlanmayıb |
| R04/R05 | Eyni girişli cütlər, geriyə iz, iki ölçü arasında keçid, dar və geniş yol, əks axın, qapı bağlanması və açılması | yoxlanmayıb |
| R07/R08 | Eyni cihaz və versiyada V1080, V900 (1600×900 daxili, 1920×1080 çıxış), V720 diaqnostika və həqiqi UI720 ayrıca. Bir soyuq, isinmə və üç isti gediş. Xam kadr vaxtı, orta, p95, p99, ən pis keçid, yaddaş və itmiş giriş | yoxlanmayıb |
| R13 | M1-də 48/14 ayrıca. Görünən, fərdi hesablanan, təmasdakı insan, at və qonşu cütlərini, yol sorğusu sayını və vaxtını ayrıca yaz. İlk pozuntuda artımı saxla | yoxlanmayıb |

90 saniyəlik müqayisədə hərəsi 15 saniyə olmaqla geniş yol, qapı, oxçu, geri dönüş, əks axın və uzaq keçid izlənir. İlk 60 saniyə ayrıca təqdim edilir. Erkən qələbəni qayda söndürmədən meydanı mübahisəli saxlamaqla önlə. Ayrı adi qələbə, 360 saniyəlik qalibsiz gediş, 10 təkrar və 20 dəqiqəlik davamlı müşahidə planlaşdırılır. R10–R12 üçün versiya, hüquq və idxal dəlili digər məsul qruplardan gözlənir. R14–R16 tarix təhvilindədir. R20 ayrıca gələcək qərardır.

## 8. R18 · bir qərar davranışının əmək uçotu

Nümunə vahid bir bölüyün “bağlı qapıda dayan, açıldıqda yalnız cari əmri davam etdir” davranışıdır. Aşağıdakı saatlar plan ssenarisidir. Faktiki vaxt, mövcud həftəlik tutum və saatlıq tarif məlum deyil.

| İş və məsul | İlkin iş saatı, təxmin | Təkrar iş saatı, təxmin | Faktiki saat | Tarif, AZN/saat | Birdəfəlik əlavə alış | Aylıq xidmət | Faktiki nəticə |
|---|---:|---:|---|---|---:|---:|---|
| Qərar təsviri, AI | 1–2 | 0 | açıq | açıq | 0 AZN | 0 AZN | yoxlanmayıb |
| İnteqrasiya və ilkin yoxlama, GD | 2–4 | 0 | açıq | açıq | 0 AZN | 0 AZN | yoxlanmayıb |
| Rədd edilən yolun düzəlişi, GD/AI | 0 | 1–2 | açıq | açıq | 0 AZN | 0 AZN | yoxlanmayıb |
| Təkrar yoxlama, QA | 0 | 1–2 | açıq | açıq | 0 AZN | 0 AZN | yoxlanmayıb |
| Bir nümunə, bir düzəliş dövrü | 3–6 | 2–4 | açıq | açıq | 0 AZN | 0 AZN | yoxlanmayıb |

Cəmi 5–10 insan-saatı bir nümunə üçündür. Hər rolun ilkin və təkrar saatını öz tarifi ilə vurub topla. Birdəfəlik xərcə əsas iş, təkrar, alış və birdəfəlik hüquq daxildir. Davamlı xərcə aylıq xidmət, saxlama, yenilənən hüquq və dəstək əməyi daxildir. 36 aylıq müqayisə ilkin cəm və 36 aylıq ayrıca xərclərin cəmidir. Ortaq iş yalnız bir məsulun qeydində sayılır. Həftəlik faktiki saat, rədd səbəbi, düzəliş dövrü və qalan tutum sonradan yazılmalıdır. Əlavə alış 0 AZN, Meshy 0 kredit. Əmək məbləği açıqdır.

**Təhvil ünvanı.** GD və QA üçün əsas cədvəl §2.1–2.2, WG üçün ölçü və maneə siyahısı §5, QA-nın müstəqil müqayisəsi üçün §4 və §7.1-dir. Bunlar sənəddə saxlanılır. Heç bir agentə göndəriş edilməyib.
