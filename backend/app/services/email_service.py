import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import get_settings

settings = get_settings()


def send_email(to_email: str, subject: str, html_content: str) -> bool:
    """Send an email using SMTP.

    Returns True if sent successfully, False otherwise.
    """
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{settings.app_name} <{settings.email_from}>"
        msg["To"] = to_email
        msg.attach(MIMEText(html_content, "html"))

        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            server.starttls()
            server.login(settings.smtp_username, settings.smtp_password)
            server.send_message(msg)
        return True
    except Exception:
        return False


def send_order_confirmation(to_email: str, order_id: str, song_title: str) -> bool:
    """Send order confirmation email after successful payment (FR-024)."""
    subject = f"Order Confirmed - {order_id}"
    html = f"""
    <html>
    <body style="font-family: 'Inter', sans-serif; background: #0f172a; color: #f8fafc; padding: 40px;">
        <div style="max-width: 600px; margin: 0 auto; background: #1e293b; border-radius: 16px; padding: 40px;">
            <h1 style="color: #3b5ef8;">Order Confirmed! 🎵</h1>
            <p>Your custom song is being crafted with care.</p>
            <div style="background: #334155; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <p><strong>Order ID:</strong> {order_id}</p>
                <p><strong>Song:</strong> {song_title or 'Generating...'}</p>
            </div>
            <p>We'll email you as soon as your song is ready!</p>
            <p style="color: #94a3b8; font-size: 14px;">— The {settings.app_name} Team</p>
        </div>
    </body>
    </html>
    """
    return send_email(to_email, subject, html)


def send_song_ready(to_email: str, order_id: str, song_page_url: str) -> bool:
    """Send 'Your Song is Ready' notification email (FR-024).

    Subject: 'Your Song is Ready' per spec.
    """
    subject = "Your Song is Ready 🎶"
    html = f"""
    <html>
    <body style="font-family: 'Inter', sans-serif; background: #0f172a; color: #f8fafc; padding: 40px;">
        <div style="max-width: 600px; margin: 0 auto; background: #1e293b; border-radius: 16px; padding: 40px;">
            <h1 style="color: #d946ef;">Your Song is Ready! 🎵</h1>
            <p>Your custom AI-generated song has been created and is waiting for you.</p>
            <div style="background: #334155; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <p><strong>Order ID:</strong> {order_id}</p>
            </div>
            <a href="{song_page_url}" style="display: inline-block; background: linear-gradient(135deg, #3b5ef8, #d946ef); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 20px 0;">
                Listen Now →
            </a>
            <p style="color: #94a3b8; font-size: 14px;">— The {settings.app_name} Team</p>
        </div>
    </body>
    </html>
    """
    return send_email(to_email, subject, html)
