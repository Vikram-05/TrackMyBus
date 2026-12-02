import { Location, Trip, Bus } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { getIO } from '../../config/socket.js';
import { EVENTS, room } from '../../sockets/events.js';

export async function recordLocation({ driverId, schoolId, tripId, lat, lng, heading, speed, accuracy }) {
  const trip = await Trip.findOne({ _id: tripId, schoolId, driverId, status: 'ACTIVE' });
  if (!trip) throw ApiError.notFound('Active trip not found');

  const coords = [lng, lat];

  await Promise.all([
    Location.create({
      tripId: trip._id, busId: trip.busId,
      location: { type: 'Point', coordinates: coords },
      heading, speed, accuracy, timestamp: new Date(),
    }),
    Trip.updateOne({ _id: trip._id }, {
      lastLocation: { type: 'Point', coordinates: coords },
    }),
    Bus.updateOne({ _id: trip.busId }, {
      lastLocation: { type: 'Point', coordinates: coords },
    }),
  ]);

  const payload = {
    tripId: trip._id.toString(),
    busId: trip.busId.toString(),
    lat, lng, heading, speed, ts: Date.now(),
  };
  const io = getIO();
  io.to(room.trip(trip._id.toString())).emit(EVENTS.LOCATION_UPDATE, payload);

  return { ok: true };
}

export async function locationHistory(tripId, { from, to, limit = 200 }) {
  const filter = { tripId };
  if (from || to) {
    filter.timestamp = {};
    if (from) filter.timestamp.$gte = from;
    if (to) filter.timestamp.$lte = to;
  }
  return Location.find(filter).sort({ timestamp: -1 }).limit(limit);
}

export async function getMyBusForParent(parentId, schoolId) {
  const { ParentStudent, Student } = await import('../../models/index.js');
  const links = await ParentStudent.find({ parentId }).populate('studentId');
  const students = links.map((l) => l.studentId).filter((s) => s && s.schoolId?.toString() === schoolId);
  if (students.length === 0) throw ApiError.notFound('No students linked');

  const busIds = [...new Set(students.map((s) => s.busId?.toString()).filter(Boolean))];
  const activeTrip = await Trip.findOne({ schoolId, busId: { $in: busIds }, status: 'ACTIVE' })
    .populate('busId', 'number')
    .populate('driverId', 'name phone');

  return {
    student: students[0],
    students,
    bus: activeTrip?.busId,
    driver: activeTrip?.driverId,
    activeTrip: activeTrip ? {
      _id: activeTrip._id,
      status: activeTrip.status,
      boardedCount: activeTrip.boardedCount,
      expected: activeTrip.expectedCount,
      lastLocation: activeTrip.lastLocation,
    } : null,
  };
}