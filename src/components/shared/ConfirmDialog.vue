<script setup>
import BaseButton from './BaseButton.vue';

defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: 'Are you sure?',
  },
  message: {
    type: String,
    default: 'This action cannot be undone.',
  },
  confirmText: {
    type: String,
    default: 'Delete',
  },
  cancelText: {
    type: String,
    default: 'Cancel',
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['confirm', 'cancel']);
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
      @click.self="$emit('cancel')"
    >
      <div
        class="glass-panel w-full max-w-md p-6 rounded-2xl animate-scale-up flex flex-col gap-4"
      >
        <div class="flex items-start gap-4">
          <div class="p-3 bg-red-950/20 text-red-400 rounded-xl border border-red-900/30">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 class="text-lg font-bold text-slate-100">{{ title }}</h3>
            <p class="text-sm text-slate-400 mt-1 leading-relaxed">{{ message }}</p>
          </div>
        </div>

        <div class="flex items-center justify-end gap-3 mt-2">
          <BaseButton
            variant="ghost"
            :disabled="loading"
            @click="$emit('cancel')"
          >
            {{ cancelText }}
          </BaseButton>
          <BaseButton
            variant="danger"
            :loading="loading"
            @click="$emit('confirm')"
          >
            {{ confirmText }}
          </BaseButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>
