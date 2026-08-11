import secrets
from datetime import datetime, timedelta
from app.models.user import User
from app.models.refresh_token import RefreshToken
from app.models.email_verification_token import EmailVerificationToken
from app.models.password_reset_token import PasswordResetToken
from app.config.email import send_email
from app.config.settings import settings
from app.utils.token import generate_access_token, generate_refresh_token_payload, verify_refresh_token
from app.config.redis import get_redis
from app.middleware.error_handler import ApplicationException
from app.utils.logger import logger
from authlib.jose import jwt as jose_jwt

async def register(username: str, display_name: str, email: str, password: str):
    # Check existing user
    existing_user = await User.find_one({"$or": [{"email": email}, {"username": username}]})
    if existing_user:
        raise ApplicationException(
            message="Username or email is already registered.",
            status_code=400
        )

    # Hash password
    pwd_hash = User.hash_password(password)

    user = User(
        username=username,
        displayName=display_name,
        email=email,
        passwordHash=pwd_hash
    )
    await user.insert()

    # Create email verification token
    verify_token_str = secrets.token_hex(32)
    expires_at = datetime.utcnow() + timedelta(hours=24)
    
    verify_token = EmailVerificationToken(
        user=user,
        token=verify_token_str,
        expiresAt=expires_at
    )
    await verify_token.insert()

    # Send verification email
    verify_url = f"{settings.CLIENT_URL}/verify-email?token={verify_token_str}"
    try:
        await send_email(
            to_email=user.email,
            subject="Verify your ProjectHub Account",
            body_text=f"Welcome to ProjectHub! Verify your email: {verify_url}",
            body_html=f"<h2>Welcome to ProjectHub, {user.displayName}!</h2>"
                      f"<p>Please click the link below to verify your email:</p>"
                      f"<a href='{verify_url}' target='_blank'>Verify Email</a>"
        )
    except Exception as e:
        logger.error(f"Verification email delivery failed in FastAPI: {str(e)}")

    access_token = generate_access_token(user.id, user.email, user.username, user.roles)
    return user, access_token

async def login(email: str, password: str):
    user = await User.find_one({"email": email, "deleted": False})
    if not user:
        raise ApplicationException("Invalid email or password.", 401)

    if user.status != "Active":
        raise ApplicationException("Your account is currently inactive or suspended.", 403)

    if not user.check_password(password):
        raise ApplicationException("Invalid email or password.", 401)

    user.lastSeen = datetime.utcnow()
    await user.save()

    access_token = generate_access_token(user.id, user.email, user.username, user.roles)
    refresh_token = await create_refresh_token(user)

    return user, access_token, refresh_token

async def logout(token: str):
    if not token:
        return
        
    redis = get_redis()
    if redis:
        # Blacklist token for 7 days
        await redis.set(f"blacklist:{token}", "true", ex=7 * 24 * 60 * 60)

    token_doc = await RefreshToken.find_one({"token": token})
    if token_doc:
        token_doc.revoked = True
        await token_doc.save()

async def refresh(old_token: str):
    if not old_token:
        raise ApplicationException("Refresh token is missing.", 401)

    # Check blacklist in Redis
    redis = get_redis()
    if redis:
        is_blacklisted = await redis.get(f"blacklist:{old_token}")
        if is_blacklisted:
            raise ApplicationException("Refresh token has been blacklisted.", 401)

    token_doc = await RefreshToken.find_one({"token": old_token, "revoked": False})
    if not token_doc or token_doc.expiresAt < datetime.utcnow():
        raise ApplicationException("Invalid or expired refresh token.", 401)

    try:
        decoded = verify_refresh_token(old_token)
    except Exception:
        raise ApplicationException("Invalid refresh token signature.", 401)

    user = await User.get(decoded.get("id"))
    if not user or user.status != "Active" or user.deleted:
        raise ApplicationException("User session is invalid.", 401)

    # Rotate refresh tokens
    token_doc.revoked = True
    await token_doc.save()

    new_access_token = generate_access_token(user.id, user.email, user.username, user.roles)
    new_refresh_token = await create_refresh_token(user)

    if redis:
        await redis.set(f"blacklist:{old_token}", "true", ex=7 * 24 * 60 * 60)

    return user, new_access_token, new_refresh_token

