from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.order import Order
from app.models.song import SharedLink, AudioVersion
from app.models.user import User

router = APIRouter(prefix="/api", tags=["Share"])


@router.get("/share/{order_id}")
async def get_shared_song(order_id: str, db: Session = Depends(get_db)):
    """Public endpoint for shared song playback (FR-027).

    No auth required — returns song data only if is_public is True.
    """
    order = db.query(Order).filter(Order.order_id == order_id).first()
    if not order:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Song not found")

    link = db.query(SharedLink).filter(SharedLink.order_id == order.id, SharedLink.is_public == True).first()
    if not link:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Song is private or not shared")

    versions = (
        db.query(AudioVersion)
        .filter(AudioVersion.order_id == order.id)
        .order_by(AudioVersion.created_at)
        .all()
    )

    user = db.query(User).filter(User.id == order.user_id).first()
    song_title = ""
    if order.lyrics_session:
        song_title = order.lyrics_session.song_title or "Untitled"

    return {
        "order_id": order.order_id,
        "song_title": song_title,
        "creator_name": user.name if user else "Anonymous",
        "versions": [
            {"version_label": v.version_label, "mp3_url": v.mp3_url or ""}
            for v in versions
        ],
    }
