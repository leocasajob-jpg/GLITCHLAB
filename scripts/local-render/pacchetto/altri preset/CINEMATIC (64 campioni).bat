@echo off
title GLITCHLAB Local Render
if not exist "%~dp0..\motore\avvia.ps1" goto zip
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\motore\avvia.ps1" -Preset cinematic
echo.
pause
exit /b
:zip
echo.
echo   Prima estrai tutto lo ZIP: clic destro sullo ZIP, Estrai tutto.
echo   Poi apri la cartella estratta e fai doppio clic su AVVIA.
echo.
pause
