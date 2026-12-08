@echo off
chcp 65001 >nul
cd /d "%~dp0"
title System Czasu Reakcji VTS (Klawiatura)

echo Otwieranie systemu badania czasu reakcji VTS w przegladarce (tryb standalone, bez Pythona)...
start "" "%~dp0index.html"
