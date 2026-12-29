# Qala qapısı • İçərişəhər gəzintisi

Baku Drive by orzazade, https://github.com/orzazade/baku-drive

Müəlliflər orzazade və Baku Drive layihəsinin iştirakçılarıdır. [Mənbə versiyası və lisenziya bölgüsü](https://github.com/orzazade/baku-drive/blob/6a50df41aa42acbf262da17757cb0d3e80486e2b/README.md#licence). Seçilmiş Python kodunun MIT icazə mətni BakuDrive-MIT.txt faylındadır. Baku Drive-dan uyğunlaşdırılmış model və naxış hissələri [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) şərtləri ilə verilir. İstinadlar və dəyişiklik qeydləri saxlanmalıdır. Bu uyğunlaşdırma üçün orijinal müəlliflərin təsdiqi iddia edilmir.

## Birbaşa istifadə olunan kod və dəyişikliklər

- [art/oldcity](https://github.com/orzazade/baku-drive/tree/6a50df41aa42acbf262da17757cb0d3e80486e2b/art/oldcity) qovluğundan craft.py, build.py, places.py və wall.py fayllarının funksiyaları ayrılıb. Pəncərə, eyvan, oyma qapı, divar, tağ, çıraq, çeşmə, küp və xalça dayağı bu kodla yaradılıb. wall.py seçməsi burada rampart.py adlanır. Pəncərə örtükləri, üzlük palitrası və su çıxışı dəyişdirilib. Müasir lövhə, qaz xətti, kabel və avtomobil hissələri səhnəyə qoşulmayıb.
- [art/fronts](https://github.com/orzazade/baku-drive/tree/6a50df41aa42acbf262da17757cb0d3e80486e2b/art/fronts) qovluğundan mesh.py həndəsə və GLB ixracını təmin edir. atlas.py əvəzinə yerli PNG yazıcısı işləyir. Material adları qovluğun yolundan asılı deyil.
- Iceri.glb yeni düzülüşdür. Küçə, həyət, damların ardıcıllığı, tağ ölçüləri, piştaxta, örtük, oturacaq, meyvələr və maneələrin sərhədləri bu oyun üçün qurulub. Yolların daşları və ağaclar Godot-da layihənin mövcud materiallarından yığılır. Mənbələr World_ASSET_LICENSES.md sənədindədir.
- Qiz.glb və Saray.glb üçün mənbələri və dəyişiklikləri Qiz-MENBE.md və Saray-MENBE.md sənədlərində saxladıq. Bu iki tikili həm döyüşün fonunda, həm də gəzinti səhnəsində yerləşir.

## Əhatə

Müasir Bakı xəritəsi, OSM bazası, küçə fotoları, hazır avtomobillər, trafik, Unreal və Epic resursları, musiqi və orijinal oyunun icra faylları paketə daxil edilməyib. Küçə və abidələrin bir-birinə görə yerləşməsi bədii seçimdir. Səhnə şəhərin dəqiq tarixi rekonstruksiyası kimi istifadə edilməməlidir.
