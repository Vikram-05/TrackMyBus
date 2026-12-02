import mongoose from 'mongoose';
import { Attendance, Trip, Student } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { resolveStudentFromQr } from './qr.service.js';
import { getIO } from '../../config/socket.js';
import { EVENTS, room } from '../../sockets/events.js';
import { notifyParentsOfAttendance } from '../notifications/fcm.service.js';

export async function scanAttendance({ driverId, schoolId, tripId, qrToken, type }) {
  const trip = await Trip.findOne({ _id: tripId, schoolId, driverId });
  if (!trip) throw ApiError.notFound('Trip not found');
  if (trip.status !== 'ACTIVE') throw ApiError.badRequest('Trip is not active');
  if (!trip.qrScanEnabled) throw ApiError.badRequest('QR scanning is disabled for this trip');

  const student = await resolveStudentFromQr(qrToken, schoolId);
  if (!student.busId || student.busId.toString() !== trip.busId.toString()) {
    throw ApiError.badRequest('Student is not assigned to this bus');
  }

  const session = await mongoose.startSession();
  let record;
  try {
    await session.withTransaction(async () => {
      record = await Attendance.findOneAndUpdate(
        { tripId: trip._id, studentId: student._id, type },
        { $setOnInsert: { schoolId, scannedBy: driverId, method: 'QR', timestamp: new Date() } },
        { upsert: true, new: true, session }
      );
      if (type === 'CHECK_IN') {
        await Trip.updateOne({ _id: trip._id }, { $inc: { boardedCount: 1 } }, { session });
      }
    });
  } finally {
    session.endSession();
  }

  getIO().to(room.trip(trip._id.toString())).emit(EVENTS.ATTENDANCE_UPDATE, {
    tripId: trip._id,
    student: { _id: student._id, name: student.name, grade: student.grade },
    type,
    timestamp: record.timestamp,
  });

  notifyParentsOfAttendance({ student, type, trip }).catch(() => {});

  return { student: { _id: student._id, name: student.name, grade: student.grade }, record };
}

export async function manualAttendance({ driverId, schoolId, tripId, studentId, type }) {
  const trip = await Trip.findOne({ _id: tripId, schoolId, driverId });
  if (!trip) throw ApiError.notFound('Trip not found');
  const student = await Student.findOne({ _id: studentId, schoolId });
  if (!student) throw ApiError.notFound('Student not found');

  return Attendance.findOneAndUpdate(
    { tripId, studentId, type },
    { $setOnInsert: { schoolId, scannedBy: driverId, method: 'MANUAL', timestamp: new Date() } },
    { upsert: true, new: true }
  );
}

export async function todayForTrip(schoolId, tripId) {
  return Attendance.find({ schoolId, tripId })
    .populate('studentId', 'name grade')
    .sort({ timestamp: 1 });
}

export async function studentHistory(schoolId, studentId, { limit = 50 } = {}) {
  return Attendance.find({ schoolId, studentId })
    .sort({ timestamp: -1 }).limit(limit);
}