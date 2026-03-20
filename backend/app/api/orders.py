from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional

from app.database import get_db
from app.api.auth import get_current_user
from app.models.user import User
from app.models.order import Order, OrderStatus, PaymentTransaction, PaymentStatus
from app.services.payment_service import verify_payment_signature
from app.services.email_service import send_order_confirmation

router = APIRouter(prefix="/api", tags=["Orders"])


class VerifyPaymentRequest(BaseModel):
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str


class VerifyPaymentResponse(BaseModel):
    order_id: str
    status: str
    message: str


@router.post("/orders/{order_id}/verify-payment", response_model=VerifyPaymentResponse)
async def verify_payment(
    order_id: str,
    request: VerifyPaymentRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Verify Razorpay payment and trigger lyrics generation (FR-011, FR-035).

    On success: update order status → trigger lyrics generation → send confirmation email.
    On failure: discard order immediately (FR-035).
    """
    order = db.query(Order).filter(Order.order_id == order_id, Order.user_id == user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status != OrderStatus.PENDING_PAYMENT:
        raise HTTPException(status_code=400, detail="Order is not pending payment")

    # Verify payment signature
    is_valid = verify_payment_signature(
        request.razorpay_order_id,
        request.razorpay_payment_id,
        request.razorpay_signature,
    )

    if not is_valid:
        # FR-035: Discard order immediately on payment failure
        order.status = OrderStatus.DISCARDED
        db.commit()
        raise HTTPException(status_code=400, detail="Payment verification failed. Order discarded.")

    # Update payment transaction
    payment = (
        db.query(PaymentTransaction)
        .filter(PaymentTransaction.order_id == order.id)
        .first()
    )
    if payment:
        payment.razorpay_payment_id = request.razorpay_payment_id
        payment.status = PaymentStatus.SUCCESS

    # Update order status
    order.status = OrderStatus.PAYMENT_RECEIVED
    db.commit()

    # Trigger lyrics generation via Celery
    from app.tasks.generate_lyrics import generate_lyrics_task
    generate_lyrics_task.delay(str(order.id))

    # Send order confirmation email (FR-024)
    send_order_confirmation(
        to_email=user.email,
        order_id=order.order_id,
        song_title="",
    )

    return VerifyPaymentResponse(
        order_id=order.order_id,
        status="payment_received",
        message="Lyrics generation started",
    )


@router.get("/orders/{order_id}/progress")
async def get_progress(
    order_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """SSE endpoint for real-time progress updates (FR-034).

    Returns current order stage for the progress tracker UI.
    """
    from sse_starlette.sse import EventSourceResponse
    import asyncio
    import json

    order = db.query(Order).filter(Order.order_id == order_id, Order.user_id == user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    async def event_generator():
        stage_map = {
            OrderStatus.PAYMENT_RECEIVED: {"stage": "generating_lyrics", "message": "Generating lyrics…"},
            OrderStatus.LYRICS_GENERATED: {"stage": "lyrics_ready", "message": "Lyrics are ready for review!"},
            OrderStatus.MUSIC_GENERATING: {"stage": "composing_music", "message": "Composing music…"},
            OrderStatus.COMPLETED: {"stage": "completed", "message": "Your song is ready!"},
            OrderStatus.MUSIC_GENERATION_FAILED: {"stage": "failed", "message": "Generation encountered an issue. Retrying…"},
            OrderStatus.RETRY_ATTEMPT: {"stage": "retrying", "message": "Retrying music generation…"},
            OrderStatus.REFUND_ELIGIBLE: {"stage": "refund", "message": "Generation failed. You are eligible for a refund."},
        }

        while True:
            db.refresh(order)
            status_data = stage_map.get(
                order.status,
                {"stage": "processing", "message": "Processing your order…"},
            )
            yield {"data": json.dumps(status_data)}

            if order.status in [OrderStatus.COMPLETED, OrderStatus.REFUND_ELIGIBLE]:
                break

            await asyncio.sleep(3)

    return EventSourceResponse(event_generator())
