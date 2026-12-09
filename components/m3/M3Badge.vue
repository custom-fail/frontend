<template>
  <span
    :class="[
      'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-medium',
      toneClass
    ]"
  >
    <span v-if="dot" :class="['w-1.5 h-1.5 rounded-full', dotClass]" />
    <slot />
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  tone: {
    type: String,
    default: 'neutral',
  },
  dot: {
    type: Boolean,
    default: false,
  },
})

const toneClass = computed(() => {
  switch (props.tone) {
    case 'primary':
      return 'bg-primary-container text-on-primary-container'
    case 'success':
      return 'bg-tertiary-container text-on-tertiary-container'
    case 'warning':
      return 'bg-warning-container text-on-warning-container'
    case 'error':
      return 'bg-error-container text-on-error-container'
    default:
      return 'bg-surface-container-high text-on-surface-variant'
  }
})

const dotClass = computed(() => {
  switch (props.tone) {
    case 'primary': return 'bg-primary'
    case 'success': return 'bg-tertiary'
    case 'warning': return 'bg-warning'
    case 'error': return 'bg-error'
    default: return 'bg-outline'
  }
})
</script>
