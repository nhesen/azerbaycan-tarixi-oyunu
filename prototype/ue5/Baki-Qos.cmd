@echo off
setlocal EnableExtensions DisableDelayedExpansion
set "ROOT=%~dp0"
if exist "%ROOT%UE_Baki\Runtime\Qala.source" goto existing
set "UE=%QALA_UE_ROOT%"
if defined UE goto found
for /f "tokens=2,*" %%I in ('reg.exe query "HKLM\SOFTWARE\EpicGames\Unreal Engine\5.8" /v InstalledDirectory /reg:64 2^>nul') do if /I "%%I"=="REG_SZ" if exist "%%J\Engine\Binaries\Win64\UnrealEditor.exe" set "UE=%%J"
if not defined UE set "UE=%ProgramFiles%\Epic Games\UE_5.8"
:found
call "%ROOT%Baslat.cmd" --check --engine "%UE%"
if errorlevel 1 goto failed
set "PY=%UE%\Engine\Binaries\ThirdParty\Python3\Win64\python.exe"
if exist "%PY%" goto ready
set "PY=python.exe"
where.exe python.exe >nul 2>&1
if errorlevel 1 goto nopy
:ready
echo Baku Drive by orzazade, https://github.com/orzazade/baku-drive
echo Map data ODbL, models CC BY 4.0. UE_Baki\OXU.md
echo About 19.6 GB of downloads. Allow 53 GB or more plus the UE shader cache.
choice /C YN /M "Baki seherini bu komputer ucun hazirlamaq isteyirsen"
if errorlevel 2 exit /b 1
if not errorlevel 1 exit /b 1
"%PY%" -B "%ROOT%UE_Baki\install_city.py" --download --engine "%UE%"
if errorlevel 1 goto failed
:existing
if not exist "%ROOT%UE_Baki\Runtime\Baslat.cmd" goto failed
call "%ROOT%UE_Baki\Runtime\Baslat.cmd"
exit /b %errorlevel%
:nopy
echo Python 3 lazimdir.
:failed
echo UE_Baki\OXU.md faylina bax.
pause
exit /b 1
