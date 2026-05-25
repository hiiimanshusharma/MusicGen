import uuid
from datetime import datetime

from sqlalchemy import (
    Column,
    String,
    Integer,
    Boolean,
    Text,
    DateTime,
    ForeignKey,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship as sa_relationship

from app.database import Base


class SongRequest(Base):
    __tablename__ = "song_requests"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    order_id = Column(
        UUID(as_uuid=True), ForeignKey("orders.id"), nullable=False, unique=True
    )
    subcategory_id = Column(Integer, ForeignKey("subcategories.id"), nullable=False)

    # Basic Details (FR-006)
    your_name = Column(String, nullable=False)
    recipient_name = Column(String, nullable=False)
    gender = Column(String, nullable=False)
    relationship = Column(String, nullable=False)

    # Event Context (FR-007)
    occasion = Column(String, nullable=False)
    where_played = Column(String, nullable=True)

    # Story Input (FR-008)
    story_input = Column(Text, nullable=False)

    # Song Configuration (FR-009)
    include_rap = Column(Boolean, nullable=False)  # Mandatory
    genre = Column(String, nullable=True)  # Optional
    singer_voice = Column(String, nullable=False)  # male, female, duet
    language = Column(String, nullable=False)
    song_length = Column(String, nullable=False)  # 1min, 2min, 3min
    reference_song_url = Column(String, nullable=True)  # Optional

    # Relationships
    order = sa_relationship("Order", back_populates="song_request")

    def __repr__(self):
        return f"<SongRequest for {self.your_name} -> {self.recipient_name}>"


class LyricsSession(Base):
    __tablename__ = "lyrics_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    order_id = Column(
        UUID(as_uuid=True), ForeignKey("orders.id"), nullable=False, unique=True
    )
    current_lyrics = Column(Text, nullable=True)
    song_title = Column(String, nullable=True)
    regeneration_count = Column(Integer, default=0, nullable=False)
    user_approved = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    # Relationships
    order = sa_relationship("Order", back_populates="lyrics_session")

    def __repr__(self):
        return f"<LyricsSession order={self.order_id} regens={self.regeneration_count}>"


class AudioVersion(Base):
    __tablename__ = "audio_versions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    order_id = Column(UUID(as_uuid=True), ForeignKey("orders.id"), nullable=False)
    version_label = Column(String, nullable=False)  # A, B, C, D...
    s3_key = Column(String, nullable=True)
    mp3_url = Column(String, nullable=True)
    generation_round = Column(Integer, default=1, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    order = sa_relationship("Order", back_populates="audio_versions")

    def __repr__(self):
        return f"<AudioVersion {self.version_label} round={self.generation_round}>"


class SharedLink(Base):
    __tablename__ = "shared_links"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    order_id = Column(
        UUID(as_uuid=True), ForeignKey("orders.id"), nullable=False, unique=True
    )
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    is_public = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    order = sa_relationship("Order", back_populates="shared_link")
    user = sa_relationship("User", back_populates="shared_links")

    def __repr__(self):
        return f"<SharedLink order={self.order_id} public={self.is_public}>"
