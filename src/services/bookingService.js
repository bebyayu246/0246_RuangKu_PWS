import api from './api';

export const bookingService = {
  async getMyBookings() {
    const response = await api.get('/bookings/my-bookings');
    return response.data?.data || [];
  },

  async getAll() {
    const response = await api.get('/bookings');
    return response.data?.data || [];
  },

  async getById(id) {
    const response = await api.get(`/bookings/${id}`);
    return response.data?.data;
  },

  async create(payload) {
    const response = await api.post('/bookings', payload);
    return response.data;
  },

  async update(id, payload) {
    const response = await api.put(`/bookings/${id}`, payload);
    return response.data;
  },

  async cancel(id) {
    const response = await api.put(`/bookings/${id}/cancel`);
    return response.data;
  },

  async review(id, payload) {
    const response = await api.put(`/bookings/${id}/review`, payload);
    return response.data;
  },
};
