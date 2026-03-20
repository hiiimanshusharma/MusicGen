@echo off
cd /d "%~dp0backend"
call .\venv\Scripts\celery.exe -A app.services.queue_service:celery_app worker --loglevel=info
pause
