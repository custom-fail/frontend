<template>
  <transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="translate-y-4 opacity-0"
    enter-to-class="translate-y-0 opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="translate-y-0 opacity-100"
    leave-to-class="translate-y-4 opacity-0"
  >
    <div
      v-if="!isSaved"
      class="fixed bottom-5 right-5 left-5 lg:left-[300px] z-40 max-w-2xl mx-auto"
    >
      <div class="rounded-2xl bg-surface-container-lowest border border-outline-variant m3-elevation-3 overflow-hidden">
        <transition
          enter-active-class="transition duration-150 ease-out"
          enter-from-class="opacity-0"
          enter-to-class="opacity-100"
          leave-active-class="transition duration-100 ease-in"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <div v-if="isExpanded" class="border-b border-outline-variant bg-surface-container-low/60">
            <div class="px-4 py-2.5 border-b border-outline-variant/60 flex items-center justify-between gap-2">
              <span class="text-xs font-medium text-on-surface">
                Unsaved changes ({{ formattedItems.length }})
              </span>
              <button
                type="button"
                @click="isExpanded = false"
                class="text-on-surface-variant hover:text-on-surface cursor-pointer"
                aria-label="Close changes list"
              >
                <M3Icon name="close" size="xs" />
              </button>
            </div>

            <div v-if="formattedItems.length > 0" class="max-h-60 overflow-y-auto divide-y divide-outline-variant/60">
              <div
                v-for="item in formattedItems"
                :key="item.key"
                class="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
              >
                <div class="min-w-0 flex-1 space-y-0.5">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span
                      :class="[
                        'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium uppercase tracking-wide',
                        item.op === 'add'
                          ? 'bg-tertiary-container text-on-tertiary-container'
                          : item.op === 'remove'
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-primary-container text-on-primary-container'
                      ]"
                    >
                      {{ item.opLabel }}
                    </span>
                    <span class="font-medium text-on-surface truncate">{{ item.label }}</span>
                  </div>
                  <p v-if="item.valueText" class="text-[11px] font-mono text-on-surface-variant truncate">
                    {{ item.valueText }}
                  </p>
                </div>

                <div class="flex items-center gap-1.5 shrink-0">
                  <img
                    v-if="item.author.avatarUrl"
                    :src="item.author.avatarUrl"
                    :alt="item.author.name"
                    class="w-5 h-5 rounded-full object-cover"
                  />
                  <span
                    v-else
                    class="w-5 h-5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] font-medium flex items-center justify-center"
                  >
                    {{ item.author.initial }}
                  </span>
                  <span class="text-[11px] font-medium text-on-surface-variant max-w-[110px] truncate">
                    {{ item.author.name }}
                  </span>
                </div>
              </div>
            </div>

            <div v-else class="px-4 py-4 text-xs text-on-surface-variant text-center">
              Configuration has unsaved changes.
            </div>
          </div>
        </transition>

        <div class="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-surface-container-lowest">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-2.5 h-2.5 rounded-full bg-warning shrink-0" />
            <div class="min-w-0">
              <p class="text-sm font-medium text-on-surface truncate">
                {{ summaryTitle }}
              </p>
              <p v-if="authorsSummary" class="text-[11px] text-on-surface-variant truncate">
                Edited by {{ authorsSummary }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              @click="isExpanded = !isExpanded"
              class="m3-state-layer inline-flex items-center gap-1 h-9 px-3 rounded-full border border-outline-variant bg-surface-container-low text-xs font-medium text-on-surface hover:border-outline transition-colors cursor-pointer"
            >
              <span>{{ isExpanded ? 'Hide changes' : 'View changes' }}</span>
              <M3Icon
                name="chevron-right"
                size="xs"
                :class="['transition-transform duration-150', isExpanded ? 'rotate-90' : '-rotate-90']"
              />
            </button>

            <M3Button
              variant="filled"
              size="sm"
              :loading="isSaving"
              @click="$emit('save')"
            >
              {{ isSaving ? 'Saving...' : 'Save changes' }}
            </M3Button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import M3Button from '~/components/m3/M3Button.vue'
import M3Icon from '~/components/m3/M3Icon.vue'

const props = defineProps({
  isSaved: { type: Boolean, required: true },
  isSaving: { type: Boolean, default: false },
  pendingChanges: { type: Array, default: () => [] },
  users: { type: Array, default: () => [] },
  usersData: { type: Object, default: () => ({}) },
  authUser: { type: Object, default: null },
})

defineEmits(['save'])

const { getAvatarUrl } = useAuthHelpers()
const isExpanded = ref(false)

watch(
  () => props.isSaved,
  (saved) => {
    if (saved) isExpanded.value = false
  }
)

const FIELD_LABELS = {
  moderation: 'Moderation',
  automod: 'AutoMod',
  enabled_commands: 'Commands',
  levels: 'Levels',
  top: 'Leaderboards',
  mute_mode: 'Mute behavior',
  mute_role: 'Mute role',
  logs_channel: 'Logs channel',
  context_menu: 'Context menus',
  dm_case: 'DM user on case',
  native_support: 'Native support',
  rules: 'Rule',
  checks: 'Check',
  actions: 'Action',
  filters: 'Filter',
  ignore: 'Ignore rules',
  channels_ignore_mode: 'Channel mode',
  check_on_edit: 'Check on edit',
  webhook_url: 'Webhook URL',
  cooldown: 'Cooldown',
  min_xp: 'Min XP',
  max_xp: 'Max XP',
  day: 'Daily leaderboard',
  week: 'Weekly leaderboard',
}

const MUTE_MODE_LABELS = {
  1: 'Depends on command',
  2: 'Timeout only',
  3: 'Mute role',
}

const formatSegment = (seg, prevSeg) => {
  if (/^\d+$/.test(seg)) {
    const idx = Number(seg) + 1
    if (prevSeg === 'rules') return `#${idx}`
    if (prevSeg === 'checks') return `#${idx}`
    if (prevSeg === 'actions') return `#${idx}`
    return `#${idx}`
  }
  if (prevSeg === 'enabled_commands') {
    return `/${seg.replace(/_/g, ' ')}`
  }
  if (FIELD_LABELS[seg]) return FIELD_LABELS[seg]
  return seg.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

const formatPath = (path) => {
  const parts = String(path || '')
    .split('/')
    .filter(Boolean)
  if (parts.length === 0) return 'Configuration'

  const formatted = []
  for (let i = 0; i < parts.length; i++) {
    const seg = parts[i]
    const prev = i > 0 ? parts[i - 1] : null
    if (/^\d+$/.test(seg) && formatted.length > 0 && ['rules', 'checks', 'actions', 'filters'].includes(prev)) {
      formatted[formatted.length - 1] = `${formatted[formatted.length - 1]} #${Number(seg) + 1}`
    } else {
      formatted.push(formatSegment(seg, prev))
    }
  }
  return formatted.join(' → ')
}

const formatValue = (op, path, value) => {
  if (op === 'remove') return ''
  if (value === undefined) return ''
  if (value === null) return 'Disabled / Cleared'
  if (typeof value === 'boolean') return value ? 'Enabled' : 'Disabled'
  if (path.endsWith('/mute_mode') && MUTE_MODE_LABELS[value]) {
    return MUTE_MODE_LABELS[value]
  }
  if (typeof value === 'string') {
    return value.length > 60 ? `"${value.slice(0, 57)}..."` : `"${value}"`
  }
  if (typeof value === 'number') return String(value)
  if (Array.isArray(value)) return `${value.length} item${value.length === 1 ? '' : 's'}`
  if (typeof value === 'object') {
    if (value.name) return `"${value.name}"`
    if (value.type) return value.type
    return 'Updated section'
  }
  return String(value)
}

const resolveAuthor = (entry) => {
  const fromUsersData = entry.userId ? props.usersData?.[String(entry.userId)] : null

  if (entry.isSelf) {
    const info = fromUsersData || props.authUser
    const name = info?.global_name || info?.username || 'You'
    return {
      name: info ? `${name} (You)` : 'You',
      shortName: 'You',
      avatarUrl: info ? getAvatarUrl(info) : null,
      initial: (name[0] || 'Y').toUpperCase(),
    }
  }

  let matchedUser = fromUsersData || null
  if (!matchedUser && entry.author && typeof entry.author === 'object') {
    matchedUser = entry.author
  } else if (!matchedUser && entry.userId) {
    matchedUser = props.users.find((u) => {
      const candidate = u?.user || u
      return String(candidate?.id || u?.user_id || '') === String(entry.userId)
    })
    if (matchedUser?.user) matchedUser = matchedUser.user
  } else if (!matchedUser && entry.sessionId) {
    matchedUser = props.users.find(
      (u) => (u?.session_id || u?.sessionId) === entry.sessionId
    )
    if (matchedUser?.user) matchedUser = matchedUser.user
  }

  if (matchedUser && typeof matchedUser === 'object') {
    const name = matchedUser.global_name || matchedUser.username || `User ${matchedUser.id || ''}`.trim()
    return {
      name,
      shortName: name,
      avatarUrl: getAvatarUrl(matchedUser),
      initial: (name[0] || 'U').toUpperCase(),
    }
  }

  if (typeof entry.author === 'string' && entry.author.trim()) {
    const name = entry.author.trim()
    return {
      name,
      shortName: name,
      avatarUrl: null,
      initial: name[0].toUpperCase(),
    }
  }

  if (entry.userId) {
    return {
      name: `User ${entry.userId}`,
      shortName: `User ${entry.userId}`,
      avatarUrl: null,
      initial: 'U',
    }
  }

  return {
    name: 'Collaborator',
    shortName: 'Collaborator',
    avatarUrl: null,
    initial: 'C',
  }
}

const formattedItems = computed(() => {
  const list = []
  for (const entry of props.pendingChanges) {
    const author = resolveAuthor(entry)
    for (let idx = 0; idx < (entry.changes || []).length; idx++) {
      const change = entry.changes[idx]
      const op = change.op || 'replace'
      list.push({
        key: `${entry.id}-${idx}`,
        op,
        opLabel: op === 'add' ? 'Added' : op === 'remove' ? 'Removed' : 'Updated',
        label: formatPath(change.path),
        valueText: formatValue(op, change.path || '', change.value),
        author,
      })
    }
  }
  return list.reverse()
})

const summaryTitle = computed(() => {
  const count = formattedItems.value.length
  if (count === 0) return 'Unsaved changes'
  return `${count} unsaved ${count === 1 ? 'change' : 'changes'}`
})

const authorsSummary = computed(() => {
  const names = []
  for (const item of formattedItems.value) {
    if (!names.includes(item.author.shortName)) {
      names.push(item.author.shortName)
    }
  }
  if (names.length === 0) return ''
  if (names.length === 1) return names[0]
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names[0]} and ${names.length - 1} others`
})
</script>
