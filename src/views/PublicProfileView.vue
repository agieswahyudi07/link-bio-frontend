<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import profileApi from '@/api/profileApi';
import PublicLinkCard from '@/components/public/PublicLinkCard.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';

const route = useRoute();
const router = useRouter();

const username = route.params.username;
const profile = ref(null);
const loading = ref(true);
const error = ref(null);

onMounted(async () => {
  try {
    const data = await profileApi.getPublicProfile(username);
    profile.value = data.data;
    
    // Set dynamic page metadata
    document.title = `${profile.value.display_name} (@${profile.value.username}) | HoLink`;
    
    // Set open graph metadata dynamically
    let metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', profile.value.bio || `Check out ${profile.value.display_name}'s links on HoLink.`);
    }
  } catch (err) {
    console.error('Public profile fetch error:', err);
    error.value = err;
    if (err.status === 404) {
      router.replace({ name: 'not-found' });
    }
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="min-h-screen flex items-center justify-center py-12 px-4 select-none">
    <div v-if="loading" class="w-full max-w-lg">
      <LoadingSpinner message="Entering workspace..." />
    </div>

    <div
      v-else-if="profile"
      class="w-full max-w-lg flex flex-col items-center gap-8 animate-fade-in"
    >
      <!-- Profile Header -->
      <div class="flex flex-col items-center text-center gap-4 w-full">
        <!-- Avatar -->
        <div class="w-24 h-24 rounded-full overflow-hidden border-2 border-brand-500 bg-slate-900 shadow-xl shadow-brand-500/10 scale-95 hover:scale-100 transition-transform duration-300">
          <img
            v-if="profile.avatar_url"
            :src="profile.avatar_url"
            alt="Avatar"
            class="w-full h-full object-cover"
          />
          <div v-else class="w-full h-full flex items-center justify-center bg-slate-800 text-slate-500 font-extrabold text-2xl">
            {{ profile.display_name[0]?.toUpperCase() }}
          </div>
        </div>

        <!-- Details -->
        <div class="flex flex-col gap-1 w-full">
          <h1 class="text-2xl font-black tracking-tight text-white">
            {{ profile.display_name }}
          </h1>
          <span class="text-xs font-semibold text-brand-400 tracking-wide">
            @{{ profile.username }}
          </span>
          <p v-if="profile.bio" class="text-sm text-slate-400 mt-3 max-w-sm mx-auto leading-relaxed whitespace-pre-line">
            {{ profile.bio }}
          </p>
        </div>
      </div>

      <!-- Links List Section -->
      <div class="w-full flex flex-col gap-3.5">
        <div v-if="profile.links && profile.links.length === 0" class="text-center py-8">
          <div class="p-3 bg-slate-900/60 rounded-xl inline-flex text-slate-600 border border-slate-800/40 mb-3">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </div>
          <p class="text-sm font-medium text-slate-500">No active links listed yet</p>
        </div>

        <template v-else>
          <PublicLinkCard
            v-for="link in profile.links"
            :key="link.id"
            :link="link"
            :username="profile.username"
          />
        </template>
      </div>

      <!-- Footer Branding -->
      <footer class="mt-8 text-center flex flex-col items-center gap-1">
        <RouterLink
          to="/"
          class="flex items-center gap-2 text-slate-500 hover:text-slate-300 transition-colors text-xs font-medium"
        >
          <div class="w-5 h-5 rounded-md bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-[10px] text-brand-500 shadow-sm">
            H
          </div>
          Create your own HoLink page
        </RouterLink>
      </footer>
    </div>
    
    <div v-else-if="error" class="w-full max-w-md text-center flex flex-col gap-4">
      <h2 class="text-xl font-bold text-red-400">Failed to load profile</h2>
      <p class="text-sm text-slate-400">Could not retrieve information for this username.</p>
      <RouterLink to="/" class="premium-btn-secondary w-auto mx-auto mt-2 text-xs">
        Return to Home
      </RouterLink>
    </div>
  </div>
</template>
