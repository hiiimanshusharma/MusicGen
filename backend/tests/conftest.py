"""Shared test fixtures for MusicGen backend tests.

Provides:
- SQLite in-memory database with all models
- Mocked external services (Razorpay, OpenAI, Suno AI, S3, SMTP, Celery)
- FastAPI TestClient
- Auth helpers (test users + JWT tokens)
"""

import os
import sys
import uuid
from datetime import datetime
from unittest.mock import MagicMock, patch

import pytest

# ── Environment overrides BEFORE any app imports ────────────────────
os.environ["DATABASE_URL"] = "sqlite:///./test.db"
os.environ["REDIS_URL"] = "redis://localhost:6379/0"
os.environ["JWT_SECRET"] = "test-secret"
os.environ["GOOGLE_CLIENT_ID"] = "test-google-client-id"
os.environ["RAZORPAY_KEY_ID"] = "test_rzp_key"
os.environ["RAZORPAY_KEY_SECRET"] = "test_rzp_secret"
os.environ["OPENAI_API_KEY"] = "test-openai-key"
os.environ["SUNO_API_KEY"] = "test-suno-key"
os.environ["AWS_ACCESS_KEY_ID"] = "test-aws-key"
os.environ["AWS_SECRET_ACCESS_KEY"] = "test-aws-secret"
os.environ["SMTP_HOST"] = ""
os.environ["SMTP_PORT"] = "587"
os.environ["SMTP_USERNAME"] = ""
os.environ["SMTP_PASSWORD"] = ""

# ── Mock Razorpay client BEFORE it's imported ───────────────────────
mock_razorpay_client = MagicMock()
mock_razorpay_client.order.create.return_value = {
    "id": "order_test_123456",
    "amount": 99900,
    "currency": "INR",
}
mock_razorpay_client.utility.verify_payment_signature.return_value = None  # No exception = valid

sys.modules.setdefault("razorpay", MagicMock())

# ── Mock boto3 BEFORE it's imported ─────────────────────────────────
mock_s3 = MagicMock()
mock_s3.upload_file.return_value = None
mock_s3.download_file.return_value = None
mock_s3.generate_presigned_url.return_value = "https://s3.test/presigned-url"

mock_boto3 = MagicMock()
mock_boto3.client.return_value = mock_s3
sys.modules.setdefault("boto3", mock_boto3)
sys.modules.setdefault("botocore", MagicMock())
sys.modules.setdefault("botocore.exceptions", MagicMock())

# ── Mock OpenAI BEFORE it's imported ────────────────────────────────
mock_openai_module = MagicMock()
mock_openai_response = MagicMock()
mock_openai_response.choices = [
    MagicMock(message=MagicMock(content="TITLE: Test Song for You\n\n[Verse 1]\nHey TestUser, this is for TestRecipient\nA song of love and memories\n\n[Chorus]\nTestRecipient, you light up my world\n\n[Verse 2]\nRemember when we laughed together\n\n[Outro]\nForever yours, TestUser"))
]
mock_openai_client = MagicMock()
mock_openai_client.chat.completions.create.return_value = mock_openai_response
mock_openai_module.OpenAI.return_value = mock_openai_client
sys.modules.setdefault("openai", mock_openai_module)

# ── Mock Celery BEFORE it's imported ────────────────────────────────
mock_celery_module = MagicMock()


class FakeTask:
    """A fake Celery task that records calls but doesn't execute."""

    def __init__(self, func=None):
        self.func = func
        self._calls = []

    def delay(self, *args, **kwargs):
        self._calls.append((args, kwargs))
        return MagicMock(id="fake-task-id")

    def __call__(self, *args, **kwargs):
        if self.func:
            return self.func(*args, **kwargs)


class FakeCelery:
    """A fake Celery app that captures task registrations."""

    def __init__(self, *args, **kwargs):
        self.tasks = {}
        self.conf = MagicMock()
        self.conf.update = MagicMock()

    def task(self, *args, **kwargs):
        def decorator(func):
            task = FakeTask(func)
            task.max_retries = kwargs.get("max_retries", 3)
            task.default_retry_delay = kwargs.get("default_retry_delay", 10)
            self.tasks[func.__name__] = task
            return task
        if args and callable(args[0]):
            return decorator(args[0])
        return decorator


