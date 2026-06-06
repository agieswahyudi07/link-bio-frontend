import apiClient from './client';

export default {
  getLinks() {
    return apiClient.get('/links').then(res => res.data);
  },
  createLink(payload) {
    return apiClient.post('/links', payload).then(res => res.data);
  },
  updateLink(id, payload) {
    return apiClient.put(`/links/${id}`, payload).then(res => res.data);
  },
  deleteLink(id) {
    return apiClient.delete(`/links/${id}`).then(res => res.data);
  },
  reorderLinks(payload) {
    return apiClient.patch('/links/reorder', payload).then(res => res.data);
  },
  trackClick(id, payload = {}) {
    return apiClient.post(`/links/${id}/click`, payload).then(res => res.data);
  },
};
