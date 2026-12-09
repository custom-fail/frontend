<template>
  <ModerationEnabledGate>
    <div class="space-y-6">
      <M3Card variant="outlined" padding="lg" class="space-y-4">
        <div>
          <h2 class="text-lg font-medium text-on-surface">Case management commands</h2>
          <p class="text-xs text-on-surface-variant mt-0.5">
            Subcommands grouped under <code class="text-primary">/case</code> for inspecting and editing moderation history.
          </p>
        </div>

        <div class="flex flex-col gap-2.5">
          <SlashCommandCard
            v-for="cmd in caseCommands"
            :key="cmd.key"
            :name="cmd.name"
            :description="cmd.description"
            :options="formatCommandOptions(cmd.args)"
            v-model="config.enabled_commands[cmd.key]"
          />
        </div>
      </M3Card>
    </div>
  </ModerationEnabledGate>
</template>

<script setup>
import M3Card from '~/components/m3/M3Card.vue'
import SlashCommandCard from '~/components/discord/SlashCommandCard.vue'
import { useGuildConfig } from '~/composables/confguration'
import { getSlashCommandsByModule, formatCommandOptions } from '~/composables/commands'

definePageMeta({
  layout: 'server',
  middleware: 'auth',
})

const { config } = await useGuildConfig()
const caseCommands = getSlashCommandsByModule('Cases')
</script>
