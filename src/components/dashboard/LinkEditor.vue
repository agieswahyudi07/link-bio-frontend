<script setup>
import { ref, watch } from 'vue';
import { useLinksStore } from '@/stores/links';
import { useNotification } from '@/composables/useNotification';
import { useValidation } from '@/composables/useValidation';
import BaseInput from '@/components/shared/BaseInput.vue';
import BaseButton from '@/components/shared/BaseButton.vue';
import ConfirmDialog from '@/components/shared/ConfirmDialog.vue';

const props = defineProps({
  link: {
    type: Object,
    required: true,
  },
  isDragging: {
    type: Boolean,
    default: false,
  },
  isDragOver: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['reordered']);

const isDraggable = ref(false);

const linksStore = useLinksStore();
const notification = useNotification();
const { isValidUrl } = useValidation();

const isEditing = ref(false);
const title = ref(props.link.title);
const url = ref(props.link.url);
const isActive = ref(props.link.is_active);

const errors = ref({});
const saving = ref(false);
const deleting = ref(false);
const showDeleteConfirm = ref(false);

// Reset edits on cancel
const cancelEdit = () => {
  title.value = props.link.title;
  url.value = props.link.url;
  errors.value = {};
  isEditing.value = false;
};

// Toggle active status
const toggleActive = async () => {
  try {
    await linksStore.updateLink(props.link.id, {
      is_active: isActive.value,
    });
    notification.success(`Link "${props.link.title}" ${isActive.value ? 'activated' : 'deactivated'}.`);
  } catch (err) {
    isActive.value = props.link.is_active; // rollback
    notification.error('Failed to update link status.');
  }
};

const validateLink = () => {
  const errs = {};
  if (!title.value) {
    errs.title = 'Title is required.';
  } else if (title.value.length > 150) {
    errs.title = 'Title must not exceed 150 characters.';
  }
  
  if (!url.value) {
    errs.url = 'URL is required.';
  } else if (!isValidUrl(url.value)) {
    errs.url = 'Please enter a valid URL (must begin with http:// or https://).';
  }

  errors.value = errs;
  return Object.keys(errs).length === 0;
};

const handleSave = async () => {
  if (!validateLink()) return;

  saving.value = true;
  try {
    await linksStore.updateLink(props.link.id, {
      title: title.value,
      url: url.value,
    });
    
    isEditing.value = false;
    notification.success('Link saved!');
  } catch (err) {
    if (err.errors) {
      errors.value = Object.keys(err.errors).reduce((acc, key) => {
        acc[key] = err.errors[key][0];
        return acc;
      }, {});
    } else {
      notification.error(err.message || 'Failed to update link.');
    }
  } finally {
    saving.value = false;
  }
};

const handleDelete = async () => {
  deleting.value = true;
  try {
    await linksStore.deleteLink(props.link.id);
    notification.success('Link deleted successfully!');
    showDeleteConfirm.value = false;
  } catch (err) {
    notification.error('Failed to delete link.');
  } finally {
    deleting.value = false;
  }
};

// Watch prop changes to sync state (e.g. if updated elsewhere or reordered)
watch(() => props.link, (newVal) => {
  title.value = newVal.title;
  url.value = newVal.url;
  isActive.value = newVal.is_active;
}, { deep: true });
</script>

<template>
  <div
    :draggable="isDraggable"
    class="glass-card p-5 rounded-2xl border transition-all duration-300 flex flex-col gap-4"
    :class="[
      isActive ? 'opacity-100 border-slate-800/40' : 'opacity-60 border-slate-900 bg-slate-950/20',
      isDragging ? 'opacity-40 border-brand-500/50 scale-[0.98] border-dashed bg-slate-950/40' : '',
      isDragOver ? 'border-brand-500/80 ring-2 ring-brand-500/20 bg-slate-900/40 shadow-lg shadow-brand-500/5 scale-[1.01]' : ''
    ]"
  >
    <!-- Display View -->
    <div v-if="!isEditing" class="flex items-center justify-between gap-4">
      <div class="flex-1 min-w-0 flex flex-col gap-1">
        <div class="flex items-center gap-2">
          <!-- Drag Grip Handle -->
          <div
            class="cursor-grab active:cursor-grabbing p-1 text-slate-500 hover:text-slate-300 rounded transition-colors shrink-0"
            @mouseenter="isDraggable = true"
            @mouseleave="isDraggable = false"
            title="Drag to reorder"
          >
            <svg class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 8h16M4 16h16" />
            </svg>
          </div>

          <h4 class="font-bold text-slate-100 truncate">{{ link.title }}</h4>
        </div>
        <p class="text-xs text-slate-500 truncate select-all">{{ link.url }}</p>
      </div>

      <div class="flex items-center gap-4">
        <!-- Toggle Switch -->
        <label class="relative inline-flex items-center cursor-pointer select-none">
          <input
            type="checkbox"
            v-model="isActive"
            @change="toggleActive"
            class="sr-only peer"
          />
          <div class="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-600 peer-checked:after:bg-white peer-checked:after:border-transparent" />
        </label>

        <!-- Actions -->
        <div class="flex items-center gap-1">
          <BaseButton
            variant="ghost"
            class="!p-2 text-slate-400 hover:text-white"
            @click="isEditing = true"
            title="Edit Link"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </BaseButton>

          <BaseButton
            variant="ghost"
            class="!p-2 text-slate-400 hover:text-red-400"
            @click="showDeleteConfirm = true"
            title="Delete Link"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Inline Edit Form -->
    <form v-else @submit.prevent="handleSave" class="flex flex-col gap-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div class="md:col-span-5">
          <BaseInput
            :id="'edit-title-' + link.id"
            label="Title"
            v-model="title"
            placeholder="Instagram"
            :error="errors.title"
            required
          />
        </div>
        <div class="md:col-span-7">
          <BaseInput
            :id="'edit-url-' + link.id"
            label="URL Link"
            v-model="url"
            placeholder="https://instagram.com/handle"
            :error="errors.url"
            required
          />
        </div>
      </div>

      <div class="flex items-center justify-end gap-2">
        <BaseButton
          variant="ghost"
          :disabled="saving"
          @click="cancelEdit"
        >
          Cancel
        </BaseButton>
        <BaseButton
          type="submit"
          variant="secondary"
          :loading="saving"
          class="!px-5 py-2 text-sm"
        >
          Save
        </BaseButton>
      </div>
    </form>

    <!-- Confirm Delete Modal -->
    <ConfirmDialog
      :show="showDeleteConfirm"
      title="Delete Link?"
      message="Are you sure you want to delete this link? Click history metrics will still be preserved."
      :loading="deleting"
      @confirm="handleDelete"
      @cancel="showDeleteConfirm = false"
    />
  </div>
</template>
