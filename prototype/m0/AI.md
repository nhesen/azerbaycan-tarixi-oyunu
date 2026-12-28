# M0 · AI və tarix üzrə təhvil

## 01 · 29 dekabr 2026 · Döyüşlərin təkrarlana bilən ilkin ölçüsü

Əsas AI və QA `c679ce3b3be74f39ca7b2000580a6c3c6c168f92`, təmiz inteqrasiya `839e3d72a438059060dd3ed4ba68ecbf047760de`. QA.md ilkin baxışda mövcud deyildi. Yeni fayllar `ai-battles.test.js` və bu qeyddir. Hər iki ssenaridə oyunun öz Battle.step və Commander modulları işləyir. “Klassik” rejimdə interfeys uyğunlaşan sərkərdəni açmadığı üçün həmin rejim hesablanmır.

**Təkrar.** Node.js 24.24.0 ilə `node check.js` ilkin 130/130, ölçü sınaqları ilə 132/132, buraxılan 0. `node ai-battles.test.js --batch 0 4096` eyni nəticəni verən dörd 1024-lük ardıcıl hissədə işlədildi. Bir gediş üçün ikinci arqumenti 1 seçin. Hər sətir döyüş nömrəsi, ssenari, 20 millisaniyəlik addımla əmrlər, qəbul, nəticə, səbəb, vaxt, iki tərəfin sağ sayı, oxu, ilk plan, plan keçidləri və qərar sayını verir. Alt gedişlər ayrıca avtomatik test kimi sayılmır.

| Əmr ailəsi | A qalib | B qalib | Vaxt bitdi |
|---|---:|---:|---:|
| Erkən hücum | 8 | 504 | 0 |
| Əvvəl süvari | 180 | 332 | 0 |
| Əvvəl piyada | 240 | 230 | 42 |
| Oxçunu ehtiyatda saxla | 512 | 0 | 0 |
| Piyadanı saxla və yenidən irəlilət | 120 | 392 | 0 |
| Hamısını göndər, oxçunu saxla | 19 | 492 | 1 |
| Süvarini saxla və yenidən irəlilət | 340 | 172 | 0 |
| Gec hücum | 231 | 278 | 3 |
| Cəm | 1650 | 2400 | 46 |

**Tənqidi nəticə.** 4096 fərqli ssenari və əmr cədvəli, iki xəritəyə tətbiq edilən 2048 cüt giriş var. Yalnız 67 cütdə qalib fərqlənib. Orta müddət 44,3 oyun saniyəsi idi. 1033 gedişdə ən azı bir əmr qəbul edilmədi. Bu sayda ünvanın artıq itirilməsi də mümkündür. Cədvəllərin müxtəlifliyi bütün döyüşlərin müxtəlif trayektoriya alması demək deyil. Əmrlər sabitdir, insan reaksiyası ölçülmür.

**Əks nümunə.** Erkən hücumda yüksək üstünlük gec oxçuya qarşı sıfır qələbəni gizlədir. Oyunun əvvəlində əmrsiz gözləmə və açılışdan sonra 10-cu saniyədə oxçunun irəliləməsi əks nəticələri qoruyan iki nəzarət halıdır. Növbəti iş müşahidə və varis səhvlərini bağlamaq, sonra ehtiyatın hərəkətini ayrıca girişlərlə sınamaqdır. Döyüş qaydaları, HTML və başqa rolun faylları göndərilmir. Cihaz, brauzer və insan sınağı bu ölçüyə daxil deyil.

## 02 · 29 dekabr · Cəbanidən Şərura

Əsas `1296fda`, inteqrasiya `839e3d7`, QA `b9520c9`. [Mətnlər](history/serur.az.json) və [mənbə kartları](history/serur-sources.md) əlavə edildi. İki giriş, üç Şərur kartı, iki avadanlıq və iki muzey qeydi Azərbaycan dilindədir. Əşyanın üzərindəki ad onun kimə məxsus olduğunu sübut etmir. Təbrizdə 1522-ci ildə zərb olunan HCR18187 şahisi 1501-ci ilin əşyası kimi verilməyib. Eyni salnamənin iki nəşri iki şahid sayılmır.

JSON oxundu, 9 fərqli açar və istifadə edilmiş 13 mənbənin hamısı cədvəldə tapıldı. `node check.js` 132/132, buraxılan 0. Oyunçu nəticəsi ayrıca saxlanmalıdır. Menyuya inteqrasiya aparılmayıb. Birbaşa əlyazma və ikinci tarix redaktoru yoxlaması açıqdır. Növbəti AI işi QA-106-dakı varis fərqidir.
