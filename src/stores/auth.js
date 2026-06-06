import { defineStore } from 'pinia';
import authApi from '@/api/authApi';
import router from '@/router';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('auth_token') || null,
    user: null,
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
  },

  actions: {
    async register(payload) {
      this.loading = true;
      this.error = null;
      try {
        const data = await authApi.register(payload);
        this.token = data.access_token;
        this.user = data.user;
        localStorage.setItem('auth_token', data.access_token);
        router.push({ name: 'dashboard' });
      } catch (err) {
        this.error = err;
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async login(payload) {
      this.loading = true;
      this.error = null;
      try {
        const data = await authApi.login(payload);
        this.token = data.access_token;
        this.user = data.user;
        localStorage.setItem('auth_token', data.access_token);
        router.push({ name: 'dashboard' });
      } catch (err) {
        this.error = err;
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async logout() {
      this.loading = true;
      try {
        await authApi.logout();
      } catch (err) {
        console.error('Logout error on server:', err);
      } finally {
        this.token = null;
        this.user = null;
        localStorage.removeItem('auth_token');
        router.push({ name: 'login' });
        this.loading = false;
      }
    },

    async fetchUser() {
      if (!this.token) return;
      this.loading = true;
      try {
        const data = await authApi.me();
        this.user = data.user;
      } catch (err) {
        // If fetchUser fails due to token invalidation, Axios interceptor handles logout
        throw err;
      } finally {
        this.loading = false;
      }
    },

    clearError() {
      this.error = null;
    }
  },
});
