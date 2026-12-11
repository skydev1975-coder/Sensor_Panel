@echo off
title Sensor_Panel setup
cd /d "%~dp0"
set PY=
where python >nul 2>nul && set PY=python
if not defined PY where py >nul 2>nul && set PY=py -3
if not defined PY goto nopython
echo Adding the tray icon (pystray + Pillow)...
%PY% -m pip install --user --upgrade -r requirements.txt
if errorlevel 1 (echo. & echo Could not install. Check your internet connection and try again. & pause & exit /b)
echo.
echo All set. Starting Sensor_Panel...
call "%~dp0Start Sensor Panel.bat"
exit /b
:nopython
echo Python is not installed.
echo Get it free from https://www.python.org/downloads/ and tick "Add python.exe to PATH".
pause
