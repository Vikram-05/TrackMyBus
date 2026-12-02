import api from '@/lib/api';

export const trackingApi = {
  getBusForParent: () => api.get('/tracking/my-bus').then((r) => r.data.data),
  getTripById: (id) => api.get(`/tracking/trip/${id}`).then((r) => r.data.data),
};