fake_celery_app = FakeCelery("musicgen")
mock_celery_module.Celery.return_value = fake_celery_app

sys.modules.setdefault("celery", mock_celery_module)
sys.modules.setdefault("celery.result", MagicMock())

# ── Mock SMTP ───────────────────────────────────────────────────────
sys.modules.setdefault("aiosmtplib", MagicMock())

# ── Mock SSE ────────────────────────────────────────────────────────
sys.modules.setdefault("sse_starlette", MagicMock())
sys.modules.setdefault("sse_starlette.sse", MagicMock())

# ── Mock Mutagen ────────────────────────────────────────────────────
sys.modules.setdefault("mutagen", MagicMock())
sys.modules.setdefault("mutagen.mp3", MagicMock())
sys.modules.setdefault("mutagen.id3", MagicMock())

# ── Mock razorpay ──────────────────────────────────────────────────
import sys
from unittest.mock import MagicMock

class MockSignatureVerificationError(Exception):
    pass

mock_razorpay = MagicMock()
mock_razorpay.errors.SignatureVerificationError = MockSignatureVerificationError
sys.modules.setdefault("razorpay", mock_razorpay)



# ── Mock google auth ────────────────────────────────────────────────
sys.modules.setdefault("google", MagicMock())
sys.modules.setdefault("google.auth", MagicMock())
sys.modules.setdefault("google.auth.transport", MagicMock())
sys.modules.setdefault("google.auth.transport.requests", MagicMock())
sys.modules.setdefault("google.oauth2", MagicMock())
sys.modules.setdefault("google.oauth2.id_token", MagicMock())

# ── NOW import app modules (after all mocks) ───────────────────────
# Clear cached settings so env vars are picked up
from app.config import get_settings
get_settings.cache_clear()

from app.database import Base, engine, SessionLocal, get_db
from app.models.user import User
from app.models.category import Category, SubCategory
from app.models.order import Order, OrderStatus, PaymentTransaction, PaymentType, PaymentStatus
from app.models.song import SongRequest, LyricsSession, AudioVersion, SharedLink

from app.main import app as fastapi_app

# Patch the Razorpay client in payment_service
from app.services import payment_service
payment_service.razorpay_client = mock_razorpay_client

# Patch email service to always succeed
from app.services import email_service
email_service.send_email = MagicMock(return_value=True)
email_service.send_order_confirmation = MagicMock(return_value=True)
email_service.send_song_ready = MagicMock(return_value=True)

# Patch storage service
from app.services import storage_service
storage_service.s3_client = mock_s3

# ── Auth helper ─────────────────────────────────────────────────────
from app.api.auth import create_access_token


# ── Fixtures ────────────────────────────────────────────────────────


@pytest.fixture(autouse=True)
def setup_database():
    """Create all tables before each test, drop after."""
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def db():
    """Get a database session for direct DB operations in tests."""
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def client(db):
    """FastAPI TestClient with DB dependency override."""
    from fastapi.testclient import TestClient

    def override_get_db():
        try:
            yield db
        finally:
            pass

    fastapi_app.dependency_overrides[get_db] = override_get_db
    yield TestClient(fastapi_app)
    fastapi_app.dependency_overrides.clear()


