# Qala qapısı

Müasir Bakıdan ilhamlanan bədii məkanda atlı sərkərdəni və oxçunu idarə et. Meydanı 30 saniyə tək saxla və ya rəqibin bütün döyüşçülərini sıradan çıxar. Hər orduda altı döyüşçü və iki at var. Qarşılaşma ən çox altı dəqiqə çəkir.

**Oynamaq üçün** [Qala_Qapisi_M0.html](Qala_Qapisi_M0.html) faylını “Download raw file” ilə kompüterə endir, sonra brauzerdə aç. Oyun klaviatura və siçan üçün hazırlanıb. İnternet, hesab və əlavə paket tələb etmir. Mənbə qovluğunu bütöv endirmisənsə, `index.html` də açılır.

## İdarəetmə

| Düymə | Əməl |
| --- | --- |
| W A S D və ya oxlar | İdarə etdiyin döyüşçünü hərəkət etdir |
| 1, 2, 3, 4 | Bütün dəstələri, piyadaları, süvarini və ya oxçunu seç |
| Q / E | Seçilən dəstəyə mövqeyi saxlamaq və ya irəliləmək əmri ver |
| Tab | Oxçuya keç və ya cari komandirə qayıt |
| Boşluq | Yaxın hədəfə hücum et. Oxçuda yayı gər, buraxanda at |
| Siçanın sol düyməsi | İstiqaməti özün seçərək hücum et |
| Shift və ya siçanın sağ düyməsi | Zərbəni ön tərəfdən blok et və ya yayı endir |
| M | Ümumi xəritə ilə yaxın görünüş arasında keç |
| Esc və ya P | Fasilə ver, davam et və ya menyudan yenidən başla |

**İlk gediş.** Piyadaları dar qapıya, süvarini sağdakı yola göndər. Oxçuya keç. Xəttin üzərindəki sarı işarə daş və ya dostun atışa mane olduğunu göstərir. Açıq mövqe tap və ya komandirə qayıdıb əmri dəyiş. Ox atmadan da qalib gəlmək mümkündür.

Rəqib meydana girəndə və ya meydan boşalanda sayğac sıfırlanır. 330-cu saniyədə tək nəzarət başlayıb son ana qədər pozulmasa, 360-da qələbə alınır. Eyni anda iki tam itki qalibsiz nəticədir. Komandir itiriləndə sağ qalan ən kiçik nömrəli döyüşçü səlahiyyəti götürür. Təkrar ilkin B sahibliyi ilə yeni döyüş açır.

## Təkrar yoxlama

Node.js ilə bu qovluqda işə sal.

```sh
node check.js
```

- `battle.js` sabit addımlı simulyasiyanı, əmrləri, yerli rəqibi və yekunu hesablayır.
- `world.js` bütün səhnəni Canvas ilə çəkir. Kənar model, tekstura və ya şrift yükləmir.
- `app.js`, `style.css` və `index.html` idarəetməni, kameranı və ekranı birləşdirir.
- `build.js` mənbələrdən müstəqil HTML yaradır. Hər mənbə dəyişikliyindən sonra yenidən yığ.
- `tests.js` qaydaları və bütöv qarşılaşmaları yoxlayır. `ui-tests.js` yığılmış HTML-in skriptlərini sadələşdirilmiş DOM mühitində işlədir. Canlı brauzer və cihaz ayrıca sınanmalıdır.

Bu, taktikanı yuxarıdan görünüşdə yoxlayan ilkin sınaqdır. Hədəf PC mühərriki üzrə qərar açıqdır. [Qərarlar](../../docs/decisions/M0.md) · [M0 yoxlaması](../../docs/qa/M0_QA_Decision_v1.md) · [Sınaq nəticələri və davam](DAVAM.md)

## Taktiki vəziyyətlər

Başlanğıc ekranında üç seçim var. Esc ilə fasilə verib ssenarilərə qayıtmaq və ya eyni vəziyyəti yenidən başlatmaq olar.

