<template>
  <div
    class="inline-flex flex-wrap rounded-full border border-outline overflow-hidden divide-x divide-outline bg-surface-container-lowest"
    role="radiogroup"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="radio"
      :aria-checked="modelValue === option.value"
      @click="modelValue = option.value"
      :class="[
        'm3-state-layer inline-flex items-center justify-center gap-1.5 h-10 px-5 text-sm font-medium transition-colors duration-150 cursor-pointer',
        modelValue === option.value
          ? 'bg-secondary-container text-on-secondary-container'
          : 'text-on-surface'
      ]"
    >
      <M3Icon v-if="modelValue === option.value" name="check" size="sm" />
      <span>{{ option.label }}</span>
    </button>
  </div>
</template>

<script setup>
import M3Icon from './M3Icon.vue'

defineProps({
  options: {
    type: Array,
    required: true,
  },
})

const modelValue = defineModel()
</script>
