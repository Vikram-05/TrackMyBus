import api from '@/lib/api';

export const scanApi = {
  checkin: (payload) => api.post('/attendance/scan', payload).then((r) => r.data.data),
};