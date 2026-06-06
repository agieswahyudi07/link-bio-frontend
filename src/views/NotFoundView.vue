<template>
  <div class="min-h-screen flex items-center justify-center p-4 text-center select-none">
    <div class="glass-panel w-full max-w-md p-8 rounded-3xl animate-scale-up flex flex-col gap-6 items-center">
      <div class="p-4 bg-slate-900/60 rounded-full border border-slate-800 text-brand-500 shadow-xl shadow-brand-500/5">
        <svg class="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>

      <div class="flex flex-col gap-2">
        <h1 class="text-4xl font-black text-white">Page Not Found</h1>
        <p class="text-slate-400 text-sm leading-relaxed mt-1">
          The creator profile you are looking for does not exist or may have been deleted.
        </p>
      </div>

      <div class="flex flex-col gap-3 w-full border-t border-slate-800/80 pt-6">
        <RouterLink to="/" class="premium-btn-primary">
          Back to Dashboard
        </RouterLink>
        <RouterLink to="/login" class="premium-btn-secondary text-xs">
          Sign In to Another Account
        </RouterLink>
      </div>
    </div>
  </div>
</template>
