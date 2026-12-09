<template>
  <div class="space-y-6">
    <M3Card variant="elevated" padding="lg" class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <h2 class="text-xl font-medium text-on-surface">
            {{ guildInfo?.oauth2?.name || guildInfo?.cached?.name || 'Server Dashboard' }}
          </h2>
          <M3Badge v-if="config?.premium" tone="warning">Premium</M3Badge>
        </div>
        <p class="text-xs font-mono text-on-surface-variant">
          Guild ID: {{ config?.guild_id }}
        </p>
      </div>

      <M3Button :variant="isSynced ? 'outlined' : 'filled'" size="sm" :loading="isSyncing" @click="syncCommands">
        <template #icon><M3Icon :name="isSynced ? 'check' : 'sync'" size="sm" /></template>
        {{ isSynced ? 'Commands synced' : 'Sync slash commands' }}
      </M3Button>
    </M3Card>

    <div class="space-y-3">
      <h3 class="text-xs font-medium uppercase tracking-wider text-on-surface-variant">Moderation</h3>
      <div class="grid md:grid-cols-2 gap-4">
        <M3Card
          v-for="mod in moderationModules"
          :key="mod.to"
          :to="`/servers/${route.params.id}/${mod.to}`"
          variant="outlined"
          padding="lg"
          interactive
          class="flex items-start justify-between gap-4"
        >
          <div class="space-y-1.5">
            <div class="flex items-center gap-2">
              <h4 class="font-medium text-base text-on-surface">{{ mod.name }}</h4>
              <M3Badge :tone="mod.enabled ? 'success' : 'neutral'">
                {{ mod.enabled ? 'Enabled' : 'Off' }}
              </M3Badge>
            </div>
            <p class="text-sm text-on-surface-variant leading-relaxed">
              {{ mod.description }}
            </p>
          </div>
          <M3Icon name="chevron-right" size="md" class="text-on-surface-variant shrink-0 mt-0.5" />
        </M3Card>
      </div>
    </div>

    <div class="space-y-3">
      <h3 class="text-xs font-medium uppercase tracking-wider text-on-surface-variant">Activity</h3>
      <div class="grid md:grid-cols-2 gap-4">
        <M3Card
          v-for="mod in activityModules"
          :key="mod.to"
          :to="`/servers/${route.params.id}/${mod.to}`"
          variant="outlined"
          padding="lg"
          interactive
          class="flex items-start justify-between gap-4"
        >
          <div class="space-y-1.5">
            <div class="flex items-center gap-2">
              <h4 class="font-medium text-base text-on-surface">{{ mod.name }}</h4>
              <M3Badge :tone="mod.enabled ? 'success' : 'neutral'">
                {{ mod.enabled ? 'Enabled' : 'Off' }}
              </M3Badge>
            </div>
            <p class="text-sm text-on-surface-variant leading-relaxed">
              {{ mod.description }}
            </p>
          </div>
          <M3Icon name="chevron-right" size="md" class="text-on-surface-variant shrink-0 mt-0.5" />
        </M3Card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import M3Card from '~/components/m3/M3Card.vue'
import M3Button from '~/components/m3/M3Button.vue'
import M3Badge from '~/components/m3/M3Badge.vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import { useGuildConfig } from '~/composables/confguration'

definePageMeta({
  layout: 'server',
  middleware: 'auth',
})

const route = useRoute()
const { config, guildInfo, isSynced, isSyncing, syncCommands } = await useGuildConfig()

const moderationModules = computed(() => [
  {
    name: 'Moderation',
    to: 'moderation',
    enabled: Boolean(config.value?.moderation),
    description: 'Configure /timeout, /mute, /kick, /ban, /warn, /clear, mute modes, and context menus.',
  },
  {
    name: 'AutoMod',
    to: 'automod',
    enabled: Boolean(config.value?.moderation?.automod),
    description: 'Build message filters, scam link protection, regex checks, and automatic actions.',
  },
  {
    name: 'Cases',
    to: 'cases',
    enabled: Boolean(
      config.value?.enabled_commands?.case_details ||
      config.value?.enabled_commands?.case_list ||
      config.value?.enabled_commands?.case_last
    ),
    description: 'Manage /case slash subcommands for viewing, editing, and removing moderation history.',
  },
])

const activityModules = computed(() => [
  {
    name: 'Levels',
    to: 'levels',
    enabled: Boolean(config.value?.levels),
    description: 'Configure XP per message range and gain cooldowns.',
  },
  {
    name: 'Leaderboards',
    to: 'top',
    enabled: Boolean(config.value?.top),
    description: 'Enable daily and weekly rankings, webhook summaries, and /top commands.',
  },
])
</script>
