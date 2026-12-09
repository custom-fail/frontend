<template>
  <div class="flex flex-col gap-1">
    <label v-if="label" class="text-xs font-medium text-on-surface-variant">
      {{ label }}
    </label>
    <div
      :class="[
        'flex items-center gap-2 rounded border bg-surface-container-lowest px-3.5 transition-colors',
        error
          ? 'border-error focus-within:ring-1 focus-within:ring-error'
          : 'border-outline focus-within:border-primary focus-within:ring-1 focus-within:ring-primary'
      ]"
    >
      <slot name="leading" />
      <input
        v-model="modelValue"
        :type="type"
        :placeholder="placeholder"
        :min="min"
        :max="max"
        :disabled="disabled"
        class="w-full h-11 bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none"
      />
      <slot name="trailing" />
    </div>
    <p v-if="error || hint" :class="['text-xs px-1', error ? 'text-error' : 'text-on-surface-variant']">
      {{ error || hint }}
    </p>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  type: { type: String, default: 'text' },
  min: { type: [Number, String], default: undefined },
  max: { type: [Number, String], default: undefined },
  disabled: { type: Boolean, default: false },
})

const modelValue = defineModel()
</script>
