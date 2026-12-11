<template>
  <div ref="rootEl" class="flex flex-col gap-1 relative">
    <label v-if="label" class="text-xs font-medium text-on-surface-variant">
      {{ label }}
    </label>

    <div
      role="combobox"
      :aria-expanded="isOpen"
      :aria-disabled="disabled"
      tabindex="0"
      @click="toggleOpen"
      @keydown.enter.prevent="toggleOpen"
      @keydown.space.prevent="toggleOpen"
      @keydown.escape="closeMenu"
      :class="[
        'min-h-11 w-full rounded border bg-surface-container-lowest px-3 py-1.5 flex items-center justify-between gap-2 transition-colors select-none',
        disabled
          ? 'opacity-50 pointer-events-none border-outline-variant'
          : isOpen
            ? 'border-primary ring-1 ring-primary cursor-pointer'
            : 'border-outline hover:border-on-surface cursor-pointer'
      ]"
    >
      <div class="flex-1 min-w-0 flex flex-wrap items-center gap-1.5">
        <template v-if="multiple">
          <template v-if="selectedOptions.length > 0">
            <span
              v-for="opt in selectedOptions"
              :key="opt.value"
              class="inline-flex items-center gap-1.5 h-7 pl-2.5 pr-1.5 rounded-lg bg-secondary-container/80 text-on-secondary-container border border-outline-variant/60 text-xs font-medium max-w-full"
            >
              <span
                v-if="showColorDot"
                class="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10"
                :style="{ backgroundColor: opt.color || 'var(--color-outline-variant)' }"
              />
              <M3Icon
                v-else-if="opt.icon"
                :name="opt.icon"
                size="xs"
                class="text-on-secondary-container/75 shrink-0"
              />
              <span v-else-if="opt.prefix" class="text-on-secondary-container/70 font-mono text-[11px] shrink-0">
                {{ opt.prefix }}
              </span>
              <span class="truncate">{{ opt.label }}</span>
              <button
                type="button"
                @click.stop="removeValue(opt.value)"
                class="w-4 h-4 rounded-full inline-flex items-center justify-center text-on-secondary-container/70 hover:text-on-secondary-container hover:bg-black/10 cursor-pointer shrink-0"
                :aria-label="`Remove ${opt.label}`"
              >
                <M3Icon name="close" size="xs" class="!w-3 !h-3" />
              </button>
            </span>
          </template>
          <span v-else class="text-sm text-on-surface-variant/60 py-1">
            {{ placeholder }}
          </span>
        </template>

        <template v-else>
          <div v-if="selectedSingle" class="flex items-center gap-2 min-w-0 py-0.5">
            <span
              v-if="showColorDot"
              class="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10"
              :style="{ backgroundColor: selectedSingle.color || 'var(--color-outline-variant)' }"
            />
            <M3Icon
              v-else-if="selectedSingle.icon"
              :name="selectedSingle.icon"
              size="xs"
              class="text-on-surface-variant shrink-0"
            />
            <span v-else-if="selectedSingle.prefix" class="text-on-surface-variant font-mono text-xs shrink-0">
              {{ selectedSingle.prefix }}
            </span>
            <span class="text-sm text-on-surface truncate">{{ selectedSingle.label }}</span>
            <span v-if="selectedSingle.meta" class="text-xs text-on-surface-variant truncate hidden sm:inline">
              {{ selectedSingle.meta }}
            </span>
          </div>
          <span v-else class="text-sm text-on-surface-variant/60 py-1">
            {{ placeholder }}
          </span>
        </template>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <button
          v-if="clearable && hasSelection"
          type="button"
          @click.stop="clearSelection"
          class="w-7 h-7 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-on-surface/8 cursor-pointer"
          aria-label="Clear selection"
        >
          <M3Icon name="close" size="xs" />
        </button>
        <M3Icon
          name="chevron-right"
          size="sm"
          :class="['text-on-surface-variant transition-transform duration-150', isOpen ? '-rotate-90' : 'rotate-90']"
        />
      </div>
    </div>

    <p v-if="hint" class="text-xs px-1 text-on-surface-variant">
      {{ hint }}
    </p>

    <transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 -translate-y-1 scale-[0.99]"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 -translate-y-1 scale-[0.99]"
    >
      <div
        v-if="isOpen"
        class="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-xl bg-surface-container-lowest border border-outline-variant m3-elevation-2 overflow-hidden"
      >
        <div class="p-2 border-b border-outline-variant bg-surface-container-low">
          <div class="relative flex items-center">
            <M3Icon
              name="search"
              size="sm"
              class="absolute left-3 text-on-surface-variant pointer-events-none"
            />
            <input
              ref="searchInputEl"
              v-model="query"
              type="text"
              :placeholder="searchPlaceholder"
              @keydown.down.prevent="moveHighlight(1)"
              @keydown.up.prevent="moveHighlight(-1)"
              @keydown.enter.prevent="selectHighlighted"
              @keydown.escape.prevent="closeMenu"
              class="w-full h-9 rounded-full bg-surface-container-lowest border border-outline-variant pl-9 pr-8 text-xs text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none"
            />
            <button
              v-if="query"
              type="button"
              @click="query = ''"
              class="absolute right-2.5 text-on-surface-variant hover:text-on-surface cursor-pointer"
              aria-label="Clear search"
            >
              <M3Icon name="close" size="xs" />
            </button>
          </div>
        </div>

        <div class="max-h-60 overflow-y-auto py-1" role="listbox">
          <button
            v-for="(opt, idx) in filteredOptions"
            :key="opt.value"
            type="button"
            role="option"
            :aria-selected="isSelected(opt.value)"
            @mouseenter="highlightedIndex = idx"
            @click="selectOption(opt.value)"
            :class="[
              'm3-state-layer w-full min-h-10 px-3.5 py-2 flex items-center justify-between gap-3 text-left text-sm transition-colors cursor-pointer',
              isSelected(opt.value)
                ? 'bg-secondary-container/75 text-on-secondary-container font-medium'
                : highlightedIndex === idx
                  ? 'bg-surface-container text-on-surface'
                  : 'text-on-surface'
            ]"
          >
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <span
                v-if="showColorDot"
                class="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10"
                :style="{ backgroundColor: opt.color || 'var(--color-outline-variant)' }"
              />
              <M3Icon
                v-else-if="opt.icon"
                :name="opt.icon"
                size="sm"
                class="text-on-surface-variant shrink-0"
              />
              <span v-else-if="opt.prefix" class="text-on-surface-variant font-mono text-xs shrink-0 w-3.5 text-center">
                {{ opt.prefix }}
              </span>
              <span class="truncate">{{ opt.label }}</span>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <span v-if="opt.meta" class="text-[11px] text-on-surface-variant max-w-[140px] truncate">
                {{ opt.meta }}
              </span>
              <M3Icon
                v-if="isSelected(opt.value)"
                name="check"
                size="sm"
                class="text-primary shrink-0"
              />
            </div>
          </button>

          <button
            v-if="canUseRawId"
            type="button"
            @click="selectOption(query.trim())"
            class="m3-state-layer w-full min-h-10 px-3.5 py-2 flex items-center justify-between gap-2 text-left text-xs text-primary hover:bg-surface-container cursor-pointer"
          >
            <span>Use ID <code class="font-mono font-medium">{{ query.trim() }}</code></span>
            <M3Icon name="add" size="xs" />
          </button>

          <div
            v-if="filteredOptions.length === 0 && !canUseRawId"
            class="px-4 py-6 text-center text-xs text-on-surface-variant"
          >
            {{ emptyText }}
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { computed, ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import M3Icon from '~/components/m3/M3Icon.vue'

const props = defineProps({
  modelValue: { type: [String, Array, null], default: null },
  options: { type: Array, default: () => [] },
  multiple: { type: Boolean, default: false },
  label: { type: String, default: '' },
  placeholder: { type: String, default: 'Select...' },
  searchPlaceholder: { type: String, default: 'Search...' },
  hint: { type: String, default: '' },
  emptyText: { type: String, default: 'No matches found.' },
  clearable: { type: Boolean, default: true },
  disabled: { type: Boolean, default: false },
  showColorDot: { type: Boolean, default: false },
  fallbackPrefix: { type: String, default: '#' },
})

const emit = defineEmits(['update:modelValue'])

const rootEl = ref(null)
const searchInputEl = ref(null)
const isOpen = ref(false)
const query = ref('')
const highlightedIndex = ref(0)

const optionMap = computed(() => {
  const map = new Map()
  for (const opt of props.options) {
    map.set(String(opt.value), opt)
  }
  return map
})

const resolveOption = (val) => {
  const id = String(val)
  return (
    optionMap.value.get(id) || {
      value: id,
      label: id,
      icon: props.fallbackPrefix === '#' ? 'tag' : '',
      prefix: props.fallbackPrefix,
      color: null,
      meta: '',
    }
  )
}

const selectedValues = computed(() => {
  if (props.multiple) {
    return Array.isArray(props.modelValue) ? props.modelValue.map(String) : []
  }
  return props.modelValue ? [String(props.modelValue)] : []
})

const selectedOptions = computed(() => selectedValues.value.map(resolveOption))
const selectedSingle = computed(() => (selectedValues.value[0] ? resolveOption(selectedValues.value[0]) : null))
const hasSelection = computed(() => selectedValues.value.length > 0)

const filteredOptions = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.options
  return props.options.filter((opt) => {
    const haystack = `${opt.label} ${opt.meta || ''} ${opt.value}`.toLowerCase()
    return haystack.includes(q)
  })
})

