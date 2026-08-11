import * as authService from '../services/auth.service.js';
import { sendSuccess } from '../utils/response.js';
import { env } from '../config/env.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const register = async (req, res, next) => {
  try {
    const { username, displayName, email, password } = req.body;
    const { user, accessToken } = await authService.register({ username, displayName, email, password });
    
    return sendSuccess(res, 'User registered successfully. Verification email sent.', { user, accessToken }, 201);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await authService.login({ email, password });

    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    return sendSuccess(res, 'Login successful.', { user, accessToken });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
    await authService.logout(refreshToken);

    res.clearCookie('refreshToken', COOKIE_OPTIONS);
    return sendSuccess(res, 'Logout successful.');
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const oldToken = req.cookies.refreshToken || req.body.refreshToken;
    const { user, accessToken, refreshToken } = await authService.refresh(oldToken);

    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    return sendSuccess(res, 'Access token refreshed successfully.', { user, accessToken });
  } catch (error) {
    next(error);
  }
};

export const googleAuth = async (req, res, next) => {
  try {
    const { token } = req.body;
    const { user, accessToken, refreshToken } = await authService.googleAuth({ token });

    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    return sendSuccess(res, 'Google authentication successful.', { user, accessToken });
  } catch (error) {
    next(error);
  }
};

export const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;
    await authService.verifyEmail({ token });
    return sendSuccess(res, 'Email verified successfully.');
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    await authService.forgotPassword({ email });
    return sendSuccess(res, 'If email exists, a password reset link has been sent.');
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    await authService.resetPassword({ token, password });
    return sendSuccess(res, 'Password reset successful.');
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user._id, { currentPassword, newPassword });
    return sendSuccess(res, 'Password changed successfully.');
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user._id);
    return sendSuccess(res, 'Current user session details retrieved.', { user });
  } catch (error) {
    next(error);
  }
};
export default { register, login, logout, refresh, googleAuth, verifyEmail, forgotPassword, resetPassword, changePassword, getMe };
