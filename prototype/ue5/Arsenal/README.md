# Qala Qapısı · 1990–1995 · AKM və RPK

Bu qovluqda oyun üçün xarici 3D modellər yaradılır. Əvvəlki Blender v3 işindəki obyekt adları və bağlama nöqtələri saxlanılıb. Yeni qapaq, qundaq, metal ştamplar, daraq və RPK-nın barabanı yenidən işlənib. Qollar və müasir modellər orta əsr döyüşlərinə avtomatik qoşulmur.

## Blender mənbələri

Blender 4.3.2 ilə bu qovluqda işlət. Açıq Blender sessiyasını dəyişməmək üçün komandanı ayrıca prosesdə başlat.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P late/late.py
blender -b late/late.blend --disable-autoexec --python-exit-code 1 -P late/check.py
```

Yüksək detallı model `late/late.blend` faylında yaranır. AKM-in gövdəsi və bir darağı 107 556, RPK-nın gövdəsi və bir darağı 121 692 üçbucaqdan ibarətdir. Gövdə və daraq ayrı obyektlərdir. Hər biri bir-birinə toxunan qapalı səthlərdən ibarətdir. `late/check.py` kənarları, sıfır sahəli üzləri və səthlərin təmasını yoxlayır. Nəticə hərəkət zamanı əl təmasını və ya UE performansını təsdiqləmir.

Modeli Qala Qapısı üçün Blender-də yaratmışıq. [Armémuseum fotosu](https://commons.wikimedia.org/wiki/File:AKM_automatkarbin,_Ryssland_-_7,62x39mm_-_Arm%C3%A9museum.jpg) və [RPK fotosu](https://bronbojowa.pl/wp-content/uploads/2021/02/IMG_1422-copy.jpg) yalnız xarici görünüşün yoxlanmasında işlənib. Oyunlardan model, tekstura və ya animasiya çıxarılmayıb.

