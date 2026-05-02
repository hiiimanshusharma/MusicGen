"""Unit tests for database models.

Tests:
- User model creation and fields
- Category/SubCategory relationships
- Order status enum transitions
- SongRequest linkage
- LyricsSession creation
- AudioVersion versioning
- PaymentTransaction types
- SharedLink defaults
"""

import uuid
from datetime import datetime

from app.models.user import User
from app.models.category import Category, SubCategory
from app.models.order import Order, OrderStatus, PaymentTransaction, PaymentType, PaymentStatus
from app.models.song import SongRequest, LyricsSession, AudioVersion, SharedLink


class TestUserModel:
    def test_create_user(self, db):
        """User model stores google_id, name, email, created_at (FR-010)."""
        user = User(
            id=uuid.uuid4(),
            google_id="goog_123",
            name="Alice",
            email="alice@example.com",
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        assert user.google_id == "goog_123"
        assert user.name == "Alice"
        assert user.email == "alice@example.com"
        assert user.created_at is not None

    def test_user_unique_email(self, db):
        """Users must have unique email addresses."""
        import pytest
        user1 = User(id=uuid.uuid4(), google_id="g1", name="A", email="dup@test.com")
        user2 = User(id=uuid.uuid4(), google_id="g2", name="B", email="dup@test.com")
        db.add(user1)
        db.commit()
        db.add(user2)
        with pytest.raises(Exception):
            db.commit()
        db.rollback()

    def test_user_unique_google_id(self, db):
        """Users must have unique google_id."""
        import pytest
        user1 = User(id=uuid.uuid4(), google_id="same_gid", name="A", email="a@test.com")
        user2 = User(id=uuid.uuid4(), google_id="same_gid", name="B", email="b@test.com")
        db.add(user1)
        db.commit()
        db.add(user2)
        with pytest.raises(Exception):
            db.commit()
        db.rollback()


class TestCategoryModel:
    def test_create_category(self, db):
        """Category model stores name, illustration, sample song, display_order (FR-004)."""
        cat = Category(name="Romantic Moments", display_order=1,
                       illustration_url="https://cdn/romantic.jpg",
                       sample_song_url="https://cdn/romantic.mp3")
        db.add(cat)
        db.commit()
        db.refresh(cat)

        assert cat.name == "Romantic Moments"
        assert cat.display_order == 1
        assert cat.illustration_url == "https://cdn/romantic.jpg"
        assert cat.sample_song_url == "https://cdn/romantic.mp3"

    def test_category_subcategory_relationship(self, db):
        """Category has many SubCategories (FR-004)."""
        cat = Category(name="Wedding & Ceremonies", display_order=2)
        db.add(cat)
        db.flush()

        sub1 = SubCategory(category_id=cat.id, name="Haldi Ceremony", display_order=1)
        sub2 = SubCategory(category_id=cat.id, name="Baraat Entry", display_order=2)
        db.add_all([sub1, sub2])
        db.commit()
        db.refresh(cat)

        assert len(cat.subcategories) == 2
        assert cat.subcategories[0].name == "Haldi Ceremony"

    def test_eight_categories(self, seed_categories):
        """System must present 8 category buckets (FR-004)."""
        assert len(seed_categories) == 8


class TestOrderModel:
    def test_create_order(self, db, test_user):
        """Order stores order_id, user_id, status, amounts (FR-017)."""
        order = Order(
            id=uuid.uuid4(),
            order_id="ORD-2026-000001",
            user_id=test_user.id,
            status=OrderStatus.PENDING_PAYMENT,
            song_length="2min",
            language="english",
            amount_inr=1499,
        )
        db.add(order)
        db.commit()
        db.refresh(order)

        assert order.order_id == "ORD-2026-000001"
        assert order.status == OrderStatus.PENDING_PAYMENT
        assert order.amount_inr == 1499
        assert order.created_at is not None
        assert order.completed_at is None

    def test_order_status_enum_values(self):
        """All order lifecycle states must exist (FR-018)."""
        expected = {
            "pending_payment", "payment_received", "lyrics_generated",
            "music_generating", "completed", "music_generation_failed",
            "retry_attempt", "refund_eligible", "discarded",
        }
        actual = {s.value for s in OrderStatus}
        assert expected == actual

    def test_order_unique_order_id(self, db, test_user):
        """Order IDs must be unique."""
        import pytest
        o1 = Order(id=uuid.uuid4(), order_id="ORD-2026-000999",
                   user_id=test_user.id, status=OrderStatus.PENDING_PAYMENT,
                   song_length="1min", language="english", amount_inr=999)
        o2 = Order(id=uuid.uuid4(), order_id="ORD-2026-000999",
                   user_id=test_user.id, status=OrderStatus.PENDING_PAYMENT,
                   song_length="1min", language="english", amount_inr=999)
        db.add(o1)
        db.commit()
        db.add(o2)
        with pytest.raises(Exception):
            db.commit()
        db.rollback()


class TestPaymentTransactionModel:
    def test_payment_types(self):
        """Three payment types must exist (FR-012, FR-015, FR-021)."""
        expected = {"initial_purchase", "lyric_regeneration", "music_regeneration"}
        actual = {t.value for t in PaymentType}
        assert expected == actual

    def test_payment_statuses(self):
        """Payment statuses: pending, success, failed."""
        expected = {"pending", "success", "failed"}
        actual = {s.value for s in PaymentStatus}
        assert expected == actual

    def test_create_payment_transaction(self, db, test_user):
        """Payment transaction links to order with correct fields."""
        order = Order(id=uuid.uuid4(), order_id="ORD-2026-000002",
                      user_id=test_user.id, status=OrderStatus.PENDING_PAYMENT,
                      song_length="1min", language="english", amount_inr=999)
        db.add(order)
        db.flush()

        payment = PaymentTransaction(
            id=uuid.uuid4(), order_id=order.id, amount_inr=999,
            type=PaymentType.INITIAL_PURCHASE, status=PaymentStatus.PENDING,
        )
        db.add(payment)
        db.commit()
        db.refresh(payment)

        assert payment.type == PaymentType.INITIAL_PURCHASE
        assert payment.status == PaymentStatus.PENDING
        assert payment.amount_inr == 999


class TestLyricsSessionModel:
    def test_create_lyrics_session(self, db, test_user):
        """LyricsSession stores lyrics, title, regen count, approval (FR-013)."""
        order = Order(id=uuid.uuid4(), order_id="ORD-2026-000003",
                      user_id=test_user.id, status=OrderStatus.LYRICS_GENERATED,
                      song_length="2min", language="english", amount_inr=1499)
        db.add(order)
        db.flush()

        session = LyricsSession(
            id=uuid.uuid4(), order_id=order.id,
            current_lyrics="Test lyrics", song_title="Test Title",
            regeneration_count=0, user_approved=False,
        )
        db.add(session)
        db.commit()
        db.refresh(session)

        assert session.current_lyrics == "Test lyrics"
        assert session.song_title == "Test Title"
        assert session.regeneration_count == 0
        assert session.user_approved is False

    def test_regeneration_count_increment(self, db, test_user):
        """Regeneration count can be incremented."""
        order = Order(id=uuid.uuid4(), order_id="ORD-2026-000004",
                      user_id=test_user.id, status=OrderStatus.LYRICS_GENERATED,
                      song_length="1min", language="english", amount_inr=999)
        db.add(order)
        db.flush()

        session = LyricsSession(id=uuid.uuid4(), order_id=order.id,
                                regeneration_count=0, user_approved=False)
        db.add(session)
        db.commit()

        session.regeneration_count += 1
        db.commit()
        db.refresh(session)
        assert session.regeneration_count == 1


class TestAudioVersionModel:
    def test_create_audio_versions(self, db, test_user):
        """Audio versions have labels and generation_round (FR-019)."""
        order = Order(id=uuid.uuid4(), order_id="ORD-2026-000005",
                      user_id=test_user.id, status=OrderStatus.COMPLETED,
                      song_length="2min", language="english", amount_inr=1499)
        db.add(order)
        db.flush()

        v_a = AudioVersion(id=uuid.uuid4(), order_id=order.id,
                           version_label="A", s3_key="songs/test/a.mp3",
                           mp3_url="https://s3/a.mp3", generation_round=1)
        v_b = AudioVersion(id=uuid.uuid4(), order_id=order.id,
                           version_label="B", s3_key="songs/test/b.mp3",
                           mp3_url="https://s3/b.mp3", generation_round=1)
        db.add_all([v_a, v_b])
        db.commit()

        db.refresh(order)
        assert len(order.audio_versions) == 2
        labels = [v.version_label for v in order.audio_versions]
        assert "A" in labels and "B" in labels


class TestSharedLinkModel:
    def test_shared_link_default_private(self, db, test_user):
        """Songs are private by default (FR-027)."""
        order = Order(id=uuid.uuid4(), order_id="ORD-2026-000006",
                      user_id=test_user.id, status=OrderStatus.COMPLETED,
                      song_length="1min", language="english", amount_inr=999)
        db.add(order)
        db.flush()

        link = SharedLink(id=uuid.uuid4(), order_id=order.id,
                          user_id=test_user.id, is_public=False)
        db.add(link)
        db.commit()
        db.refresh(link)

        assert link.is_public is False

    def test_shared_link_toggle_public(self, db, test_user):
        """User can toggle visibility to public."""
        order = Order(id=uuid.uuid4(), order_id="ORD-2026-000007",
                      user_id=test_user.id, status=OrderStatus.COMPLETED,
                      song_length="1min", language="english", amount_inr=999)
        db.add(order)
        db.flush()

        link = SharedLink(id=uuid.uuid4(), order_id=order.id,
                          user_id=test_user.id, is_public=False)
        db.add(link)
        db.commit()

        link.is_public = True
        db.commit()
        db.refresh(link)
        assert link.is_public is True
