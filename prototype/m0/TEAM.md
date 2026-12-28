# Qala qapısı · Paralel iş bölgüsü

İlk təhvilin məqsədi yerli rəqibə qarşı iki fərqli taktiki qərarı olan sabit, oynanıla bilən döyüşdür. İşçi qovluq `prototype/m0/`-dır. [Təsdiqlənən qərarlar](../../docs/decisions/M0.md), [QA hökmü və sınaqlar](../../docs/qa/M0_QA_Decision_v1.md), [işlətmə qaydası](README.md) və [son inteqrasiya nəticəsi](DAVAM.md) ortaq istinadlardır.

## İşi nə vaxt bitirməli

**Layihə sahibinin son göstərişi, 29 dekabr 2026.** Bakı vaxtı ilə 12:00 son həddir. Öz rolunun razılaşdırılmış işini yekunlaşdır, nəticəni tənqidi sına, düzəlişləri öz qoluna göndər və GitHub-dan geri oxu. Təhvil qeydində nəticəni, qalan riski və vəziyyəti **Bitdi** kimi göstərib dərhal dayan. İşi daha tez bitirmisənsə saatı gözləmə. Vaxt doldurmaq üçün yeni tapşırıq, əlavə agent, təkrar yoxlama və ya boş commit yaratma. Bu qayda əvvəlki fasiləsiz iş göstərişini yeniləyir.

Başqa roldan və ya real cihazdan asılı olan məsələni təkrar addımları və məsul rolla açıq saxla. Hazırda görə biləcəyin iş qalmayıbsa **Asılılıq var** yazıb dayan. Eyni versiyanı təkrar sorğulama. Yeni təhvilə yalnız mövcud problemə aid dəyişiklik və ya konkret yeni göstəriş olduqda qayıt. Saatlıq yoxlamanı layihə rəhbəri aparır.

## Məsuliyyət

| Rol | GitHub qolu | Özünün dəyişdirdiyi fayllar | Təhvil qeydi |
|---|---|---|---|
| Game Developer | `m0-game` | `battle.js`, `app.js`, `index.html`, `style.css`, `ui-tests.js`, `game-*.test.js` | `GAME.md` |
| World & Graphics | `m0-world` | `world.js`, `render-tests.js`, `world-*.test.js` | `WORLD.md` |
| AI & History | `m0-ai` | `commander.js`, `commander.test.js`, `ai-*.test.js`, ayrıca `history/` mətn və mənbələri | `AI.md` |
| Critic & QA | `m0-qa` | `tests.js`, `commander-audit.test.js`, `qa-*.test.js` və qüsur qeydləri | `QA.md` |
| Layihə rəhbəri | `m0-night` | İnteqrasiya, ortaq yoxlama, `build.js`, `check.js`, `Qala_Qapisi_M0.html`, `TEAM.md`, `README.md`, `DAVAM.md` | `DAVAM.md` |

İnteqrasiya üçün əsas qol `m0-night`-dır. `main` hazırkı sənəd mərhələsini saxlayır. Hər rol öz qolunun adı ilə ayrıca yerli qovluq seçir. Paralel işdə ortaq yerli qovluqda faylları birbaşa dəyişmək olmaz.

## Hər iş dövrü