| Ssenari | Oyunçunun gördüyü məlumat |
| --- | --- |
| Qala qapısı | İlk təlim meydanında hər iki ordu görünür. |
| Açıq yol | Geniş yoldakı süvari sərkərdənin görmə sahəsindədir. Oxçuya keçmədən də qərar verə bilərsən. |
| Dar döngə | Süvari yol üstündə və ya ehtiyatda ola bilər. Divar sərkərdənin qarşısını kəsir. Tab ilə oxçuya keç, döngədə nə göründüyünü və dostun atış xəttinə təsirini yoxla. |

“Dar döngə”yə menyudan başlayanda iki düzülüşdən biri seçilir. Yenidən başlatmaq eyni düzülüşü saxlayır. Menyuya qayıtdıqda püşk təkrarlanır. Döngədə süvari görməmək yolun tam boş olduğuna zəmanət vermir.

Son iki ssenaridə xəritə yalnız seçilən döyüşçünün görə bildiyi rəqibləri göstərir. “Görünən rəqib” həmin andakı saydır. Meydanın vəziyyəti və saat açıqdır. Müşahidənin yanındakı vaxt hadisənin son görünmə anıdır. Komandirə qayıdanda gizli rəqibin sonrakı mövqeyi yenilənmir. Döyüşün sonunda son hadisələri, əmr və keçid sayını, sərf edilən oxları görəcəksən.

`node --test render-tests.js` ilə ayrıca görüntü sınaqlarını işə salmaq olar. Mühitdə `@napi-rs/canvas` yoxdursa, bu qrup açıq şəkildə buraxılır. Oynamaq üçün həmin paket tələb edilmir.

## Rəqib və yoxlamalar

“Açıq yol” və “Dar döngə”də rəqib sərkərdəsi öz gördüyü vəziyyətə və ona çatan xəbərlərə əsaslanır. Əsgərin müşahidəsi iki oyun saniyəsi sonra sərkərdəyə çatır. Fasilədə vaxt keçmir. Səs xəbərləri yalnız ayrıca süni sınaqlarda var. İlkin “Qala qapısı” əvvəlki sadə rəqibi saxlayır.

[Komanda üzrə iş bölgüsü](TEAM.md) və [inteqrasiya jurnalı](DAVAM.md) hər rolun dəyişikliklərini izləmək üçündür. Bütün sınaqları işə salmaq üçün `node check.js` kifayətdir.

## Buraxılışı yoxlamaq

Yüklənmiş paketi açdıqdan sonra ilk olaraq `node check.js --release` icra et. Bu əmr mənbələri ayrıca müvəqqəti qovluqda yığır. Yaranan HTML ilə paketdəki nüsxəni bayt-bayt müqayisə edir, uyğun nəticənin SHA-256 dəyərini göstərir və sınaqları işə salır. Köhnəlmiş HTML və ya çatışmayan əsas sınaq aşkar edilsə, yoxlama paketə toxunmadan dayanır.

İnkişaf zamanı `node check.js` əvvəlki kimi HTML-i yeniləyir. Bu əmri buraxılışı yoxlamazdan əvvəl işə salsan, köhnə HTML əvəzlənəcək. Yekun təsdiq üçün Node.js 24 və piksel sınaqlarını işlədən `@napi-rs/canvas` lazımdır. Kitabxana çatışmayanda adi inkişaf yoxlaması həmin qrupu buraxır. `--release` boş, qeydə alınmamış və ya buraxılmış sınaq olduqda uğursuz bitir. `node build.js başqa_ad.html` ayrıca nüsxə yaradır. Çıxışa `index.html` və mənbə kodu verilə bilməz.

Yığım HTML və CSS-də statik fayl istinadlarını yoxlayır. Şəkil və dekorasiya üçün daxili SVG və ya `data:` istifadə et. JavaScript-in icra zamanı davranışı üçün ayrıca brauzer sınağı lazımdır.

Buraxılış üçün M0-01–16 üzrə qəbul olunmuş sınaq kodları və hər kod üzrə fərqli uğurlu nümunələrin minimum sayı da yoxlanılır. Sınağı başqa fayla ayıranda onun başlığındakı kodu saxla. Bu yoxlama sınağın daxilindəki iddiaların düzgünlüyünü avtomatik sübut etmir.
