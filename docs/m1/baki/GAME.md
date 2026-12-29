# Bakı · Game

M1 | Game | QİSMƏN | 17cb0086df3a825b19121c2337c09f02550a6713 | Yayın buraxılması və silahın sürətli dəyişməsi | Godot 4.8, təmiz idxal, 60 Hz, 16 skript keçdi | game_baki_input 8/11 → 11/11, game_baki_journey 25/25 | Məğlubiyyətdə havada qalan ox, atın sürətinə uyğun göstəriş və K1–K5 yoxlaması açıqdır.

İlk dueldə üç səhv eyni giriş yolunda təkrarlandı. Bir fizika addımında buraxıb yenidən basanda gərilmə 0,500-dən 0,517-yə davam edirdi. Artıq həmin addımda bir ox atılır, 8-dən 7-si qalır. Qılınc üçün basılan düymə yaya qayıdanda ox sərf edirdi. Əks keçiddə artıq qılınc zərbəsi yaranırdı. İndi `duel.gd` basma anını ayrıca saxlayır və silah dəyişikliyini son seçimlə tutuşdurur. Ləğvdən sonra hər iki buraxma ardıcıllığında 8 ox qalır.

`prototype/m1` daxilində `godot --headless --path . --fixed-fps 60 --script res://tests/game_baki_journey.gd` ilə klaviatura və siçan hadisələrini təkrarla. Piyada hərəkət, minmə, tağ, təhlükəsiz eniş, blok, qılınc, yay, havadakı oxla fasilə, qələbə və ikinci başlanğıc eyni səhnə axınındadır. Sürətli keçidlər üçün `game_baki_input.gd` işlət. Bunlar fizika sınaqlarıdır. Cihaz performansı ölçülməyib.

[Godot 4.8 Input](https://docs.godotengine.org/en/4.8/classes/class_input.html#class-input-method-is-action-just-released) və [rəsmi platformer nümunəsi](https://github.com/godotengine/godot-demo-projects/blob/master/2d/platformer/player/player.gd) basma anını davamlı vəziyyətdən ayırmağa istinad oldu. Kod və resurs köçürülməyib.
