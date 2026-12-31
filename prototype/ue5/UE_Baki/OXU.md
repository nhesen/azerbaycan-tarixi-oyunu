# Bakı şəhərinin Qala qapısına qoşulması

**U** şəhəri eyni Unreal prosesində açır. **F10** əsas menyuya qaytarır. Bakı piyada gəzinti üçündür. Döyüş qala həyətində qalır. Xəritəsiz əsas layihə **Enter**, **B** və **V** seçimlərini saxlayır.

## Windows-da birləşdirilmiş layihə

Windows üçün mənbə arxivindəki **Baki-Tam.cmd** ilə başla. GitHub-dan işləyirsənsə eyni başlatma faylı `prototype/ue5/UE_Baki` içindədir. Əvvəlcə **UE 5.8**, onun şablonları, Python plaqini, Visual Studio C++ oyun alətləri və Windows SDK lazımdır. Mühərrikin yolunu `QALA_UE_ROOT`, seçdiyin yerli yaddaş qovluğunu `QALA_STORAGE` ilə göstərmək olar. Proqram admin səlahiyyəti tələb etmir.

Arxivdə QalaQapisi və BakuDrive mənbələri bir layihədədir. `UE_Baki/Native.json` kodu və konfiqurasiyanı yoxlamaq üçündür. İlk quraşdırmada şəhər və model paketləri ayrıca endirilir. Kod ikinci dəfə endirilmir. Arxivdəki layihənin giriş fayllarını saxla. Quraşdırıldıqdan sonra **Runtime/QalaQapisi.uproject** üzərində işlə. Yerli dəyişikliklər varsa avtomatik yoxlama dayana bilər. Onda mövcud Runtime qovluğunu saxla və işlədiyin layihəni öz redaktorundan aç.

Hazır Baku Drive tərtibatçı qovluğun varsa `QALA_BAKU_SOURCE` ilə onu göstərə bilərsən. Məsələn, arxivi çıxartdığın qovluqda PowerShell aç.

```powershell
$env:QALA_BAKU_SOURCE = 'D:\baku-drive'
$env:QALA_STORAGE = 'E:\QalaCity'
.\Baki-Tam.cmd
```

Bu üsulda mənbə qovluğuna yazılmır. Kod 171 fayl üzrə yoxlanır və Content yeni qovluğa kopyalanır. Əlavə Epic paketlərindən hazırlanmış People və Walking faylları varsa onlar da köçürülür. Bunlar açıq şəhər arxivlərinə daxil deyil. Oyunçunun piyada hərəkəti, motosiklet, metro girişləri, stansiyalar, tunellər və qatarlar saxlanır. Şəhərdə avtobus, minik avtomobili, mülki piyada və metro sərnişini yaranmır. Dayanacaqlar və xəritə nişanları qalır. Bu seçim qala döyüşündəki personajlara təsir etmir.

v1 paketində `city.tar.*` oyun üçün hazır UE resurslarını və səviyyələri daşıyır. `models.tar.*` içindəki 760 GLB faylı isə `art/` və `target/moto/` qovluqlarında saxlanan mənbə modelləridir. Quraşdırıcı hər hissənin SHA-256 dəyərini və GLB başlıqlarını yoxlayır. Mənbə modellərini oyunun `Content` qovluğuna köçürmür. Modelləri ayrıca redaktə etmək istəyirsənsə arxivləri saxlayan Y rejimini seç.

Hazır arxiv hissələri ilə işləmək üçün `QALA_BAKU_PACKS` dəyişənində `city.tar.a`–`city.tar.h` və `models.tar.a`–`models.tar.c` fayllarının olduğu qovluğu göstər. Bu seçimdə şəbəkə sorğusu yoxdur. Yalnız v1 tərtibatçı dəstinin 11 hissəsi ölçü və SHA-256 yoxlamasından keçəndə quraşdırma mümkündür. Arxivlərə yazılmır. Birləşdirilmiş mənbə arxivində C++ kodu hazırdır. GitHub iş nüsxəsi üçün `QALA_BAKU_SOURCE` ilə uyğun mənbə qovluğunu da göstər və ya əvvəlki mənbə keşini saxla.

