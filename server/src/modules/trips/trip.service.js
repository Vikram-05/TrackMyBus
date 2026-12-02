import { Trip, Bus, Student, Attendance } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { assertTransition } from './trip.state.js';

export async function startTrip(driverId, schoolId, { busId } = {}) {
  const bus = busId
    ? await Bus.findOne({ _id: busId, schoolId })
    : await Bus.findOne({ driverId, schoolId });
  if (!bus) throw ApiError.badRequest('No bus assigned to you');
  if (bus.driverId?.toString() !== driverId.toString() && bus.driverId) {
    throw ApiError.forbidden('This bus is not assigned to you');
  }

  const existing = await Trip.findOne({ busId: bus._id, status: 'ACTIVE' });
  if (existing) return existing;

  const expected = await Student.countDocuments({ schoolId, busId: bus._id, isActive: true });

  const trip = await Trip.create({
    schoolId,
    busId: bus._id,
    driverId,
    routeId: bus.routeId,
    status: 'ACTIVE',
    startedAt: new Date(),
    expectedCount: expected,
    lastLocation: bus.lastLocation,
  });

  bus.status = 'ACTIVE';
  await bus.save();
  return trip;
}

export async function endTrip(driverId, schoolId, tripId) {
  const trip = await Trip.findOne({ _id: tripId, schoolId, driverId });
  if (!trip) throw ApiError.notFound('Trip not found');
  assertTransition(trip.status, 'ENDED');
  trip.status = 'ENDED';
  trip.endedAt = new Date();
  trip.qrScanEnabled = false;
  await trip.save();

  await Bus.updateOne({ _id: trip.busId }, { status: 'IDLE' });
  return trip;
}

export async function getCurrentTrip(driverId, schoolId) {
  return Trip.findOne({ driverId, schoolId, status: 'ACTIVE' })
    .populate('busId', 'number routeId')
    .populate('routeId', 'name');
}

export async function listActive(schoolId) {
  return Trip.find({ schoolId, status: 'ACTIVE' })
    .populate('busId', 'number')
    .populate('driverId', 'name phone')
    .populate('routeId', 'name');
}

export async function listTrips(schoolId, { status, busId, page = 1, limit = 20 }) {
  const filter = { schoolId };
  if (status) filter.status = status;
  if (busId) filter.busId = busId;
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Trip.find(filter)
      .populate('busId', 'number')
      .populate('driverId', 'name')
      .skip(skip).limit(limit).sort({ startedAt: -1 }),
    Trip.countDocuments(filter),
  ]);
  return { items, total, page, limit };
}

export async function toggleScan(driverId, schoolId, tripId, enabled) {
  const trip = await Trip.findOne({ _id: tripId, schoolId, driverId });
  if (!trip) throw ApiError.notFound('Trip not found');
  if (trip.status !== 'ACTIVE') throw ApiError.badRequest('Trip is not active');
  trip.qrScanEnabled = enabled;
  await trip.save();
  return trip;
}

export async function getTripForParent(parentId, tripId) {
  const links = await Student.find({ parentIds: parentId });
  const studentIds = links.map((s) => s._id);
  const trips = await Trip.findOne({ _id: tripId, status: 'ACTIVE' })
    .populate('busId', 'number')
    .populate('driverId', 'name phone');
  if (!trips) throw ApiError.notFound('Trip not found');

  const linkedAttendance = await Attendance.find({
    tripId: trips._id,
    studentId: { $in: studentIds },
  });
  return { trip: trips, linkedAttendance };
}