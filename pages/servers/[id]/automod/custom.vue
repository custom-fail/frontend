<template>
  <ModerationEnabledGate>
    <div v-if="config.moderation.automod" class="space-y-6">
      <div>
        <M3Button variant="text" size="sm" :to="`/servers/${route.params.id}/automod`">
          <template #icon><M3Icon name="arrow-back" size="sm" /></template>
          Back to AutoMod
        </M3Button>
      </div>

      <M3Card variant="outlined" padding="md" class="space-y-4">
        <div class="flex flex-wrap items-center gap-2">
          <button
            v-for="(rule, idx) in rules"
            :key="idx"
            type="button"
            @click="selectedIndex = idx"
            :class="[
              'm3-state-layer inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border',
              selectedIndex === idx
                ? 'bg-secondary-container text-on-secondary-container border-transparent'
                : 'bg-surface-container-lowest text-on-surface-variant border-outline hover:text-on-surface'
            ]"
          >
            <M3Icon v-if="selectedIndex === idx" name="check" size="xs" />
            <span>{{ rule.name || `Rule #${idx + 1}` }}</span>
          </button>
        </div>

        <div class="flex flex-wrap items-end gap-3 pt-3 border-t border-outline-variant">
          <M3TextField
            v-model="newRuleName"
            label="New custom rule"
            placeholder="e.g. Block Spam Links"
            class="flex-1 min-w-[220px]"
          />
          <M3Button variant="filled" :disabled="!newRuleName.trim() || rules.length >= 12" @click="createRule">
            <template #icon><M3Icon name="add" size="sm" /></template>
            Create rule
          </M3Button>
        </div>
        <p v-if="rules.length >= 12" class="text-xs text-error">
          Maximum of 12 AutoMod rules reached.
        </p>
      </M3Card>

      <template v-if="activeRule">
        <M3Card variant="outlined" padding="lg" class="space-y-4">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-lg font-medium text-on-surface">Rule details</h2>
            <M3Button variant="danger" size="sm" @click="deleteActiveRule">
              <template #icon><M3Icon name="delete" size="sm" /></template>
              Delete rule
            </M3Button>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <M3TextField v-model="activeRule.name" label="Rule name" placeholder="Rule name" />
            <M3TextField v-model="activeRule.reason" label="Moderation reason" placeholder="Reason shown in logs & DMs" />
          </div>

          <div class="flex items-center justify-between pt-2">
            <div>
              <p class="text-sm font-medium text-on-surface">Check on message edit</p>
              <p class="text-xs text-on-surface-variant">Re-evaluate this rule when a user edits a message.</p>
            </div>
            <M3Switch v-model="activeRule.check_on_edit" />
          </div>
        </M3Card>

        <M3Card variant="outlined" padding="lg" class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-base font-medium text-on-surface">Checks (triggers)</h3>
              <p class="text-xs text-on-surface-variant">Conditions that trigger this rule.</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <select
                v-model="newCheckType"
                class="h-9 rounded border border-outline bg-surface-container-lowest px-3 text-xs text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="FlaggedScamLink">Flagged Scam Link</option>
                <option value="CapsLock">Caps Lock (%)</option>
                <option value="Invites">Discord Invites</option>
                <option value="TextLines">Text Lines</option>
                <option value="Regex">Regex Pattern</option>
              </select>
              <M3Button variant="tonal" size="sm" @click="addCheck">
                <template #icon><M3Icon name="add" size="sm" /></template>
                Add check
              </M3Button>
            </div>
          </div>

          <div v-if="!activeRule.checks?.length" class="text-xs text-on-surface-variant py-2">
            No checks added yet.
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="(chk, cIdx) in activeRule.checks"
              :key="cIdx"
              class="rounded-xl bg-surface-container-low border border-outline-variant p-4 space-y-3"
            >
              <div class="flex items-center justify-between">
                <M3Badge tone="primary">{{ chk.type }}</M3Badge>
                <button @click="activeRule.checks.splice(cIdx, 1)" class="text-on-surface-variant hover:text-error cursor-pointer">
                  <M3Icon name="close" size="sm" />
                </button>
              </div>

              <div v-if="chk.type === 'CapsLock'" class="grid grid-cols-2 gap-3">
                <M3TextField v-model.number="chk.min" type="number" label="Min %" placeholder="70" />
                <M3TextField v-model.number="chk.max" type="number" label="Max %" placeholder="100" />
              </div>

              <div v-else-if="chk.type === 'Invites'">
                <M3TextField
                  :modelValue="(chk.allowed_invites || []).join(', ')"
                  @update:modelValue="(v) => chk.allowed_invites = v.split(',').map(s => s.trim()).filter(Boolean)"
                  label="Allowed invite codes"
                  placeholder="discord-api, custom"
                  hint="Comma-separated invite codes that will be allowed."
                />
              </div>

              <div v-else-if="chk.type === 'TextLines'" class="grid grid-cols-3 gap-3">
                <M3TextField v-model.number="chk.line_len" type="number" label="Line length" />
                <M3TextField v-model.number="chk.min" type="number" label="Min lines" />
                <M3TextField v-model.number="chk.max" type="number" label="Max lines" />
              </div>

              <div v-else-if="chk.type === 'Regex'" class="space-y-3">
                <M3TextField v-model="chk.regex" label="Regex pattern" placeholder="(?i)free\s+nitro" />
                <div class="flex items-center justify-between">
                  <span class="text-xs text-on-surface-variant">Trigger when regex matches</span>
                  <M3Switch v-model="chk.is_matching" />
                </div>
              </div>
            </div>
          </div>
        </M3Card>

        <M3Card variant="outlined" padding="lg" class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-base font-medium text-on-surface">Actions</h3>
              <p class="text-xs text-on-surface-variant">What the bot does when the rule triggers.</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <select
                v-model="newActionType"
                class="h-9 rounded border border-outline bg-surface-container-lowest px-3 text-xs text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="DeleteMessage">Delete Message</option>
                <option value="SendLogs">Send Logs</option>
                <option value="DirectMessage">Direct Message User</option>
                <option value="Timeout">Timeout User</option>
                <option value="Kick">Kick User</option>
                <option value="Ban">Ban User</option>
              </select>
              <M3Button variant="tonal" size="sm" @click="addAction">
                <template #icon><M3Icon name="add" size="sm" /></template>
                Add action
              </M3Button>
            </div>
          </div>

          <div v-if="!activeRule.actions?.length" class="text-xs text-on-surface-variant py-2">
            No actions added yet.
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="(act, aIdx) in activeRule.actions"
              :key="aIdx"
              class="rounded-xl bg-surface-container-low border border-outline-variant p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div class="flex items-center gap-3">
                <M3Badge tone="warning">{{ act.type }}</M3Badge>
                <div v-if="act.type === 'Timeout'" class="w-40">
                  <M3TextField v-model.number="act.data.duration" type="number" placeholder="Seconds (e.g. 300)" />
                </div>
              </div>

              <div class="flex items-center gap-4">
                <label class="flex items-center gap-2 text-xs text-on-surface-variant cursor-pointer">
                  <span>Sync</span>
                  <M3Switch v-model="act.sync" />
                </label>
                <button @click="activeRule.actions.splice(aIdx, 1)" class="text-on-surface-variant hover:text-error cursor-pointer">
                  <M3Icon name="close" size="sm" />
                </button>
              </div>
            </div>
          </div>
        </M3Card>
      </template>
    </div>

    <M3Card v-else variant="outlined" padding="lg" class="text-center space-y-3">
      <p class="text-sm text-on-surface-variant">AutoMod is currently disabled for this server.</p>
      <M3Button variant="tonal" :to="`/servers/${route.params.id}/automod`">Enable AutoMod</M3Button>
    </M3Card>
  </ModerationEnabledGate>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import M3Card from '~/components/m3/M3Card.vue'
