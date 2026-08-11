from fastapi import APIRouter, Response, Request, Depends, status
from app.schemas.auth import (
    UserRegisterRequest,
    UserLoginRequest,
    GoogleAuthRequest,
    VerifyEmailRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ChangePasswordRequest,
    UserResponseModel
)
from app.services import auth as auth_service
from app.utils.response import send_success
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.config.settings import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])

COOKIE_KEY = "refreshToken"

def set_refresh_cookie(response: Response, refresh_token: str):
    response.set_cookie(
        key=COOKIE_KEY,
        value=refresh_token,
        httponly=True,
        secure=settings.ENVIRONMENT == "production",
        samesite="none" if settings.ENVIRONMENT == "production" else "lax",
        max_age=7 * 24 * 60 * 60  # 7 days
    )

@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(body: UserRegisterRequest):
    user, access_token = await auth_service.register(
        username=body.username,
        display_name=body.displayName,
        email=body.email,
        password=body.password
    )
    user_response = UserResponseModel.from_db_model(user).model_dump(by_alias=True)
    return send_success(
        message="User registered successfully. Verification email sent.",
        data={"user": user_response, "accessToken": access_token},
        status_code=201
    )

@router.post("/login")
async def login(body: UserLoginRequest, response: Response):
    user, access_token, refresh_token = await auth_service.login(
        email=body.email,
        password=body.password
    )
    set_refresh_cookie(response, refresh_token)
    user_response = UserResponseModel.from_db_model(user).model_dump(by_alias=True)
    return send_success(
        message="Login successful.",
        data={"user": user_response, "accessToken": access_token}
    )

@router.post("/logout")
async def logout(request: Request, response: Response):
    refresh_token = request.cookies.get(COOKIE_KEY)
    await auth_service.logout(refresh_token)
    response.delete_cookie(key=COOKIE_KEY)
    return send_success(message="Logout successful.")

@router.post("/refresh")
async def refresh(request: Request, response: Response):
    old_token = request.cookies.get(COOKIE_KEY)
    user, access_token, new_refresh_token = await auth_service.refresh(old_token)
    set_refresh_cookie(response, new_refresh_token)
    user_response = UserResponseModel.from_db_model(user).model_dump(by_alias=True)
    return send_success(
        message="Access token refreshed successfully.",
        data={"user": user_response, "accessToken": access_token}
    )

@router.post("/google")
async def google_auth(body: GoogleAuthRequest, response: Response):
    user, access_token, refresh_token = await auth_service.google_auth(body.token)
    set_refresh_cookie(response, refresh_token)
    user_response = UserResponseModel.from_db_model(user).model_dump(by_alias=True)
    return send_success(
        message="Google authentication successful.",
        data={"user": user_response, "accessToken": access_token}
    )

@router.post("/verify-email")
async def verify_email(body: VerifyEmailRequest):
    await auth_service.verify_email(body.token)
    return send_success(message="Email verified successfully.")

@router.post("/forgot-password")
async def forgot_password(body: ForgotPasswordRequest):
    await auth_service.forgot_password(body.email)
    return send_success(message="If email exists, a password reset link has been sent.")

@router.post("/reset-password")
async def reset_password(body: ResetPasswordRequest):
    await auth_service.reset_password(body.token, body.password)
    return send_success(message="Password reset successful.")

@router.post("/change-password")
async def change_password(body: ChangePasswordRequest, current_user: User = Depends(get_current_user)):
    await auth_service.change_password(current_user, body.currentPassword, body.newPassword)
    return send_success(message="Password changed successfully.")

@router.get("/me")
async def get_me(current_user: User = Depends(get_current_user)):
    user_response = UserResponseModel.from_db_model(current_user).model_dump(by_alias=True)
    return send_success(
        message="Current user session details retrieved.",
        data={"user": user_response}
    )
