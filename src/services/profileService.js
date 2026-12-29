import api from './api';

export const profileService = {
  async getProfile() {
    const response = await api.get('/profile');
    return response.data?.data;
  },

  async updateProfile(payload) {
    const response = await api.put('/profile', payload);
    return response.data;
  },

  async changePassword(payload) {
    const response = await api.put('/profile/password', payload);
    return response.data;
  },
};
