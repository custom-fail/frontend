<template>
  <component
    :is="to ? NuxtLink : 'div'"
    :to="to"
    :class="[
      'rounded-xl transition-shadow duration-200',
      variantClass,
      interactive ? 'm3-state-layer cursor-pointer hover:m3-elevation-2' : '',
      paddingClass
    ]"
  >
    <slot />
  </component>
</template>

<script setup>
import { computed, resolveComponent } from 'vue'

const NuxtLink = resolveComponent('NuxtLink')

const props = defineProps({
  variant: {
    type: String,
    default: 'outlined',
  },
  padding: {
    type: String,
    default: 'md',
  },
  interactive: {
    type: Boolean,
    default: false,
  },
  to: {
    type: [String, Object],
    default: null,
  },
})

const variantClass = computed(() => {
  switch (props.variant) {
    case 'elevated':
      return 'bg-surface-container-low m3-elevation-1'
    case 'filled':
      return 'bg-surface-container-lowest border border-outline-variant'
    case 'tonal':
      return 'bg-primary-container/50 text-on-primary-container'
    default:
      return 'bg-surface-container-lowest border border-outline-variant'
  }
})

const paddingClass = computed(() => {
  switch (props.padding) {
    case 'none': return ''
    case 'sm': return 'p-4'
    case 'lg': return 'p-6'
    default: return 'p-5'
  }
})
</script>
