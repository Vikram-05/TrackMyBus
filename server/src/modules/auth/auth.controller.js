import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { success, created } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as authService from './auth.service.js';
import {
  rotateRefreshToken,
  revokeRefreshToken,
  signAccessToken,
  generateRefreshToken,
  storeRefreshToken,
} from './token.service.js';
import { User } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { config } from '../../config/env.js';
import { sendEmail } from '../notifications/email.service.js';

const ACCESS_COOKIE = 'at';
const REFRESH_COOKIE = 'rt';
const isProd = config.env === 'production';

function baseCookieOptions(path = '/') {
  return {
    httpOnly: true,
    secure: isProd,
    sameSite:  isProd ? 'none' : 'lax',
    path,
  };
}

function setAccessCookie(res, accessToken) {
  res.cookie('at', accessToken, {
    httpOnly: true,
    secure: config.env === 'production',
    sameSite: config.env === 'production' ? 'none' : 'lax',
    path: '/',
    maxAge: 15 * 60 * 1000,
  });
}

function setRefreshCookie(res, refreshToken) {
  res.cookie(REFRESH_COOKIE, refreshToken, {
    ...baseCookieOptions('/api/auth'),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE, { ...baseCookieOptions('/') });
  res.clearCookie(REFRESH_COOKIE, { ...baseCookieOptions('/api/auth') });
}

// ---------- LOGIN ----------
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { accessToken, refreshToken, user } = await authService.loginWithPassword({
    email, password, userAgent: req.headers['user-agent'], ip: req.ip,
  });

  setAccessCookie(res, accessToken);
  setRefreshCookie(res, refreshToken);

  return success(res, { user }, 'Logged in');
});

// ---------- REGISTER ----------
export const register = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);
  return created(res, { user }, 'Registered');
});

// ---------- REGISTER ADMIN ----------
export const registerAdmin = asyncHandler(async (req, res) => {
  const result = await authService.registerAdmin(req.body);
  return created(res, result, 'School and admin created');
});

// ---------- REFRESH ----------
export const refresh = asyncHandler(async (req, res) => {
  const oldToken = req.cookies?.[REFRESH_COOKIE] || req.body?.refreshToken;
  if (!oldToken) throw ApiError.unauthorized('No refresh token');

  const rotated = await rotateRefreshToken({
    oldToken,
    userAgent: req.headers['user-agent'],
    ip: req.ip,
  });
  if (!rotated) throw ApiError.unauthorized('Invalid refresh token');

  const user = await User.findById(rotated.userId);
  if (!user || !user.isActive) throw ApiError.unauthorized('User inactive');

  setAccessCookie(res, signAccessToken(user));
  setRefreshCookie(res, rotated.refreshToken);

  return success(res, { user: user.toSafeJSON() }, 'Token refreshed');
});

// ---------- ME ----------
export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw ApiError.notFound('User not found');
  return success(res, { user: user.toSafeJSON() });
});

// ---------- LOGOUT ----------
export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) await revokeRefreshToken(token);
  if (req.user?.id) await authService.logoutUser(req.user.id);
  clearAuthCookies(res);
  return success(res, null, 'Logged out');
});

// ---------- GOOGLE OAUTH CALLBACK ----------
export const googleCallback = asyncHandler(async (req, res) => {
  const user = req.user;
  const accessToken = signAccessToken(user);
  const refreshToken = generateRefreshToken();

  await storeRefreshToken({
    userId: user._id,
    token: refreshToken,
    userAgent: req.headers['user-agent'],
    ip: req.ip,
  });

  setAccessCookie(res, accessToken);
  setRefreshCookie(res, refreshToken);

  const params = new URLSearchParams({
    user: JSON.stringify(user.toSafeJSON()),
  });
  res.redirect(`${config.client.oauthCallback}#${params.toString()}`);
});

// ---------- FORGOT PASSWORD ----------
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  // Always respond 200 to prevent email enumeration
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    user.passwordResetToken = tokenHash;
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const url = `${config.client.url}/reset-password?token=${token}`;
    await sendEmail({
      to: user.email,
      subject: 'Reset your BusTrack password',
      html: `<p>Click to reset: <a href="${url}">${url}</a>. Expires in 30 minutes.</p>`,
    }).catch(() => {});
  }

  return success(res, null, 'If that email exists, a reset link has been sent.');
});

// ---------- RESET PASSWORD ----------
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) throw ApiError.badRequest('Token and password required');

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) throw ApiError.badRequest('Reset link is invalid or expired');

  user.passwordHash = await bcrypt.hash(password, 10);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save({ validateBeforeSave: false });

  await authService.logoutUser(user._id);

  return success(res, null, 'Password updated');
});