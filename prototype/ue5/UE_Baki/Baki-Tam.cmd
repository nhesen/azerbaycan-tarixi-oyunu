@echo off
setlocal EnableExtensions DisableDelayedExpansion
set "CITY=%~dp0"
if exist "%~dp0UE_Baki\windows_city.py" set "CITY=%~dp0UE_Baki\"
set "UE=%QALA_UE_ROOT%"
if defined UE goto engine
for /f "tokens=2,*" %%I in ('reg.exe query "HKLM\SOFTWARE\EpicGames\Unreal Engine\5.8" /v InstalledDirectory /reg:64 2^>nul') do if /I "%%I"=="REG_SZ" if exist "%%J\Engine\Binaries\Win64\UnrealEditor.exe" set "UE=%%J"
if not defined UE set "UE=%ProgramFiles%\Epic Games\UE_5.8"
:engine
if not exist "%UE%\Engine\Binaries\Win64\UnrealEditor.exe" goto missing
set "QALA_UE_ROOT=%UE%"
set "PY=%UE%\Engine\Binaries\ThirdParty\Python3\Win64\python.exe"
if exist "%PY%" goto start
where.exe python.exe >nul 2>&1
if errorlevel 1 goto nopy
set "PY=python.exe"
:start
"%PY%" -B "%CITY%windows_city.py"
if errorlevel 1 goto failed
exit /b 0
:missing
echo Unreal Engine 5.8 Win64 tapilmadi. QALA_UE_ROOT yolunu yoxla.
goto failed
:nopy
echo Python 3 tapilmadi. UE 5.8 Python ve Templates komponentlerini yoxla.
:failed
echo UE_Baki\OXU.md faylina bax.
pause
exit /b 1
