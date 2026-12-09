<template>
  <button
    type="button"
    role="switch"
    :aria-checked="!!modelValue"
    :disabled="disabled"
    @click="toggle"
    :class="[
      'relative inline-flex items-center shrink-0 w-[52px] h-[32px] rounded-full transition-colors duration-200 cursor-pointer',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
      modelValue
        ? 'bg-primary-container border-2 border-[#d4b82c]'
        : 'bg-surface-container-highest border-2 border-outline',
      disabled ? 'opacity-38 cursor-not-allowed' : ''
    ]"
  >
    <span
      :class="[
        'inline-flex items-center justify-center rounded-full transition-all duration-200 ease-out',
        modelValue
          ? 'translate-x-[22px] w-6 h-6 bg-on-primary-container text-primary-container'
          : 'translate-x-[4px] w-4 h-4 bg-outline text-surface-container-highest'
      ]"
    >
      <M3Icon v-if="modelValue" name="check" size="xs" />
    </span>
  </button>
</template>

<script setup>
import M3Icon from './M3Icon.vue'

const props = defineProps({
  disabled: { type: Boolean, default: false },
})

const modelValue = defineModel({ type: Boolean, default: false })

const toggle = () => {
  if (props.disabled) return
  modelValue.value = !modelValue.value
}
</script>
