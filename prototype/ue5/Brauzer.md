# Windows kompüterində brauzerdən oynamaq

Ünvan **http://127.0.0.1:8080/** yalnız oyunu və yerli serveri açdığın kompüterdə işləyir. Bu səhifəyə Unreal Engine 5.8 görüntü göndərir. Brauzer klaviatura və siçan əmrlərini oyuna qaytarır. Başqa kompüterdən açılan paylaşım linki yaradılmır.

## Başlamaq

1. Əvvəl [Baslat.cmd](Baslat.cmd) ilə oyunu yığ, açıldığını yoxla və bağla. Unreal Engine 5.8, Pixel Streaming 2, uyğun video kodlayıcısı, Windows PowerShell, Node.js və əvvəldən yığılmış [Epic UE5.8 SignallingWebServer](https://github.com/EpicGames/PixelStreamingInfrastructure/tree/UE5.8/SignallingWebServer) lazımdır. Serverin kitabxanaları, `dist/index.js` və `www/player.html` hazır olmalıdır. Bu paket serveri və mühərriki quraşdırmır.
2. Layihə qovluğunda PowerShell aç. Nümunə yolunu öz yerli server qovluğunla əvəz et. Bu terminal açıq qalsın.

```powershell
.\Baslat-Brauzer.cmd --server "D:\PS\SignallingWebServer"
```

3. Başqa pəncərədə **Baslat-Brauzer.cmd** faylını iki dəfə kliklə. Oyun serverə qoşulanda səhifə açılacaq. Lazım gələrsə yuxarıdakı ünvanı Chrome və ya Edge-də aç. Oynatma düyməsinə, sonra görüntüyə kliklə və Enter bas. Oyun pəncərəsini kiçiltmə. Dayandırmaq üçün oyunu bağla, ilk terminalda **Ctrl+C** bas.

Yerli server bu qaydada əvvəldən işləyirsə ikinci addımı ötür. Xüsusi mühərrik yolu üçün PowerShell-də `$env:QALA_UE_ROOT="D:\Epic Games\UE_5.8"` yazıb eyni pəncərədə `.\Baslat-Brauzer.cmd` işlət.

## Məhdudiyyətlər

- `--server` yalnız göstərilən server prosesinin TCP dinləyicilərini `127.0.0.1` ünvanına bağlayır. Brauzer portu 8080, oyun portu 8888, SFU portu 8889-dur. Başqa server parametrləri oxunmur. Port yönləndirməsi, tunel və xarici STUN/TURN qurma. Etibar etdiyin yerli serveri işlət.
- Video gəlməsə, `Saved/Logs/Brauzer-*.log` jurnalını və server pəncərəsini yoxla. Skript yalnız bu işəsalmada `-EnablePlugins=PixelStreaming2` seçimini sınayır. Quraşdırdığın mühərrik onu qəbul etmirsə, Unreal Editor-da **Edit → Plugins → Pixel Streaming 2** seçimini əl ilə aktivləşdir, redaktoru yenidən aç və oyunu yığ. [Epic-in işəsalma qaydası](https://dev.epicgames.com/documentation/en-us/unreal-engine/getting-started-with-pixel-streaming-in-unreal-engine).
- Əlavə şəhəri olan birləşdirilmiş layihəni yığmısansa, onun öz qovluğundakı `Baslat-Brauzer.cmd` faylını aç. Həmin layihədə **U** şəhərə keçid, **F10** geri qayıtmaq üçündür.
- Bu rejim Windows-da real Unreal yayımı ilə hələ sınaqdan keçirilməyib. Mühərrikə qoşulma üçün vaxt həddi üç dəqiqədir.
