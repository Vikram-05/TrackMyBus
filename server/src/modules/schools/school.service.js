import { School, User } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';

export async function createSchool(payload) {
  const exists = await School.findOne({ code: payload.code.toUpperCase() });
  if (exists) throw ApiError.conflict('School code already exists');
  return School.create(payload);
}

export async function getSchool(id) {
  const school = await School.findById(id);
  if (!school) throw ApiError.notFound('School not found');
  return school;
}

export async function updateSchool(id, payload) {
  const school = await School.findByIdAndUpdate(id, payload, { new: true });
  if (!school) throw ApiError.notFound('School not found');
  return school;
}

export async function getPublicSchoolByCode(code) {
  const school = await School.findOne({ code: code.toUpperCase() }).select('name code city');
  if (!school) throw ApiError.notFound('School not found');
  return school;
}

export async function listAdmins(schoolId) {
  return User.find({ schoolId, role: 'SCHOOL_ADMIN' }).select('name email phone');
}