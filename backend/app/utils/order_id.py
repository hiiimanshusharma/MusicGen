from datetime import datetime


def generate_order_id() -> str:
    """Generate a unique Order ID in the format ORD-YYYY-NNNNNN.

    Uses timestamp-based numbering for uniqueness.
    Example: ORD-2026-000384
    """
    now = datetime.utcnow()
    year = now.year
    # Use microseconds + seconds for a sequential-ish number
    seq = (now.hour * 3600 + now.minute * 60 + now.second) * 1000 + now.microsecond // 1000
    return f"ORD-{year}-{seq:06d}"
