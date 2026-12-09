<template>
  <slot v-if="config?.moderation" />
  <div v-else class="min-h-[60vh] flex items-center justify-center">
    <M3Card variant="outlined" padding="lg" class="max-w-lg w-full text-center space-y-5">
      <div class="w-12 h-12 rounded-xl bg-primary-container text-on-primary-container mx-auto flex items-center justify-center">
        <M3Icon name="gavel" size="lg" />
      </div>
      <div class="space-y-2">
        <h2 class="text-xl font-medium text-on-surface">Moderation module is not enabled</h2>
        <p class="text-sm text-on-surface-variant leading-relaxed">
          Initialize the moderation module to configure slash commands (<code class="text-primary">/timeout</code>, <code class="text-primary">/ban</code>, <code class="text-primary">/kick</code>, <code class="text-primary">/warn</code>, <code class="text-primary">/clear</code>), context menus, and AutoMod.
        </p>
      </div>

      <div class="flex flex-col sm:flex-row gap-3 justify-center pt-1">
        <M3Button variant="filled" @click="enableRecommended">
          Recommended setup
        </M3Button>
        <M3Button variant="outlined" @click="enableMinimal">
          Start with everything off
        </M3Button>
      </div>
    </M3Card>
  </div>
</template>

<script setup>
import M3Card from '~/components/m3/M3Card.vue'
import M3Button from '~/components/m3/M3Button.vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import { useGuildConfig } from '~/composables/confguration'

const { config } = await useGuildConfig()

const enableRecommended = () => {
  config.value.moderation = {
    dm_case: true,
    automod: null,
    logs_channel: null,
    native_support: false,
    mute_mode: 1,
    mute_role: null,
    context_menu: true,
  }
  config.value.enabled_commands.timeout = true
  config.value.enabled_commands.mute = false
  config.value.enabled_commands.kick = true
  config.value.enabled_commands.warn = true
  config.value.enabled_commands.ban = true
  config.value.enabled_commands.clear = true
}

const enableMinimal = () => {
  config.value.moderation = {
    dm_case: false,
    automod: null,
    logs_channel: null,
    native_support: false,
    mute_mode: 1,
    mute_role: null,
    context_menu: false,
  }
  config.value.enabled_commands.timeout = false
  config.value.enabled_commands.mute = false
  config.value.enabled_commands.kick = false
  config.value.enabled_commands.warn = false
  config.value.enabled_commands.ban = false
  config.value.enabled_commands.clear = false
}
</script>