1. Öz qolunun son commitini, `m0-night` qolunda DAVAM.md və `m0-qa` qolunda varsa QA.md-ni oxu. Başqa roldan asılılıq varsa onun son dəyişikliklərini müqayisə et. GitHub qolları ortaq iş yaddaşıdır. Ayrı çatın mesajını görmək şərt deyil.
2. Öz dəyişikliklərini `m0-night` qolunun son uyğun nüsxəsi üzərində təmiz müvəqqəti qovluqda sına. Öz qolunda hələ qəbul edilməyən işi saxla. Başqa rolun faylını öz dəyişikliklərinlə birlikdə göndərmə. Bir interfeys dəyişməlidirsə onun girişini, çıxışını və nümunəsini təhvil qeydinə yaz.
3. Davranışı əvvəl təkrar et. Düzəliş et, əks nümunə ilə tənqid et, mənfi və müsbət sınağı yenidən işə sal. `prototype/m0/` daxilində `node check.js` oflayn HTML-i yenidən yaradır və qovluqdakı sınaqları işlədir. Adlar `tests.js`, `*-tests.js` və `*.test.js` şəklindədir. Yaranmış HTML-i yalnız layihə rəhbəri repoya yazır. Canvas kitabxanası yoxdursa buraxılan yoxlamanı uğurlu sayma.
4. Hər uğurlu məntiqli işi öz qoluna göndər. Təhvil qeydində əsas götürülən SHA, dəyişmiş fayllar, sınaq əmri və faktiki nəticə, tapılan qüsur, düzəliş, qalan risk və növbəti addım olsun. Nəticəni GitHub-dan geri oxu. SHA dəyişibsə yeni baş versiyanı yoxla və işi uyğunlaşdır. Tarixçəni zorla əvəz etmə.
5. QA işlək versiyada qüsur sübutu tapdıqda rolun adını, sınaqdan keçən SHA-nı, girişi, gözləntini, faktiki davranışı və təkrar qəbul şərtini QA.md-də saxlayır. Hələ düzəlməmiş qüsurun sınağı QA qolunda aydın işarələnir. Layihə rəhbəri onu düzəlişlə birlikdə qəbul edir. Başqa versiyada alınan nəticəni cari versiyanın yoxlaması kimi qeyd etmə.
6. Layihə rəhbəri hər qol üzrə son qəbul edilmiş SHA-nı DAVAM.md-də saxlayır, yalnız icazəli dəyişiklikləri ayırır, təmiz nüsxədə bütöv yoxlama aparır və hər qəbuldan sonra oflayn faylı yeniləyir. Bir rolda problem olduqda digərlərinin müstəqil işi davam edir.

## İlk işlər

- **Game Developer** ilk görünüşü eyni iki “Dar döngə” variantını müqayisə edir. Birində süvari geniş yoldadır, digərində həmin kəsik boşdur. Oyunçu oxçuya keçəndə qərar üçün yeni məlumat ala bilsin. Xəritə və status mətni gizli mövqeyi qabaqcadan bildirməsin. Əmrlə və ox sərf etmədən qələbəni, əmrin və mövqenin keçiddə qalmasını sına. Sonra giriş itkiləri, sıxlıq, balans və kameraya keç.
- **World & Graphics** kiçik ekranda qapı və meydanda üst-üstə düşən döyüşçüləri, oxun ilk təmasını və sahibsiz atın maneəsini yoxlayır. Oyun vəziyyətini dəyişmədən oxunaqlılığı, animasiyanı və yerli memarlıq detallarını yaxşılaşdırır. Gizli rəqibin kölgə, toz, ox, bayraq və nişangah vasitəsilə açılmadığını piksel müqayisəsi ilə yoxlayır.
- **AI & History** qərarların müşahidə, çatmış xəbər və ictimai meydan vəziyyəti ilə məhdud qalmasını yoxlayır. Gizli mövqelər, saxta ikiqat xəbər, varis, köhnələn məlumat və bağlanan yol üçün fərqləndirici sınaqlar hazırlayır. Sonra bədii səhnəni tarixi iddiadan ayıran Azərbaycan dilli mətnləri və Şərur üçün mənbə kartlarını yoxlayır.
- **Critic & QA** digər qolların konkret commitlərini müstəqil sınaqdan keçirir. Əvvəl yekun, varis, gecikmiş əmr, ox, görünüş və təkrarı yoxlayır. Hər tapıntı üçün ən kiçik təkrar nümunəsi yaradır. Düzəliş gələndə eyni nümunəni və bütün sınaqları yenidən işlədir.

## Qəbul həddi

R01a, R01b və R02 qüvvədədir. İşçi fərziyyələri yeni təsdiq kimi təqdim etmə. Brauzer, real cihaz, beş iştirakçı və tam 3D sınaqlarını yalnız faktiki dəlillə bağla. Bir sınağın daxilindəki təsadüfi gedişləri ümumi sınaq sayına yenidən əlavə etmə. Repoya məxfi məlumat, hesab açarları, yerli kompüter yolları və yayım hüququ olmayan material göndərmə. Əlavə alış və Meshy sərfi sıfırdır.