```powershell
$env:QALA_BAKU_PACKS = 'D:\BakuArxiv'
.\Baki-Tam.cmd
```

Konsoldan quraşdırmaq üçün `python -B UE_Baki/install_city.py --offline-packs "D:\BakuArxiv" --engine "D:\Epic Games\UE_5.8" --storage "E:\QalaCity"` işlət. GitHub iş nüsxəsində mənbə keşi yoxdursa `--source "D:\baku-drive"` əlavə et.

Əvvəlki Runtime yolunu seçəndə yerli kod yoxlanır. Yalnız təklif olunan yeniləməni **Y** ilə qəbul etdikdən sonra uyğun köhnə mənbə ayrıca saxlanır və yenisi qoşulur. Yerli dəyişiklik, uyğun olmayan konfiqurasiya və ya imtina halında köhnə kodun üzərinə yazılmır.

Quraşdırma bitəndə **1–5** birbaşa seçilmiş məkana keçidi başladır. Oyun ilk açılış üçün modulları yığır və materialları hazırlayır. Şəhərə girişdə qala həyətinin modelləri həmin səhnəyə yüklənmir. **F10** ilə menyuya qayıdanda avtomatik keçid təkrarlanmır. **Enter** redaktoru, **O** oyunun əsas menyusunu açır. Redaktorda boş Entry səviyyəsi görünə bilər. Menyu Play zamanı yaranır. Oyun pəncərəsinin ölçüsü istifadəçi və şəhər parametrlərindən götürülür. K düyməsinin xəritə faylları Windows üçün yığmaya ayrıca daxil edilir. Bu, U düyməsi ilə açılan Unreal şəhərindən ayrıdır.

### Mənbəni yenidən hazırlamaq

Bu addım yalnız GitHub iş nüsxəsində arxiv yaratmaq üçündür. `prototype/ue5` içindən `python -B UE_Baki/native_project.py "D:\baku-drive" "E:\Qala_UE58"` işlət. Çıxış qovluğu yeni, mənbə qovluqlarından kənarda olmalıdır. Skript şəhəri, mühərriki və Epic nümunələrini arxivə köçürmür. İki modulun C++ kodunu, hədəfləri, sazlamaları və Qala səhnələrini hazırlayır. Sınaqlar üçün `python -B Tests/NativeProject.py "D:\baku-drive"` və `python -B Tests/SeparateDisk.py "D:\baku-drive"` işlət. Sınaq zamanı şəhər və mühərrik fayllarının əvəzinə kiçik test faylları istifadə olunur.

## Endirməsiz yoxlama

`prototype/ue5` qovluğunda `python -B UE_Baki/install_city.py --preflight` əmri yerli səhnə hissələrinin SHA-256 dəyərlərini, material siyahısını, tekstura və aktyor fayllarının başlıqlarını, xəritə və yığma girişlərinin mövcudluğunu yoxlayır. `--engine "D:\Epic Games\UE_5.8"` əlavə etsən, mühərrik versiyası, şablon qovluqları və nümunə oyun rejiminin paket başlığı da yoxlanır. Material hazırlığı üçün PythonScriptPlugin və EditorScriptingUtilities plaginlərinin Editor rejiminə açıq olması da yoxlanır. Yoxlama Development yığması üçün modulların və plaginlərin platforma məhdudiyyətlərini də tutuşdurur. Windows-da Win64, macOS-da Mac, digər sistemlərdə isə bu iki platformadan ən azı biri bütün asılılıqlara uyğun gəlməlidir. Bu əmr şəbəkəyə çıxmır və Runtime yaratmır. Mühərriki işə salmaq, materialları idxal etmək və kodu kompilyasiya etmək ayrıca mərhələlərdir.

Baku Drive mənbə kodu artıq kompüterdədirsə, hər iki modulun uyğunluğunu şəhər paketlərini endirmədən yoxlamaq olar. Aşağıdakı nümunədə qovluğun yolunu yerli mənbənin yolu ilə əvəz et.

```powershell
python -B UE_Baki/install_city.py --preflight --source "D:\baku-drive"
```

Əmr `upstream.json` siyahısındakı 171 faylı yoxlayır və iki modulu yaddaşda birləşdirir. Eyni yoxlama quraşdırma zamanı böyük paketlər endirilməzdən əvvəl işləyir. Mənbə qovluğunda `unreal/Content` və ya mühərrik olmadan da bu mərhələni sınaqdan keçirmək olar.

