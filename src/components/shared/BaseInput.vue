<script setup>
defineProps({
  modelValue: {
    type: [String, Number],
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    default: 'text',
  },
  placeholder: {
    type: String,
    default: '',
  },
  id: {
    type: String,
    required: true,
  },
  error: {
    type: String,
    default: '',
  },
  required: {
    type: Boolean,
    default: false,
  },
  rows: {
    type: Number,
    default: 3,
  },
});

defineEmits(['update:modelValue']);
</script>

<template>
  <div class="flex flex-col gap-1.5 w-full">
    <label
      v-if="label"
      :for="id"
      class="text-xs font-semibold text-slate-400 tracking-wide uppercase"
    >
      {{ label }}
      <span v-if="required" class="text-brand-500">*</span>
    </label>
    
    <textarea
      v-if="type === 'textarea'"
      :id="id"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      :placeholder="placeholder"
      :rows="rows"
      :required="required"
      class="glass-input resize-none w-full"
      :class="{ 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20': error }"
    />
    
    <input
      v-else
      :id="id"
      :type="type"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      :placeholder="placeholder"
      :required="required"
      class="glass-input w-full"
      :class="{ 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20': error }"
    />
    
    <span
      v-if="error"
      class="text-xs font-medium text-red-400 mt-1 block animate-fade-in"
    >
      {{ error }}
    </span>
  </div>
</template>
