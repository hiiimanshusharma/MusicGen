from celery import Celery
from app.config import get_settings

settings = get_settings()

celery_app = Celery(
    "musicgen",
    broker=settings.redis_url,
    backend=settings.redis_url,
    include=[
        "app.tasks.generate_lyrics",
        "app.tasks.generate_music",
    ],
)

# Celery configuration
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    # Retry config for resilience (FR-033)
    task_acks_late=True,
    worker_prefetch_multiplier=1,
    # Concurrency for 50 concurrent orders (FR-032)
    worker_concurrency=4,
    # Task time limits
    task_soft_time_limit=840,  # 14 minutes soft limit
    task_time_limit=900,  # 15 minutes hard limit (FR-031)
)
