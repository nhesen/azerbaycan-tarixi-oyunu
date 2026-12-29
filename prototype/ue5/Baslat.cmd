@echo off
setlocal EnableExtensions DisableDelayedExpansion
set "MODE=play"
set "REBUILD=0"
set "UE="
set "BASE=%~dp0"
set "UPROJECT=%BASE%QalaQapisi.uproject"
:parse
if "%~1"=="" goto ready
if /I "%~1"=="--engine" goto explicit
if /I "%~1"=="--prepare" goto rebuild
if /I "%~1"=="--check" goto modearg
if /I "%~1"=="--editor" goto modearg
if /I "%~1"=="--smoke" goto modearg
:usage
echo Baslat.cmd [--check ^| --editor ^| --smoke] [--prepare] [--engine "D:\UE_5.8"]
exit /b 2
:rebuild
set "REBUILD=1"
shift
goto parse
:modearg
if not "%MODE%"=="play" goto usage
set "MODE=%~1"
shift
goto parse
:explicit
if "%~2"=="" goto usage
set "UE=%~f2"
shift
shift
goto parse
:ready
if not exist "%UPROJECT%" goto missing
if not exist "%BASE%Config\DefaultEngine.ini" goto missing
if not exist "%BASE%Source\QalaQapisiEditor.Target.cs" goto missing
if not exist "%BASE%Source\QalaQapisi\QalaQapisi.Build.cs" goto missing
if not exist "%BASE%Content\" goto missing
if not exist "%BASE%Tools\Prepare.py" goto missing
where.exe powershell.exe >nul 2>&1
if errorlevel 1 goto needps
if defined UE goto validate
if defined QALA_UE_ROOT set "UE=%QALA_UE_ROOT%"
if defined UE goto validate
for /f "tokens=2,*" %%I in ('reg.exe query "HKLM\SOFTWARE\EpicGames\Unreal Engine\5.8" /v InstalledDirectory /reg:64 2^>nul') do if /I "%%I"=="REG_SZ" if exist "%%J\Engine\Binaries\Win64\UnrealEditor.exe" set "UE=%%J"
if not defined UE set "UE=%ProgramFiles%\Epic Games\UE_5.8"
:validate
set "EDITOR=%UE%\Engine\Binaries\Win64\UnrealEditor.exe"
set "BUILD=%UE%\Engine\Build\BatchFiles\Build.bat"
set "CMD_EDITOR=%UE%\Engine\Binaries\Win64\UnrealEditor-Cmd.exe"
if not exist "%EDITOR%" goto needue
if not exist "%CMD_EDITOR%" goto needue
if not exist "%BUILD%" goto needue
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $v=Get-Content -Raw -LiteralPath (Join-Path $env:UE 'Engine\Build\Build.version') | ConvertFrom-Json; if($v.MajorVersion -ne 5 -or $v.MinorVersion -ne 8 -or -not [Environment]::Is64BitOperatingSystem){ exit 1 }"
if errorlevel 1 goto needue
echo UE 5.8 Win64 OK
echo "%UE%"
where.exe cl.exe >nul 2>&1
if not errorlevel 1 goto checked
if not exist "%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe" goto toolwarning
"%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe" -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath | findstr.exe . >nul
if not errorlevel 1 goto checked
:toolwarning
echo [!] MSVC x64 tapilmadi. Visual Studio C++ ve Windows SDK qurulusunu yoxla.
if /I "%MODE%"=="--check" exit /b 3
:checked
if /I "%MODE%"=="--check" exit /b 0
set "LOGDIR=%BASE%Saved\Logs"
if not exist "%LOGDIR%\" mkdir "%LOGDIR%"
if not exist "%LOGDIR%\" goto logerror
set "RUNID=%RANDOM%-%RANDOM%-%RANDOM%"
set "BUILDLOG=%LOGDIR%\Build-%RUNID%.log"
set "GAMELOG=%LOGDIR%\Qala-%RUNID%.log"
echo Ilk yigma vaxt ala biler. Jurnal "%BUILDLOG%"
call "%BUILD%" QalaQapisiEditor Win64 Development -Project="%UPROJECT%" -WaitMutex -NoHotReloadFromIDE >"%BUILDLOG%" 2>&1
if not "%errorlevel%"=="0" goto buildfailed
set "MAT=%BASE%Content\Qala\M_Qala.uasset"
set "STAMP=%BASE%Saved\QalaMaterials.ok"
if "%REBUILD%"=="1" goto prepare
if not exist "%MAT%" goto prepare
for %%J in (lane yard quarter) do if not exist "%BASE%Content\Scene\%%J.qgm" goto prepare
for %%F in ("%MAT%") do if %%~zF EQU 0 goto prepare
if not exist "%STAMP%" goto prepare
findstr.exe /x /c:"QALA_MATERIALS_READY" "%STAMP%" >nul
if not errorlevel 1 goto launch
:prepare
set "PREPLOG=%LOGDIR%\Prepare-%RUNID%.log"
echo Material hazirlanir. Jurnal "%PREPLOG%"
"%CMD_EDITOR%" "%UPROJECT%" -run=pythonscript "-script=%BASE%Tools\Prepare.py" -unattended -nop4 -nullrhi -nosplash -abslog="%PREPLOG%"
if not "%errorlevel%"=="0" goto prepfailed
if not exist "%MAT%" goto prepfailed
for %%F in ("%MAT%") do if %%~zF EQU 0 goto prepfailed
if not exist "%STAMP%" goto prepfailed
findstr.exe /x /c:"QALA_MATERIALS_READY" "%STAMP%" >nul
if errorlevel 1 goto prepfailed
:launch
echo Oyun jurnali "%GAMELOG%"
if /I "%MODE%"=="--smoke" goto smoke
if /I "%MODE%"=="--editor" goto edit
start "Qala Qapisi" "%EDITOR%" "%UPROJECT%" -game -windowed -ResX=1280 -ResY=720 -log -abslog="%GAMELOG%"
if errorlevel 1 goto failed
exit /b 0
:edit
start "Qala Qapisi" "%EDITOR%" "%UPROJECT%" -log -abslog="%GAMELOG%"
exit /b %errorlevel%
:smoke
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $q=[char]34; $a=([string]$q)+$env:UPROJECT+$q+' -game -QalaSmoke -unattended -nullrhi -nosound -nopause -nosplash -NoCrashDialog -abslog='+$q+$env:GAMELOG+$q; $si=New-Object System.Diagnostics.ProcessStartInfo; $si.FileName=$env:EDITOR; $si.Arguments=$a; $si.UseShellExecute=$false; $p=[Diagnostics.Process]::Start($si); if(-not $p.WaitForExit(180000)){ $p.Kill(); Write-Host 'Smoke timeout'; exit 124 }; if($p.ExitCode -ne 0){exit 1}; if(-not (Select-String -LiteralPath $env:GAMELOG -SimpleMatch 'QALA_SMOKE_PASS' -Quiet)){exit 1}; Write-Host 'QALA_SMOKE_PASS'"
exit /b %errorlevel%
:missing
echo Layihenin fayllari catismir. ZIP-i tam cixart.
goto failed
:needps
echo Windows PowerShell tapilmadi.
goto failed
:needue
echo Unreal Engine 5.8 Win64 tapilmadi. BASLAT.md faylina bax.
goto failed
:logerror
echo Saved\Logs qovluguna yazmaq olmur.
goto failed
:prepfailed
echo Material hazirlanmadi. UE Python Editor Script Plugin ve bu jurnali yoxla
echo "%PREPLOG%"
goto failed
:buildfailed
echo Yigma alinmadi. Visual Studio C++, Windows SDK ve bu jurnali yoxla
echo "%BUILDLOG%"
:failed
if "%MODE%"=="play" pause
exit /b 1
