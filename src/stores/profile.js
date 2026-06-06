import { defineStore } from 'pinia';
import profileApi from '@/api/profileApi';
import { useAuthStore } from './auth';

export const useProfileStore = defineStore('profile', {
  state: () => ({
    profile: null,
    loading: false,
    error: null,
  }),

  actions: {
    async fetchProfile() {
      const authStore = useAuthStore();
      this.loading = true;
      this.error = null;
      try {
        await authStore.fetchUser();
        if (authStore.user && authStore.user.profile) {
          this.profile = authStore.user.profile;
        } else {
          this.profile = null;
        }
      } catch (err) {
        this.error = err;
      } finally {
        this.loading = false;
      }
    },

    async createProfile(payload) {
      this.loading = true;
      this.error = null;
      try {
        const data = await profileApi.createProfile(payload);
        this.profile = data.data;
        
        // Sync with auth store user object
        const authStore = useAuthStore();
        if (authStore.user) {
          authStore.user.profile = this.profile;
        }
        return this.profile;
      } catch (err) {
        this.error = err;
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async updateProfile(payload) {
      if (!this.profile) return;
      this.loading = true;
      this.error = null;
      try {
        const data = await profileApi.updateProfile(this.profile.id, payload);
        this.profile = data.data;

        // Sync with auth store
        const authStore = useAuthStore();
        if (authStore.user) {
          authStore.user.profile = this.profile;
        }
        return this.profile;
      } catch (err) {
        this.error = err;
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
