from datetime import datetime, timedelta
import jwt
from typing import Dict, Any
from app.config.settings import settings

def parse_expiry_str(expiry_str: str) -> timedelta:
    # Basic parser for '15m', '7d', etc.
    unit = expiry_str[-1]
    value = int(expiry_str[:-1])
    if unit == 'm':
        return timedelta(minutes=value)
    elif unit == 'h':
        return timedelta(hours=value)
    elif unit == 'd':
        return timedelta(days=value)
    return timedelta(minutes=15)

def generate_access_token(user_id: str, email: str, username: str, roles: list) -> str:
    expires_delta = parse_expiry_str(settings.JWT_EXPIRES_IN)
    expire = datetime.utcnow() + expires_delta
    payload = {
        "id": str(user_id),
        "email": email,
        "username": username,
        "roles": roles,
        "exp": expire
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm="HS256")

def generate_refresh_token_payload(user_id: str) -> str:
    expires_delta = parse_expiry_str(settings.JWT_REFRESH_EXPIRES_IN)
    expire = datetime.utcnow() + expires_delta
    payload = {
        "id": str(user_id),
        "exp": expire
    }
    return jwt.encode(payload, settings.JWT_REFRESH_SECRET, algorithm="HS256")

def verify_access_token(token: str) -> Dict[str, Any]:
    return jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])

def verify_refresh_token(token: str) -> Dict[str, Any]:
    return jwt.decode(token, settings.JWT_REFRESH_SECRET, algorithms=["HS256"])
