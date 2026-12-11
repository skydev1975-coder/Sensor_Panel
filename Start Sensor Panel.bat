@echo off
title Sensor_Panel
cd /d "%~dp0"
set PY=
where python >nul 2>nul && set PY=python
if not defined PY where py >nul 2>nul && set PY=py -3
if not defined PY goto nopython
%PY% -c "import pystray, PIL" >nul 2>nul
if errorlevel 1 goto console
if "%PY%"=="python" (start "" pythonw "%~dp0Sensor_Panel.py") else (start "" pyw -3 "%~dp0Sensor_Panel.py")
exit /b
:console
echo Tip: run Install.bat once to get the tray icon.
%PY% "%~dp0Sensor_Panel.py"
exit /b
:nopython
echo Python is not installed.
echo Get it free from https://www.python.org/downloads/ and tick "Add python.exe to PATH".
pause
