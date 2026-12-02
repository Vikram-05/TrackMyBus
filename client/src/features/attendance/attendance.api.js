import api from '@/lib/api';

export const attendanceApi = {
  today: (tripId) => api.get(`/attendance/today/${tripId}`).then((r) => r.data.data),
  toggleScan: (tripId, enabled) =>
    api.patch(`/trips/${tripId}/scan-toggle`, { enabled }).then((r) => r.data.data),
};