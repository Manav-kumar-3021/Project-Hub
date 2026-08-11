import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { EmailVerificationToken } from '../models/EmailVerificationToken.js';
import { PasswordResetToken } from '../models/PasswordResetToken.js';
import { generateAccessToken, generateRefreshTokenPayload, verifyRefreshToken } from '../utils/token.js';
import { sendEmail } from '../config/email.js';
import { getRedisClient } from '../config/redis.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const googleClient = env.GOOGLE_CLIENT_ID ? new OAuth2Client(env.GOOGLE_CLIENT_ID) : null;

export const register = async ({ username, displayName, email, password }) => {
  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    const error = new Error('Username or email is already registered.');
    error.statusCode = 400;
    error.isOperational = true;
    throw error;
  }

  const user = new User({
    username,
    displayName,
    email,
    passwordHash: password,
  });

  await user.save();

  // Create email verification token
  const verificationTokenString = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  
  const verificationToken = new EmailVerificationToken({
    user: user._id,
    token: verificationTokenString,
    expiresAt,
  });
  await verificationToken.save();

  // Send verification email
  const verifyUrl = `${env.CLIENT_URL}/verify-email?token=${verificationTokenString}`;
  await sendEmail({
    to: user.email,
    subject: 'Verify your ProjectHub Account',
    text: `Welcome to ProjectHub! Please verify your email by clicking: ${verifyUrl}`,
    html: `
      <h2>Welcome to ProjectHub, ${user.displayName}!</h2>
      <p>Thank you for registering. Please click the link below to verify your email address:</p>
      <a href="${verifyUrl}" target="_blank">Verify Email Address</a>
      <p>This link is valid for 24 hours.</p>
    `,
  }).catch((err) => logger.error(`Verification email delivery failed: ${err.message}`));

  const accessToken = generateAccessToken(user);
  return { user, accessToken };
};

export const login = async ({ email, password }) => {
  const user = await User.findOne({ email, deleted: false });
  if (!user) {
    const error = new Error('Invalid email or password.');
    error.statusCode = 401;
    error.isOperational = true;
    throw error;
  }

  if (user.status !== 'Active') {
    const error = new Error('Your account is currently inactive or suspended.');
    error.statusCode = 403;
    error.isOperational = true;
    throw error;
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    const error = new Error('Invalid email or password.');
    error.statusCode = 401;
    error.isOperational = true;
    throw error;
  }

  user.lastSeen = new Date();
  await user.save();

  const accessToken = generateAccessToken(user);
  const refreshToken = await createRefreshToken(user);

  return { user, accessToken, refreshToken };
};

export const logout = async (token) => {
  if (!token) return;

  const redis = getRedisClient();
  if (redis) {
    // Add token to blacklist in Redis for 7 days (JWT refresh token shelf life)
    await redis.set(`blacklist:${token}`, 'true', 'EX', 7 * 24 * 60 * 60);
  }

  const refreshTokenDoc = await RefreshToken.findOne({ token });
  if (refreshTokenDoc) {
    refreshTokenDoc.revoked = true;
    await refreshTokenDoc.save();
  }
};

export const refresh = async (oldToken) => {
  if (!oldToken) {
    const error = new Error('Refresh token is missing.');
    error.statusCode = 401;
    error.isOperational = true;
    throw error;
  }

  // Check blacklist in Redis
  const redis = getRedisClient();
  if (redis) {
    const isBlacklisted = await redis.get(`blacklist:${oldToken}`);
    if (isBlacklisted) {
      const error = new Error('Refresh token has been blacklisted.');
      error.statusCode = 401;
      error.isOperational = true;
      throw error;
    }
  }

  const refreshTokenDoc = await RefreshToken.findOne({ token: oldToken, revoked: false });
  if (!refreshTokenDoc || refreshTokenDoc.expiresAt < new Date()) {
    const error = new Error('Invalid or expired refresh token.');
    error.statusCode = 401;
    error.isOperational = true;
    throw error;
  }

  // Verify JWT structure
  let decoded;
  try {
    decoded = verifyRefreshToken(oldToken);
  } catch (err) {
    const error = new Error('Invalid refresh token signature.');
    error.statusCode = 401;
    error.isOperational = true;
    throw error;
  }

  const user = await User.findById(decoded.id);
  if (!user || user.status !== 'Active' || user.deleted) {
    const error = new Error('User session is invalid.');
    error.statusCode = 401;
    error.isOperational = true;
    throw error;
  }

  // Rotate refresh tokens
  refreshTokenDoc.revoked = true;
  await refreshTokenDoc.save();

  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = await createRefreshToken(user);

  // Re-blacklist old token in Redis
  if (redis) {
    await redis.set(`blacklist:${oldToken}`, 'true', 'EX', 7 * 24 * 60 * 60);
  }

  return { user, accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const googleAuth = async ({ token }) => {
  if (!googleClient) {
    const error = new Error('Google OAuth is not configured on this server.');
    error.statusCode = 500;
    throw error;
  }

  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: env.GOOGLE_CLIENT_ID,
    });
  } catch (err) {
    const error = new Error('Google OAuth token verification failed.');
    error.statusCode = 400;
    error.isOperational = true;
    throw error;
  }

  const payload = ticket.getPayload();
  if (!payload || !payload.email) {
    const error = new Error('Invalid Google payload.');
    error.statusCode = 400;
    error.isOperational = true;
    throw error;
  }

  const { email, name, picture, sub } = payload;

  let user = await User.findOne({ email });
  if (!user) {
    // Register new Google user
    const username = `user_${sub.slice(-8)}_${crypto.randomBytes(3).toString('hex')}`;
    user = new User({
      username,
      displayName: name || 'Google User',
      email,
      avatar: picture || null,
      googleAccount: true,
      emailVerified: true, // Google emails are pre-verified
    });
    await user.save();
  }

  if (user.status !== 'Active' || user.deleted) {
    const error = new Error('This account is suspended or deleted.');
    error.statusCode = 403;
    error.isOperational = true;
    throw error;
  }

  user.lastSeen = new Date();
  await user.save();

  const accessToken = generateAccessToken(user);
  const refreshToken = await createRefreshToken(user);

  return { user, accessToken, refreshToken };
};

