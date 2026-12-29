# Qala qapısı · 30 dekabr 2026, Bakı

İş qolu `m1-integration`, qovluq `prototype/ue5`. Başlanğıc `c3aab963`. Paralel `400fd6e2` layihənin bu qovluğunu dəyişmədi. Sonrakı `ff1a4e9b` də bu qovluğa toxunmadı. Xəritənin sınaqları təzə başlıq üzərində yenidən keçdi. Başqa qollara yazılmadı.

## Quraşdırma və girişlər

[`bb298cd4`](https://github.com/nhesen/azerbaycan-tarixi-oyunu/commit/bb298cd485a337b3484e80c1e6aacfb04d2f2d5b) ilə Windows üçün ayrıca S rejimi əlavə edildi. Sıfırdan quraşdırmada təxmini boş yer tələbi 52,06 GB-dan 34,46 GB-a düşür. Bu hesab kiçik şablonlar üçündür. Mühərrik, şeyderlər və böyük şablonlar üçün əlavə yer lazımdır. Endirmə hər iki halda təxminən 19,6 GB-dır.

Yol məlumatı olmadıqda və ya beş girişdən birinə 400 m məsafədə uyğun yol başlanğıcı çatmadıqda yoxlama artıq uğursuz olur. Nəqliyyat və piyadalar seçilmiş nöqtəyə keçiddən sonra hazırlanır. [Sınaqlar](Tests/OXU.md) süni arxivlər, 171 sabitlənmiş mənbə və süni mühərrik jurnallarını əhatə edir.

**Tam UE şəhəri qəbul edilməyib.** Bu mühitdə UE 5.8, yerli Runtime və şəhər üçün kifayət qədər boş disk yoxdur. Həqiqi kompilyasiya, paketlər, piyada, maşınların yoxluğu, avtobus, metro, U və F10 hələ canlı təsdiq gözləyir. İcazəli yerli qurulumla əvvəl [quraşdırma qaydasını](UE_Baki/OXU.md), sonra `python -B Tests/CityRun.py` əmrini istifadə et. `--test` yalnız süni jurnalları yoxlayır.

## Oflayn Bakı

Xəritə 126 754 bina konturu, 33 685 yol hissəsi, 1 315 axtarılan küçə adı, 1 945 ağac nöqtəsi və 256 ağac sırası saxlayır. Bina konturu ünvan sayını bildirmir. Koordinatlar metr miqyasındadır. Relyef SRTM-dən hamarlanıb, fasadlar və abidələr şərtidir. [Mənbələr və yenidən yığma](Atlas/ODbL.md).

Chromium-da beş məkanın havadan və piyada görünüşü, yol girişi, su və bina maneələri, İstiqlaliyyət küçəsinin axtarışı, 2D-yə qayıdış və WebGL 2 olmadıqda xəritənin işləməsi yoxlanıldı. Sahildə əvvəl suyun hündürlüyü dəyişirdi. İndi körfəzin səviyyəsi bir nümunədən götürülür. Kameranın piyada hündürlüyü çəkilən üçbucaq səthindən 1,72 m-dir.

Təsdiqlənən ayrıca xəritə `Baki_3D_Xerite.html` faylıdır. Kitabxanadakı nüsxənin yenidən yığılan HTML ilə baytları eynidir. `Qala_Baki_5_Mekan.jpg` Chromium-dan 10 kadr göstərir.

## Açıq qalan brauzer sınağı

Şəxsi `Qala_Qapisi_Baki_3D.html` sınağında əvvəlki Godot 4.8 ixracı ilə birləşdirilmiş xəritə U → F → Oyuna qayıt → Enter ardıcıllığı ilə PLAY vəziyyətinə çatdı. Ayrı gedişdə PAUSE görüldü. Chromium bir neçə dəfə bağlandığına görə davam və təkrar giriş sabitliyi təsdiqlənmədi. İlkin Godot ixracı da bu mühitdə V və B keçidində bağlandı. Yaddaş az idi, dəqiq səbəb sübut olunmayıb. Bu hissənin kodu GitHub-a çıxarılmadı. `Baki_3D_Web_Yoxlama.zip` şəxsi sınaq alətlərini saxlayır.

Növbəti addım eyni sınaqları olduğu kimi işlətmədən oyun və xəritə yaddaşının eyni anda saxlanmasını azaltmaq və real piyada keçidindən sonra döyüşün davamını yoxlamaqdır. UE ayrıca maneə olaraq qalır. Bakı qəbul edilmədən kampaniyaya keçmə.
