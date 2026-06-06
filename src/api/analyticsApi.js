import apiClient from './client';

export default {
  getClickSummary() {
    return apiClient.get('/analytics/links').then(res => res.data);
  },
};