Y və S quraşdırması bu girişləri avtomatik yoxlayır. Kod və konfiqurasiya birləşmədikdə böyük paketlərin endirilməsi başlamır. Keşdə çatışmayan hissədən sonrakı fayl zədələnibsə, ondan əvvəlki hissələr yenidən endirilmir. Zədələnən faylın yolunu oxu, həmin faylı kənara köçür və quraşdırmanı yenidən başlat. Qalan keş saxlanılır.

Hazır qovluğu ayrıca yoxlamaq üçün `python -B UE_Baki/install_city.py --check` işlət. Yoxlama həm Qala, həm də Bakı modulunu, hər iki yığma hədəfini, səhnə fayllarını, şəhər qovluqlarını və nəqliyyat məlumatlarını oxuyur. Yeni quraşdırmada müvəqqəti nüsxənin zəruri faylları Runtime adı verilməzdən əvvəl yoxlanır. Baki-Qos.cmd hazır Runtime tapdıqda onu işə salmazdan əvvəl yoxlayır. Runtime daxilində Baslat.cmd birbaşa açıldıqda bu yoxlama işləmir. Bu yoxlamalar kompilyasiyanı və UE səhnəsində gəzintini təsdiqləmir.

Yoxlama həmçinin `Config/DefaultEngine.ini` faylındakı GameMapsSettings bölməsini oxuyur. GameDefaultMap və EditorStartupMap üçün `/Engine/Maps/Entry`, GlobalDefaultGameMode üçün `/Script/QalaQapisi.QalaGameMode` gözlənilir. Bu üç parametrdən biri təkrarlanıbsa və ya yoxdursa, əvvəlcə həmin faylı ayrıca saxla və səhvi düzəlt. Başqa bölmədəki eyniadlı parametr nəzərə alınmır.

Şəhərin yol məlumatları yoxlanır. Avtobus modeli və avtobus üçün uyğun marşrut tələb olunmur. Metro girişinin qapı nömrəsi öz stansiyasının qapı siyahısına uyğun gəlməlidir. Cədvəldə ən azı bir açıq küçə girişinə bağlı yeraltı stansiya olmalıdır. Girişin küçədən əlçatanlığı və metro ilə gediş mühərrikdə ayrıca yoxlanmalıdır.

## Şəhəri başqa yerli diskə quraşdırmaq

Layihə öz yerində qalır. `--storage` seçəndə paket keşi, müvəqqəti fayllar, birləşdirilmiş `Runtime` və yeniləmə nüsxələri seçdiyin qovluqda saxlanır. Mühərrik və onun ayrıca saxladığı keş öz yerində qalır. **S və Y eyni şəhəri quraşdırır.** S rejimi yalnız yeni endirilən arxiv hissələrini açdıqca silir. Modellər, teksturalar və qrafika parametrləri eyni qalır.

PowerShell-də `prototype/ue5` qovluğunu aç. Qısa yerli NTFS yolu seç. Qovluq layihədən və UE-dən kənarda olmalıdır. Şəbəkə yolu, simvolik keçid və ya junction istifadə etmə. Aşağıdakı nümunədə E və D yollarını öz kompüterinə uyğunlaşdır.

```powershell
$yer = 'E:\Qala'
$ue = 'D:\Epic Games\UE_5.8'
python -B UE_Baki/install_city.py --plan --storage "$yer" --low-disk --engine "$ue"
```

`--plan` heç nə endirmədən və qovluq yaratmadan boş yeri, tələb olunan həcmi və çatışmayan miqdarı göstərir. `--engine` olmadan ilkin hesabı görmək olar. Boş keşlə S üçün ən azı 34,46 GB, Y üçün 52,06 GB hesablanır. Böyük şablonlar və şeyder keşi əlavə yer tuta bilər. Plan yalnız məlumat verir. Quraşdırma zamanı yer çatmasa, ilk endirmədən əvvəl proses dayanır.

Yer kifayətdirsə, aşağıdakı əmrləri ardıcıllıqla işə sal. İlk əmr təxminən 19,6 GB şəhər və model məlumatı endirir. Hər növbəti addım yalnız əvvəlki uğurla bitəndə işləyir.

