# Azərbaycan tarixi oyunu · GitHub iş qaydası

Yeni tapşırıq, rol, düzəliş və ya mərhələ üçün yeni qol açmayın. Daimi ortaq iş qolu `m1-integration`-dır. Addakı `m1` ilk mərhələni göstərir. Sonrakı mərhələlərdə də bu adı saxlayın. Mərhələni və rolu commit mesajında göstərin, məsələn `[M1][World] Qala qapısının materiallarını yenilə`.

- Mövcud `m1-game`, `m1-world`, `m1-ai` və `m1-qa` qollarındakı yarımçıq təhvilləri qoruyun. Həmin iş üçün əvvəlcədən verilmiş yazı səlahiyyəti daxilində yalnız mövcud qoldan istifadə edin. PM sınaqdan keçirdiyi dəyişiklikləri ortaq qola götürür. Qəbuldan sonra işi ortaq qolun aktual nüsxəsindən davam etdirin.
- Bu qayda yazı icazəsini genişləndirmir. Yalnız konkret qola yazmaq tapşırılıbsa, həmin sərhədi qoruyun. Paralel işi [rol bölgüsünə](docs/m1/TEAM.md) uyğun fayllar üzrə ayırın. Başqa rolun dəyişikliklərini əvəz etməyin.
- Yazmazdan əvvəl hədəf qolun son SHA-sını oxuyun. Yalnız sınaqdan keçirilən faylları göndərin. GitHub tətbiqində `expected_sha` və `force=false` istifadə edin. Baş dəyişibsə, yeni nüsxə ilə tutuşdurub uyğun sınaqları təkrarlayın. Nəticəni GitHub-dan geri oxuyun.
- `m0-*` və `prototype/m0/` qorunur. Qolları silməyin və adlarını dəyişməyin. Qol görünmürsə, onu avtomatik yaratmayın. Əvvəl mövcud qolları və işin son təhvilini yoxlayın.

## Müstəqil dəyişiklikləri göndərmək

- Hər müstəqil düzəlişi və ya funksiyanı sınaqdan keçən kimi ayrıca commit ilə `m1-integration` qoluna göndərin. Həm qruplar, həm də müstəqil QA eyni icrada və eyni saatda bir neçə commit göndərə bilər. Commitlər arasında gözləmək lazım deyil.
- Eyni düzəlişin kodunu, sınaqlarını və lazım olan sənədləri bir commitdə saxlayın. Yarımçıq işi göndərməyin. Sırf say, status və ya hesabat üçün commit yaratmayın.
- Qrupun dəyişikliklərini koordinator göndərir. Köməkçilər işi hazır olduqca koordinatora təhvil verir. Hər göndərişdən əvvəl qolun son SHA-sını yenidən yoxlayın və göndərilən commiti GitHub-dan geri oxuyun.

## Hazır hissəni `main` qoluna keçirmək

- Yalnız QA/RELEASE koordinatoru `main` qolunu yeniləyir. Son keçiddən bəri üç məzmunlu commit yığılanda və ya bütöv funksional hissə tamamlananda birgə nüsxəni yoxlayın. Sırf say üçün işi bölməyin.
- Fərqləri nəzərdən keçirin, aidiyyəti sınaqları birgə nüsxədə təkrarlayın. Yalnız tamamlanmış, sınaqlardan keçmiş və açıq bloklayıcı xətası olmayan `m1-integration` SHA-sını seçin. Mənbə kodunun keçidi M2-nin qəbulunu və ya oyunun yayımını təsdiqləmir. İcra edilməyən sınaqları nəticədə göstərin.
- Hər iki qolu yenidən oxuyun. `main` seçilmiş SHA-nın əcdadıdırsa, `main` üçün yalnız fast-forward tətbiq edin. `expected_sha` mövcud `main` başı, `sha` sınaqdan keçən konkret SHA, `force=false` olsun. Nəticəni geri oxuyun. Sonradan gələn yoxlanmamış dəyişiklikləri daxil etməyin.
- Fərq yoxdursa, sınaq keçmirsə, tarixçələr ayrılıbsa və ya qoruma mane olursa, `main` qolunu dəyişməyin. Birbaşa orada fayl redaktə etməyin, əlavə merge commiti yaratmayın, tarixçəni yenidən yazmayın.
