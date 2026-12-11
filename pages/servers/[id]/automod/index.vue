<template>
  <ModerationEnabledGate>
    <div class="space-y-6">
      <M3Card variant="outlined" padding="lg" class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 class="text-lg font-medium text-on-surface">Auto Moderation</h2>
          <p class="text-xs text-on-surface-variant mt-0.5">
            Automatically filter scam links, caps spam, invites, and custom regex patterns.
          </p>
        </div>
        <M3Switch :modelValue="Boolean(config.moderation.automod)" @update:modelValue="toggleAutomod" />
      </M3Card>

      <template v-if="config.moderation.automod">
        <M3Card variant="outlined" padding="lg" class="space-y-4">
          <h3 class="text-base font-medium text-on-surface">General settings</h3>
          <div class="max-w-md">
            <M3SearchableSelect
              v-model="automodLogsChannel"
              :options="channelOptions"
              label="AutoMod logs channel"
              placeholder="Select a channel..."
              search-placeholder="Search channels or enter ID..."
              hint="Channel where AutoMod alerts and deleted message logs are sent."
              empty-text="No matching channels."
              fallback-prefix="#"
            />
          </div>

          <div class="pt-4 border-t border-outline-variant space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p class="text-sm font-medium text-on-surface">Global ignore rules</p>
                <p class="text-xs text-on-surface-variant">
                  Configure channels, roles, or users bypassed by all AutoMod rules.
                </p>
              </div>
              <M3Switch
                :modelValue="Boolean(config.moderation.automod.ignore)"
                @update:modelValue="toggleGlobalIgnore"
              />
            </div>

            <div v-if="config.moderation.automod.ignore" class="space-y-4">
              <div class="space-y-1.5">
                <label class="text-xs font-medium text-on-surface-variant">
                  Channel mode
                </label>
                <div>
                  <M3SegmentedButton
                    v-model="config.moderation.automod.ignore.channels_ignore_mode"
                    :options="[
                      { label: 'Blacklist (ignore listed)', value: 2 },
                      { label: 'Whitelist (only check listed)', value: 1 },
                    ]"
                  />
                </div>
              </div>

              <div class="grid sm:grid-cols-2 gap-4">
                <M3SearchableSelect
                  v-model="config.moderation.automod.ignore.channels"
                  :options="channelOptions"
                  multiple
                  label="Channels"
                  placeholder="Select channels..."
                  search-placeholder="Search channels or enter ID..."
                  hint="Channels affected by the mode above."
                  empty-text="No matching channels."
                  fallback-prefix="#"
                />
                <M3SearchableSelect
                  v-model="config.moderation.automod.ignore.roles"
                  :options="roleOptions"
                  multiple
                  label="Ignored roles"
                  placeholder="Select roles..."
                  search-placeholder="Search roles or enter ID..."
                  hint="Members with these roles bypass AutoMod."
                  empty-text="No matching roles."
                  show-color-dot
                  fallback-prefix="@"
                />
              </div>

              <div class="max-w-md">
                <M3TextField
                  :modelValue="(config.moderation.automod.ignore.users || []).join(', ')"
                  @update:modelValue="(v) => updateIdList('users', v)"
                  label="Ignored user IDs"
                  placeholder="123456, 789012"
                  hint="Comma-separated Discord user IDs"
                />
              </div>
            </div>
          </div>
        </M3Card>

        <M3Card variant="outlined" padding="lg" class="space-y-4">
          <div>
            <h3 class="text-base font-medium text-on-surface">Rule presets</h3>
            <p class="text-xs text-on-surface-variant mt-0.5">
              Add a starter AutoMod rule template and customize it in the Rule Builder.
            </p>
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div
              v-for="preset in presets"
              :key="preset.id"
              class="rounded-xl bg-surface-container-low border border-outline-variant p-4 flex items-center justify-between gap-3"
            >
              <div>
                <p class="text-sm font-medium text-on-surface">{{ preset.name }}</p>
                <p class="text-xs text-on-surface-variant">{{ preset.description }}</p>
              </div>
              <M3Button variant="tonal" size="sm" @click="addPreset(preset)">
                <template #icon><M3Icon name="add" size="sm" /></template>
                Add
              </M3Button>
            </div>
          </div>
        </M3Card>

        <M3Card variant="outlined" padding="lg" class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-base font-medium text-on-surface">
                Configured rules ({{ config.moderation.automod.rules.length }})
              </h3>
              <p class="text-xs text-on-surface-variant">
                Manage checks, filters, and actions for each rule.
              </p>
            </div>
            <M3Button variant="filled" size="sm" :to="`/servers/${route.params.id}/automod/custom`">
              <template #icon><M3Icon name="add" size="sm" /></template>
              Open rule builder
            </M3Button>
          </div>

          <div v-if="config.moderation.automod.rules.length === 0" class="rounded-xl border border-dashed border-outline-variant p-8 text-center text-sm text-on-surface-variant">
            No AutoMod rules yet. Add a preset above or open the rule builder.
          </div>

          <div v-else class="divide-y divide-outline-variant border border-outline-variant rounded-xl overflow-hidden">
            <div
              v-for="(rule, idx) in config.moderation.automod.rules"
              :key="idx"
              class="bg-surface-container-lowest p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div class="space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-medium text-sm text-on-surface">{{ rule.name }}</span>
                  <M3Badge v-if="rule.basic_type" tone="primary">{{ rule.basic_type }}</M3Badge>
                  <M3Badge v-if="rule.check_on_edit" tone="neutral">Checks edits</M3Badge>
                </div>
                <p class="text-xs text-on-surface-variant">
                  {{ rule.checks?.length || 0 }} check(s) • {{ rule.filters?.length || 0 }} filter(s) • {{ rule.actions?.length || 0 }} action(s)
                  <span v-if="rule.reason"> — "{{ rule.reason }}"</span>
                </p>
              </div>

              <div class="flex items-center gap-2">
                <M3Button variant="outlined" size="sm" :to="`/servers/${route.params.id}/automod/custom?rule=${idx}`">
                  Edit
                </M3Button>
                <button
                  @click="removeRule(idx)"
                  class="m3-state-layer w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-error cursor-pointer"
                  title="Delete rule"
                >
                  <M3Icon name="delete" size="sm" />
                </button>
              </div>
            </div>
          </div>
        </M3Card>
      </template>
    </div>
  </ModerationEnabledGate>
