import uuid
from datetime import datetime
from enum import Enum as PyEnum

from sqlalchemy import (
    Column,
    String,
    Integer,
    DateTime,
    ForeignKey,
    Enum,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.database import Base


class OrderStatus(str, PyEnum):
    PENDING_PAYMENT = "pending_payment"
    PAYMENT_RECEIVED = "payment_received"
    LYRICS_GENERATED = "lyrics_generated"
    MUSIC_GENERATING = "music_generating"
    COMPLETED = "completed"
    MUSIC_GENERATION_FAILED = "music_generation_failed"
    RETRY_ATTEMPT = "retry_attempt"
    REFUND_ELIGIBLE = "refund_eligible"
    DISCARDED = "discarded"


class PaymentType(str, PyEnum):
    INITIAL_PURCHASE = "initial_purchase"
    LYRIC_REGENERATION = "lyric_regeneration"
    MUSIC_REGENERATION = "music_regeneration"


class PaymentStatus(str, PyEnum):
    PENDING = "pending"
    SUCCESS = "success"
    FAILED = "failed"


class Order(Base):
    __tablename__ = "orders"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    order_id = Column(String, unique=True, nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    status = Column(
        Enum(OrderStatus), default=OrderStatus.PENDING_PAYMENT, nullable=False
    )
    song_length = Column(String, nullable=False)  # 1min, 2min, 3min
    language = Column(String, nullable=False)
    amount_inr = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    completed_at = Column(DateTime, nullable=True)

    # Relationships
    user = relationship("User", back_populates="orders")
    song_request = relationship(
        "SongRequest", back_populates="order", uselist=False, lazy="selectin"
    )
    lyrics_session = relationship(
        "LyricsSession", back_populates="order", uselist=False, lazy="selectin"
    )
    audio_versions = relationship(
        "AudioVersion",
        back_populates="order",
        lazy="selectin",
        order_by="AudioVersion.created_at",
    )
    payment_transactions = relationship(
        "PaymentTransaction", back_populates="order", lazy="selectin"
    )
    shared_link = relationship(
        "SharedLink", back_populates="order", uselist=False, lazy="selectin"
    )

    def __repr__(self):
        return f"<Order {self.order_id}>"


class PaymentTransaction(Base):
    __tablename__ = "payment_transactions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    order_id = Column(UUID(as_uuid=True), ForeignKey("orders.id"), nullable=False)
    razorpay_payment_id = Column(String, nullable=True)
    payment_method = Column(String, nullable=True)  # upi, card, netbanking, wallet
    amount_inr = Column(Integer, nullable=False)
    status = Column(
        Enum(PaymentStatus), default=PaymentStatus.PENDING, nullable=False
    )
    type = Column(Enum(PaymentType), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    order = relationship("Order", back_populates="payment_transactions")

    def __repr__(self):
        return f"<PaymentTransaction {self.id} - {self.status}>"
