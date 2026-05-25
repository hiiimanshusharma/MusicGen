from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.api.auth import get_current_user
from app.models.user import User
from app.models.order import Order, OrderStatus, PaymentTransaction, PaymentType, PaymentStatus
from app.models.song import SongRequest
from app.services.payment_service import create_razorpay_order, get_song_price
from app.utils.order_id import generate_order_id

router = APIRouter(prefix="/api", tags=["Songs"])


class CreateSongRequest(BaseModel):
    subcategory_id: int
    your_name: str
    recipient_name: str
    gender: str
    relationship: str
    occasion: str
    where_played: Optional[str] = None
    story_input: str
    include_rap: bool
    genre: Optional[str] = None
    singer_voice: str  # male, female, duet
    language: str  # english, hindi, punjabi, tamil, telugu, spanish
    song_length: str  # 1min, 2min, 3min
    reference_song_url: Optional[str] = None


class CreateSongResponse(BaseModel):
    order_id: str
    amount_inr: int
    razorpay_order_id: str
    status: str


@router.post("/songs", response_model=CreateSongResponse)
async def create_song(
    request: CreateSongRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a song order and initialize Razorpay payment (FR-006 to FR-012).

    Flow: Validate → Create Order → Create Razorpay Order → Return payment details.
    """
    # Get price based on song length
    amount = get_song_price(request.song_length)
    order_id = generate_order_id()

    # Create internal order
    order = Order(
        order_id=order_id,
        user_id=user.id,
        status=OrderStatus.PENDING_PAYMENT,
        song_length=request.song_length,
        language=request.language,
        amount_inr=amount,
    )
    db.add(order)
    db.flush()

    # Create song request details
    song_request = SongRequest(
        order_id=order.id,
        subcategory_id=request.subcategory_id,
        your_name=request.your_name,
        recipient_name=request.recipient_name,
        gender=request.gender,
        relationship=request.relationship,
        occasion=request.occasion,
        where_played=request.where_played,
        story_input=request.story_input,
        include_rap=request.include_rap,
        genre=request.genre,
        singer_voice=request.singer_voice,
        language=request.language,
        song_length=request.song_length,
        reference_song_url=request.reference_song_url,
    )
    db.add(song_request)

    # Create payment transaction
    payment = PaymentTransaction(
        order_id=order.id,
        amount_inr=amount,
        type=PaymentType.INITIAL_PURCHASE,
        status=PaymentStatus.PENDING,
    )
    db.add(payment)
    db.commit()

    # Create Razorpay order
    try:
        rz_order = create_razorpay_order(amount, order_id)
    except Exception:
        raise HTTPException(status_code=500, detail="Payment gateway error")

    return CreateSongResponse(
        order_id=order_id,
        amount_inr=amount,
        razorpay_order_id=rz_order["id"],
        status="pending_payment",
    )


# ── Lyrics Endpoints (FR-013 to FR-016) ────────────────────────────


class LyricsResponse(BaseModel):
    lyrics: str
    song_title: str
    regeneration_count: int
    max_free_regenerations: int = 3
    user_approved: bool


class EditLyricsRequest(BaseModel):
    lyrics: str
    song_title: str


@router.get("/orders/{order_id}/lyrics", response_model=LyricsResponse)
async def get_lyrics(
    order_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get current lyrics for an order (FR-013)."""
    order = db.query(Order).filter(Order.order_id == order_id, Order.user_id == user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    from app.models.song import LyricsSession
    session = db.query(LyricsSession).filter(LyricsSession.order_id == order.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Lyrics not generated yet")

    return LyricsResponse(
        lyrics=session.current_lyrics or "",
        song_title=session.song_title or "",
        regeneration_count=session.regeneration_count,
        user_approved=session.user_approved,
    )


@router.put("/orders/{order_id}/lyrics")
async def edit_lyrics(
    order_id: str,
    request: EditLyricsRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Manually edit lyrics and/or title (FR-015, FR-016)."""
    order = db.query(Order).filter(Order.order_id == order_id, Order.user_id == user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    from app.models.song import LyricsSession
    session = db.query(LyricsSession).filter(LyricsSession.order_id == order.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Lyrics not generated yet")

    session.current_lyrics = request.lyrics
    session.song_title = request.song_title
    db.commit()

    return {"message": "Lyrics updated"}


@router.post("/orders/{order_id}/lyrics/regenerate")
async def regenerate_lyrics(
    order_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Regenerate lyrics — free for first 3, ₹200 after (FR-015)."""
    order = db.query(Order).filter(Order.order_id == order_id, Order.user_id == user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    from app.models.song import LyricsSession
    session = db.query(LyricsSession).filter(LyricsSession.order_id == order.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Lyrics not generated yet")

    if session.regeneration_count >= 3:
        # Paid regeneration required
        from app.services.payment_service import create_razorpay_order, LYRIC_REGENERATION_PRICE
        from app.models.order import PaymentTransaction, PaymentType, PaymentStatus
        rz_order = create_razorpay_order(LYRIC_REGENERATION_PRICE, f"{order.order_id}-LR{session.regeneration_count}")
        payment = PaymentTransaction(
            order_id=order.id,
            amount_inr=LYRIC_REGENERATION_PRICE,
            type=PaymentType.LYRIC_REGENERATION,
            status=PaymentStatus.PENDING,
        )
        db.add(payment)
        db.commit()
        return {"payment_required": True, "amount_inr": LYRIC_REGENERATION_PRICE, "razorpay_order_id": rz_order["id"]}

    # Free regeneration — trigger via Celery
    from app.tasks.generate_lyrics import generate_lyrics_task
    generate_lyrics_task.delay(str(order.id))

    return {
        "payment_required": False,
        "regeneration_count": session.regeneration_count + 1,
        "message": "Lyrics regeneration started",
    }


@router.post("/orders/{order_id}/lyrics/approve")
async def approve_lyrics(
    order_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Approve lyrics and trigger music generation (FR-013)."""
    order = db.query(Order).filter(Order.order_id == order_id, Order.user_id == user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    from app.models.song import LyricsSession
    session = db.query(LyricsSession).filter(LyricsSession.order_id == order.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Lyrics not generated yet")

    session.user_approved = True
    order.status = OrderStatus.MUSIC_GENERATING
    db.commit()

    # Trigger music generation
    from app.tasks.generate_music import generate_music_task
    generate_music_task.delay(str(order.id))

    return {"order_id": order.order_id, "status": "music_generating", "message": "Music generation started"}


# ── Versions & Download Endpoints (FR-019, FR-026) ──────────────────


@router.get("/orders/{order_id}/versions")
async def get_versions(
    order_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all audio versions for an order (FR-019)."""
    order = db.query(Order).filter(Order.order_id == order_id, Order.user_id == user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    from app.models.song import AudioVersion
    versions = db.query(AudioVersion).filter(AudioVersion.order_id == order.id).order_by(AudioVersion.created_at).all()

    return {
        "versions": [
            {
                "version_label": v.version_label,
                "mp3_url": v.mp3_url,
                "generation_round": v.generation_round,
                "created_at": v.created_at.isoformat() if v.created_at else None,
            }
            for v in versions
        ]
    }


@router.get("/orders/{order_id}/versions/{version_label}/download")
async def download_version(
    order_id: str,
    version_label: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Download MP3 with branded metadata, no watermark (FR-026)."""
    order = db.query(Order).filter(Order.order_id == order_id, Order.user_id == user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    from app.models.song import AudioVersion
    version = db.query(AudioVersion).filter(
        AudioVersion.order_id == order.id,
        AudioVersion.version_label == version_label,
    ).first()
    if not version or not version.s3_key:
        raise HTTPException(status_code=404, detail="Version not found")

    from app.services.storage_service import generate_presigned_url
    url = generate_presigned_url(version.s3_key)
    if not url:
        raise HTTPException(status_code=500, detail="Could not generate download URL")

    from fastapi.responses import RedirectResponse
    return RedirectResponse(url=url)


# ── Music Regeneration (FR-021) ─────────────────────────────────────


@router.post("/orders/{order_id}/regenerate-music")
async def regenerate_music(
    order_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Request paid music regeneration with same lyrics (FR-021)."""
    order = db.query(Order).filter(Order.order_id == order_id, Order.user_id == user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status != OrderStatus.COMPLETED:
        raise HTTPException(status_code=400, detail="Order must be completed to regenerate")

    from app.services.payment_service import get_regeneration_price, create_razorpay_order
    from app.models.order import PaymentTransaction, PaymentType, PaymentStatus
    price = get_regeneration_price(order.song_length)
    rz_order = create_razorpay_order(price, f"{order.order_id}-MR")

    payment = PaymentTransaction(
        order_id=order.id,
        amount_inr=price,
        type=PaymentType.MUSIC_REGENERATION,
        status=PaymentStatus.PENDING,
    )
    db.add(payment)
    db.commit()

    return {"razorpay_order_id": rz_order["id"], "amount_inr": price, "message": "Pay to regenerate music"}


# ── Visibility Toggle (FR-027) ──────────────────────────────────────


class VisibilityRequest(BaseModel):
    is_public: bool


@router.put("/orders/{order_id}/visibility")
async def toggle_visibility(
    order_id: str,
    request: VisibilityRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Toggle public visibility for sharing (FR-027)."""
    order = db.query(Order).filter(Order.order_id == order_id, Order.user_id == user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    from app.models.song import SharedLink
    link = db.query(SharedLink).filter(SharedLink.order_id == order.id).first()
    if link:
        link.is_public = request.is_public
    else:
        link = SharedLink(order_id=order.id, user_id=user.id, is_public=request.is_public)
        db.add(link)
    db.commit()

    return {"is_public": request.is_public}
