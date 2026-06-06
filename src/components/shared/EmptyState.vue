<script setup>
import BaseButton from './BaseButton.vue';

defineProps({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  actionText: {
    type: String,
    default: '',
  },
});

defineEmits(['action']);
</script>

<template>
  <div
    class="flex flex-col items-center justify-center p-8 text-center glass-card rounded-2xl animate-fade-in border-dashed border-2 border-slate-800/80"
  >
    <div class="p-4 bg-slate-800/30 text-brand-400 rounded-full border border-slate-700/30 mb-4">
      <slot name="icon">
        <svg class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </slot>
    </div>
    
    <h3 class="text-lg font-bold text-slate-200">{{ title }}</h3>
    <p v-if="description" class="text-sm text-slate-400 mt-2 max-w-sm leading-relaxed">
      {{ description }}
    </p>
    
    <div v-if="actionText" class="mt-6">
      <BaseButton variant="secondary" @click="$emit('action')">
        {{ actionText }}
      </BaseButton>
    </div>
  </div>
</template>
