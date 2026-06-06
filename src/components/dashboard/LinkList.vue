<script setup>
import { ref, onMounted, watch } from 'vue';
import { useLinksStore } from '@/stores/links';
import { useNotification } from '@/composables/useNotification';
import { useValidation } from '@/composables/useValidation';
import LinkEditor from './LinkEditor.vue';
import BaseInput from '@/components/shared/BaseInput.vue';
import BaseButton from '@/components/shared/BaseButton.vue';
import EmptyState from '@/components/shared/EmptyState.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';

const linksStore = useLinksStore();
const notification = useNotification();
const { isValidUrl } = useValidation();

const showAddForm = ref(false);
const title = ref('');
const url = ref('');
const formErrors = ref({});
const submitting = ref(false);

const resetAddForm = () => {
  title.value = '';
  url.value = '';
  formErrors.value = {};
  showAddForm.value = false;
};

const validateAddForm = () => {
  const errors = {};
  if (!title.value) {
    errors.title = 'Title is required.';
  }
  if (!url.value) {
    errors.url = 'URL is required.';
  } else if (!isValidUrl(url.value)) {
    errors.url = 'Please enter a valid URL (must begin with http:// or https://).';
  }
  
  formErrors.value = errors;
  return Object.keys(errors).length === 0;
};

const handleAddLink = async () => {
  if (!validateAddForm()) return;
  
  submitting.value = true;
  const payload = {
    title: title.value,
    url: url.value,
  };
  
  try {
    await linksStore.createLink(payload);
    notification.success('Link added successfully!');
    resetAddForm();
  } catch (err) {
    if (err.errors) {
      formErrors.value = Object.keys(err.errors).reduce((acc, key) => {
        acc[key] = err.errors[key][0];
        return acc;
      }, {});
    } else {
      notification.error(err.message || 'Failed to add link.');
    }
  } finally {
    submitting.value = false;
  }
};

const refreshLinks = () => {
  linksStore.fetchLinks();
};

const localLinks = ref([]);
const isDragging = ref(false);
const draggedIndex = ref(null);
const dragOverIndex = ref(null);

// Keep local list in sync with store items
watch(
  () => linksStore.sortedLinks,
  (newVal) => {
    if (!isDragging.value) {
      localLinks.value = [...newVal];
    }
  },
  { immediate: true, deep: true }
);

const onDragStart = (index, event) => {
  isDragging.value = true;
  draggedIndex.value = index;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', index);
};

const onDragOver = (index) => {
  if (draggedIndex.value === index) return;
  dragOverIndex.value = index;
};

const onDragLeave = (index) => {
  if (dragOverIndex.value === index) {
    dragOverIndex.value = null;
  }
};

const onDrop = (index) => {
  if (draggedIndex.value === null || draggedIndex.value === index) return;

  const list = [...localLinks.value];
  const draggedItem = list[draggedIndex.value];

  // Move the dragged item to the drop target index
  list.splice(draggedIndex.value, 1);
  list.splice(index, 0, draggedItem);

  localLinks.value = list;
};

const onDragEnd = async () => {
  isDragging.value = false;
  draggedIndex.value = null;
  dragOverIndex.value = null;

  // Prepare database payload with clean 10-increment positions
  const reorderedPayload = localLinks.value.map((link, idx) => ({
    id: link.id,
    position: (idx + 1) * 10,
  }));

  try {
    await linksStore.reorderLinks(reorderedPayload);
    notification.success('Links reordered successfully!');
  } catch (err) {
    notification.error('Failed to save link order.');
    // Rollback to original order
    localLinks.value = [...linksStore.sortedLinks];
  }
};

onMounted(() => {
  linksStore.fetchLinks();
});
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-bold text-slate-100">Manage Links</h2>
        <p class="text-xs text-slate-400 mt-1">Add, update, or reorder the links displayed on your profile</p>
      </div>

      <BaseButton
        v-if="!showAddForm"
        variant="primary"
        class="!w-auto !px-4 !py-2 text-sm shrink-0"
        @click="showAddForm = true"
      >
        <svg class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Add Link
      </BaseButton>
    </div>

    <!-- Create Link Card Form -->
    <div
      v-if="showAddForm"
      class="glass-panel p-5 rounded-2xl border border-brand-500/20 shadow-brand-500/5 animate-scale-up"
    >
      <h3 class="font-bold text-slate-200 mb-4 text-sm uppercase tracking-wider text-brand-400">New Link Item</h3>
      
      <form @submit.prevent="handleAddLink" class="flex flex-col gap-4">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div class="md:col-span-5">
            <BaseInput
              id="new-title"
              label="Title"
              v-model="title"
              placeholder="Instagram"
              :error="formErrors.title"
              required
            />
          </div>
          <div class="md:col-span-7">
            <BaseInput
              id="new-url"
              label="Destination URL"
              v-model="url"
              placeholder="https://instagram.com/myusername"
              :error="formErrors.url"
              required
            />
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 border-t border-slate-800/40 pt-4">
          <BaseButton
            variant="ghost"
            :disabled="submitting"
            @click="resetAddForm"
          >
            Cancel
          </BaseButton>
          <BaseButton
            type="submit"
            variant="primary"
            :loading="submitting"
            class="!w-auto !px-6"
          >
            Add Link
          </BaseButton>
        </div>
      </form>
    </div>

    <!-- Links Display List -->
    <div v-if="linksStore.loading && linksStore.links.length === 0">
      <LoadingSpinner message="Retrieving your links..." />
    </div>

    <div v-else-if="linksStore.links.length === 0">
      <EmptyState
        title="No links created yet"
        description="Add your first link above to start showcasing your portfolio, socials, or business cards."
        action-text="Add Link Now"
        @action="showAddForm = true"
      >
        <template #icon>
          <svg class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
        </template>
      </EmptyState>
    </div>

    <div v-else class="relative">
      <TransitionGroup name="list" tag="div" class="flex flex-col gap-4">
        <LinkEditor
          v-for="(link, index) in localLinks"
          :key="link.id"
          :link="link"
          :is-dragging="isDragging && draggedIndex === index"
          :is-drag-over="dragOverIndex === index"
          @dragstart="onDragStart(index, $event)"
          @dragover.prevent="onDragOver(index)"
          @dragleave="onDragLeave(index)"
          @drop="onDrop(index)"
          @dragend="onDragEnd"
          @reordered="refreshLinks"
        />
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.list-move {
  transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}
</style>
