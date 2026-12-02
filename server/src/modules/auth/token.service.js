import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { config } from '../../config/env.js';
import { RefreshToken } from '../../models/index.js';
import { School } from '../../models/index.js';
import bcrypt from 'bcryptjs';

export async function registerAdmin({ name, email, password, phone, school }) {

  const existingSchool = await School.findOne({ code: school.code.toUpperCase() });
  if (existingSchool) throw ApiError.conflict('School code already exists');


  const existingUser = await User.findOne({ email });
  if (existingUser) throw ApiError.conflict('Email already registered');


  const newSchool = await School.create({
    name: school.name,
    code: school.code.toUpperCase(),
    city: school.city || '',
    address: school.address || '',
  });


  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await User.create({
    name,
    email,
    phone,
    passwordHash,
    role: 'SCHOOL_ADMIN',
    schoolId: newSchool._id,
  });

  return { user: admin.toSafeJSON(), school: { _id: newSchool._id, name: newSchool.name, code: newSchool.code } };
}

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, schoolId: user.schoolId?.toString() },
    config.jwt.accessSecret,
    { expiresIn: config.jwt.accessTtl }
  );
}

export function generateRefreshToken() {
  return crypto.randomBytes(48).toString('base64url');
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function storeRefreshToken({ userId, token, familyId, userAgent, ip }) {
  const tokenHash = hashToken(token);
  const ttlDays = parseInt(config.jwt.refreshTtl) || 7;
  const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);
  await RefreshToken.create({
    userId, tokenHash, familyId, userAgent, ip, expiresAt,
  });
  return tokenHash;
}

export async function rotateRefreshToken({ oldToken, userAgent, ip }) {
  const tokenHash = hashToken(oldToken);
  const existing = await RefreshToken.findOne({ tokenHash });
  if (!existing || existing.revokedAt) return null;

  const familyId = existing.familyId || crypto.randomUUID();
  const newToken = generateRefreshToken();

  existing.revokedAt = new Date();
  existing.replacedBy = hashToken(newToken);
  await existing.save();

  await storeRefreshToken({
    userId: existing.userId, token: newToken, familyId, userAgent, ip,
  });

  return { userId: existing.userId, refreshToken: newToken, familyId };
}

export async function revokeRefreshToken(token) {
  const tokenHash = hashToken(token);
  await RefreshToken.updateOne({ tokenHash }, { revokedAt: new Date() });
}

export async function revokeAllForUser(userId) {
  await RefreshToken.updateMany(
    { userId, revokedAt: { $exists: false } },
    { revokedAt: new Date() }
  );
}