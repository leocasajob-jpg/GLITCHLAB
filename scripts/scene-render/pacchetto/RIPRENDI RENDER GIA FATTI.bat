@echo off
title GLITCHLAB Riprendi render
if not exist "%~dp0motore\avvia.ps1" goto zip
set "GL_MODO=recupera"
set "GL_DA=%~1"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0motore\avvia.ps1"
echo.
pause
exit /b
:zip
echo.
echo   Prima estrai tutto lo ZIP: clic destro sullo ZIP, Estrai tutto.
echo   Poi apri la cartella estratta e fai doppio clic su AVVIA.
echo.
pause
