from datetime import datetime

from app.services.queue_service import celery_app
from app.database import SessionLocal
from app.models.order import Order, OrderStatus
from app.models.song import AudioVersion
from app.models.user import User
from app.services.music_service import generate_music
from app.services.email_service import send_song_ready
from app.config import get_settings

settings = get_settings()


@celery_app.task(bind=True, max_retries=1, default_retry_delay=30)
def generate_music_task(self, order_id: str, generation_round: int = 1):
    """Celery task for async music generation via Suno AI (FR-019, FR-030, FR-033).

    - Generates exactly 2 versions (A, B) per round
    - On failure: automatic retry once (FR-030 Step 1)
    - On second failure: mark refund eligible (FR-030 Step 2)
    - On rate limit: silent queue retry (FR-033)
    - Sends "Your Song is Ready" email on success (FR-024)
    """
    db = SessionLocal()
    try:
        order = db.query(Order).filter(Order.id == order_id).first()
        if not order:
            return {"error": "Order not found"}

        lyrics_session = order.lyrics_session
        if not lyrics_session or not lyrics_session.current_lyrics:
            return {"error": "Lyrics not found"}

        song_request = order.song_request
        order.status = OrderStatus.MUSIC_GENERATING
        db.commit()

        # Calculate version labels based on round
        # Round 1: A, B | Round 2: C, D | Round 3: E, F ...
        base_idx = (generation_round - 1) * 2

        try:
            versions = generate_music(
                lyrics=lyrics_session.current_lyrics,
                genre=song_request.genre or "pop",
                singer_voice=song_request.singer_voice,
                language=song_request.language,
                song_length=song_request.song_length,
                song_title=lyrics_session.song_title or "Custom Song",
                order_id=order.order_id,
            )
        except RuntimeError:
            # FR-030: Retry once, then refund
            if self.request.retries < self.max_retries:
                order.status = OrderStatus.RETRY_ATTEMPT
                db.commit()
                raise self.retry()
            else:
                order.status = OrderStatus.REFUND_ELIGIBLE
                db.commit()
                return {"error": "Music generation failed after retry. Refund eligible."}

        # Save audio versions
        for v in versions:
            # Override label based on generation round
            label = chr(65 + base_idx + (0 if v["version_label"] == "A" else 1))
            audio_version = AudioVersion(
                order_id=order.id,
                version_label=label,
                s3_key=v["s3_key"],
                mp3_url=v["mp3_url"],
                generation_round=generation_round,
            )
            db.add(audio_version)

        # Mark order complete
        order.status = OrderStatus.COMPLETED
        order.completed_at = datetime.utcnow()
        db.commit()

        # Send "Your Song is Ready" email (FR-024)
        user = db.query(User).filter(User.id == order.user_id).first()
        if user:
            song_page_url = f"{settings.app_url}/song/{order.order_id}"
            send_song_ready(
                to_email=user.email,
                order_id=order.order_id,
                song_page_url=song_page_url,
            )

        return {"status": "completed", "versions": len(versions)}

    except Exception as exc:
        if not isinstance(exc, self.MaxRetriesExceededError):
            db.rollback()
            # FR-033: Silent retry on rate limits
            if "rate limit" in str(exc).lower() or "429" in str(exc):
                order.status = OrderStatus.RETRY_ATTEMPT
                db.commit()
                raise self.retry(exc=exc, countdown=60)
            raise self.retry(exc=exc)
        raise
    finally:
        db.close()
