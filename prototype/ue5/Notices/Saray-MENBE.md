# Saray · Qala qapısının arxa planı

Şirvanşahlar sarayından ilhamlanan kiçik, bədii XV əsr kompozisiyasıdır. Ölçülər və plan səhnə üçün seçilib. Tarixi rekonstruksiya iddiası yoxdur. Günbəzli səkkizbucaqlı köşk, sütunlu keçid və minarə şəhər siluetində görünmək üçün hazırlanıb. İnteryer və toqquşma həndəsəsi yoxdur.

## Mənbələr

[Baku Drive, orzazade və layihənin iştirakçıları](https://github.com/orzazade/baku-drive/tree/6a50df41aa42acbf262da17757cb0d3e80486e2b) layihəsinin MIT kodundan seçilmiş funksiyalar istifadə olunub. [Tam lisenziyanı](BakuDrive-MIT.txt) mənbə ilə birlikdə saxlayın. [Layihənin lisenziya qeydi](https://github.com/orzazade/baku-drive/blob/6a50df41aa42acbf262da17757cb0d3e80486e2b/README.md) və [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) əsasında müəllifə istinadı model ilə birlikdə verin.

- [mason.py](https://github.com/orzazade/baku-drive/blob/6a50df41aa42acbf262da17757cb0d3e80486e2b/buildings/kit/mason.py) faylından sütun, haşiyə, tağ profili və fırlanma həndəsəsi seçildi.
- [finestone.py](https://github.com/orzazade/baku-drive/blob/6a50df41aa42acbf262da17757cb0d3e80486e2b/buildings/kit/finestone.py) faylından daş sıralarını və günbəz profilini quran funksiyalar seçildi.
- [parts.py](https://github.com/orzazade/baku-drive/blob/6a50df41aa42acbf262da17757cb0d3e80486e2b/buildings/shirvanshah-palace/parts.py) faylındakı `bowl` funksiyası üçün daha seyrək daş sıraları, sadələşdirilmiş baraban və yeni rəng palitrası tətbiq olundu.

`build.py` kompozisiyanı, əhəngdaşı teksturasını və GLB-ni yerli olaraq yaradır. Baku Drive xəritəsi, bina konturları, hazır modelləri, avtomobilləri və teksturaları götürülməyib.

## Yığım və səhnə

Bu qovluqda `python3 -B build.py` əmri yuxarı qovluğa `Saray.glb` yazır. Python 3.12.16, NumPy 2.3.5 və Pillow 13.0.0 istifadə olunub. Təmiz qovluqda təkrar yığımın SHA-256 nəticəsi eynidir.

`6d2b96178de8c74549e3a1a8b61cbf0b732321d21503913724cbcfb0e2c3d270`

GLB metr ölçüsündədir. Y yuxarı, +Z fasad istiqamətidir. Alt səth Y=0, ölçülər 23.30 × 21.86 × 13.71 m-dir. Alt mərtəbə terrasını damların arxasında qismən gizlətmək olar. Godot 4.8 təmiz idxal sınağında bir səth, 20 880 üçbucaq, tekstura və təpə rəngləri təsdiqləndi. Koordinatlar, normallar, UV və tangentlər üzrə etibarsız qiymət tapılmadı. Godot idxal zamanı GLB-yə daxil edilmiş JPEG-i ayrıca çıxara bilər.
