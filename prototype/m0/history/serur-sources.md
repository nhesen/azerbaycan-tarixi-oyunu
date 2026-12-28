# Cəbanidən Şərura · mənbə dəftəri

[Azərbaycan dilində kartlar](serur.az.json) · versiya 1 · 29 dekabr 2026

## Kartları necə göstərməli?

İki giriş Cəbani və Bakı haqqında məlumat verir. Şərur üçün üç kartın sırası Araz vadisi, döyüşün nəticəsi, Təbrizdir. Nəticəni açıqlayan iki kartı gediş bitdikdən sonra göstərmək olar. İki tərəfin avadanlığı və iki muzey qeydi ayrıca oxunur. Atlı oxçu hazır deyilsə yalnız sənədli mətni göstərmək kifayətdir. Bu paket M0-da yeni səhnə açmır.

| Sahə | İstifadə |
| --- | --- |
| `id`, `year` | Sabit açar və aid olduğu epizodun ili. Avadanlıqda il təsvir üçün seçilmiş səhnənindir. Muzey bölməsinin öz tarixləri var. |
| `fact`, `evidence`, `limit` | Faktın yanında sübut növü və şərh həddi görünür. Hadisə, dövr üzrə müqayisə və muzey qeydi fərqli dəlillərdir. |
| `fiction` | Yalnız “Bədii səhnə” başlığı altında göstərilir. Muzey qeydlərində bu sahə yoxdur. |
| `sources` | Hər açar aşağıdakı mənbələrdən birinə bağlanır. Mənbələr bədii dialoq və oyunçu əmrlərinə aid edilmir. |
| `labels.playerResult` | Sadəcə başlıqdır. Oyunçu nəticəsi ayrıca saxlanır. Alternativ qalib fakt mətnini və sonrakı fəslin başlanğıcını dəyişmir. |

M0-da bədii səhnəni `prototypeNotice` izah edir. Müasir Qoşa Qala, döyüşçü sayı, vaxt hədləri, varislik və əmr mexanikası Şərur haqqında iddia yaratmır.

## İstinadlar

Bütün keçidlərə **29.12.2026** tarixində baxılıb. Veb mətnlər üçün axtarıla bilən abzas və ya sahə adı verilir. PDF nömrəsi faylın ilk səhifəsindən başlayır. Çap səhifəsi nəşrin öz nömrəsidir. Tarix və ikinci redaktə üzrə son təsdiq hələ verilməyib.