```powershell
python -B UE_Baki/install_city.py --download --storage "$yer" --low-disk --engine "$ue"
if ($LASTEXITCODE -eq 0) {
    python -B UE_Baki/install_city.py --check --storage "$yer"
    if ($LASTEXITCODE -eq 0) { & "$yer\Runtime\Baslat.cmd" --engine "$ue" }
}
```

Sonrakı açılışlarda yalnız `--check` və `Baslat.cmd` addımlarını təkrarla. Bu disk üçün `--refresh-source`, `--refresh-atlas`, `--refresh-packaging` və `Tests/CityRun.py` əmrlərinə də `--storage "$yer"` əlavə et. Əvvəlki quraşdırma avtomatik köçürülmür. `Baki-Qos.cmd` və `--storage` verilməyən əmrlər əvvəlki kimi layihənin `UE_Baki` qovluğunu istifadə edir.

## Şəhər üçün oyun paketinin hazırlanması

U düyməsi `BP_VehicleAdvGameMode` obyektini adı ilə açır. Əsas oyun rejimi QalaGameMode olduğu üçün yeni quraşdırmalar şəhərin bu asılılığını ayrıca paketləmə siyahısına salır. Köhnə quraşdırmada `--check` həmin qayda barədə xəbərdarlıq verərsə, `--refresh-source` yenə yalnız kodu yeniləyir.

Oyun və redaktor bağlı olanda `prototype/ue5` qovluğunda `python -B UE_Baki/install_city.py --refresh-packaging` işlət. Ardınca `python -B UE_Baki/install_city.py --check` ilə yoxla. Əmr yalnız tanınan köhnə `DefaultGame.ini` faylına aşağıdakı sətri əlavə edir. Əvvəlki fayl `UE_Baki/Qala-build-cook-…` qovluğunda qalır. Keş və internet lazım deyil. Aktiv qayda varsa fayl dəyişmir.

Yerli redaktəyə görə avtomatik yenilənmə dayansa, əvvəlcə `UE_Baki/Runtime/Config/DefaultGame.ini` faylının ehtiyat nüsxəsini saxla. Aşağıdakı sətri `[/Script/UnrealEd.ProjectPackagingSettings]` bölməsinin sonunda, `/Game/City` qaydasından sonra bir dəfə əlavə et.

```ini
+DirectoriesToAlwaysCook=(Path="/Game/VehicleTemplate/Blueprints")
```

Fayl qaydasını yoxladıqdan sonra paketi yenidən yığ. Hazır paketdə menyudan U ilə şəhərə girişi, piyada idarəsini və F10 ilə qayıdışı ayrıca sına.

## K ilə açılan oflayn xəritəni yeniləmək

K hazırlanan Runtime içindəki Atlas qovluğunu açır. `--check` fərqli xəritə fayllarını xəbərdarlıq kimi göstərir. Fərq yerli redaktə də ola bilər. Yeni layihə xəritəsini seçirsənsə, oyunu və xəritəni bağla, `prototype/ue5` qovluğunda bu əmrləri işlət.

```powershell
python -B UE_Baki/install_city.py --refresh-atlas
python -B UE_Baki/install_city.py --check
```

Əvvəlki xəritə bütün yerli redaktələri ilə `UE_Baki/Qala-map-…/Atlas` altında qalır. Əlavə fayl və ya qovluq aşkarlananda dəyişmə dayanır. Xəritə eynidirsə yeni nüsxə yaranmır. Bu əməliyyat şəbəkəyə çıxmır, UE mənbələrini və U ilə açılan şəhərin Content paketlərini dəyişmir.

## Şəhəri endirmədən C++ kodunu yeniləmək

UE redaktorunu və oyunu bağla. Layihənin `prototype/ue5` qovluğunda bu əmrləri ardıcıllıqla işlət.

```powershell
python -B UE_Baki/install_city.py --refresh-source
python -B UE_Baki/install_city.py --check
```

