import razorpay
import hmac
import hashlib
from app.config import get_settings

settings = get_settings()

razorpay_client = razorpay.Client(
    auth=(settings.razorpay_key_id, settings.razorpay_key_secret)
)


# Pricing constants (FR-012, FR-021)
SONG_PRICING = {
    "1min": 999,
    "2min": 1499,
    "3min": 1999,
}

REGENERATION_PRICING = {
    "1min": 799,
    "2min": 1299,
    "3min": 1799,
}

LYRIC_REGENERATION_PRICE = 200  # FR-015


def create_razorpay_order(amount_inr: int, order_id: str) -> dict:
    """Create a Razorpay order for payment processing.

    Args:
        amount_inr: Amount in INR (e.g., 999)
        order_id: Internal order ID for reference

    Returns:
        Razorpay order response with id for frontend checkout
    """
    amount_paise = amount_inr * 100  # Razorpay uses paise
    data = {
        "amount": amount_paise,
        "currency": "INR",
        "receipt": order_id,
        "notes": {"internal_order_id": order_id},
    }
    return razorpay_client.order.create(data=data)


def verify_payment_signature(
    razorpay_order_id: str,
    razorpay_payment_id: str,
    razorpay_signature: str,
) -> bool:
    """Verify Razorpay payment signature to prevent tampering.

    Returns True if signature is valid, False otherwise.
    """
    try:
        params = {
            "razorpay_order_id": razorpay_order_id,
            "razorpay_payment_id": razorpay_payment_id,
            "razorpay_signature": razorpay_signature,
        }
        razorpay_client.utility.verify_payment_signature(params)
        return True
    except razorpay.errors.SignatureVerificationError:
        return False


def get_song_price(song_length: str) -> int:
    """Get the price for a song based on length."""
    return SONG_PRICING.get(song_length, SONG_PRICING["1min"])


def get_regeneration_price(song_length: str) -> int:
    """Get the price for music regeneration based on length."""
    return REGENERATION_PRICING.get(song_length, REGENERATION_PRICING["1min"])
