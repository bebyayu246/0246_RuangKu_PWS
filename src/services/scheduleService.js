import api from './api';

export const scheduleService = {
  async getAll() {
    const response = await api.get('/schedules');
    return response.data?.data || [];
  },

  async getByRoom(roomId) {
    const response = await api.get(`/schedules/room/${roomId}`);
    return response.data?.data || [];
  },

  async getById(id) {
    const response = await api.get(`/schedules/${id}`);
    return response.data?.data;
  },

  async create(payload) {
    const response = await api.post('/schedules', payload);
    return response.data;
  },

  async update(id, payload) {
    const response = await api.put(`/schedules/${id}`, payload);
    return response.data;
  },

  async remove(id) {
    const response = await api.delete(`/schedules/${id}`);
    return response.data;
  },
};
