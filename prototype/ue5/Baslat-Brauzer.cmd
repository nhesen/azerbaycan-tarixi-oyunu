@echo off
setlocal EnableExtensions DisableDelayedExpansion
set "BASE=%~dp0"
if /I "%~1"=="--server" goto server
if not "%~1"=="" goto usage
set "UPROJECT=%BASE%QalaQapisi.uproject"
if not exist "%UPROJECT%" goto notbuilt
if not exist "%BASE%Binaries\Win64\UnrealEditor-QalaQapisi.dll" goto notbuilt
if not exist "%BASE%Content\Qala\M_Qala.uasset" goto notbuilt
findstr.exe /x /c:"QALA_MATERIALS_READY" "%BASE%Saved\QalaMaterials.ok" >nul 2>&1
if errorlevel 1 goto notbuilt
set "UE=%QALA_UE_ROOT%"
if defined UE goto validate
for /f "tokens=2,*" %%I in ('reg.exe query "HKLM\SOFTWARE\EpicGames\Unreal Engine\5.8" /v InstalledDirectory /reg:64 2^>nul') do if /I "%%I"=="REG_SZ" if exist "%%J\Engine\Binaries\Win64\UnrealEditor.exe" set "UE=%%J"
if not defined UE set "UE=%ProgramFiles%\Epic Games\UE_5.8"
:validate
set "EDITOR=%UE%\Engine\Binaries\Win64\UnrealEditor.exe"
if not exist "%EDITOR%" goto engine
set "LOGDIR=%BASE%Saved\Logs"
if not exist "%LOGDIR%\" mkdir "%LOGDIR%"
set "GAMELOG=%LOGDIR%\Brauzer-%RANDOM%-%RANDOM%.log"
echo Jurnal "%GAMELOG%"
echo Yerli server ve UE 5.8 yoxlanir...
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop';" ^
 "$v=Get-Content -LiteralPath (Join-Path $env:UE 'Engine\Build\Build.version') -Raw | ConvertFrom-Json; if($v.MajorVersion -ne 5 -or $v.MinorVersion -ne 8){throw 'UE 5.8 lazimdir'};" ^
 "function LocalServer { $s=@(Get-NetTCPConnection -State Listen); $a=@($s | Where-Object { $_.LocalPort -in 8080,8888 }); if($a.Count -ne 2 -or $a[0].OwningProcess -ne $a[1].OwningProcess){throw 'Yerli server tapilmadi. Brauzer.md'}; $id=$a[0].OwningProcess; if(($s | Where-Object { $_.OwningProcess -eq $id -and $_.LocalAddress -ne '127.0.0.1' })){throw 'Only loopback listeners allowed'}; return $id };" ^
 "$server=LocalServer; $q=[char]34; $si=New-Object System.Diagnostics.ProcessStartInfo; $si.FileName=$env:EDITOR; $si.UseShellExecute=$false; $si.Arguments=([string]$q)+$env:UPROJECT+$q+' -game -BakuNoRest -EnablePlugins=PixelStreaming2 -PixelStreamingURL=ws://127.0.0.1:8888 -windowed -ResX=1280 -ResY=720 -ForceRes -log -abslog='+$q+$env:GAMELOG+$q;" ^
 "$p=[Diagnostics.Process]::Start($si); $end=(Get-Date).AddMinutes(3); while(-not $p.HasExited -and (Get-Date) -lt $end) { Start-Sleep -Seconds 2; if(Get-NetTCPConnection -RemoteAddress 127.0.0.1 -RemotePort 8888 -State Established -OwningProcess $p.Id -ErrorAction SilentlyContinue) { if((LocalServer) -ne $server){throw 'Server deyisdi'}; Start-Process 'http://127.0.0.1:8080/'; exit 0 } }; throw 'UE yayimi tesdiqlenmedi. Brauzer.md ve jurnala bax.'"
if not "%errorlevel%"=="0" goto fail
exit /b 0
:server
if "%~2"=="" goto usage
set "SERVER=%~f2"
if not exist "%SERVER%\dist\index.js" goto noinfra
if not exist "%SERVER%\www\player.html" goto noinfra
if not exist "%BASE%Tools\QalaLoopback.cjs" goto noinfra
where.exe node.exe >nul 2>&1
if errorlevel 1 goto noinfra
echo 127.0.0.1 only. Ctrl+C stops the local server.
pushd "%SERVER%" || exit /b 1
node.exe --require "%BASE%Tools\QalaLoopback.cjs" dist\index.js --no_config --serve --http_root "%SERVER%\www" --homepage player.html --player_port 8080 --streamer_port 8888 --streamer_host 127.0.0.1 --sfu_port 8889 --sfu_host 127.0.0.1 --max_players 1 --log_folder "%BASE%Saved\Logs\Yerli"
set "RC=%errorlevel%"
popd
exit /b %RC%
:usage
echo Baslat-Brauzer.cmd [--server "D:\PS\SignallingWebServer"]
exit /b 2
:notbuilt
echo Evvel Baslat.cmd ile oyunu yig ve acilan oyunu bagla.
goto fail
:engine
echo UE 5.8 tapilmadi. QALA_UE_ROOT yolunu yoxla.
goto fail
:noinfra
echo Node.js, UE5.8 SignallingWebServer ve ya hazir frontend tapilmadi.
:fail
echo Brauzer.md faylina bax.
if "%~1"=="" pause
exit /b 1
