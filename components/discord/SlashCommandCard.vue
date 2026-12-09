<template>
  <div
    :class="[
      'flex items-center justify-between gap-4 rounded-xl p-4 border transition-colors duration-150',
      modelValue
        ? 'bg-surface-container-lowest border-outline-variant'
        : 'bg-surface-container-low/70 border-outline-variant/60 opacity-75'
    ]"
  >
    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="inline-flex items-center font-mono text-sm font-medium text-on-primary-container bg-primary-container/60 px-2.5 py-0.5 rounded-md">
          /{{ name }}
        </span>
        <span
          v-for="opt in options"
          :key="opt"
          class="font-mono text-xs text-on-surface-variant bg-surface-container px-2 py-0.5 rounded border border-outline-variant/60"
        >
          {{ opt }}
        </span>
      </div>
      <p class="mt-1.5 text-xs text-on-surface-variant leading-relaxed">
        {{ description }}
      </p>
    </div>

    <M3Switch v-model="modelValue" />
  </div>
</template>

<script setup>
import M3Switch from '~/components/m3/M3Switch.vue'

defineProps({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  options: { type: Array, default: () => [] },
  permission: { type: String, default: '' },
})

const modelValue = defineModel({ type: Boolean, default: false })
</script>