Yalnız hər iki əmr uğurlu olsa Baki-Qos.cmd ilə yenidən yığ. Bu əmrlər internetə çıxmır. Kod keşi yoxdursa, əvvəlki əl ilə quraşdırmanın təsdiqlənmiş tərtibatçı mənbəyini hər iki əmrə `--source "D:\baku-drive"` ilə göstər.

Yalnız Runtime/Source yenilənir. Əvvəlki Source qovluğu UE_Baki/Qala-build-… altında saxlanır. Content, şəhər paketləri, Atlas, mühərrik şablonları və konfiqurasiya dəyişmir. Source daxilində yerli dəyişiklik, uyğun gəlməyən konfiqurasiya və ya tanınmayan köhnə kod varsa yeniləmə dayandırılır. Kod siyahısı olmayan köhnə nüsxələrdən eyni mənbə ilə hazırlanmış `238d0f19`, `ac025461` və `6cb1149` versiyalarındakı məlum piyada kodu tanınır. Başqa nüsxəni ayrıca saxla və təmiz quraşdırma et.

## Windows-da ilk açılış

1. [UE 5.8 və Visual Studio C++ mühitini](../BASLAT.md) hazırla. Unreal quraşdırmasında Templates və Python 3 olmalıdır. Proyekti qısa, yazıla bilən yerli NTFS yolunda saxla. Mühərrikdən əlavə S rejimi üçün təxminən 35 GB, Y üçün 53 GB boş yer ayır. Hər iki halda böyük şablonlar və şeyder keşi üçün əlavə yer lazım ola bilər.
2. **Baki-Qos.cmd** faylını aç. UE 5.8 avtomatik tapılmırsa, layihə qovluğunda PowerShell aç. `$env:QALA_UE_ROOT = 'D:\Epic Games\UE_5.8'` əmrində öz quraşdırma yolunu göstər, sonra həmin pəncərədə `.\Baki-Qos.cmd` işlət. S və ya Y seçdikdə GitHub-dan yoxlanılan mənbələr və [v1 tərtibatçı paketləri](https://github.com/orzazade/baku-drive/releases/tag/v1) alınır. 8 şəhər və 3 model hissəsi cəmi 19 585 259 520 baytdır. Hazır oyunun arxivi və treylerlər endirilmir. Hər hissənin ölçüsü və SHA-256 dəyəri [buraxılış siyahısı](packs.json) ilə tutuşdurulur. **Y** hissələri təkrar istifadə üçün .cache-city qovluğunda saxlayır. **S** bir dəfəyə bir yeni hissə endirir, yoxlayır və arxivin həmin hissəsini oxuduqdan sonra müvəqqəti faylı silir. Əvvəlki keşi qoruyur. S rejimində kəsintidən sonra bəzi hissələri yenidən endirmək lazım gələ bilər. **N** ləğv edir. Fayllar dəyişibsə yoxlamanı söndürmə.
3. Skript şəhər və model məzmununu müvəqqəti qovluğa açır, tərtibatçı kodunu, UE şablonlarını, yol və metro fayllarını yoxlayır. Sonra **Runtime** qovluğundakı birləşdirilmiş layihəni yığmağa başlayır. Hazır Runtime varsa həmin layihəni açır. Köhnə nüsxəni yeniləmək üçün əvvəlcə onu başqa yerdə saxla. Bu repo ilə birlikdə paylaşma.
4. Əsas menyuda **K** yerli xəritəni, **1–5** giriş məntəqəsini seçir. **U** ilə şəhərə keç. Qız qalası, Şirvanşahlar sarayı, Fəvvarələr meydanı, Filarmoniya və Olimpiya stadionunun yanında 400 metrədək məsafədə uyğun yol axtarılır. Hər uyğun yol hissəsində başlanğıc nöqtəsi ilə yanaşı, xəritədə seçilmiş yerə ən yaxın nöqtə də yoxlanır. Maili yolda hündürlük iki ucun səviyyəsinə görə hesablanır. Girişlər üfüqi məsafəyə görə sıralanır. Yolun başlanğıcı 400 metrdən uzaqda olsa da, içəri uzanan hissəsi nəzərə alınır. Xəritədəki girişin hündürlüyü məlum olmadığından 400 metrlik üfüqi məsafə və şaquli fərq ayrıca yoxlanır. Seçilmiş məkan 2 metrdən uzaqdadırsa və ona tərəf ilk 2 metr açıqdırsa, oyunçu həmin yerə baxır. Maneə varsa, yolun hər iki istiqaməti yoxlanır. Axtarış ümumilikdə 768 mövqeyə qədər davam edir. İkitərəfli yolda mərkəz və mümkün yan mövqelər, birtərəfli yolda yalnız mərkəz bu sayda nəzərə alınır. Hər mövqedə piyada üçün yer və ən azı bir istiqamətdə 2 metrlik çıxış yoxlanır. Səth 25 sm aralıqlarla yoxlanır. Hər iki qonşu nöqtə arasında piyadanın 30 sm radiuslu və 90 sm yarımhündürlüklü kapsulu hərəkət etdirilir. Bu yoxlama alçaq tağın altındakı qabarıq yolda baş üçün yer qalmayan istiqaməti də rədd edir. Hər sürüşən metr daxilində istənilən iki nümunə arasında 45 sm-dən böyük hündürlük fərqi olan istiqamət rədd edilir. Kapsul hər metr boyunca maneələrə qarşı sınaqdan keçirilir. Küçə gec yüklənərsə, axtarış 0,5 saniyə fasilə ilə 12 saniyəyədək təkrarlanır. Təhlükəsiz giriş tapılmasa, oyunçu başqa məkana yerləşdirilmir. Küçə seçiləndən sonra piyada üçün yer və idarənin ötürülməsi 0,25 saniyəlik fasilə ilə ən çox 12 saniyə təkrar yoxlanır. Bu vaxt F və R düymələri girişi dəyişmir. **F10** ilə menyuya qayıt. Küçədə ilişsən **R** bas. Bu düymə ən azı 4 m, 45 m-dən az uzaqlıqda uyğun mövqe axtarır. Yollar məsafəyə görə sıralanmazdan əvvəl həm yolun mərkəzi, həm də iki kənarının həqiqi üfüqi məsafəsi nəzərə alınır. Metroda əvvəlcə metronun öz çıxış qaydası işləyir. **F10** menyuya qaytarır. **Enter** qala həyətində döyüşdür.

**Sınaq vəziyyəti.** Quraşdırma axını sınaq arxivləri və orijinal mənbə kodu ilə yoxlanıb. Real 19,6 GB paket açılmayıb, mühərrikdə yığma və oyun sınağı gözləyir. Yığmadan sonra oyunu bağlayıb UE layihəsinin ilkin qovluğunda `python -B Tests/CityRun.py` işlət. Lazım olsa `--engine "D:\Epic Games\UE_5.8"` əlavə et. Sınaq beş məntəqənin hər birində nömrə seçimini, U keçidini, piyada idarəsini, kameranı, yer səthini, W ilə azı bir metr irəliləməyi, koordinat radiusunu, nəqliyyat jurnallarını və F10 ilə qayıdışı yoxlayır. Tək giriş üçün məsələn `--site 4` əlavə et. Küçələrin və vaqonların boş olduğunu, eləcə də oyunçunun metroya minə bildiyini mühərrikdə ayrıca yoxla.

### Yenilənmiş şəhərdən döyüşə qayıdış

`--refresh-source` yalnız mənbə kodunu dəyişir. UE-ni bağla və yenilənmiş `Runtime` qovluğunda `Baslat.cmd` ilə yenidən yığ. Sonra oyunu bağlayıb `Tests/CityRun.py` yoxlamasını təkrarla. Avtomatik sınaq piyada gedişindən əvvəl aktiv şəhər rejimini yoxlayır. F10 ilə menyuya qayıdandan sonra Enter döyüşü başladır, F isə oyunçunu ata mindirir. Adi oyun zamanı bu düymələr avtomatik basılmır.

Hər giriş üçün eyni jurnalda `QALA_DUEL_MOUNTED N` sətrinin `QALA_CITY_RETURN_OK N` sətrindən əvvəl gəldiyini yoxla. N giriş nömrəsidir. CityRun bu ardıcıllığı tələb edir. Oyunçu şəhərdə idarəni almazdan əvvəl nəqliyyat sayları sıfır olmalıdır. Küçə sakinləri üçün `nobody there`, sərnişin sistemi üçün `QALA_METRO_CROWD_OFF` qeydi gözlənilir. Stansiyaların və qatarların sayı yerli metro məlumatları ilə tutuşdurulur.

Motosikletə minərkən piyada yalnız idarəetmə motosikletə keçdikdən sonra silinir. Enəndə piyada yarana bilməsə, idarəetməni motosikletdə saxlamaq üçün yenidən minmə cəhdi edilir. F ilə təkrar yoxla. Bu keçidlərin kod sınağı üçün `python -B UE_Baki/test_bike_transfer.py "D:\baku-drive"` işlət.

Mühərriksiz geriləmə sınaqları üçün `prototype/ue5` qovluğunda C++20 kompilyatoru ilə `python -B Tests/ReturnInput.py` işlət. Əvvəlki iki modullu mənbə ixracından keçidi yoxlamaq üçün `python -B Tests/RuntimeUpgrade.py "D:\baku-drive" "D:\KohneQala"` işlət. Bu sınaq köhnə ixracı oxuyur və müvəqqəti qovluqda yerli dəyişikliklərin qorunmasını, ehtiyat nüsxəni və təkrar yeniləməni yoxlayır.

## Artıq hazır tərtibatçı xəritən varsa

- [Baku Drive tərtibatçı mənbəyi](https://github.com/orzazade/baku-drive/tree/6a50df41aa42acbf262da17757cb0d3e80486e2b), həmin versiyaya uyğun və istifadəsinə hüququn olan tərtibatçı Content qovluğu, Python 3, UE 5.8 və [C++ mühiti](../BASLAT.md).
- BakuDrive.uproject, Source, Config və Content eyni qovluqda olmalıdır. Content daxilində City/Baku.umap, sıfırdan başlayaraq ardıcıl City/Ground_*.umap, City/Data/city.json, City/Data/traffic.bin, Metro/Data, Night, Bike, VehicleTemplate, Input, Vehicles, Characters və VehicleTemplate/Blueprints/BP_VehicleAdvGameMode.uasset gözlənilir. Bütün asılılıqlar da yerində olmalıdır. Açıq kodun özü, Git LFS göstəricisi və hazır oyunun EXE faylı kifayət etmir.
- Şəhərin tərtibatçı xəritəsi bu repoda yoxdur. Aşağıdakı adapter.py və connected.py şəbəkədən heç nə endirmir. Musiqi və film qovluqlarını daxil etmə. Əlavə yerli nüsxə və mühərrikin yığma keşi üçün diskdə yer saxla.

`python -B UE_Baki/readiness.py "D:\baku-drive\unreal\Content"` küçə şəbəkəsində hər beş nöqtənin 400 m radiusu daxilində yol hissəsinin başlanğıcını axtarır. Yalnız son ucu radiusa düşən hissə və üfüqi istiqaməti sıfıra yuvarlanan hissə giriş yaratmır. Əlavə piyada qatı olmadıqda xəbərdarlıq verilir. Oxuna bilən walks.bin daxilində etibarsız nöqtə indeksi və ya koordinat tapılsa, quraşdırma dayanır. Yoxlama yerdə boş sahə və piyada üçün dayaq tapılmasına zəmanət vermir.

## Əl ilə yerli hazırlıq

Əsas layihənin QalaQapisi.uproject olan qovluğunda PowerShell aç. Nümunədəki yolu öz mənbə qovluğunla əvəz et. Birinci əmr yalnız kodu yoxlayır. İkinci əmr xəritəni yoxlayıb hər iki modulu ayrıca yerli qovluqda birləşdirir.

```powershell
python -B UE_Baki/adapter.py "D:\baku-drive"
python -B UE_Baki/connected.py "D:\baku-drive"
.\UE_Baki\Runtime\Baslat.cmd
```

Müəllifin [setup.zsh](https://github.com/orzazade/baku-drive/blob/6a50df41aa42acbf262da17757cb0d3e80486e2b/setup.zsh) hazırlığı yalnız Apple Silicon Mac üçündür. Windows-da şəhər məlumatları artıq yerindədirsə, çatışmayan VehicleTemplate, Vehicles, Input və Characters qovluqlarını öz UE 5.8 şablonlarından tamamlamaq üçün ikinci əmri aşağıdakı ilə dəyiş. Mövcud qovluqlar toxunulmaz qalır.

```powershell
python -B UE_Baki/connected.py "D:\baku-drive" --engine "D:\Epic Games\UE_5.8"
```

Baslat.cmd birləşdirilmiş layihəni yığır. Mac üçün Runtime daxilində Baslat.command işlət. Menyuda **U** bas, yer səthinin, piyadanın və işığın yükləndiyini yoxla. **F10** ilə geri dön, **Enter** ilə döyüşü aç. Sonra istəsən Runtime daxilində [brauzer sınağını](../Brauzer.md) işə sal.

## Dəyişikliklər və sərhədlər

Mənbə qovluğuna yazılmır. Mövcud Runtime qovluğu da əvəz edilmir. Yeniləmədən əvvəl onu ayrı yerdə saxla. Runtime və müvəqqəti Combined qovluqlarını GitHub-a göndərmə.

`-BakuMetroTest` menyuda gözləyir. U ilə Bakı açıldıqdan sonra sınaq idarə etdiyin piyadanı açıq metro girişinə aparır. Yeni personaj yaranmır. Oyunçu 60 saniyəyə hazır olmasa və ya girişə yerləşdirilə bilməsə, sınaq uğursuz sayılır.

`-BakuPeopleTest` və `-BakuTrafficTest` ayrı və ya birlikdə işə salına bilər. Hər ikisi piyada personajı, boş küçə və bağlı sərnişin sistemini yoxlayır. Nəticə jurnala və göstərildikdə `-BakuReport=` faylına yazılır. İlk yoxlama 3 saniyədən sonra aparılır. Oyunçu 40 saniyə ərzində yaranmasa sınaq uğursuz sayılır.

Skript 171 giriş faylını yoxlayır. Adapter 15 faylı dəyişir. `-BakuWalkTest` yerimə və qaçışdan sonra R əmri ilə təhlükəsiz nöqtəyə keçidi, bir saniyə sonra isə yer səthini və piyada idarəsini yoxlayır. Motosiklet sınağı piyadadan başlayır, 12–14-cü hissələrdə küçənin boşluğunu, 26-cı hissədə gizli maşının idarə olunmadığını yoxlayır. Metro sınağı sərnişin sisteminin bağlı qalmasını, iki stansiyada qapıların açılmasını və səfərin tamamlanmasını yoxlayır. Minik avtomobillərini süzgəcdən keçirir və oyuna piyada başlamağa imkan verir. Gizli avtomobilin mühərrik səsini yalnız motosikleti sürərkən istifadə edir. Avtobuslar və mülki insanlar `QalaPolicy.h` daxilində ayrıca söndürülüb. Orijinal modellər və məlumatlar silinmir. Metro və motosiklet saxlanır. Birləşmə zamanı BakuDrive.cpp əlavə oyun modulu kimi qeyd olunur. QalaQapisi əsas moduldur. Metro, işıq və gecə sistemi yalnız Bakı səviyyəsində başlayır. Birləşmiş nüsxədə bu üç mənbəyə ayrıca səviyyə yoxlaması əlavə edilir. Kiçik xəritədə gizli minik avtomobilinin nişanı çıxarılır. Piyadanın mövqeyi, küçə adı, metro girişləri, hədəf və marşrut saxlanır. Şəhərin xəritə məlumatları olduğu kimi köçürülür. [Sınaqlar](../Tests/OXU.md) qovluq quruluşu, giriş faylları və filtri yoxlayır. Real şəhərin görüntüsü, keçid və avtobus və mülki insanların faktiki yoxluğu mühərrikdə təsdiqlənməyib.

Baku Drive by orzazade, https://github.com/orzazade/baku-drive

[Mənbə kodu və MIT](LICENSE) · [Modellər və istinadlar](CREDITS.md) · [Epic faylları](EPIC.md) · [Müəllifin lisenziya qeydi](https://github.com/orzazade/baku-drive/tree/6a50df41aa42acbf262da17757cb0d3e80486e2b#licence). Xəritə məlumatları ODbL, müəllifin modelləri və teksturaları CC BY 4.0 şərtlərinə tabedir. Digər resursların öz şərtlərini paylaşmadan əvvəl yoxla.
