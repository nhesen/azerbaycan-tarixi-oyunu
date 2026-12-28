# M0 sınağının gedişi

## 29 dekabr 2026 · İlk işlək simulyasiya

**Vəziyyət.** Qala qapısı, dar keçid, şərq yolu və nəzarət meydanı WG C1–C2 koordinatlarına əsaslanır. 12 döyüşçü, 4 at, 2 oxçu, hər oxçu üçün 8 ox, blok, zərbə, atış, dəstə əmrləri, sərkərdə ilə oxçu arasında keçid, varislik, görünüşlər, fasilə və təkrar eyni simulyasiyadadır. Bu sınaq üçün ikiölçülü Canvas və JavaScript seçilib. Yekun PC mühərriki seçilməyib.

**Sınaq.** Node.js 24.24.0 ilə `node build.js` və `node --test tests.js ui-tests.js` icra edildi. İlk 50 qayda və döyüş yoxlaması, üstəlik sadələşdirilmiş DOM-da 4 inteqrasiya sınağı keçdi. Bunlar M0-01…16 başlıqlarını əhatə edir. Hər altvariant, real GPU, model idxalı və insan müşahidəsi üçün qəbul dəlili ayrıca tələb olunur.

| Aşkarlanan hal | Düzəliş və təkrar yoxlama |
| --- | --- |
| Q1 mərkəzində sahibsiz atın yanından piyada sıza bilirdi | Keçid ehtiyatı nəzərə alındı. M0-13a qapı kənarından keçidi yoxlayır. |
| Aşağı meydandakı ox yuxarı qata təsir edə bilirdi | Təmasda qatlar ayrıldı. L1 sınağında üfüqi ox aşağı qatdan yuxarıya zərər vermir. |
| Zərbə ilə itkinin vaxtı fərqli qeyd olunurdu | Zərbə hadisəsi addımın sonuna bağlandı. M0-06b hər iki siyahı sırasını yoxlayır. |
| Qısa siçan basışı iki addım arasında itə bilərdi | Hərəkət niyyəti bir addım saxlanır. İnteqrasiya sınağı üfüqi bir oxu və 8-dən 7-yə enməni yoxlayır. |

**Təkrarlanan gedişlər.** Hərəkətsiz qaldıqda B meydanı tutur. Başlanğıcda piyada və süvariyə, səkkizinci saniyədə oxçuya irəliləmək əmri veriləndə A qalib gəlir. Ayrı gedişdə sərkərdənin hərəkəti və zərbələri ilə A ox işlətmədən qalib gəlir. Bunlar avtomatik simulyasiyalardır.

**İlk növbədə.** Yığılmış faylı real kompüter brauzerində yoxla. Başlanğıc, 1–4, Q/E, Tab, M, ox, fasilə, fokus itkisi, yekun və ikiqat təkrar üzrə görüntü və konsol xətalarını tut. İlk mühitdə yerli brauzer önizləməsi açılmadı. Ayrı Canvas səhnələri çəkilib. Hədəf Victus və Windows performansı ölçülməyib.

**Açıq risklər.** Ümumi xəritədə hər iki tərəf görünür. Oxçunun baxışından alınan xüsusi məlumatın qərara real təsiri hələ sübut olunmayıb. Rəqibin davranışı məsafəyə və maneələrə əsaslanır. Komandir səviyyəsində müşahidə, xəbər gecikməsi, qarşılaşdırılan gizli məlumat sınaqları və taktiki yaddaş tamamlanmayıb. Qapı sıxlığı, sahibsiz atdan yayınma və yeni oyunçunun çətinlik səviyyəsi ayrıca yoxlanmalıdır. Tam 3D model və animasiya idxalı, hədəf cihaz sınaqları və beş nəfərlik müşahidə açıqdır.

**Növbəti iş.** İki açılış qur. Birində sərkərdənin gördüyü məlumat əmrlə qələbəyə yetərli olsun. Digərində dostun qalxanını və boş yolu oxçunun mövqeyindən görmək əmri dəyişmək üçün əsas versin. Hər gedişdə ox atmadan həll mümkün qalsın. Dəstənin əvvəlki əmri və real mövqeyi keçiddə saxlanılsın. Oyunçu ilə botun gördüklərini ayrıca sına.
