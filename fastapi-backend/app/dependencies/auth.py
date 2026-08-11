from fastapi import Depends, Header, HTTPException, status, Request
from app.utils.token import verify_access_token
from app.models.user import User
from app.middleware.error_handler import ApplicationException
import jwt

async def get_current_user(request: Request, authorization: str = Header(None)) -> User:
    token = None
    
    # Check Authorization header
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        
    # Check cookie fallback (matching Express middleware)
    if not token and "accessToken" in request.cookies:
        token = request.cookies["accessToken"]
        
    if not token:
        raise ApplicationException(
            message="Access denied. Authorization token missing.",
            status_code=status.HTTP_401_UNAUTHORIZED,
            errors=[{"message": "Token required."}]
        )
        
    try:
        payload = verify_access_token(token)
        user_id = payload.get("id")
        if not user_id:
            raise ApplicationException(
                message="Invalid authentication token.",
                status_code=status.HTTP_401_UNAUTHORIZED,
                errors=[{"message": "Token payload corrupt."}]
            )
            
        user = await User.get(user_id)
        if not user or user.deleted:
            raise ApplicationException(
                message="The user belonging to this token no longer exists.",
                status_code=status.HTTP_401_UNAUTHORIZED,
                errors=[{"message": "User deleted."}]
            )
            
        if user.status != "Active":
            raise ApplicationException(
                message="Your account is suspended or inactive.",
                status_code=status.HTTP_403_FORBIDDEN,
                errors=[{"message": f"Status is {user.status}."}]
            )
            
        return user
        
    except jwt.PyJWTError as e:
        message = "Invalid authentication token."
        if isinstance(e, jwt.ExpiredSignatureError):
            message = "Authentication token expired."
        raise ApplicationException(
            message=message,
            status_code=status.HTTP_401_UNAUTHORIZED,
            errors=[{"message": str(e)}]
        )

def restrict_to(*roles: str):
    async def role_checker(user: User = Depends(get_current_user)):
        has_role = any(role in user.roles for role in roles)
        if not has_role:
            raise ApplicationException(
                message="Permission denied. Insufficient privileges.",
                status_code=status.HTTP_403_FORBIDDEN,
                errors=[{"message": "Role unauthorized."}]
            )
        return user
    return role_checker
