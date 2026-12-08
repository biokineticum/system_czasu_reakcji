@echo off
chcp 65001 >nul
cd /d "%~dp0"
title System Czasu Reakcji VTS (Klawiatura)

set "PYTHON_CMD="
where python >nul 2>nul
if %errorlevel%==0 (
    set "PYTHON_CMD=python"
) else (
    where py >nul 2>nul
    if %errorlevel%==0 (
        set "PYTHON_CMD=py"
    )
)

if "%PYTHON_CMD%"=="" (
    echo [BLAD] Nie znaleziono Pythona w zmiennej PATH.
    echo Zainstaluj Python 3.11+ ze strony https://www.python.org/downloads/
    pause
    exit /b 1
)

echo Uruchamianie lokalnego serwera VTS pod adresem http://127.0.0.1:8765 ...
echo Aby zatrzymac serwer, nacisnij Ctrl+C lub zamknij to okno.
echo.

start "" /min cmd /c "timeout /t 1 /nobreak >nul && start http://127.0.0.1:8765"
%PYTHON_CMD% server.py

if errorlevel 1 (
    echo.
    echo [BLAD] Serwer zakonczyl prace z kodem bledu %errorlevel%.
    pause
)
