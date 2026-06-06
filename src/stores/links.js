import { defineStore } from 'pinia';
import linkApi from '@/api/linkApi';

export const useLinksStore = defineStore('links', {
  state: () => ({
    links: [],
    loading: false,
    error: null,
  }),

  getters: {
    activeLinks: (state) => state.links.filter(l => l.is_active),
    sortedLinks: (state) => [...state.links].sort((a, b) => a.position - b.position),
  },

  actions: {
    async fetchLinks() {
      this.loading = true;
      this.error = null;
      try {
        const data = await linkApi.getLinks();
        this.links = data.data;
      } catch (err) {
        this.error = err;
      } finally {
        this.loading = false;
      }
    },

    async createLink(payload) {
      this.loading = true;
      this.error = null;
      try {
        const data = await linkApi.createLink(payload);
        this.links.push(data.data);
        return data.data;
      } catch (err) {
        this.error = err;
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async updateLink(id, payload) {
      this.loading = true;
      this.error = null;
      try {
        const data = await linkApi.updateLink(id, payload);
        const index = this.links.findIndex(l => l.id === id);
        if (index !== -1) {
          this.links[index] = data.data;
        }
        return data.data;
      } catch (err) {
        this.error = err;
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async deleteLink(id) {
      this.loading = true;
      this.error = null;
      try {
        await linkApi.deleteLink(id);
        this.links = this.links.filter(l => l.id !== id);
      } catch (err) {
        this.error = err;
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async reorderLinks(reorderedList) {
      // Optimistic update of positions in local state
      const backupLinks = [...this.links];
      
      // Update local state positions
      reorderedList.forEach(item => {
        const index = this.links.findIndex(l => l.id === item.id);
        if (index !== -1) {
          this.links[index].position = item.position;
        }
      });

      try {
        await linkApi.reorderLinks({ links: reorderedList });
      } catch (err) {
        // Rollback on failure
        this.links = backupLinks;
        this.error = err;
        throw err;
      }
    },

    clearError() {
      this.error = null;
    }
  },
});
