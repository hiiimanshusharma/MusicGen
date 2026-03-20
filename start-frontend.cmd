@echo off
cd /d "%~dp0frontend"
set PATH=%PATH%;C:\Program Files\nodejs\
npm run dev
pause
