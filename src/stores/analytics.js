import { defineStore } from 'pinia';
import analyticsApi from '@/api/analyticsApi';

export const useAnalyticsStore = defineStore('analytics', {
  state: () => ({
    summary: [],
    totalProfileClicks: 0,
    loading: false,
    error: null,
  }),

  actions: {
    async fetchSummary() {
      this.loading = true;
      this.error = null;
      try {
        const data = await analyticsApi.getClickSummary();
        this.summary = data.data;
        this.totalProfileClicks = data.meta ? data.meta.total_profile_clicks : 0;
      } catch (err) {
        this.error = err;
      } finally {
        this.loading = false;
      }
    },
  },
});
