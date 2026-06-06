<script setup>
import { ref, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useProfileStore } from '@/stores/profile';
import ProfileForm from '@/components/dashboard/ProfileForm.vue';
import LinkList from '@/components/dashboard/LinkList.vue';
import AnalyticsSummary from '@/components/dashboard/AnalyticsSummary.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import BaseButton from '@/components/shared/BaseButton.vue';

const authStore = useAuthStore();
const profileStore = useProfileStore();

const activeTab = ref('links'); // links, profile, analytics
const initialLoading = ref(true);

const hasProfile = computed(() => !!profileStore.profile);
const publicPageUrl = computed(() => {
  if (!profileStore.profile) return '';
  return `${window.location.origin}/u/${profileStore.profile.username}`;
});

onMounted(async () => {
  try {
    await profileStore.fetchProfile();
  } catch (err) {
    console.error('Failed to load profile:', err);
  } finally {
    initialLoading.value = false;
  }
});

const handleLogout = async () => {
  await authStore.logout();
};
</script>

<template>
  <div v-if="initialLoading" class="min-h-screen flex items-center justify-center">
    <LoadingSpinner message="Setting up your dashboard..." />
  </div>

  <div v-else class="min-h-screen flex flex-col">
    <!-- Header -->
    <header class="glass-panel border-t-0 border-x-0 sticky top-0 z-40">
      <div class="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-black text-white text-sm shadow-md">
            H
          </div>
          <span class="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            HoLink
          </span>
        </div>

        <div class="flex items-center gap-3">
          <a
            v-if="hasProfile"
            :href="publicPageUrl"
            target="_blank"
            class="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-brand-500/10 text-brand-300 border border-brand-500/20 hover:bg-brand-500/20 transition-all duration-200"
          >
            <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            View Public Page
          </a>

          <BaseButton
            variant="ghost"
            class="!text-slate-400 hover:!text-slate-200 !px-3 !py-1.5 text-xs"
            @click="handleLogout"
          >
            Sign Out
          </BaseButton>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 max-w-6xl w-full mx-auto px-4 py-8 flex flex-col gap-8">
      <!-- Welcome Message -->
      <div v-if="authStore.user" class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-6">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-100">Hello, {{ authStore.user.name }}</h1>
          <p class="text-xs text-slate-400 mt-1">Configure your creator identity and track link performace</p>
        </div>
        
        <a
          v-if="hasProfile"
          :href="publicPageUrl"
          target="_blank"
          class="md:hidden flex items-center justify-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl bg-brand-500/10 text-brand-300 border border-brand-500/20"
        >
          View Public Page
        </a>
      </div>

      <!-- No Profile State -->
      <div v-if="!hasProfile" class="max-w-2xl mx-auto w-full animate-fade-in flex flex-col gap-4">
        <div class="glass-card p-6 rounded-2xl border-l-4 border-l-brand-500 bg-brand-500/5">
          <h3 class="font-bold text-slate-200 text-sm">Create your profile to start</h3>
          <p class="text-xs text-slate-400 mt-1 leading-relaxed">
            You must configure a profile and claim a username before you can begin adding and reordering links on your public landing page.
          </p>
        </div>
        <ProfileForm />
      </div>

      <!-- Main Dashboard Workspace -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start animate-fade-in">
        <!-- Sidebar Navigation Tabs -->
        <nav class="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 border-b lg:border-b-0 border-slate-950">
          <button
            @click="activeTab = 'links'"
            class="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer"
            :class="[
              activeTab === 'links'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/15'
                : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
            ]"
          >
            <svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            Links
          </button>
          
          <button
            @click="activeTab = 'profile'"
            class="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer"
            :class="[
              activeTab === 'profile'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/15'
                : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
            ]"
          >
            <svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Edit Profile
          </button>
          
          <button
            @click="activeTab = 'analytics'"
            class="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer"
            :class="[
              activeTab === 'analytics'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/15'
                : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
            ]"
          >
            <svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Analytics
          </button>
        </nav>

        <!-- Active View Display Area -->
        <div class="lg:col-span-3 flex flex-col gap-6">
          <LinkList v-if="activeTab === 'links'" />
          <ProfileForm v-else-if="activeTab === 'profile'" />
          <AnalyticsSummary v-else-if="activeTab === 'analytics'" />
        </div>
      </div>
    </main>
  </div>
</template>
