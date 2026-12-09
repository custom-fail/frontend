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
            name="case details"
            description="Shows detailed information about a specific case number."
            :options="['number']"
            v-model="config.enabled_commands.case_details"
          />
          <SlashCommandCard
            name="case edit"
            description="Updates the reason of an existing moderation case."
            :options="['number', 'reason']"
            v-model="config.enabled_commands.case_edit"
          />
          <SlashCommandCard
            name="case last"
            description="Displays the most recent punishment a member has received."
            :options="['member']"
            v-model="config.enabled_commands.case_last"
          />
          <SlashCommandCard
            name="case list"
            description="Lists paginated punishment history for a member, filterable by type."
            :options="['member', 'page?', 'type?']"
            v-model="config.enabled_commands.case_list"
          />
          <SlashCommandCard
            name="case remove"
            description="Deletes a case from a member's moderation history."
            :options="['number']"
            v-model="config.enabled_commands.case_remove"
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

definePageMeta({
  layout: 'server',
  middleware: 'auth',
})

const { config } = await useGuildConfig()
</script>
