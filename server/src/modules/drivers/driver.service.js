import bcrypt from 'bcryptjs';
import { User, Bus } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';

export async function createDriver(schoolId, payload) {
  const exists = await User.findOne({ email: payload.email });
  if (exists) throw ApiError.conflict('Email already registered');
  const passwordHash = await bcrypt.hash(payload.password, 10);
  const driver = await User.create({
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    passwordHash,
    role: 'DRIVER',
    schoolId,
  });
  return driver.toSafeJSON();
}

export async function listDrivers(schoolId) {
  return User.find({ schoolId, role: 'DRIVER' }).select('name email phone isActive createdAt');
}

export async function getDriver(schoolId, id) {
  const d = await User.findOne({ _id: id, schoolId, role: 'DRIVER' });
  if (!d) throw ApiError.notFound('Driver not found');
  const bus = await Bus.findOne({ driverId: id });
  return { ...d.toSafeJSON(), assignedBus: bus };
}

export async function updateDriver(schoolId, id, payload) {
  const d = await User.findOneAndUpdate(
    { _id: id, schoolId, role: 'DRIVER' },
    payload,
    { new: true }
  );
  if (!d) throw ApiError.notFound('Driver not found');
  return d.toSafeJSON();
}