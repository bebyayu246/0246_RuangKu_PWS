import api from './api';

export const roomFacilityService = {
  async getByRoom(roomId) {
    const response = await api.get(`/room-facilities/${roomId}`);
    return response.data?.data || [];
  },

  async updateRoomFacilities(roomId, facilityIds) {
    const response = await api.put(`/room-facilities/${roomId}`, {
      facility_ids: facilityIds,
    });
    return response.data;
  },
};
