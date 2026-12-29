# M1-QA-002 · P3 · Piyada kartında mövcud olmayan muzey kodları

**Açıq** · AI & History · V04/V07 · `m1-ai@d946f13cef977daac79f02132e88f9b03c32d8c0`  
[Yol göstəricisi](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/d946f13cef977daac79f02132e88f9b03c32d8c0/docs/m1/history/README.md#L14) · [Avadanlıq cədvəli](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/d946f13cef977daac79f02132e88f9b03c32d8c0/docs/m1/history/EQUIPMENT.md#L46-L50)

## Təkrar və nəticə

1. Göstərilən SHA-da `docs/m1/history/README.md` faylının 14-cü sətrində “Qapı ağzında piyada” kartını aç.
2. Geyim istinadını izlə. Fayl açılır. R2 var, ancaq mətnin yönəltdiyi M1, M2, M3 sətirləri yoxdur.
3. `docs/m1/history/` daxilində cədvəlin real identifikatorlarını çıxar.

```sh
grep -nE '^\| (R2|M[1-3]|Z[1-5]) ·' EQUIPMENT.md
```

**Gözlənti** · Rəssam piyada geyimi və qalxanı üçün müvafiq mənbəni kodla tapa bilməlidir.  
**Fakt** · Altı nisbi fayl keçidi açılır. Göstərilən üç M kodundan heç biri yoxdur. Muzey əşyaları Z1–Z5 adlanır. Bu, mənbənin özünün səhv olduğunu göstərmir. Yanlış kod axtarışı ləngidir və əlaqəsiz əşyanın götürülməsi riskini yaradır.

![İstinad yoxlamasının mətn pəncərəsi](references.png)

[Çıxarış](references.txt) · Sənəd yoxlamasının ekran görüntüsüdür.

**Düzəliş** · Geyim üçün R2, qalxan üçün Z2 və B1–B3, qılınc üçün B3 yaz. Zireh nəzərdə tutulursa Z1-i ayrıca əlavə et. Z3 yayla bağlıdır, kodları kor-koranə Z1–Z3 ilə əvəz etmə.

**Qəbul** · Yeni SHA-da piyada kartında adı çəkilən hər kod hədəf faylda bir uyğun sətrə aparır. Qalxanın metal nümunəsi 36.25.610 ilə qarışdırılmadan hörmə variantın bədii seçim olduğu saxlanılır.

## V07 və əşya istinadlarının seçmə yoxlaması

- [İçərişəhər Qoruğu](https://icherisheher.gov.az/monuments/show/qala-divarlari) B02-dəki 8–10 m və 3–3,5 m aralıqlarını dəstəkləyir. [İbrahimov, s. 130](https://icherisheher.gov.az/uploads/literature/pdf/icerisehertarixde_tarix-iceriseherde1544605536.pdf#page=130) üçün indekslənmiş mətndə 1887 göstərilir. PDF birbaşa açılmadı. Qoruq ümumi mətnində XIX əsrin ortasını göstərir. Hər iki təsvir XV əsr üçün bir Şamaxı keçidi seçimini dəstəkləyir. Qala divarlarının ümumi sayına bu müşahidə ilə hökm verilmir.
- [Dördbucaqlı qala](https://icherisheher.gov.az/monuments/show/doerdbucaqli-qala) üzrə 16 m və 2 m, [Qız qalası](https://icherisheher.gov.az/monuments/show/qiz-qalasi) üzrə 28/31 m və 16,5 m kataloqla uyğun gəlir. Bunlar gələcək modelin faktiki ölçmələri deyil.
- Met-in [04.3.456b](https://www.metmuseum.org/art/collection/search/22011) zirehi üçün 99,7 sm və 48,26 sm, [36.25.610](https://www.metmuseum.org/art/collection/search/24296) qalxanı üçün 46,7 sm məlumatı uyğun gəlir. Etalon əşyanın ölçüsünü bütün Bakı keşikçilərinə tətbiq etmək olmaz.
- Dörd Markdown sənədində model və oyun kodu yoxdur. Bütün tarixi iddialara, təsvirlərin təkrar istifadəsinə, faktiki model lisenziyasına və AI davranışına ümumi qəbul verilməyib.
