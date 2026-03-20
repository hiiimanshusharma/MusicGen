from app.services.queue_service import celery_app
from app.database import SessionLocal
from app.models.order import Order, OrderStatus
from app.models.song import SongRequest, LyricsSession
from app.services.lyrics_service import generate_lyrics


@celery_app.task(bind=True, max_retries=2, default_retry_delay=10)
def generate_lyrics_task(self, order_id: str):
    """Celery task to generate lyrics after payment (FR-013).

    Triggered after payment verification. Updates order status and creates LyricsSession.
    """
    db = SessionLocal()
    try:
        order = db.query(Order).filter(Order.id == order_id).first()
        if not order:
            return {"error": "Order not found"}

        song_request = order.song_request
        if not song_request:
            return {"error": "Song request not found"}

        # Generate lyrics via LLM
        result = generate_lyrics(
            your_name=song_request.your_name,
            recipient_name=song_request.recipient_name,
            gender=song_request.gender,
            relationship=song_request.relationship,
            occasion=song_request.occasion,
            story_input=song_request.story_input,
            include_rap=song_request.include_rap,
            genre=song_request.genre or "",
            singer_voice=song_request.singer_voice,
            language=song_request.language,
            song_length=song_request.song_length,
            where_played=song_request.where_played or "",
            reference_song_url=song_request.reference_song_url or "",
        )

        # Create or update LyricsSession
        lyrics_session = db.query(LyricsSession).filter(
            LyricsSession.order_id == order.id
        ).first()

        if lyrics_session:
            lyrics_session.current_lyrics = result["lyrics"]
            lyrics_session.song_title = result["song_title"]
            lyrics_session.regeneration_count += 1
        else:
            lyrics_session = LyricsSession(
                order_id=order.id,
                current_lyrics=result["lyrics"],
                song_title=result["song_title"],
                regeneration_count=0,
            )
            db.add(lyrics_session)

        # Update order status
        order.status = OrderStatus.LYRICS_GENERATED
        db.commit()

        return {"lyrics": result["lyrics"], "song_title": result["song_title"]}

    except Exception as exc:
        db.rollback()
        raise self.retry(exc=exc)
    finally:
        db.close()
