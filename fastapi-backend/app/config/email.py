from fastapi_mail import ConnectionConfig, FastMail, MessageSchema, MessageType
from app.config.settings import settings
from app.utils.logger import logger

conf = ConnectionConfig(
    MAIL_USERNAME=settings.SMTP_USER,
    MAIL_PASSWORD=settings.SMTP_PASS,
    MAIL_FROM="no-reply@projecthub.dev",
    MAIL_FROM_NAME="ProjectHub",
    MAIL_PORT=settings.SMTP_PORT,
    MAIL_SERVER=settings.SMTP_HOST,
    MAIL_STARTTLS=settings.SMTP_PORT != 465,
    MAIL_SSL_TLS=settings.SMTP_PORT == 465,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=False
)

async def send_email(to_email: str, subject: str, body_html: str, body_text: str):
    message = MessageSchema(
        subject=subject,
        recipients=[to_email],
        body=body_html,
        subtype=MessageType.html
    )
    
    fm = FastMail(conf)
    try:
        await fm.send_message(message)
        logger.info(f"Email sent successfully to {to_email}")
    except Exception as e:
        logger.error(f"Error sending email to {to_email} in FastAPI: {str(e)}")
        # Don't crash request cycle if email fails
        raise Exception("Email service failed to deliver message")