</template>

<script setup>
import { computed } from 'vue'
import M3Card from '~/components/m3/M3Card.vue'
import M3Button from '~/components/m3/M3Button.vue'
import M3Badge from '~/components/m3/M3Badge.vue'
import M3Switch from '~/components/m3/M3Switch.vue'
import M3TextField from '~/components/m3/M3TextField.vue'
import M3SegmentedButton from '~/components/m3/M3SegmentedButton.vue'
import M3SearchableSelect from '~/components/m3/M3SearchableSelect.vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import { useGuildConfig } from '~/composables/confguration'
import { buildRoleOptions, buildChannelOptions } from '~/composables/guildResources'

definePageMeta({
  layout: 'server',
  middleware: 'auth',
})

const route = useRoute()
const { config, guildInfo } = await useGuildConfig()

const roleOptions = computed(() =>
  buildRoleOptions(guildInfo.value?.cached?.roles, config.value?.guild_id)
)

const channelOptions = computed(() =>
  buildChannelOptions(guildInfo.value?.cached?.channels, {
    rulesChannelId: guildInfo.value?.cached?.rules_channel_id,
  })
)

const toggleAutomod = (enabled) => {
  config.value.moderation.automod = enabled
    ? {
        rules: [],
        bucket_actions: {},
        logs_channel: null,
        ignore: null,
      }
    : null
}

const automodLogsChannel = computed({
  get: () => config.value?.moderation?.automod?.logs_channel || null,
  set: (val) => {
    if (config.value?.moderation?.automod) {
      config.value.moderation.automod.logs_channel = val && String(val).trim() ? String(val).trim() : null
    }
  },
})

const toggleGlobalIgnore = (enabled) => {
  if (!config.value?.moderation?.automod) return
  config.value.moderation.automod.ignore = enabled
    ? { channels: [], channels_ignore_mode: 2, roles: [], users: [] }
    : null
}

const updateIdList = (field, raw) => {
  if (!config.value?.moderation?.automod?.ignore) return
  config.value.moderation.automod.ignore[field] = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

const presets = [
  {
    id: 'ScamLinks',
    name: 'Scam Links',
    description: 'Detects known phishing & scam URLs.',
    rule: {
      basic_type: 'ScamLinks',
      name: 'Scam Links Protection',
      reason: 'Posted a flagged scam link',
      check_on_edit: true,
      filters: [{ type: 'AuthorIsBot', negate: true }],
      checks: [{ type: 'FlaggedScamLink' }],
      actions: [
        { type: 'DeleteMessage', sync: true },
        { type: 'SendLogs', sync: false },
      ],
      ignore: null,
    },
  },
  {
    id: 'Invites',
    name: 'Discord Invites',
    description: 'Blocks unauthorized Discord server invites.',
    rule: {
      basic_type: 'Invites',
      name: 'Anti-Invite',
      reason: 'Unauthorized Discord invite link',
      check_on_edit: true,
      filters: [{ type: 'AuthorIsBot', negate: true }],
      checks: [{ type: 'Invites', allowed_invites: [] }],
      actions: [
        { type: 'DeleteMessage', sync: true },
        { type: 'SendLogs', sync: false },
      ],
      ignore: null,
    },
  },
  {
    id: 'CapsLock',
    name: 'Excessive Caps',
    description: 'Triggers when >70% of message is uppercase.',
    rule: {
      basic_type: 'CapsLock',
      name: 'Caps Lock Filter',
      reason: 'Excessive use of capital letters',
      check_on_edit: false,
      filters: [
        { type: 'AuthorIsBot', negate: true },
        { type: 'MessageLength', negate: false, min: 10, max: null },
      ],
      checks: [{ type: 'CapsLock', min: 70, max: 100 }],
      actions: [{ type: 'DeleteMessage', sync: true }],
      ignore: null,
    },
  },
  {
    id: 'Mentions',
    name: 'Mass Mentions',
    description: 'Catches excessive line/mention spam.',
    rule: {
      basic_type: 'Mentions',
      name: 'Mass Mentions',
      reason: 'Mention spam detected',
      check_on_edit: false,
      filters: [{ type: 'AuthorIsBot', negate: true }],
      checks: [{ type: 'TextLines', line_len: null, min: 8, max: null }],
      actions: [
        { type: 'DeleteMessage', sync: true },
        { type: 'Timeout', data: { duration: 300 }, sync: false },
      ],
      ignore: null,
    },
  },
]

const addPreset = (preset) => {
  if (!config.value?.moderation?.automod) return
  config.value.moderation.automod.rules.push(JSON.parse(JSON.stringify(preset.rule)))
}

const removeRule = (idx) => {
  config.value.moderation.automod.rules.splice(idx, 1)
}
</script>