const canUseRawId = computed(() => {
  const trimmed = query.value.trim()
  return /^\d{17,20}$/.test(trimmed) && !optionMap.value.has(trimmed)
})

watch(filteredOptions, () => {
  highlightedIndex.value = 0
})

const isSelected = (val) => selectedValues.value.includes(String(val))

const openMenu = async () => {
  if (props.disabled) return
  isOpen.value = true
  query.value = ''
  highlightedIndex.value = 0
  await nextTick()
  searchInputEl.value?.focus()
}

const closeMenu = () => {
  isOpen.value = false
  query.value = ''
}

const toggleOpen = () => {
  if (isOpen.value) closeMenu()
  else openMenu()
}

const selectOption = (val) => {
  const id = String(val)
  if (props.multiple) {
    const next = isSelected(id)
      ? selectedValues.value.filter((v) => v !== id)
      : [...selectedValues.value, id]
    emit('update:modelValue', next)
  } else {
    emit('update:modelValue', id)
    closeMenu()
  }
}

const removeValue = (val) => {
  const id = String(val)
  if (props.multiple) {
    emit(
      'update:modelValue',
      selectedValues.value.filter((v) => v !== id)
    )
  } else {
    emit('update:modelValue', null)
  }
}

const clearSelection = () => {
  emit('update:modelValue', props.multiple ? [] : null)
}

const moveHighlight = (delta) => {
  const len = filteredOptions.value.length
  if (len === 0) return
  highlightedIndex.value = (highlightedIndex.value + delta + len) % len
}

const selectHighlighted = () => {
  const target = filteredOptions.value[highlightedIndex.value]
  if (target) {
    selectOption(target.value)
  } else if (canUseRawId.value) {
    selectOption(query.value.trim())
  }
}

const handleClickOutside = (e) => {
  if (!isOpen.value) return
  if (rootEl.value && !rootEl.value.contains(e.target)) {
    closeMenu()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