@pytest.fixture
def test_user(db) -> User:
    """Create and return a test user."""
    user = User(
        id=uuid.uuid4(),
        google_id="google_test_12345",
        name="Test User",
        email="test@example.com",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture
def auth_token(test_user) -> str:
    """Generate a valid JWT for the test user."""
    return create_access_token(str(test_user.id))


@pytest.fixture
def auth_headers(auth_token) -> dict:
    """Authorization headers dict for authenticated requests."""
    return {"Authorization": f"Bearer {auth_token}"}


@pytest.fixture
def seed_categories(db):
    """Seed all 8 category buckets with sample subcategories."""
    categories_data = [
        ("Romantic Moments", ["Proposal /Love Confession Song", "Love Song", "First Meet", "Relationship Anniversary Song", "Wedding Anniversary Song"]),
        ("Pre-Wedding Ceremonies", ["Pre Wedding Song", "Roka Ceremony", "Haldi Ceremony", "Mehendi Ceremony", "Couple Entry", "Engagement / Ring Ceremony", "Sangeet Ceremony", "Cocktail Party"]),
        ("Wedding Ceremonies", ["Baraat Entry", "Groom Entry", "Bride Entry", "Varmala Moment", "Phere Song", "Vidai Song", "Wedding Highlight Song"]),
        ("Post Wedding", ["Wedding First Dance", "Reception Entry", "Honeymoon Highlight", "After-Party Song"]),
        ("Birthdays & Celebrations", ["Birthday Song", "Graduation Celebration", "Promotion Celebration", "Retirement Song", "House Warming", "Parents Anniversary"]),
        ("Family Moments", ["New Baby Welcome", "Baby Shower", "Gender Reveal", "Mother Appreciation", "Father Appreciation"]),
        ("Emotional & Personal", ["Apology Song", "Healing / Breakup Song", "Tribute to Someone"]),
        ("Rap Song", ["With Male Chorus", "With Female Chorus", "No Chorus", "Duet Chorus"]),
    ]

    cats = []
    for i, (name, subs) in enumerate(categories_data, start=1):
        cat = Category(name=name, display_order=i,
                       illustration_url=f"https://cdn.test/cat-{i}.jpg",
                       sample_song_url=f"https://cdn.test/sample-{i}.mp3")
        db.add(cat)
        db.flush()
        for j, sub_name in enumerate(subs, start=1):
            sub = SubCategory(category_id=cat.id, name=sub_name, display_order=j)
            db.add(sub)
        cats.append(cat)

    db.commit()
    return cats


@pytest.fixture
def create_order(db, test_user, seed_categories):
    """Helper to create a test order with song request."""
    def _create(song_length="2min", status=OrderStatus.PENDING_PAYMENT):
        from app.utils.order_id import generate_order_id
        order_id = generate_order_id()
        price_map = {"1min": 999, "2min": 1499, "3min": 1999}

        order = Order(
            id=uuid.uuid4(),
            order_id=order_id,
            user_id=test_user.id,
            status=status,
            song_length=song_length,
            language="english",
            amount_inr=price_map.get(song_length, 1499),
        )
        db.add(order)
        db.flush()

        song_request = SongRequest(
            id=uuid.uuid4(),
            order_id=order.id,
            subcategory_id=seed_categories[0].subcategories[0].id,
            your_name="TestUser",
            recipient_name="TestRecipient",
            gender="female",
            relationship="partner",
            occasion="Anniversary",
            where_played="Private dinner",
            story_input="We met in college and have been together for 5 years. Our first date was at a coffee shop.",
            include_rap=False,
            genre="pop",
            singer_voice="female",
            language="english",
            song_length=song_length,
        )
        db.add(song_request)
        db.commit()
        db.refresh(order)
        return order

    return _create


@pytest.fixture
def order_with_lyrics(db, create_order):
    """Create an order that has lyrics generated."""
    order = create_order(status=OrderStatus.LYRICS_GENERATED)
    lyrics_session = LyricsSession(
        id=uuid.uuid4(),
        order_id=order.id,
        current_lyrics="[Verse 1]\nHey TestRecipient, this is from TestUser\nA song of love\n\n[Chorus]\nForever together",
        song_title="Our Love Song",
        regeneration_count=0,
        user_approved=False,
    )
    db.add(lyrics_session)
    db.commit()
    db.refresh(order)
    return order


@pytest.fixture
def completed_order(db, order_with_lyrics):
    """Create a fully completed order with audio versions."""
    order = order_with_lyrics
    order.status = OrderStatus.COMPLETED
    order.completed_at = datetime.utcnow()

    for label in ["A", "B"]:
        version = AudioVersion(
            id=uuid.uuid4(),
            order_id=order.id,
            version_label=label,
            s3_key=f"songs/{order.order_id}/version-{label.lower()}.mp3",
            mp3_url=f"https://s3.test/songs/{order.order_id}/version-{label.lower()}.mp3",
            generation_round=1,
        )
        db.add(version)

    db.commit()
    db.refresh(order)
    return order
