<template>
  <div class="rounded-xl bg-white border border-outline-variant p-4 text-left font-sans">
    <div v-if="command" class="flex items-center gap-2 text-xs text-[#4e5058] mb-2 pl-2 border-l-2 border-[#c7c5d0]">
      <span class="font-medium text-[#060607]">{{ invoker }}</span>
      <span>used</span>
      <span class="font-mono text-primary bg-primary-container/60 px-1.5 py-0.5 rounded">/{{ command }}</span>
    </div>

    <div class="flex items-start gap-3">
      <BotAvatar size="md" />

      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1.5 mb-1">
          <span class="font-medium text-sm text-[#1e1c13]">Custom</span>
          <span class="inline-flex items-center gap-0.5 bg-primary-container text-on-primary-container text-[10px] font-medium px-1.5 py-0.2 rounded uppercase tracking-wide">
            <M3Icon name="check" size="xs" class="!w-2.5 !h-2.5" />
            APP
          </span>
          <span class="text-[11px] text-[#5c5848] ml-1">Today at 12:00 PM</span>
        </div>

        <p v-if="content" class="text-sm text-[#333027] mb-2">{{ content }}</p>

        <div
          class="rounded-r-lg bg-[#faf6e6] border-l-4 p-3.5 max-w-md"
          :style="{ borderLeftColor: color }"
        >
          <div v-if="title" class="font-medium text-sm text-[#060607] mb-1">{{ title }}</div>
          <p v-if="description" class="text-xs text-[#313338] leading-relaxed mb-2.5">{{ description }}</p>

          <div v-if="fields.length" class="grid grid-cols-2 gap-2.5 mb-2">
            <div v-for="field in fields" :key="field.name" :class="field.inline === false ? 'col-span-2' : ''">
              <div class="text-[11px] font-medium text-[#4e5058]">{{ field.name }}</div>
              <div class="text-xs text-[#060607] font-mono mt-0.5">{{ field.value }}</div>
            </div>
          </div>

          <div v-if="footer" class="text-[11px] text-[#5c5e66] pt-1.5 border-t border-black/10">
            {{ footer }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import M3Icon from '~/components/m3/M3Icon.vue'
import BotAvatar from '~/components/discord/BotAvatar.vue'

defineProps({
  command: { type: String, default: '' },
  invoker: { type: String, default: 'Moderator' },
  content: { type: String, default: '' },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  color: { type: String, default: '#5865f2' },
  fields: { type: Array, default: () => [] },
  footer: { type: String, default: '' },
})
</script>
