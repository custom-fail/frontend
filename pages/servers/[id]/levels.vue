<template>
  <div class="space-y-6">
    <M3Card variant="outlined" padding="lg" class="space-y-5">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h2 class="text-lg font-medium text-on-surface">XP &amp; leveling</h2>
          <p class="text-xs text-on-surface-variant mt-0.5">
            Award random XP to active members per message with a configurable cooldown.
          </p>
        </div>
        <M3Switch :modelValue="Boolean(config.levels)" @update:modelValue="toggleLevels" />
      </div>

      <div v-if="config.levels" class="grid sm:grid-cols-3 gap-4 pt-4 border-t border-outline-variant">
        <M3TextField
          v-model.number="config.levels.xp_min"
          type="number"
          min="0"
          max="255"
          label="Min XP per message"
          hint="0 – 255"
        />
        <M3TextField
          v-model.number="config.levels.xp_max"
          type="number"
          min="0"
          max="255"
          label="Max XP per message"
          hint="0 – 255"
        />
        <M3TextField
          v-model.number="config.levels.xp_timeout"
          type="number"
          min="0"
          max="65535"
          label="Cooldown (seconds)"
          hint="Seconds between XP gains"
        />
      </div>
    </M3Card>
  </div>
</template>

<script setup>
import M3Card from '~/components/m3/M3Card.vue'
import M3Switch from '~/components/m3/M3Switch.vue'
import M3TextField from '~/components/m3/M3TextField.vue'
import { useGuildConfig } from '~/composables/confguration'

definePageMeta({
  layout: 'server',
  middleware: 'auth',
})

const { config } = await useGuildConfig()

const toggleLevels = (enabled) => {
  config.value.levels = enabled
    ? { xp_timeout: 60, xp_min: 15, xp_max: 25 }
    : null
}
</script>
