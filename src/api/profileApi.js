import apiClient from './client';

export default {
  createProfile(payload) {
    return apiClient.post('/profiles', payload).then(res => res.data);
  },
  updateProfile(id, payload) {
    return apiClient.put(`/profiles/${id}`, payload).then(res => res.data);
  },
  getPublicProfile(username) {
    return apiClient.get(`/public/${username}`).then(res => res.data);
  },
};