async def google_auth(token: str):
    if not settings.GOOGLE_CLIENT_ID:
        raise ApplicationException("Google OAuth is not configured on this server.", 500)

    # Verify ID Token using Authlib/Jose or simple HTTPS request.
    # To keep it completely cross-platform/reproducible with minimal dependencies, we fetch Google's token verification endpoint
    import httpx
    async with httpx.AsyncClient() as client:
        response = await client.get(f"https://oauth2.googleapis.com/tokeninfo?id_token={token}")
        if response.status_code != 200:
            raise ApplicationException("Google OAuth token verification failed.", 400)
        payload = response.json()

    # Verify audience
    if payload.get("aud") != settings.GOOGLE_CLIENT_ID:
        raise ApplicationException("Google token audience mismatch.", 400)

    email = payload.get("email")
    name = payload.get("name")
    picture = payload.get("picture")
    sub = payload.get("sub")

    if not email:
        raise ApplicationException("Invalid Google payload. Email missing.", 400)

    user = await User.find_one({"email": email})
    if not user:
        # Register new Google user
        username = f"user_{sub[-8:]}_{secrets.token_hex(3)}"
        user = User(
            username=username,
            displayName=name or "Google User",
            email=email,
            avatar=picture or None,
            googleAccount=True,
            emailVerified=True
        )
        await user.insert()

    if user.status != "Active" or user.deleted:
        raise ApplicationException("This account is suspended or deleted.", 403)

    user.lastSeen = datetime.utcnow()
    await user.save()

    access_token = generate_access_token(user.id, user.email, user.username, user.roles)
    refresh_token = await create_refresh_token(user)

    return user, access_token, refresh_token

async def verify_email(token: str):
    token_doc = await EmailVerificationToken.find_one({"token": token})
    if not token_doc or token_doc.expiresAt < datetime.utcnow():
        raise ApplicationException("Invalid or expired email verification token.", 400)

    # Fetch referenced User Beanie Document
    user = await User.get(token_doc.user.ref.id)
    if not user or user.deleted:
        raise ApplicationException("User not found.", 400)

    user.emailVerified = True
    await user.save()

    await token_doc.delete()

async def forgot_password(email: str):
    user = await User.find_one({"email": email, "deleted": False})
    if not user:
        return # Silently succeed

    reset_token_str = secrets.token_hex(32)
    expires_at = datetime.utcnow() + timedelta(hours=1)

    # Clean existing
    await PasswordResetToken.find({"user.id": user.id}).delete()

    reset_token = PasswordResetToken(
        user=user,
        token=reset_token_str,
        expiresAt=expires_at
    )
    await reset_token.insert()

    reset_url = f"{settings.CLIENT_URL}/reset-password?token={reset_token_str}"
    try:
        await send_email(
            to_email=user.email,
            subject="Reset your ProjectHub Password",
            body_text=f"Reset your password: {reset_url}",
            body_html=f"<h2>Password Reset Request</h2>"
                      f"<p>Please click the link below to set a new password:</p>"
                      f"<a href='{reset_url}' target='_blank'>Reset Password</a>"
        )
    except Exception as e:
        logger.error(f"Password reset email delivery failed in FastAPI: {str(e)}")

async def reset_password(token: str, password: str):
    token_doc = await PasswordResetToken.find_one({"token": token})
    if not token_doc or token_doc.expiresAt < datetime.utcnow():
        raise ApplicationException("Invalid or expired password reset token.", 400)

    user = await User.get(token_doc.user.ref.id)
    if not user or user.deleted:
        raise ApplicationException("User not found.", 400)

    user.passwordHash = User.hash_password(password)
    await user.save()

    await token_doc.delete()

async def change_password(user: User, current_password: str, new_password: str):
    if not user.check_password(current_password):
        raise ApplicationException("Current password is incorrect.", 400)

    user.passwordHash = User.hash_password(new_password)
    await user.save()

async def create_refresh_token(user: User) -> str:
    token_str = generate_refresh_token_payload(user.id)
    expires_at = datetime.utcnow() + timedelta(days=7)

    token_doc = RefreshToken(
        user=user,
        token=token_str,
        expiresAt=expires_at
    )
    await token_doc.insert()
    return token_str