export const verifyEmail = async ({ token }) => {
  const tokenDoc = await EmailVerificationToken.findOne({ token });
  if (!tokenDoc || tokenDoc.expiresAt < new Date()) {
    const error = new Error('Invalid or expired email verification token.');
    error.statusCode = 400;
    error.isOperational = true;
    throw error;
  }

  const user = await User.findById(tokenDoc.user);
  if (!user || user.deleted) {
    const error = new Error('User not found.');
    error.statusCode = 400;
    error.isOperational = true;
    throw error;
  }

  user.emailVerified = true;
  await user.save();

  await EmailVerificationToken.deleteOne({ _id: tokenDoc._id });
};

export const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email, deleted: false });
  if (!user) {
    // Silently return to prevent user enumeration
    return;
  }

  const resetTokenString = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  // Remove existing reset tokens for the user
  await PasswordResetToken.deleteMany({ user: user._id });

  const resetTokenDoc = new PasswordResetToken({
    user: user._id,
    token: resetTokenString,
    expiresAt,
  });
  await resetTokenDoc.save();

  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${resetTokenString}`;
  await sendEmail({
    to: user.email,
    subject: 'Reset your ProjectHub Password',
    text: `You requested a password reset. Reset your password by clicking: ${resetUrl}`,
    html: `
      <h2>Password Reset Request</h2>
      <p>We received a request to reset the password for your ProjectHub account.</p>
      <p>Please click the link below to set a new password:</p>
      <a href="${resetUrl}" target="_blank">Reset Password</a>
      <p>This link is valid for 1 hour. If you did not make this request, you can safely ignore this email.</p>
    `,
  }).catch((err) => logger.error(`Password reset email delivery failed: ${err.message}`));
};

export const resetPassword = async ({ token, password }) => {
  const tokenDoc = await PasswordResetToken.findOne({ token });
  if (!tokenDoc || tokenDoc.expiresAt < new Date()) {
    const error = new Error('Invalid or expired password reset token.');
    error.statusCode = 400;
    error.isOperational = true;
    throw error;
  }

  const user = await User.findById(tokenDoc.user);
  if (!user || user.deleted) {
    const error = new Error('User not found.');
    error.statusCode = 400;
    error.isOperational = true;
    throw error;
  }

  // Update password
  user.passwordHash = password;
  await user.save();

  // Delete token
  await PasswordResetToken.deleteOne({ _id: tokenDoc._id });
};

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId);
  if (!user || user.deleted) {
    const error = new Error('User not found.');
    error.statusCode = 404;
    throw error;
  }

  const isPasswordValid = await user.comparePassword(currentPassword);
  if (!isPasswordValid) {
    const error = new Error('Current password is incorrect.');
    error.statusCode = 400;
    error.isOperational = true;
    throw error;
  }

  user.passwordHash = newPassword;
  await user.save();
};

export const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user || user.deleted) {
    const error = new Error('Session user no longer exists.');
    error.statusCode = 401;
    throw error;
  }
  return user;
};

// Internal Helper functions
const createRefreshToken = async (user) => {
  const tokenString = generateRefreshTokenPayload(user);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const refreshToken = new RefreshToken({
    user: user._id,
    token: tokenString,
    expiresAt,
  });

  await refreshToken.save();
  return tokenString;
};
