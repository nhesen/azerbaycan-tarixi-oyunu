# Qala qapısı · M1

Birəbir, üçüncü şəxs kamerası ilə oynanan **ilk sınaq səhnəsi**. Bu qolda müvəqqəti meydan açılır. Windows paketinə World komandasının Bakı qalası və landşaftı əlavə olunub. Döyüşçülər və at hələ müvəqqəti modellərdir. Məkan bədii tərtibatdır. Oyunun dili Azərbaycan dilidir.

## Başlamaq

Windows x86-64 paketini ayrıca qovluğa tam çıxar. `QalaQapisi.exe` və `QalaQapisi.pck` eyni qovluqda qalmalıdır. EXE-ni aç, **Enter** bas. Oyun internet və ayrıca Godot quraşdırılması tələb etmir.

Mənbədən açmaq üçün Godot 4.8 Stable layihə menecerində bu qovluqdakı `project.godot` faylını idxal et. İlk idxal bitəndə **F5** bas. Windows versiyası ekranı tam açır. Mənbə paketində müvəqqəti vizualların işləməsi üçün ayrıca model yükləmək lazım deyil.

## Məqsəd

Qarovulçunu məğlub et və ya darvazanın o tərəfində qızılı sərhədin içində meydanı 30 saniyə tək saxla. Rəqib içəri girəndə və ya sən çıxanda sayğac sıfırlanır. Qarşılaşma ən çox 6 dəqiqə davam edir.

| İdarəetmə | Əməl |
|---|---|
| WASD | Piyada hərəkət. At üstündə W irəli, S yavaşıt və geri get, A/D dön |
| Siçan | Ətrafa bax və nişan al |
| Shift | Qaç və ya at çap |
| F | Yaxınlıqdakı ata min. Düşmək üçün atı saxla və boş yer seç |
| Space | Piyada və ya atla tullan |
| 1 / 2 | Qılınc / yay |
| Sol düymə | Qılıncla vur. Yayda basılı saxla, hədəfə yönəlt və burax |
| Sağ düymə | Öndən gələn zərbəni dəf et və ya oxu sərf etmədən yayı endir |
| Esc | Fasilə ver və ya davam et. Menyuda R ilə yenidən başla |

İlk sınaqda **2** bas, nişangahı qarovulçunun sinəsinə gətir, yayı bir saniyə gər və burax. Rəqib yaxınlaşanda **1** ilə qılınca keç. Qalxanı rəqibə tərəf çevir. Eyni istiqamətdə dayansan, rəqib yan tərəfə keçə bilər. İkinci ox üçün yenidən nişan al. Atlı qılınc zərbəsi atın yönünə gedir.

## Təkrarlanan yoxlamalar

Bu qovluqdan Godot 4.8 Stable ilə işə sal. Windows üçün eyni versiyanın x86-64 ixrac şablonları lazımdır.

```sh
godot --headless --path . --import
godot --headless --fixed-fps 60 --path . --script tests/motor_test.gd
godot --headless --fixed-fps 60 --path . --script tests/combat_test.gd
godot --headless --fixed-fps 60 --path . --script tests/rig_test.gd
godot --headless --fixed-fps 60 --path . --script tests/scene_test.gd
godot --headless --fixed-fps 60 --path . --script tests/navigation_test.gd
godot --headless --fixed-fps 60 --path . --script tests/pursuit_test.gd
godot --headless --fixed-fps 60 --path . --script tests/balance_test.gd
python3 ai/tests/run.py
python3 tests/history_test.py
mkdir build
godot --headless --path . --export-release "Windows Desktop" build/QalaQapisi.exe
```

`--fixed-fps 60` simulyasiya addımını sabitləşdirir. Qrafik performansı ölçmür. İxrac qovluğuna Godot lisenziyasını, üçüncü tərəf bildirişlərini və [şrift lisenziyasını](ui/OFL.txt) əlavə et.

[İnteqrasiya müqaviləsi, mənbələr və yoxlama sərhədləri](../../docs/m1/INTEGRATION.md)
