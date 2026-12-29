# Qala Qapısı · Unreal Engine 5.8

Bu, ilk açılışda kompüterində yığılan C++ layihəsidir. ZIP-i bütöv şəkildə yazıla bilən qısa yola çıxart. Məsələn, Windows-da `D:\Qala` seç. Başlatma faylları `QalaQapisi.uproject` ilə yanaşı qalmalıdır.

## Windows 64 bit

Unreal Engine 5.8, Windows PowerShell, Visual Studio-da **Game development with C++** alətləri, MSVC x64 və Windows SDK lazımdır. **Baslat.cmd** faylını iki dəfə kliklə. Mühərrik reyestrdə və standart Epic Games qovluğunda axtarılır.

Başqa diskdədirsə, layihə qovluğunda PowerShell aç və öz yolunu göstər. Yolun son qovluğunda `Engine` olmalıdır.

```powershell
.\Baslat.cmd --engine "D:\Epic Games\UE_5.8"
```

## Mac

Unreal Engine 5.8 və uyğun tam Xcode qurulmalıdır. Layihə qovluğunda Terminal aç.

```bash
bash Baslat.command
```

Standart yol `/Users/Shared/Epic Games/UE_5.8` götürülür. Başqa yol üçün `--engine` əlavə et. Hər iki sistemdə `QALA_UE_ROOT` dəyişəni də qəbul olunur.

## İlk açılış

Başlatma faylı C++ kodunu yığır. `Content/Qala/M_Qala.uasset` və ya `Saved/QalaMaterials.ok` təsdiqi yoxdursa, UE daxilində Python Editor Script Plugin ilə `Tools/Prepare.py` skriptini işlədir. Ayrıca Python tələb olunmur. Oyun 1280 × 720 pəncərədə açılır. İlk yığma və şeyder hazırlığı vaxt ala bilər.

| Parametr | Nəticə |
|---|---|
| `--check` | Yığmadan qovluqları, mühərrik versiyasını və tərtibat vasitələrinin görünməsini yoxlayır. Tam uyğunluq yığmada məlum olur. |
| `--editor` | Unreal redaktorunu açır. |
| `--prepare` | Mənbə teksturalarını dəyişəndə materialları yenidən yaradır. Əl ilə dəyişdiyin materialları ayrıca saxla. |
| `--smoke` | Ekransız sınaq aparır. Oyun prosesi 180 saniyədə uğurla bitməli və jurnalda `QALA_SMOKE_PASS` görünməlidir. Sınaq qrafikanı qiymətləndirmir. |

Windows-da məsələn `.\Baslat.cmd --check` işlət. Problem olsa, `Saved/Logs` daxilində müvafiq son `Build-`, `Prepare-` və ya `Qala-` jurnalına bax. Başlatma faylları proqram quraşdırmır.
