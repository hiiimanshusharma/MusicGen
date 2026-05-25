"""Integration tests for Orders API.

Tests:
- POST /api/orders/{id}/verify-payment — success and failure flows
- Payment failure discards order (FR-035)
- Non-pending order rejection
"""

from unittest.mock import patch

from app.models.order import Order, OrderStatus, PaymentTransaction, PaymentStatus


class TestVerifyPayment:
    def test_verify_payment_success(self, client, auth_headers, create_order, db):
        """Valid payment verification triggers lyrics generation (FR-011)."""
        order = create_order(status=OrderStatus.PENDING_PAYMENT)

        response = client.post(
            f"/api/orders/{order.order_id}/verify-payment",
            json={
                "razorpay_payment_id": "pay_test_123",
                "razorpay_order_id": "order_test_123",
                "razorpay_signature": "valid_sig",
            },
            headers=auth_headers,
        )

        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "payment_received"
        assert data["message"] == "Lyrics generation started"

        # Verify order status updated in DB
        db.refresh(order)
        assert order.status == OrderStatus.PAYMENT_RECEIVED

    def test_verify_payment_sends_confirmation_email(self, client, auth_headers, create_order):
        """Payment verification should trigger order confirmation email (FR-024)."""
        from app.services import email_service
        email_service.send_order_confirmation.reset_mock()

        order = create_order(status=OrderStatus.PENDING_PAYMENT)
        client.post(
            f"/api/orders/{order.order_id}/verify-payment",
            json={
                "razorpay_payment_id": "pay_test_456",
                "razorpay_order_id": "order_test_456",
                "razorpay_signature": "valid_sig",
            },
            headers=auth_headers,
        )

        email_service.send_order_confirmation.assert_called_once()

    def test_verify_payment_failure_discards_order(self, client, auth_headers, create_order, db):
        """Failed payment should discard order immediately (FR-035)."""
        from app.services import payment_service
        # Make signature verification raise
        payment_service.razorpay_client.utility.verify_payment_signature.side_effect = Exception("Invalid sig")

        order = create_order(status=OrderStatus.PENDING_PAYMENT)
        response = client.post(
            f"/api/orders/{order.order_id}/verify-payment",
            json={
                "razorpay_payment_id": "pay_bad",
                "razorpay_order_id": "order_bad",
                "razorpay_signature": "bad_sig",
            },
            headers=auth_headers,
        )

        assert response.status_code == 400
        assert "discarded" in response.json()["detail"].lower()

        db.refresh(order)
        assert order.status == OrderStatus.DISCARDED

        # Reset mock
        payment_service.razorpay_client.utility.verify_payment_signature.side_effect = None

    def test_verify_payment_non_pending_order(self, client, auth_headers, create_order):
        """Cannot verify payment for non-pending order."""
        order = create_order(status=OrderStatus.PAYMENT_RECEIVED)
        response = client.post(
            f"/api/orders/{order.order_id}/verify-payment",
            json={
                "razorpay_payment_id": "pay_x",
                "razorpay_order_id": "order_x",
                "razorpay_signature": "sig_x",
            },
            headers=auth_headers,
        )

        assert response.status_code == 400
        assert "not pending" in response.json()["detail"].lower()

    def test_verify_payment_wrong_user(self, client, create_order, db):
        """User cannot verify payment for another user's order."""
        import uuid
        from app.models.user import User
        from app.api.auth import create_access_token

        other_user = User(id=uuid.uuid4(), google_id="other_g", name="Other", email="other@test.com")
        db.add(other_user)
        db.commit()

        other_token = create_access_token(str(other_user.id))
        other_headers = {"Authorization": f"Bearer {other_token}"}

        order = create_order(status=OrderStatus.PENDING_PAYMENT)
        response = client.post(
            f"/api/orders/{order.order_id}/verify-payment",
            json={
                "razorpay_payment_id": "pay_x",
                "razorpay_order_id": "order_x",
                "razorpay_signature": "sig_x",
            },
            headers=other_headers,
        )
        assert response.status_code == 404
