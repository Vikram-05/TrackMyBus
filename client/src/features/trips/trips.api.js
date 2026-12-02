import api from '@/lib/api';

export const tripsApi = {
  active: () => api.get('/trips/active').then((r) => r.data.data),
  start: (payload) => api.post('/trips/start', payload).then((r) => r.data.data),
  end: (id) => api.post(`/trips/${id}/end`).then((r) => r.data.data),
  current: () => api.get('/trips/current').then((r) => r.data.data),
};