# Run the Celery Worker using the virtual environment directly
cd "$PSScriptRoot\backend"
.\venv\Scripts\celery.exe -A app.services.queue_service:celery_app worker --loglevel=info
