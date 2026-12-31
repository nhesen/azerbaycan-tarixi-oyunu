# “Qala qapısı” üçün layihə sənədləri

**Hazırkı mərhələ** · [UE 5.8 layihəsi](../prototype/ue5/README.md) · [Bakı xəritəsi](../prototype/ue5/UE_Baki/OXU.md) · [UE sınaqları](../prototype/ue5/Tests/OXU.md)

## M0 sınağının məqsədi

İlk sınaqda oyunçu atlı sərkərdə kimi əmr verir, ordudakı oxçunun yerindən baxır və sərkərdəyə qayıdır. Oxçunun qarşısını öz dəstəsinin qalxanı kəsirsə, oyunçu həmin məlumatla əmri dəyişə bilər. M0 bu keçidin taktiki dəyərini yoxlamaq üçündür.

**Əvvəl [təsdiqlənmiş üç qərarı](decisions/M0.md) oxu.** Aşağıdakı hesabatlarda əvvəlki təkliflər də saxlanılıb. Ziddiyyət olduqda həmin üç qərar M0 üçün əsasdır. Bütün sınaq cədvəlləri gözlənilən davranışı təsvir edir. [Yekun QA rəyi](qa/M0_QA_Decision_v1.md) R01 və R02 qaydalarının yazılı uyğunluğunu təsdiqləyir. Bir piyada, saat, fasilə və yenidən başlama ilə texniki işə keçmək olar. 6-ya 6 döyüşün qəbulu üçün işlək nüsxə, cihaz ölçmələri və oyunçu müşahidəsi lazımdır.

## M0 sənədləri və ilkin araşdırmalar

| Sahə | M0 üçün işçi sənəd | İlkin araşdırma |
| --- | --- | --- |
| Oyun mexanikası | [Döyüş, əmrlər və idarəetmə](game-design/M0_Game_Developer_v1.md) | [Mühərriklər və arxitektura](research/Game_Developer_Report.md) |
| Məkan və qrafika | [İki yol, kamera və 3D modellər](graphics/M0_World_Graphics_v1.md) | [Bakı, modelləşdirmə və vizual yük](graphics/World_Graphics_Report.md) |
| Süni intellekt | [Qərar və müşahidə cədvəlləri](ai/M0_AI_v1.md) | [Sərkərdə, bölük və fərdi əsgər](ai/Game_AI_Report.md) |
| Tarix | [Şərur üçün mənbələr və tarixi düzəlişlər](history/M0_History_v1.md) | [Dövlətlər, hadisələr və mənbələr](history/Azerbaijan_History_Report.md) |

## Auditlər və M0 qərarı

1. [Konsepsiyanın ilkin auditi](qa/QA_Initial_Audit.md) layihənin risklərini və planlaşdırılan yoxlamaları sadalayır.
2. [İlkin hesabatların müqayisəli auditi](qa/QA_Cross_Agent_Audit.md) araşdırmalardakı fərqləri və qəbul meyarlarını göstərir. §7.1-də sərkərdənin itkisindən sonra yeni əmrləri bağlamaq təklifi sonradan R02 qərarı ilə əvəz edilib.
3. [M0 üzrə yekun qərar](qa/M0_QA_Decision_v1.md) 16 ssenarini tutuşdurur. §5.3-də materialın son çevrilməsinə kimin cavabdeh olacağı, §6.3-də yaddaş sınağını dayandırma şərtləri açıq qalır.

## Sənədləri necə müqayisə etməli

- **M0-01–M0-16** eyni oyun vəziyyətlərini müxtəlif sənədlərdə tapmağa kömək edir. Altvariantların sayı fərqli ola bilər.
- **M0** hər tərəfdə altı döyüşçü ilə nəzərdə tutulan ilk sınaqdır. **M1** üçün 48 insan və 14 at ayrıca qiymətləndiriləcək. **P0–P3** risklərin prioritetini göstərir.
- **D, G, A, H, Q** müqayisəli auditdə müvafiq olaraq ilkin mühərrik, qrafika, süni intellekt, tarix və QA sənədlərinə verilən işarələrdir. M0 sənədlərində **K** müqayisəli auditə istinad edə bilər.
- İlkin hesabatların sətir nömrələri qorunub. Açıq nüsxələrdə şəxsi hesabın kvota rəqəmləri çıxarılıb və daxili keçidlər qovluqlara uyğunlaşdırılıb. Auditdəki fayl ölçüləri həmin vaxt oxunmuş ilkin nüsxələrə aiddir.
