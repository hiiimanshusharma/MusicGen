from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.api.auth import get_current_user
from app.models.user import User
from app.models.order import Order
from app.models.song import AudioVersion, SharedLink

router = APIRouter(prefix="/api", tags=["Dashboard"])


@router.get("/dashboard")
async def get_dashboard(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all orders for the authenticated user (FR-022, FR-023)."""
    orders = (
        db.query(Order)
        .filter(Order.user_id == user.id)
        .order_by(Order.created_at.desc())
        .all()
    )

    result = []
    for order in orders:
        versions = (
            db.query(AudioVersion)
            .filter(AudioVersion.order_id == order.id)
            .order_by(AudioVersion.created_at)
            .all()
        )

        song_title = ""
        if order.lyrics_session:
            song_title = order.lyrics_session.song_title or ""

        result.append({
            "order_id": order.order_id,
            "status": order.status.value if order.status else "unknown",
            "song_title": song_title,
            "song_length": order.song_length,
            "amount_inr": order.amount_inr,
            "created_at": order.created_at.isoformat() if order.created_at else None,
            "versions": [
                {"version_label": v.version_label, "mp3_url": v.mp3_url or ""}
                for v in versions
            ],
        })

    return {"orders": result}


@router.get("/gallery")
async def get_gallery(db: Session = Depends(get_db)):
    """Return public songs for the community gallery (FR-025, FR-028)."""
    public_links = (
        db.query(SharedLink)
        .filter(SharedLink.is_public == True)
        .order_by(SharedLink.created_at.desc())
        .limit(50)
        .all()
    )

    songs = []
    for link in public_links:
        order = db.query(Order).filter(Order.id == link.order_id).first()
        if not order or not order.lyrics_session:
            continue

        versions = (
            db.query(AudioVersion)
            .filter(AudioVersion.order_id == order.id)
            .order_by(AudioVersion.created_at)
            .all()
        )

        user = db.query(User).filter(User.id == link.user_id).first()

        songs.append({
            "order_id": order.order_id,
            "song_title": order.lyrics_session.song_title or "Untitled",
            "creator_name": user.name if user else "Anonymous",
            "versions": [
                {"version_label": v.version_label, "mp3_url": v.mp3_url or ""}
                for v in versions[:1]  # Only first version for gallery
            ],
        })

    return {"songs": songs}
