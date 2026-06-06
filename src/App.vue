<script setup>
import { useNotification } from '@/composables/useNotification';

const { notifications, remove } = useNotification();
</script>

<template>
  <div class="min-h-screen text-slate-100 flex flex-col">
    <!-- Main Route View with Transition -->
    <RouterView v-slot="{ Component }">
      <Transition name="fade" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>

    <!-- Toast Notifications Container -->
    <Teleport to="body">
      <div class="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        <TransitionGroup name="slide-left">
          <div
            v-for="toast in notifications"
            :key="toast.id"
            class="pointer-events-auto p-4 rounded-xl flex items-start justify-between shadow-2xl backdrop-blur-md border animate-scale-up"
            :class="[
              toast.type === 'success' ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-200' : '',
              toast.type === 'error' ? 'bg-red-950/80 border-red-500/30 text-red-200' : '',
              toast.type === 'info' ? 'bg-slate-900/80 border-slate-700/30 text-slate-200' : '',
            ]"
          >
            <div class="flex items-start gap-3">
              <!-- Success Icon -->
              <svg v-if="toast.type === 'success'" class="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <!-- Error Icon -->
              <svg v-else-if="toast.type === 'error'" class="h-5 w-5 text-red-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <!-- Info Icon -->
              <svg v-else class="h-5 w-5 text-brand-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              
              <p class="text-xs font-semibold leading-relaxed">{{ toast.message }}</p>
            </div>
            
            <button
              @click="remove(toast.id)"
              class="text-current opacity-60 hover:opacity-100 p-0.5 rounded ml-4 cursor-pointer"
            >
              <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </TransitionGroup>
      </div>
    </Teleport>
  </div>
</template>

<style>
/* View transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease-in-out;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Toast transitions */
.slide-left-enter-active,
.slide-left-leave-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-left-enter-from {
  transform: translateX(50px);
  opacity: 0;
}

.slide-left-leave-to {
  transform: translateX(100px);
  opacity: 0;
}
</style>
