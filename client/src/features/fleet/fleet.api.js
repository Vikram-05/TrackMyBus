export const fleetApi = {
  list: (params) =>
    api.get('/buses', { params }).then((r) => {
      const d = r.data.data;
      return Array.isArray(d) ? d : d.items ?? [];
    }),
  create: (payload) => api.post('/buses', payload).then((r) => r.data.data),
  update: (id, payload) => api.patch(`/buses/${id}`, payload).then((r) => r.data.data),
  remove: (id) => api.delete(`/buses/${id}`),
};