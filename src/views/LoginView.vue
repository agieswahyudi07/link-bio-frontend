<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useNotification } from '@/composables/useNotification';
import BaseInput from '@/components/shared/BaseInput.vue';
import BaseButton from '@/components/shared/BaseButton.vue';
import ErrorAlert from '@/components/shared/ErrorAlert.vue';

const authStore = useAuthStore();
const notification = useNotification();

const email = ref('');
const password = ref('');
const formErrors = ref({});
const serverError = ref('');

const validateForm = () => {
  const errors = {};
  if (!email.value) {
    errors.email = 'Email address is required.';
  } else if (!/\S+@\S+\.\S+/.test(email.value)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!password.value) {
    errors.password = 'Password is required.';
  }
  formErrors.value = errors;
  return Object.keys(errors).length === 0;
};

const handleLogin = async () => {
  if (!validateForm()) return;
  
  serverError.value = '';
  try {
    await authStore.login({
      email: email.value,
      password: password.value,
    });
    notification.success('Logged in successfully!');
  } catch (err) {
    if (err.errors) {
      // Map validation errors from server
      formErrors.value = Object.keys(err.errors).reduce((acc, key) => {
        acc[key] = err.errors[key][0];
        return acc;
      }, {});
    } else {
      serverError.value = err.message || 'Failed to authenticate.';
    }
  }
};
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <div class="glass-panel w-full max-w-md p-8 rounded-3xl animate-slide-up flex flex-col gap-6">
      <div class="text-center flex flex-col gap-2">
        <h1 class="text-3xl font-extrabold premium-heading">Welcome Back</h1>
        <p class="text-slate-400 text-sm">Sign in to manage your creator profile and links</p>
      </div>

      <ErrorAlert
        v-if="serverError"
        :message="serverError"
        @dismiss="serverError = ''"
      />

      <form @submit.prevent="handleLogin" class="flex flex-col gap-5">
        <BaseInput
          id="email"
          label="Email Address"
          type="email"
          v-model="email"
          placeholder="you@example.com"
          :error="formErrors.email"
          required
        />

        <BaseInput
          id="password"
          label="Password"
          type="password"
          v-model="password"
          placeholder="••••••••"
          :error="formErrors.password"
          required
        />

        <BaseButton
          type="submit"
          variant="primary"
          :loading="authStore.loading"
          class="mt-2"
        >
          Sign In
        </BaseButton>
      </form>

      <div class="text-center text-sm text-slate-400 border-t border-slate-800/80 pt-6">
        Don't have an account?
        <RouterLink
          to="/register"
          class="text-brand-400 hover:text-brand-300 font-semibold transition-colors ml-1"
        >
          Sign up now
        </RouterLink>
      </div>
    </div>
  </div>
</template>
