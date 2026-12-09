<template>
  <component
    :is="href ? 'a' : to ? NuxtLink : 'button'"
    :to="to"
    :href="href"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener noreferrer' : undefined"
    :disabled="disabled || loading"
    :type="!href && !to ? type : undefined"
    :class="[
      'm3-state-layer inline-flex items-center justify-center gap-2 font-medium tracking-[0.01em] rounded-full transition-all duration-150 select-none',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
      sizeClass,
      variantClass,
      (disabled || loading) ? 'opacity-38 pointer-events-none' : 'cursor-pointer'
    ]"
  >
    <span
      v-if="loading"
      class="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin"
    />
    <slot name="icon" v-else />
    <slot />
  </component>
</template>

<script setup>
import { computed, resolveComponent } from 'vue'

const NuxtLink = resolveComponent('NuxtLink')

const props = defineProps({
  variant: {
    type: String,
    default: 'filled',
  },
  size: {
    type: String,
    default: 'md',
  },
  to: { type: [String, Object], default: null },
  href: { type: String, default: null },
  external: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  type: { type: String, default: 'button' },
})

const sizeClass = computed(() => {
  switch (props.size) {
    case 'sm': return 'h-9 px-4 text-xs'
    case 'lg': return 'h-12 px-7 text-sm'
    default: return 'h-10 px-6 text-sm'
  }
})

const variantClass = computed(() => {
  switch (props.variant) {
    case 'tonal':
      return 'bg-secondary-container text-on-secondary-container'
    case 'outlined':
      return 'border border-outline text-on-surface bg-surface-container-lowest'
    case 'text':
      return 'text-primary bg-transparent !px-3'
    case 'danger':
      return 'bg-error-container text-on-error-container'
    case 'success':
      return 'bg-tertiary-container text-on-tertiary-container'
    default:
      return 'bg-primary-container text-on-primary-container hover:m3-elevation-1'
  }
})
</script>
