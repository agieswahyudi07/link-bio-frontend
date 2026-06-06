<script setup>
defineProps({
  message: {
    type: String,
    required: true,
  },
  dismissible: {
    type: Boolean,
    default: true,
  },
});

defineEmits(['dismiss']);
</script>

<template>
  <div
    class="flex items-start justify-between p-4 bg-red-950/20 border border-red-900/40 rounded-xl text-red-300 text-sm animate-fade-in"
    role="alert"
  >
    <div class="flex items-start gap-3">
      <div class="text-red-400 mt-0.5 shrink-0">
        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <div class="leading-relaxed">
        {{ message }}
      </div>
    </div>
    
    <button
      v-if="dismissible"
      @click="$emit('dismiss')"
      class="text-red-400/60 hover:text-red-300 hover:bg-red-900/20 p-1 rounded-lg shrink-0 transition-colors ml-4 cursor-pointer"
    >
      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  </div>
</template>
