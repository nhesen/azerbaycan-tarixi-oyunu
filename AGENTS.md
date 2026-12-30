# Azərbaycan tarixi oyunu · GitHub iş qaydası

Yeni tapşırıq, rol, düzəliş və ya mərhələ üçün yeni qol açmayın. Daimi ortaq iş qolu `m1-integration`-dır. Addakı `m1` ilk mərhələni göstərir. Sonrakı mərhələlərdə də bu adı saxlayın. Mərhələni və rolu commit mesajında göstərin, məsələn `[M1][World] Qala qapısının materiallarını yenilə`.

- Mövcud `m1-game`, `m1-world`, `m1-ai` və `m1-qa` qollarındakı yarımçıq təhvilləri qoruyun. Həmin iş üçün əvvəlcədən verilmiş yazı səlahiyyəti daxilində yalnız mövcud qoldan istifadə edin. PM sınaqdan keçirdiyi dəyişiklikləri ortaq qola götürür. Qəbuldan sonra işi ortaq qolun aktual nüsxəsindən davam etdirin.
- Bu qayda yazı icazəsini genişləndirmir. Yalnız konkret qola yazmaq tapşırılıbsa, həmin sərhədi qoruyun. Paralel işi [rol bölgüsünə](docs/m1/TEAM.md) uyğun fayllar üzrə ayırın. Başqa rolun dəyişikliklərini əvəz etməyin.
- Yazmazdan əvvəl hədəf qolun son SHA-sını oxuyun. Yalnız sınaqdan keçirilən faylları göndərin. GitHub tətbiqində `expected_sha` və `force=false` istifadə edin. Baş dəyişibsə, yeni nüsxə ilə tutuşdurub uyğun sınaqları təkrarlayın. Nəticəni GitHub-dan geri oxuyun.
- `m0-*` və `prototype/m0/` qorunur. Qolları silməyin və adlarını dəyişməyin. Qol görünmürsə, onu avtomatik yaratmayın. Əvvəl mövcud qolları və işin son təhvilini yoxlayın.

## Commitləri birləşdirmək

- Hər qrupun koordinatoru hər icrada və hər 60 dəqiqədə ən çox bir toplu commit göndərir. Müstəqil QA da bu həddə əməl edir. Yazıdan əvvəl qrupun son commit vaxtını yoxlayın. Köməkçi agentlər dəyişikliklərini koordinatora təhvil verir, ayrıca push etmir.
- Eyni işə aid kodu, düzəlişləri, sınaqları və zəruri sənədləri birlikdə yoxlayın. Yarımçıq işi növbəti icraya saxlayın. Təkcə status, hesabat və ya vaxt keçdiyi üçün commit yaratmayın.

## Hazır hissəni `main` qoluna keçirmək

- Yalnız QA/RELEASE koordinatoru `main` qolunu yeniləyir. Son keçiddən bəri üç məzmunlu toplu commit yığılanda və ya bütöv funksional hissə tamamlananda birgə nüsxəni yoxlayın. Sırf say üçün işi bölməyin.
- Fərqləri nəzərdən keçirin, aidiyyəti sınaqları birgə nüsxədə təkrarlayın. Yalnız tamamlanmış, sınaqlardan keçmiş və açıq bloklayıcı xətası olmayan `m1-integration` SHA-sını seçin. Mənbə kodunun keçidi M2-nin qəbulunu və ya oyunun yayımını təsdiqləmir. İcra edilməyən sınaqları nəticədə göstərin.
- Hər iki qolu yenidən oxuyun. `main` seçilmiş SHA-nın əcdadıdırsa, `main` üçün yalnız fast-forward tətbiq edin. `expected_sha` mövcud `main` başı, `sha` sınaqdan keçən konkret SHA, `force=false` olsun. Nəticəni geri oxuyun. Sonradan gələn yoxlanmamış dəyişiklikləri daxil etməyin.
- Fərq yoxdursa, sınaq keçmirsə, tarixçələr ayrılıbsa və ya qoruma mane olursa, `main` qolunu dəyişməyin. Birbaşa orada fayl redaktə etməyin, əlavə merge commiti yaratmayın, tarixçəni yenidən yazmayın.
