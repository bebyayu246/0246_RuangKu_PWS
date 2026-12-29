import api from './api';

export const facilityService = {
  async getAll() {
    const response = await api.get('/facilities');
    return response.data?.data || [];
  },

  async getById(id) {
    const response = await api.get(`/facilities/${id}`);
    return response.data?.data;
  },

  async create(payload) {
    const response = await api.post('/facilities', payload);
    return response.data;
  },

  async update(id, payload) {
    const response = await api.put(`/facilities/${id}`, payload);
    return response.data;
  },

  async remove(id) {
    const response = await api.delete(`/facilities/${id}`);
    return response.data;
  },
};
