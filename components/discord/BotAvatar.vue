<template>
  <div :class="['relative inline-flex shrink-0 select-none', wrapperSizeClass]">
    <div
      :class="[
        'w-full h-full flex items-center justify-center bg-primary-container text-on-primary-container border border-outline-variant/60',
        roundedClass,
        shadow ? 'm3-elevation-2' : ''
      ]"
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        class="w-[62%] h-[62%]"
        aria-label="Custom bot avatar"
      >
        <path
          d="M10 32L36 50L10 68"
          stroke="currentColor"
          stroke-width="11"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M90 32L64 50L90 68"
          stroke="currentColor"
          stroke-width="11"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>

    <span
      v-if="online"
      :class="[
        'absolute bottom-0 right-0 rounded-full bg-discord-green ring-surface',
        dotSizeClass
      ]"
      title="Online"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  size: {
    type: String,
    default: 'md',
  },
  shape: {
    type: String,
    default: 'circle',
  },
  online: {
    type: Boolean,
    default: false,
  },
  shadow: {
    type: Boolean,
    default: false,
  },
})

const wrapperSizeClass = computed(() => {
  switch (props.size) {
    case 'xs': return 'w-6 h-6'
    case 'sm': return 'w-8 h-8'
    case 'lg': return 'w-12 h-12'
    case 'xl': return 'w-20 h-20'
    case 'hero': return 'w-36 h-36 sm:w-44 sm:h-44'
    default: return 'w-10 h-10'
  }
})

const roundedClass = computed(() => {
  if (props.shape === 'rounded') {
    return props.size === 'hero' ? 'rounded-[36px]' : 'rounded-xl'
  }
  return 'rounded-full'
})

const dotSizeClass = computed(() => {
  switch (props.size) {
    case 'hero': return 'w-9 h-9 ring-4 -translate-x-1 -translate-y-1'
    case 'xl': return 'w-5 h-5 ring-3'
    case 'lg': return 'w-3.5 h-3.5 ring-2'
    default: return 'w-3 h-3 ring-2'
  }
})
</script>
