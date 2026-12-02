import api from '@/lib/api';

export const dashboardApi = {
  stats: () => api.get('/analytics/summary').then((r) => r.data.data),
  activeTrips: () => api.get('/trips/active').then((r) => r.data.data),
  attendanceChart: (range = '7d') =>
    api.get(`/analytics/attendance?range=${range}`).then((r) => r.data.data),
};