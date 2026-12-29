import api from './api';

export const buildingService = {
  async getAll() {
    const response = await api.get('/buildings');
    return response.data?.data || [];
  },

  async getById(id) {
    const response = await api.get(`/buildings/${id}`);
    return response.data?.data;
  },

  async create(payload) {
    const response = await api.post('/buildings', payload);
    return response.data;
  },

  async update(id, payload) {
    const response = await api.put(`/buildings/${id}`, payload);
    return response.data;
  },

  async remove(id) {
    const response = await api.delete(`/buildings/${id}`);
    return response.data;
  },
};
