import { Bus, Trip, Attendance, Student } from '../../models/index.js';

export async function summary(schoolId) {
  const [totalBuses, activeTrips, totalStudents] = await Promise.all([
    Bus.countDocuments({ schoolId }),
    Trip.countDocuments({ schoolId, status: 'ACTIVE' }),
    Student.countDocuments({ schoolId, isActive: true }),
  ]);

  const endedTrips = await Trip.find({
    schoolId,
    status: 'ENDED',
    startedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
  }).select('startedAt endedAt');
  const onTime = endedTrips.filter((t) => t.endedAt && t.startedAt && (t.endedAt - t.startedAt) < 45 * 60 * 1000).length;
  const onTimePercent = endedTrips.length ? Math.round((onTime / endedTrips.length) * 100) : 0;

  return { totalBuses, activeTrips, totalStudents, onTimePercent, alerts: 0 };
}

export async function attendanceChart(schoolId, range = '7d') {
  const days = range === '30d' ? 30 : range === '14d' ? 14 : 7;
  const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const results = await Attendance.aggregate([
    { $match: { schoolId: { $eq: schoolId }, timestamp: { $gte: from }, type: 'CHECK_IN' } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
  return results.map((r) => ({ date: r._id, count: r.count }));
}