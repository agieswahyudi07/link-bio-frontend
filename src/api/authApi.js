import apiClient from './client';

export default {
  register(payload) {
    return apiClient.post('/register', payload).then(res => res.data);
  },
  login(payload) {
    return apiClient.post('/login', payload).then(res => res.data);
  },
  logout() {
    return apiClient.post('/logout').then(res => res.data);
  },
  me() {
    return apiClient.get('/me').then(res => res.data);
  },
};
