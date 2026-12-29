import api from './api';

export const roomService = {
  async getAll() {
    const response = await api.get('/rooms');
    return response.data?.data || [];
  },

  async getById(id) {
    const response = await api.get(`/rooms/${id}`);
    return response.data?.data;
  },

  async getByBuilding(buildingId) {
    const response = await api.get(`/rooms/building/${buildingId}`);
    return response.data?.data || [];
  },

  async create(payload) {
    const response = await api.post('/rooms', payload);
    return response.data;
  },

  async update(id, payload) {
    const response = await api.put(`/rooms/${id}`, payload);
    return response.data;
  },

  async remove(id) {
    const response = await api.delete(`/rooms/${id}`);
    return response.data;
  },
};
