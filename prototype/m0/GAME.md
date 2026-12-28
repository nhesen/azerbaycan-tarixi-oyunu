# Qala qapısı · Game Developer

İş qolu `m0-game`. Yalnız oyun mənbələri, öz sınaqlarımız və bu təhvil qeydi göndərilir. Yığılmış HTML-i layihə rəhbəri inteqrasiya zamanı yeniləyir. Vaxt Bakı ilədir.

## 29 dekabr 2026 · Dar döngənin iki açılışı

**Əsas.** Oyun `c679ce3`, təmiz inteqrasiya `m0-night 839e3d7`, QA dəftəri `b9520c9`. Dəyişənlər `battle.js`, `app.js`, `ui-tests.js`, yeni `game-bend.test.js` və bu qeyd.

**Problem və həll.** Eyni ilk baxışa fərqli cavab vermək mümkün deyildi. İlkin 130 sınaq keçsə də, yeni altı simulyasiya sınağından üçü uğursuz oldu. Menyuda “Dar döngə” seçiləndə iki düzülüşdən biri təsadüfi seçilir. Təkrar həmin düzülüşü saxlayır. Menyuya qayıdış yeni seçimdir. Hər iki halda ssenari `bend` qalır. Yeni giriş nümunəsi `Battle.create({scenario:'bend',adaptive:true,bendVariant:'reserve'})` ilə B06 (5,15) nöqtəsindədir. Standart `road` variantında (14,2) nöqtəsindədir. Bu koordinatlar işçi seçimdir.

**Müşahidə.** A01 iki açılışda da sıfır rəqib görür. A05 yolda B03 və B06-nı, ehtiyat variantında yalnız B03-ü görür. A03 hər ikisində atış xəttini bağlayır. Oxçu (14,2) nöqtəsini görürsə və B06 görünmürsə, `intel.bendCheck` müşahidəçi və vaxtı saxlayır. Bu, yolun qalan hissəsi barədə təminat vermir. Gizli hərəkət qeydi yeniləmir. Əmrlər, sursat və mövqe keçiddə qalır.

| Addımlar, oyun saniyəsi ilə | Yolda | Ehtiyatda |
|---|---|---|
| 0,5-də Tab, 1-də geri. 1-də süvari və piyada, 10-da oxçu irəli | A qalib | B qalib |
| Eyni baxış. 1-də piyada, 6-da süvari irəli | B qalib | A qalib, 8 ox qalır |
| Eyni baxış. 2-də süvari, 6-da piyada. 8-dən zərbə ilə 1,1 s sağa, 2,2 s yuxarı, sonra yerində zərbə | A qalib, 8 ox qalır | Bu sütunda ayrıca tələb yoxdur |

İlk iki gedişdə komandan yerindən tərpənmir. Birinci gedişdə bot ox işlədə bilər. Bu nəticələr konkret yerli rəqibə aiddir. Taktikanın yeganə həll olduğu və ya insanlara asan gəldiyi sübut edilməyib.

**Yoxlama.** Node 24.24.0 ilə `node check.js` 138/138, buraxılan 0. Yerli oflayn HTML Chromium 141.0.7390.0-da 1280×800 ölçüdə, idarə olunan kadrlarla sınaqdan keçdi. Menyu, başlanğıc, xəritə və təkrar zamanı hər iki nüsxənin Canvas pikselləri və mətnləri eynidir. Tab ilə fərqlənir. Geri keçiddə görüntü yenidən eynidir, müşahidə mətni qalır. Konsol və səhifə xətası yoxdur. Victus, həqiqi oyunçular, 3D və buraxılış qəbulu açıqdır.

**Növbəti iş.** QA-105 üzrə oxların ardıcıllığı, QA-101/102/103/104/107 üzrə idarəetmə və vaxt. QA-106 üçün AI qolundakı varis qərarı ilə birgə yoxlama lazımdır.
