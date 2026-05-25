@echo off
cd /d "%~dp0backend"
call .\venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
pause
