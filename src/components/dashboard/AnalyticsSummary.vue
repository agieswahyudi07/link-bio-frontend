<script setup>
import { onMounted } from 'vue';
import { useAnalyticsStore } from '@/stores/analytics';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import EmptyState from '@/components/shared/EmptyState.vue';

const analyticsStore = useAnalyticsStore();

onMounted(() => {
  analyticsStore.fetchSummary();
});
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <h2 class="text-xl font-bold text-slate-100">Analytics Insights</h2>
      <p class="text-xs text-slate-400 mt-1">Track the performance and click metrics of your shared links</p>
    </div>

    <div v-if="analyticsStore.loading && analyticsStore.summary.length === 0">
      <LoadingSpinner message="Calculating analytics metrics..." />
    </div>

    <div v-else-if="analyticsStore.summary.length === 0">
      <EmptyState
        title="No click analytics available"
        description="Analytics data will appear here once visitors start clicking links on your public profile page."
      >
        <template #icon>
          <svg class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </template>
      </EmptyState>
    </div>

    <div v-else class="flex flex-col gap-6 animate-fade-in">
      <!-- High Level Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div class="glass-card p-6 rounded-2xl border-l-4 border-l-brand-500 flex flex-col gap-1">
          <span class="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Link Clicks</span>
          <span class="text-3xl font-extrabold text-slate-100 mt-2">{{ analyticsStore.totalProfileClicks }}</span>
          <span class="text-[10px] text-slate-500 mt-1">Sum of all interactions across active/inactive links</span>
        </div>
        
        <div class="glass-card p-6 rounded-2xl border-l-4 border-l-emerald-500 flex flex-col gap-1">
          <span class="text-xs font-semibold text-slate-400 uppercase tracking-wide">Active Links Count</span>
          <span class="text-3xl font-extrabold text-slate-100 mt-2">
            {{ analyticsStore.summary.filter(l => l.is_active).length }}
          </span>
          <span class="text-[10px] text-slate-500 mt-1">Links currently visible on your public page</span>
        </div>

        <div class="glass-card p-6 rounded-2xl border-l-4 border-l-blue-500 flex flex-col gap-1">
          <span class="text-xs font-semibold text-slate-400 uppercase tracking-wide">Top Performing Link</span>
          <span class="text-lg font-bold text-slate-100 mt-2 truncate">
            {{ [...analyticsStore.summary].sort((a,b) => b.total_clicks - a.total_clicks)[0]?.title || 'None' }}
          </span>
          <span class="text-[10px] text-slate-500 mt-1">
            With {{ [...analyticsStore.summary].sort((a,b) => b.total_clicks - a.total_clicks)[0]?.total_clicks || 0 }} total clicks
          </span>
        </div>
      </div>

      <!-- Links Click Table -->
      <div class="glass-card rounded-2xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-left text-sm text-slate-200">
            <thead class="bg-slate-950/60 border-b border-slate-800 text-xs font-semibold uppercase text-slate-400">
              <tr>
                <th scope="col" class="px-6 py-4">Title</th>
                <th scope="col" class="px-6 py-4">Destination URL</th>
                <th scope="col" class="px-6 py-4 text-center">Status</th>
                <th scope="col" class="px-6 py-4 text-right">Click Count</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              <tr
                v-for="link in analyticsStore.summary"
                :key="link.link_id"
                class="hover:bg-slate-800/10 transition-colors"
              >
                <td class="px-6 py-4 font-semibold text-slate-200 truncate max-w-[150px]">
                  {{ link.title }}
                </td>
                <td class="px-6 py-4 text-xs text-slate-400 truncate max-w-[250px] select-all">
                  {{ link.url }}
                </td>
                <td class="px-6 py-4 text-center">
                  <span
                    class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="[
                      link.is_active
                        ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/30'
                        : 'bg-slate-900 text-slate-500 border border-slate-800'
                    ]"
                  >
                    {{ link.is_active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right font-bold text-slate-100">
                  {{ link.total_clicks }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
