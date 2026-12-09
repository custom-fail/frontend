<template>
  <ModerationEnabledGate>
    <div class="space-y-6">
      <M3Card variant="outlined" padding="lg" class="space-y-4">
        <div>
          <h2 class="text-lg font-medium text-on-surface">Moderation slash commands</h2>
          <p class="text-xs text-on-surface-variant mt-0.5">
            Choose which commands are registered in your Discord server. Click Sync commands after saving.
          </p>
        </div>

        <div class="flex flex-col gap-2.5">
          <SlashCommandCard
            v-if="[1, 2].includes(config.moderation.mute_mode)"
            name="timeout"
            description="Temporarily times out a member using Discord's native timeout."
            :options="['member', 'duration', 'reason']"
            v-model="config.enabled_commands.timeout"
          />
          <SlashCommandCard
            v-if="[1, 3].includes(config.moderation.mute_mode)"
            name="mute"
            description="Assigns the configured mute role to a member."
            :options="['member', 'duration?', 'reason?']"
            v-model="config.enabled_commands.mute"
          />
          <SlashCommandCard
            name="warn"
            description="Issues an official warning and records a moderation case."
            :options="['member', 'reason?']"
            v-model="config.enabled_commands.warn"
          />
          <SlashCommandCard
            name="kick"
            description="Kicks a member from the server with an optional reason."
            :options="['member', 'reason?']"
            v-model="config.enabled_commands.kick"
          />
          <SlashCommandCard
            name="ban"
            description="Bans a member permanently or for a specified duration."
            :options="['member', 'duration?', 'reason?']"
            v-model="config.enabled_commands.ban"
          />
          <SlashCommandCard
            name="clear"
            description="Bulk deletes up to 600 messages with optional author or content filter."
            :options="['amount', 'author?', 'filter?']"
            v-model="config.enabled_commands.clear"
          />
        </div>
      </M3Card>

      <M3Card variant="outlined" padding="lg" class="space-y-4">
        <div>
          <h2 class="text-lg font-medium text-on-surface">Mute behavior</h2>
          <p class="text-xs text-on-surface-variant mt-0.5">
            Choose whether <code class="text-primary">/timeout</code>, <code class="text-primary">/mute</code> (role-based), or both are available.
          </p>
        </div>

        <M3SegmentedButton v-model="config.moderation.mute_mode" :options="muteModes" />

        <div
          v-if="[1, 3].includes(config.moderation.mute_mode)"
          class="grid sm:grid-cols-2 gap-4 pt-2"
        >
          <M3TextField
            v-model="muteRoleInput"
            label="Mute role ID"
            placeholder="e.g. 988840106938990632"
            hint="Discord Role ID assigned when /mute is used."
          />

          <div v-if="cachedRoles.length > 0" class="flex flex-col gap-1">
            <label class="text-xs font-medium text-on-surface-variant">
              Cached server roles
            </label>
            <select
              v-model="muteRoleInput"
              class="h-11 rounded border border-outline bg-surface-container-lowest px-3.5 text-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="">None</option>
              <option v-for="roleId in cachedRoles" :key="roleId" :value="roleId">
                Role {{ roleId }}
              </option>
            </select>
          </div>
        </div>
      </M3Card>

      <M3Card variant="outlined" padding="lg" class="space-y-4">
        <h2 class="text-lg font-medium text-on-surface">Logging &amp; integrations</h2>

        <M3TextField
          v-model="logsChannelInput"
          label="Moderation logs channel ID"
          placeholder="e.g. 988845764925067424"
          hint="Leave empty to disable moderation log embeds."
        />

        <div class="divide-y divide-outline-variant">
          <div class="py-3.5 flex items-center justify-between gap-4">
            <div>
              <p class="text-sm font-medium text-on-surface">Right-click context menus</p>
              <p class="text-xs text-on-surface-variant">
                Adds Timeout, Mute, Warn, Kick, and Ban to Discord's user context menu.
              </p>
            </div>
            <M3Switch v-model="config.moderation.context_menu" />
          </div>

          <div class="py-3.5 flex items-center justify-between gap-4">
            <div>
              <p class="text-sm font-medium text-on-surface">DM user on case</p>
              <p class="text-xs text-on-surface-variant">
                Sends a Direct Message to punished members with the reason and case details.
              </p>
            </div>
            <M3Switch v-model="config.moderation.dm_case" />
          </div>

          <div class="py-3.5 flex items-center justify-between gap-4">
            <div>
              <p class="text-sm font-medium text-on-surface">Native support</p>
              <p class="text-xs text-on-surface-variant">
                Track native Discord moderation actions in audit logs as bot cases.
              </p>
            </div>
            <M3Switch v-model="config.moderation.native_support" />
          </div>
        </div>
      </M3Card>

      <M3Card variant="tonal" padding="md" class="flex items-start gap-3">
        <M3Icon name="info" size="md" class="text-primary shrink-0 mt-0.5" />
        <p class="text-xs text-on-primary-container leading-relaxed">
          <strong>Discord Command Permissions:</strong> Fine-grained role and channel overrides for slash commands are managed directly in Discord under <em>Server Settings → Integrations → Custom</em>.
        </p>
      </M3Card>
    </div>
  </ModerationEnabledGate>
</template>

<script setup>
import { computed } from 'vue'
import M3Card from '~/components/m3/M3Card.vue'
import M3Badge from '~/components/m3/M3Badge.vue'
import M3Switch from '~/components/m3/M3Switch.vue'
import M3SegmentedButton from '~/components/m3/M3SegmentedButton.vue'
import M3TextField from '~/components/m3/M3TextField.vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import SlashCommandCard from '~/components/discord/SlashCommandCard.vue'
import { useGuildConfig } from '~/composables/confguration'

definePageMeta({
  layout: 'server',
  middleware: 'auth',
})

const { config, guildInfo } = await useGuildConfig()

const muteModes = [
  { label: 'Depends on command', value: 1 },
  { label: 'Timeout only', value: 2 },
  { label: 'Mute role', value: 3 },
]

const cachedRoles = computed(() => guildInfo.value?.cached?.roles || [])

const muteRoleInput = computed({
  get: () => config.value?.moderation?.mute_role || '',
  set: (val) => {
    if (config.value?.moderation) {
      config.value.moderation.mute_role = val?.trim() ? val.trim() : null
    }
  },
})

const logsChannelInput = computed({
  get: () => config.value?.moderation?.logs_channel || '',
  set: (val) => {
    if (config.value?.moderation) {
      config.value.moderation.logs_channel = val?.trim() ? val.trim() : null
    }
  },
})
</script>
