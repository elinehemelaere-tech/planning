@echo off
echo Mijn Planning wordt geinstalleerd...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0bestanden\installeren.ps1"
echo.
pause
