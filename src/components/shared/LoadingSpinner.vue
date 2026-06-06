<script setup>
defineProps({
  message: {
    type: String,
    default: 'Loading...',
  },
  overlay: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <div
    class="flex flex-col items-center justify-center gap-3 animate-fade-in"
    :class="[
      overlay ? 'fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm' : 'p-8 w-full'
    ]"
  >
    <div class="relative w-12 h-12">
      <!-- Outer ring -->
      <div class="absolute inset-0 rounded-full border-4 border-slate-800" />
      <!-- Spin spinner -->
      <div class="absolute inset-0 rounded-full border-4 border-t-brand-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
    </div>
    
    <span v-if="message" class="text-sm font-medium text-slate-400 tracking-wide">
      {{ message }}
    </span>
  </div>
</template>
