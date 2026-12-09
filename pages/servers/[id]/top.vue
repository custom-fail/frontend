<template>
  <div class="space-y-6">
    <M3Card variant="outlined" padding="lg" class="space-y-5">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h2 class="text-lg font-medium text-on-surface">Top leaderboards</h2>
          <p class="text-xs text-on-surface-variant mt-0.5">
            Track daily and weekly activity rankings and post periodic webhook summaries.
          </p>
        </div>
        <M3Switch :modelValue="Boolean(config.top)" @update:modelValue="toggleTop" />
      </div>

      <div v-if="config.top" class="space-y-4 pt-4 border-t border-outline-variant">
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="rounded-xl bg-surface-container-low p-4 border border-outline-variant flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-on-surface">Daily leaderboard</p>
              <p class="text-xs text-on-surface-variant">Track top active members each day</p>
            </div>
            <M3Switch v-model="config.top.day" />
          </div>

          <div class="rounded-xl bg-surface-container-low p-4 border border-outline-variant flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-on-surface">Weekly leaderboard</p>
              <p class="text-xs text-on-surface-variant">Track top active members each week</p>
            </div>
            <M3Switch v-model="config.top.week" />
          </div>
        </div>

        <M3TextField
          v-model="config.top.webhook_url"
          label="Leaderboard webhook URL"
          placeholder="https://discord.com/api/webhooks/..."
          hint="Optional Discord webhook URL for posting periodic leaderboard recaps."
        />
      </div>
    </M3Card>

    <M3Card v-if="config.top" variant="outlined" padding="lg" class="space-y-4">
      <div>
        <h2 class="text-lg font-medium text-on-surface">Leaderboard slash commands</h2>
        <p class="text-xs text-on-surface-variant mt-0.5">
          Choose which <code class="text-primary">/top</code> subcommands are registered in Discord.
        </p>
      </div>

      <div class="flex flex-col gap-2.5">
        <SlashCommandCard
          v-if="config.top.day"
          name="top day all"
          description="Shows top 3 active users for today."
          v-model="config.enabled_commands.top_day_all"
        />
        <SlashCommandCard
          v-if="config.top.day"
          name="top day me"
          description="Shows your personal position on today's leaderboard."
          v-model="config.enabled_commands.top_day_me"
        />
        <SlashCommandCard
          v-if="config.top.week"
          name="top week all"
          description="Shows top 3 active users for this week."
          v-model="config.enabled_commands.top_week_all"
        />
        <SlashCommandCard
          v-if="config.top.week"
          name="top week me"
          description="Shows your personal position on this week's leaderboard."
          v-model="config.enabled_commands.top_week_me"
        />
      </div>
    </M3Card>
  </div>
</template>

<script setup>
import M3Card from '~/components/m3/M3Card.vue'
import M3Switch from '~/components/m3/M3Switch.vue'
import M3TextField from '~/components/m3/M3TextField.vue'
import SlashCommandCard from '~/components/discord/SlashCommandCard.vue'
import { useGuildConfig } from '~/composables/confguration'

definePageMeta({
  layout: 'server',
  middleware: 'auth',
})

const { config } = await useGuildConfig()

const toggleTop = (enabled) => {
  config.value.top = enabled
    ? { day: true, week: true, webhook_url: '' }
    : null
}
</script>
