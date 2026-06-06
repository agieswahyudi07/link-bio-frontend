<script setup>
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import linkApi from '@/api/linkApi';

const props = defineProps({
  link: {
    type: Object,
    required: true,
  },
  username: {
    type: String,
    required: true,
  },
});

const route = useRoute();
const redirecting = ref(false);

const handleLinkClick = async () => {
  if (redirecting.value) return;
  
  redirecting.value = true;
  
  // Extract UTM parameters from current page query parameters
  const utmData = {
    utm_source: route.query.utm_source || null,
    utm_medium: route.query.utm_medium || null,
    utm_campaign: route.query.utm_campaign || null,
  };

  try {
    // Call click tracking endpoint to register the click event
    const data = await linkApi.trackClick(props.link.id, utmData);
    
    // Redirect to the URL returned from backend
    if (data.redirect_url) {
      window.location.href = data.redirect_url;
    } else {
      window.location.href = props.link.url;
    }
  } catch (err) {
    console.error('Click tracking failed, redirecting directly:', err);
    // Fallback: redirect directly using standard url so redirection never blocks
    window.location.href = props.link.url;
  }
};
</script>

<template>
  <button
    @click="handleLinkClick"
    :disabled="redirecting"
    class="w-full text-center relative overflow-hidden bg-slate-900/60 hover:bg-slate-900/90 text-slate-100 hover:text-white border border-slate-800/80 hover:border-slate-700/80 px-6 py-4.5 rounded-2xl shadow-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] group cursor-pointer flex items-center justify-between"
  >
    <!-- Invisible spinner overlay when redirecting -->
    <div
      v-if="redirecting"
      class="absolute inset-y-0 left-0 w-1.5 bg-brand-500 transition-all"
    />

    <div class="w-5 h-5 shrink-0 invisible md:visible" /> <!-- spacer to center text on desktop -->
    
    <span class="font-semibold tracking-wide text-sm md:text-base text-center flex-1 truncate px-4">
      {{ link.title }}
    </span>

    <div class="text-slate-500 group-hover:text-slate-300 transition-colors shrink-0">
      <svg
        v-if="redirecting"
        class="animate-spin h-5 w-5 text-brand-500"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
      <svg
        v-else
        class="h-4.5 w-4.5 transform group-hover:translate-x-0.5 transition-transform"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
      </svg>
    </div>
  </button>
</template>
