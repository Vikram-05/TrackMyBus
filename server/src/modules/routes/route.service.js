import { Route } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';

export async function create(schoolId, payload) {
  return Route.create({ ...payload, schoolId });
}

export async function list(schoolId) {
  return Route.find({ schoolId }).sort({ createdAt: -1 });
}

export async function getById(schoolId, id) {
  const r = await Route.findOne({ _id: id, schoolId });
  if (!r) throw ApiError.notFound('Route not found');
  return r;
}

export async function update(schoolId, id, payload) {
  const r = await Route.findOneAndUpdate({ _id: id, schoolId }, payload, { new: true });
  if (!r) throw ApiError.notFound('Route not found');
  return r;
}

export async function remove(schoolId, id) {
  const r = await Route.findOneAndDelete({ _id: id, schoolId });
  if (!r) throw ApiError.notFound('Route not found');
}