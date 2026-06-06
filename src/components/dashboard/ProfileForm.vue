<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useProfileStore } from '@/stores/profile';
import { useNotification } from '@/composables/useNotification';
import { useValidation } from '@/composables/useValidation';
import BaseInput from '@/components/shared/BaseInput.vue';
import BaseButton from '@/components/shared/BaseButton.vue';
import ErrorAlert from '@/components/shared/ErrorAlert.vue';

const profileStore = useProfileStore();
const notification = useNotification();
const { isValidUsername, isValidUrl } = useValidation();

const username = ref('');
const displayName = ref('');
const bio = ref('');
const avatarUrl = ref('');
const formErrors = ref({});
const saveError = ref('');

// Computed helper to determine if profile exists
const hasProfile = computed(() => !!profileStore.profile);

// Populate fields when store profile loads
const syncFormWithStore = () => {
  if (profileStore.profile) {
    username.value = profileStore.profile.username || '';
    displayName.value = profileStore.profile.display_name || '';
    bio.value = profileStore.profile.bio || '';
    avatarUrl.value = profileStore.profile.avatar_url || '';
  }
};

onMounted(() => {
  syncFormWithStore();
});

watch(() => profileStore.profile, () => {
  syncFormWithStore();
});

const validateForm = () => {
  const errors = {};
  
  if (!username.value) {
    errors.username = 'Username is required.';
  } else if (!isValidUsername(username.value)) {
    errors.username = 'Username must be 3-30 chars, lowercase, alphanumeric, hyphens, and underscores only.';
  }
  
  if (!displayName.value) {
    errors.displayName = 'Display name is required.';
  } else if (displayName.value.length > 100) {
    errors.displayName = 'Display name must not exceed 100 characters.';
  }
  
  if (bio.value && bio.value.length > 500) {
    errors.bio = 'Bio must not exceed 500 characters.';
  }
  
  if (avatarUrl.value && !isValidUrl(avatarUrl.value)) {
    errors.avatarUrl = 'Please enter a valid URL (must begin with http:// or https://).';
  }
  
  formErrors.value = errors;
  return Object.keys(errors).length === 0;
};

const handleSaveProfile = async () => {
  if (!validateForm()) return;
  
  saveError.value = '';
  const payload = {
    username: username.value,
    display_name: displayName.value,
    bio: bio.value,
    avatar_url: avatarUrl.value || null,
  };
  
  try {
    if (hasProfile.value) {
      await profileStore.updateProfile(payload);
      notification.success('Profile updated successfully!');
    } else {
      await profileStore.createProfile(payload);
      notification.success('Creator profile created! You can now add links.');
    }
  } catch (err) {
    if (err.errors) {
      formErrors.value = Object.keys(err.errors).reduce((acc, key) => {
        // Map backend keys to frontend keys
        const feKey = key === 'display_name' ? 'displayName' : (key === 'avatar_url' ? 'avatarUrl' : key);
        acc[feKey] = err.errors[key][0];
        return acc;
      }, {});
    } else {
      saveError.value = err.message || 'Failed to save profile.';
    }
  }
};
</script>

<template>
  <div class="glass-card p-6 rounded-2xl flex flex-col gap-6">
    <div>
      <h2 class="text-xl font-bold text-slate-100">Profile Information</h2>
      <p class="text-xs text-slate-400 mt-1">Configure your public creator profile and page identity</p>
    </div>

    <ErrorAlert
      v-if="saveError"
      :message="saveError"
      @dismiss="saveError = ''"
    />

    <form @submit.prevent="handleSaveProfile" class="flex flex-col gap-5">
      <!-- Avatar Preview & Input -->
      <div class="flex items-center gap-4 border-b border-slate-800/60 pb-5">
        <div class="relative w-16 h-16 rounded-full overflow-hidden bg-slate-800 border border-slate-700 shrink-0 flex items-center justify-center">
          <img
            v-if="avatarUrl && isValidUrl(avatarUrl)"
            :src="avatarUrl"
            alt="Avatar Preview"
            class="w-full h-full object-cover"
          />
          <svg v-else class="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        
        <BaseInput
          id="avatarUrl"
          label="Avatar URL"
          v-model="avatarUrl"
          placeholder="https://example.com/avatar.jpg"
          :error="formErrors.avatarUrl"
        />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <!-- Username -->
        <div class="flex flex-col gap-1 w-full">
          <BaseInput
            id="username"
            label="Username (Page URL)"
            v-model="username"
            placeholder="username"
            :error="formErrors.username"
            required
          />
          <span v-if="username && isValidUsername(username)" class="text-[10px] text-slate-500 pl-1 mt-0.5">
            Your page will be: <strong>/u/{{ username.toLowerCase() }}</strong>
          </span>
        </div>

        <!-- Display Name -->
        <BaseInput
          id="displayName"
          label="Display Name"
          v-model="displayName"
          placeholder="Kevin Kennedy Kie"
          :error="formErrors.displayName"
          required
        />
      </div>

      <!-- Bio -->
      <BaseInput
        id="bio"
        label="Bio Description"
        type="textarea"
        v-model="bio"
        placeholder="Write a short description about yourself..."
        :error="formErrors.bio"
        :rows="3"
      />

      <div class="flex justify-end mt-2">
        <BaseButton
          type="submit"
          variant="primary"
          :loading="profileStore.loading"
          class="w-auto md:px-8"
        >
          {{ hasProfile ? 'Save Changes' : 'Create Profile' }}
        </BaseButton>
      </div>
    </form>
  </div>
</template>