import M3Button from '~/components/m3/M3Button.vue'
import M3Badge from '~/components/m3/M3Badge.vue'
import M3Switch from '~/components/m3/M3Switch.vue'
import M3TextField from '~/components/m3/M3TextField.vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import { useGuildConfig } from '~/composables/confguration'

definePageMeta({
  layout: 'server',
  middleware: 'auth',
})

const route = useRoute()
const { config } = await useGuildConfig()

const rules = computed(() => config.value?.moderation?.automod?.rules || [])
const selectedIndex = ref(0)
const newRuleName = ref('')
const newCheckType = ref('FlaggedScamLink')
const newActionType = ref('DeleteMessage')

onMounted(() => {
  const q = Number(route.query.rule)
  if (!Number.isNaN(q) && q >= 0 && q < rules.value.length) {
    selectedIndex.value = q
  }
})

const activeRule = computed(() => rules.value[selectedIndex.value] || null)

const createRule = () => {
  if (!newRuleName.value.trim() || rules.value.length >= 12) return
  config.value.moderation.automod.rules.push({
    basic_type: null,
    name: newRuleName.value.trim(),
    reason: '',
    check_on_edit: false,
    filters: [],
    checks: [],
    actions: [],
    ignore: null,
  })
  selectedIndex.value = rules.value.length - 1
  newRuleName.value = ''
}

const deleteActiveRule = () => {
  if (!activeRule.value) return
  config.value.moderation.automod.rules.splice(selectedIndex.value, 1)
  selectedIndex.value = Math.max(0, selectedIndex.value - 1)
}

const addCheck = () => {
  if (!activeRule.value) return
  if (!activeRule.value.checks) activeRule.value.checks = []
  switch (newCheckType.value) {
    case 'FlaggedScamLink':
      activeRule.value.checks.push({ type: 'FlaggedScamLink' })
      break
    case 'CapsLock':
      activeRule.value.checks.push({ type: 'CapsLock', min: 70, max: 100 })
      break
    case 'Invites':
      activeRule.value.checks.push({ type: 'Invites', allowed_invites: [] })
      break
    case 'TextLines':
      activeRule.value.checks.push({ type: 'TextLines', line_len: null, min: 8, max: null })
      break
    case 'Regex':
      activeRule.value.checks.push({ type: 'Regex', is_matching: true, regex: '' })
      break
  }
}

const addAction = () => {
  if (!activeRule.value) return
  if (!activeRule.value.actions) activeRule.value.actions = []
  if (newActionType.value === 'Timeout') {
    activeRule.value.actions.push({ type: 'Timeout', data: { duration: 300 }, sync: false })
  } else {
    activeRule.value.actions.push({ type: newActionType.value, sync: newActionType.value === 'DeleteMessage' })
  }
}
</script>
