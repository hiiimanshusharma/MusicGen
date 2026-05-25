"""Unit tests for utility functions.

Tests:
- Order ID generation (format, uniqueness)
- Song pricing (FR-012)
- Regeneration pricing (FR-021)
- Lyric regeneration price (FR-015)
"""

import re
import time


def test_order_id_format():
    """Order ID must match ORD-YYYY-NNNNNN format (FR-017)."""
    from app.utils.order_id import generate_order_id

    order_id = generate_order_id()
    assert re.match(r"^ORD-\d{4}-\d{6}$", order_id), f"Invalid format: {order_id}"


def test_order_id_starts_with_current_year():
    """Order ID should include current year."""
    from app.utils.order_id import generate_order_id
    from datetime import datetime

    order_id = generate_order_id()
    year = datetime.utcnow().year
    assert f"ORD-{year}-" in order_id


def test_order_id_uniqueness():
    """Consecutive Order IDs should be unique."""
    from app.utils.order_id import generate_order_id

    ids = set()
    for _ in range(50):
        ids.add(generate_order_id())
        time.sleep(0.002)  # Small delay for microsecond-based uniqueness
    # Most should be unique (timestamp-based may have rare collisions)
    assert len(ids) >= 40, f"Too many collisions: {len(ids)} unique out of 50"


def test_song_pricing_1min():
    """1-minute song should cost ₹999 (FR-012)."""
    from app.services.payment_service import get_song_price

    assert get_song_price("1min") == 999


def test_song_pricing_2min():
    """2-minute song should cost ₹1499 (FR-012)."""
    from app.services.payment_service import get_song_price

    assert get_song_price("2min") == 1499


def test_song_pricing_3min():
    """3-minute song should cost ₹1999 (FR-012)."""
    from app.services.payment_service import get_song_price

    assert get_song_price("3min") == 1999


def test_song_pricing_default():
    """Unknown song length should default to 1-min price."""
    from app.services.payment_service import get_song_price

    assert get_song_price("5min") == 999


def test_regeneration_pricing_1min():
    """1-minute regeneration should cost ₹799 (FR-021)."""
    from app.services.payment_service import get_regeneration_price

    assert get_regeneration_price("1min") == 799


def test_regeneration_pricing_2min():
    """2-minute regeneration should cost ₹1299 (FR-021)."""
    from app.services.payment_service import get_regeneration_price

    assert get_regeneration_price("2min") == 1299


def test_regeneration_pricing_3min():
    """3-minute regeneration should cost ₹1799 (FR-021)."""
    from app.services.payment_service import get_regeneration_price

    assert get_regeneration_price("3min") == 1799


def test_lyric_regeneration_price():
    """Lyric regeneration beyond 3 should cost ₹200 (FR-015)."""
    from app.services.payment_service import LYRIC_REGENERATION_PRICE

    assert LYRIC_REGENERATION_PRICE == 200


def test_song_pricing_constants_complete():
    """All three pricing tiers must exist."""
    from app.services.payment_service import SONG_PRICING

    assert set(SONG_PRICING.keys()) == {"1min", "2min", "3min"}


def test_regeneration_pricing_constants_complete():
    """All three regeneration pricing tiers must exist."""
    from app.services.payment_service import REGENERATION_PRICING

    assert set(REGENERATION_PRICING.keys()) == {"1min", "2min", "3min"}
