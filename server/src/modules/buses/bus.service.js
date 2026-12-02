import { Bus } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';

export async function create(schoolId, payload) {
  return Bus.create({ ...payload, schoolId });
}

export async function list(schoolId, { page = 1, limit = 20, status } = {}) {
  const filter = { schoolId };
  if (status) filter.status = status;
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Bus.find(filter)
      .populate('driverId', 'name phone')
      .populate('routeId', 'name')
      .skip(skip).limit(limit).sort({ createdAt: -1 }),
    Bus.countDocuments(filter),
  ]);
  return { items, total, page, limit };
}

export async function getById(schoolId, id) {
  const bus = await Bus.findOne({ _id: id, schoolId })
    .populate('driverId', 'name phone')
    .populate('routeId', 'name stops');
  if (!bus) throw ApiError.notFound('Bus not found');
  return bus;
}

export async function update(schoolId, id, payload) {
  const bus = await Bus.findOneAndUpdate({ _id: id, schoolId }, payload, { new: true });
  if (!bus) throw ApiError.notFound('Bus not found');
  return bus;
}

export async function remove(schoolId, id) {
  const bus = await Bus.findOneAndDelete({ _id: id, schoolId });
  if (!bus) throw ApiError.notFound('Bus not found');
}

export async function assign(schoolId, id, payload) {
  return update(schoolId, id, payload);
}

export async function updateLocation(busId, { lat, lng }) {
  await Bus.updateOne(
    { _id: busId },
    { $set: { lastLocation: { type: 'Point', coordinates: [lng, lat] } } }
  );
}