import bcrypt from 'bcryptjs';
import { User } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';

export async function getProfile(userId) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  return user.toSafeJSON();
}

export async function updateProfile(userId, payload) {
  const update = { ...payload };
  if (payload.fcmToken) {
    update.$addToSet = { fcmTokens: payload.fcmToken };
    delete update.fcmToken;
  }
  const user = await User.findByIdAndUpdate(userId, update, { new: true });
  if (!user) throw ApiError.notFound('User not found');
  return user.toSafeJSON();
}

export async function createUserByAdmin(schoolId, payload) {
  const exists = await User.findOne({ email: payload.email });
  if (exists) throw ApiError.conflict('Email already exists');
  const passwordHash = payload.password ? await bcrypt.hash(payload.password, 10) : undefined;
  const user = await User.create({ ...payload, schoolId, passwordHash });
  return user.toSafeJSON();
}

export async function listUsers(schoolId, { role, page = 1, limit = 20 }) {
  const filter = { schoolId };
  if (role) filter.role = role;
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    User.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);
  return { items: items.map((u) => u.toSafeJSON()), total, page, limit };
}