| Açar | Nəşr və mətnin yeri | Qəbul edilən iddia və sərhəd |
| --- | --- | --- |
| B01 | [Prezident Kitabxanası, Bakı, Səfəvilər dövrü](https://bakucity.preslib.az/az/page/CSV4kxjFQJ). İlk iki abzas, mühasirənin sonu və I Təhmasib abzası | Cəbani, Fərrux Yasarın ölümü, Bakının alınması. Mühasirənin təsviri indiki qapıların həmin dövrdəki planını göstərmir. |
| B02 | [TRİMS, Azərbaycan tarixi, 10-cu sinif](https://www.trims.edu.az/noduploads/book/quot-azarbaycan-tarixi-quot-fanni-uzra-10-cu-sinif-ucun-darslik.pdf#page=130). PDF 130, çap 128, Ərzincandan Şirvana və Əlvənd Mirzə abzasları | Tədris icmalı Cəbani, Bakı, Şərur və Təbriz ardıcıllığını verir. Səhifə nömrəsi indekslənmiş mətnin sonunda görünür. Birbaşa PDF görüntüsü açılmadı. |
| A16 | [C. E. Bosworth, Şirvanşahlar](https://www.iranicaonline.org/articles/servansahs/). 11.01.2013 yenilənməsi, 906/1500 və 945/1538 tarixləri olan abzaslar | Fərrux Yasarın 1500-cü ildə ölümü ilə asılı hakimiyyətin 1538-ci ildə bitməsini ayırır. |
| B03 | [R. M. Savory, I İsmayılın bioqrafiyası](https://www.iranicaonline.org/articles/esmail-i-safawi/esmail-i-safawi-i-biography/). 20.02.2017 yenilənməsi, Səfəvi dövlətinin yaranması bölməsinin ilk abzası | Ərzincan toplanışı, Şərurda Əlvəndin məğlubiyyəti və Təbrizə keçid. Qoşunların nisbi üstünlüyündən dəqiq say çıxarmırıq. |
| B04 | [R. Matthee, Səfəvilərin siyasi tarixi](https://www.iranicaonline.org/articles/safavids/safavid-dynasty-i-background-and-political-history/). 13.06.2017 yenilənməsi, I İsmayıl bölməsinin ilk abzasları | Araz vadisi, Şərur, 1501-ci il, Təbrizdə şah elan olunma və İsmayılın adına pul kəsilməsi. Sikkə kəsilməsi barədə məlumat konkret sikkənin 1501-ci ilə aidliyini sübut etmir. |
| JAOS827 | [K. Ghereghlou, Həyati Təbrizinin salnaməsi haqqında araşdırma](https://lockwoodonlinejournals.com/index.php/jaos/article/download/1141/941#page=23). JAOS 137.4, 2017, PDF 23, çap 827, qeydlər 131, 134–135 | Şərur, Əlvənd və Təbriz ardıcıllığı. Bakı təsvirlərində mətn əlaqəsi. İndekslənmiş səhifə oxundu, nəşriyyatın birbaşa ünvanında yoxlama ekranı açıldı. |
| B06 | [M. Haneda, Səfəvi ordusu](https://www.iranicaonline.org/articles/army-iii/). 14.05.2018 yenilənməsi, 1501–1576 bölməsi, giriş və birinci bənd | Erkən Səfəvi süvarilərinin silah növləri. Şərurda ayrıca oxçu dəstəsinin yerini, fərdi silah dəstini və ya at cinsini göstərmir. |
| A25 | [E. Afyoncu, Otluqbeli döyüşü](https://islamansiklopedisi.org.tr/otlukbeli-savasi). Uzun Həsənin ordusunu topladığı abzas | 1473-cü il üçün zirehli və nizəli Ağqoyunlu süvarisi təsvir edilir. Bu nümunə Şərurdan əvvəlki başqa döyüşə aiddir. |
| A26 | [D. G. Alexander, İslam dünyasının silah və zirehləri haqqında araşdırma](https://resources.metmuseum.org/resources/metpublications/pdf/Two_Aspects_of_Islamic_Arms_and_Armor_The_Metropolitan_Museum_Journal_v_18_1983.pdf#page=3). Metropolitan Museum Journal 18, 1983, PDF 3, çap 99, şəkil 3 və qeydlər 9–11 | Barbaronun zireh təsviri və Şirvanla müqayisə. İndekslənmiş nəşr mətnindən istifadə edilib. İstanbulda 5911 nömrəli əşya D06-dan ayrıdır. |
| D05 | [Met, halqalı və lövhəli zireh](https://www.metmuseum.org/art/collection/search/22011). Sayt 22011, inventar 04.3.456b, təsvir və əşya məlumatı | XV–XVI əsrlər. İstehsal yeri üçün İran və ya Türkiyə ehtimalı var. Bəzəkli nümunə bütün qoşunun geyimi sayılmır. |
| D06 | [Met, çalma formalı dəbilqə](https://www.metmuseum.org/art/collection/search/22014). Sayt 22014, inventar 04.3.461, tarix, mədəniyyət və material sahələri | XV əsrin sonu, Qərbi İran, türkmən üslubu. Yalnız forma müqayisəsi. Sahibinin kimliyini sübut etmir. |
| HCR18187 | [Oxford, Ashmolean Museum, Heberden Coin Room](https://hcr.ashmus.ox.ac.uk/coin/hcr18187). HCR18187, SICA 9, № 552, zərbxana, nominal, metal, tarix və üz yazısının tərcüməsi | Təbrizdə hicri 928-ci ildə zərb olunmuş gümüş şahi. Kataloq 1522-ci ili verir. Sonrakı dövrə aid əşya yalnız muzey bölməsində qalır. |
| MATM3764 | [Milli Azərbaycan Tarixi Muzeyi, təbərzin haqqında məlumat](https://azhistorymuseum.gov.az/az/news/3764). 09.02.2022, Silahlar və Bayraqlar fondu haqqında son abzas | Aypara formalı ağız və Şah İsmayıl adı. Səhifə şəxsi sahibliyi, istifadə tarixini və Şərurla əlaqəni təsdiqləmir. |

## İddiaları bir-birindən ayıran yoxlamalar

- **Cəbani və Şirvan.** A26-dakı şəkilaltı yazıda hakimiyyət sonu 1501 kimi verilir. [Metin 50.87 nömrəli dəbilqəsi haqqında qeyddə](https://www.metmuseum.org/art/collection/search/24813) də oxşar tarix var. İkinci mətn oxşar əşyaya istinad edir. Siyasi ardıcıllıq üçün A16, B01 və B02 götürülüb. B02-dəki Cəbani və Cabani variantlarından birincisi interfeysdə seçilib.
- **İki fərqli hadisə.** Savory Ərzincan üçün London Or. 3248, v. 53b, Şərur üçün v. 59a–b göstərir. Şərurla bağlı Həsən Rumlunun Seddon nəşri s. 590 və Nəvai nəşri II, s. 61–68 eyni əsərin iki nəşridir. [K. Farrokh, İranın hərb tarixi, önbaxış, PDF 15](https://api.pageplace.de/preview/DT0400.9781780962405_A23433149/preview-9781780962405_A23433149.pdf#page=15) Şərur üçün ayrıca say və yay ayları verir. Sayın müstəqil ilkin siyahıdan gəlməsi göstərilməyib. Kartda il saxlanılıb.
- **Taxtaçıxma və döyüş.** JAOS827, qeyd 135, v. 164v və 74r. Həyatinin şahidlərdən eşitdiyi 22 dekabr 1501 tarixi taxtaçıxma ilə bağlıdır. Qeyd 134-də bir komandirin adının olması bədii oxçunun şəxsiyyətini müəyyənləşdirmir. Həyati, Rumlu və London əlyazması bu turda birbaşa oxunmayıb.
- **Eyni xəbər neçə dəfə sayılır?** JAOS827, qeyd 131-də Rumlunun Bakı mətni ilə Həyatinin v. 153v–155r hissəsi arasında yaxınlıq göstərilir. B03, B04 və B06 eyni ensiklopediyanın müxtəlif müəllifləridir. Hər ilkin mənbə üzrə müstəqillik təsdiqlənməyib. A26 və D05-dəki Venesiya elçisi təsvirini bir sübut xətti kimi işlədirik.
- **Muzeydəki əşya və səhnə.** HCR18187 və MATM3764 ayrı əşyalardır. Hər biri üçün muzey qeydi oxunub. Əşyalar bilavasitə tədqiq olunmayıb. Görüntü, səs, sitat, əlyazma surəti və muzey faylı paketə daxil edilməyib.
