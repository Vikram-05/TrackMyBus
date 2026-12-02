import bcrypt from 'bcryptjs';
import { User, School } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { signAccessToken, generateRefreshToken, storeRefreshToken, revokeAllForUser } from './token.service.js';

export async function loginWithPassword({ email, password, userAgent, ip }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !user.passwordHash) throw ApiError.unauthorized('Invalid credentials');
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw ApiError.unauthorized('Invalid credentials');
  if (!user.isActive) throw ApiError.forbidden('Account disabled');

  user.lastLoginAt = new Date();
  await user.save();

  const accessToken = signAccessToken(user);
  const refreshToken = generateRefreshToken();
  await storeRefreshToken({ userId: user._id, token: refreshToken, userAgent, ip });

  return { accessToken, refreshToken, user: user.toSafeJSON() };
}

export async function registerUser({ name, email, password, role, schoolCode, phone }) {
  const school = await School.findOne({ code: schoolCode.toUpperCase() });
  if (!school) throw ApiError.badRequest('Invalid school code');
  const exists = await User.findOne({ email });
  if (exists) throw ApiError.conflict('Email already registered');

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name, email, passwordHash, role, phone, schoolId: school._id,
  });
  return user.toSafeJSON();
}

export async function logoutUser(userId) {
  await revokeAllForUser(userId);
}