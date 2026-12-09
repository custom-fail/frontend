<template>
  <div class="rounded-xl bg-white border border-outline-variant p-4 text-left font-sans">
    <div v-if="command" class="flex items-center gap-1.5 text-xs text-[#4e5058] mb-2 pl-5 relative">
      <span class="absolute left-4 top-1/2 w-3.5 h-3 border-l-2 border-t-2 border-[#c7c5d0] rounded-tl-md" />
      <span class="ml-3.5 font-medium text-[#060607]">{{ invoker }}</span>
      <span>used</span>
      <span class="font-mono text-primary bg-primary-container/60 px-1.5 py-0.5 rounded">/{{ command }}</span>
    </div>

    <div class="flex items-start gap-3">
      <BotAvatar size="md" />

      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1.5 mb-1.5">
          <span class="font-medium text-sm text-[#1e1c13]">Custom</span>
          <span class="inline-flex items-center gap-0.5 bg-primary-container text-on-primary-container text-[10px] font-medium px-1.5 py-0.5 rounded uppercase tracking-wide">
            <M3Icon name="check" size="xs" class="!w-2.5 !h-2.5" />
            APP
          </span>
          <span class="text-[11px] text-[#5c5848] ml-1">{{ timestamp }}</span>
        </div>

        <p v-if="content" class="text-sm text-[#333027] mb-2">{{ content }}</p>

        <div
          class="rounded-r-lg rounded-l-[3px] bg-[#faf6e6] border border-outline-variant/50 border-l-4 p-3.5 max-w-md"
          :style="{ borderLeftColor: color }"
        >
          <div v-if="authorName" class="flex items-center gap-2 mb-2.5">
            <div class="w-6 h-6 rounded-full bg-surface-container-highest border border-outline-variant/60 text-on-surface-variant text-[10px] font-medium flex items-center justify-center shrink-0">
              {{ authorInitial }}
            </div>
            <span class="text-xs font-semibold text-[#1e1c13] truncate">{{ authorName }}</span>
          </div>

          <div v-if="title" class="font-semibold text-sm text-[#060607] mb-1.5">{{ title }}</div>
          <div
            v-if="description"
            :class="[
              'text-xs text-[#313338] leading-relaxed whitespace-pre-line',
              (lines.length || fields.length || footer) ? 'mb-2.5' : ''
            ]"
            v-html="formattedDescription"
          />

          <div v-if="lines.length" class="space-y-1 text-xs text-[#1e1c13] mb-2.5">
            <div v-for="line in lines" :key="line.label" class="leading-relaxed">
              <span class="font-semibold">{{ line.label }}:</span>
              <span
                v-if="line.mention"
                class="ml-1 inline-flex items-center bg-primary-container/70 text-on-primary-container font-medium px-1.5 py-0.5 rounded"
              >
                {{ line.value }}
              </span>
              <span v-else class="ml-1 text-[#313338]">{{ line.value }}</span>
            </div>
          </div>

          <div v-if="fields.length" class="grid grid-cols-2 gap-2.5 mb-2">
            <div v-for="field in fields" :key="field.name" :class="field.inline === false ? 'col-span-2' : ''">
              <div class="text-[11px] font-medium text-[#4e5058]">{{ field.name }}</div>
              <div class="text-xs text-[#060607] font-mono mt-0.5">{{ field.value }}</div>
            </div>
          </div>

          <div
            v-if="footer"
            :class="[
              'text-[11px] text-[#5c5e66]',
              lines.length ? 'pt-0.5' : 'pt-1.5 border-t border-black/10'
            ]"
          >
            {{ footer }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import BotAvatar from '~/components/discord/BotAvatar.vue'

const props = defineProps({
  command: { type: String, default: '' },
  invoker: { type: String, default: 'Moderator' },
  timestamp: { type: String, default: 'Today at 12:00' },
  content: { type: String, default: '' },
  authorName: { type: String, default: '' },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  color: { type: String, default: '#d4b82c' },
  lines: { type: Array, default: () => [] },
  fields: { type: Array, default: () => [] },
  footer: { type: String, default: '' },
})

const authorInitial = computed(() =>
  props.authorName ? props.authorName.trim()[0]?.toUpperCase() || 'M' : 'M'
)

const formattedDescription = computed(() =>
  props.description
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-[#060607]">$1</strong>')
)
</script>
