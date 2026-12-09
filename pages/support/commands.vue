<template>
  <div class="max-w-5xl space-y-6">
    <div class="space-y-2">
      <div class="flex items-center gap-1.5 text-xs text-on-surface-variant">
        <NuxtLink to="/support" class="hover:text-primary">Docs</NuxtLink>
        <span>/</span>
        <span>Reference</span>
      </div>
      <h1 class="text-3xl font-normal text-on-surface tracking-tight">
        Commands &amp; Context Menus
      </h1>
      <p class="text-sm text-on-surface-variant leading-relaxed max-w-2xl">
        Complete list of slash commands and right-click user context menus synced with the dashboard. Highlighted arguments with an
        <span class="inline-flex items-center gap-1 font-mono text-xs bg-warning-container text-on-warning-container px-1.5 py-0.5 rounded border border-warning/40 align-middle">
          <M3Icon name="info" size="xs" />
          arg
        </span>
        change depending on your server settings — click one to see why.
      </p>
    </div>

    <div class="space-y-3">
      <div class="flex flex-col sm:flex-row gap-3">
        <div class="relative flex-1">
          <M3Icon
            name="search"
            size="sm"
            class="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
          />
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Search commands, arguments, modules, or permissions..."
            class="w-full h-11 rounded-full bg-surface-container-low border border-outline-variant pl-10 pr-9 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none transition-colors"
          />
          <button
            v-if="searchQuery"
            type="button"
            @click="searchQuery = ''"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface cursor-pointer"
            aria-label="Clear search"
          >
            <M3Icon name="close" size="sm" />
          </button>
        </div>

        <M3SegmentedButton v-model="kindFilter" :options="kindOptions" />
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            v-for="mod in moduleOptions"
            :key="mod"
            type="button"
            @click="moduleFilter = mod"
            :class="[
              'm3-state-layer inline-flex items-center h-8 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer border',
              moduleFilter === mod
                ? 'bg-secondary-container text-on-secondary-container border-transparent'
                : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:text-on-surface'
            ]"
          >
            {{ mod }}
          </button>
        </div>

        <span class="text-xs text-on-surface-variant">
          Showing {{ filteredCommands.length }} of {{ ALL_COMMANDS.length }}
        </span>
      </div>
    </div>

    <div class="rounded-xl border border-outline-variant bg-surface-container-lowest overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-surface-container-low border-b border-outline-variant text-xs font-medium text-on-surface-variant">
              <th class="py-3 px-4">Command</th>
              <th class="py-3 px-4">Module</th>
              <th class="py-3 px-4">Arguments</th>
              <th class="py-3 px-4">Default Permission</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/70 text-sm">
            <tr
              v-for="cmd in filteredCommands"
              :key="cmd.id"
              class="hover:bg-surface-container-low/50 transition-colors align-top"
            >
              <td class="py-3.5 px-4 min-w-[220px]">
                <div class="flex flex-wrap items-center gap-2">
                  <span
                    :class="[
                      'inline-flex items-center font-mono text-xs font-medium px-2.5 py-0.5 rounded-md',
                      cmd.kind === 'slash'
                        ? 'bg-primary-container/70 text-on-primary-container'
                        : 'bg-tertiary-container/70 text-on-tertiary-container'
                    ]"
                  >
                    {{ cmd.kind === 'slash' ? `/${cmd.name}` : cmd.name }}
                  </span>
                  <span
                    v-if="cmd.kind === 'context-menu'"
                    class="text-[11px] font-medium text-on-surface-variant bg-surface-container px-2 py-0.5 rounded"
                  >
                    Context Menu
                  </span>
                </div>
                <p class="mt-1.5 text-xs text-on-surface-variant leading-relaxed">
                  {{ cmd.description }}
                </p>
              </td>

              <td class="py-3.5 px-4 whitespace-nowrap">
                <M3Badge :tone="moduleTone(cmd.module)">
                  {{ cmd.module }}
                </M3Badge>
              </td>

              <td class="py-3.5 px-4 min-w-[200px]">
                <div v-if="cmd.args.length > 0" class="flex flex-wrap items-center gap-1.5">
                  <template v-for="arg in cmd.args" :key="arg.name">
                    <button
                      v-if="arg.dynamic"
                      type="button"
                      data-dynamic-arg
                      @click.stop="toggleTooltip(cmd, arg, $event)"
                      :aria-expanded="activeTooltip?.key === `${cmd.id}:${arg.name}`"
                      :class="[
                        'inline-flex items-center gap-1 font-mono text-xs px-2 py-0.5 rounded border transition-colors cursor-pointer',
                        activeTooltip?.key === `${cmd.id}:${arg.name}`
                          ? 'bg-warning-container text-on-warning-container border-warning ring-2 ring-warning/30'
                          : 'bg-warning-container/75 text-on-warning-container border-warning/40 hover:bg-warning-container'
                      ]"
                    >
                      <M3Icon name="info" size="xs" />
                      <span>{{ arg.optional ? `${arg.name}?` : arg.name }}</span>
                    </button>
                    <span
                      v-else
                      class="font-mono text-xs text-on-surface-variant bg-surface-container px-2 py-0.5 rounded border border-outline-variant/60"
                    >
                      {{ arg.optional ? `${arg.name}?` : arg.name }}
                    </span>
                  </template>
                </div>
                <span v-else class="text-xs text-on-surface-variant/70">None</span>
              </td>

              <td class="py-3.5 px-4 whitespace-nowrap">
                <span class="text-xs font-medium text-on-surface">
                  {{ cmd.defaultPermission }}
                </span>
              </td>
            </tr>

            <tr v-if="filteredCommands.length === 0">
              <td colspan="4" class="py-12 px-4 text-center space-y-3">
                <p class="text-sm text-on-surface-variant">
                  No commands match your search.
                </p>
                <M3Button variant="outlined" size="sm" @click="resetFilters">
                  Reset filters
                </M3Button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <M3Card variant="tonal" padding="md" class="flex items-start gap-3">
      <M3Icon name="info" size="md" class="text-primary shrink-0 mt-0.5" />
      <p class="text-xs text-on-primary-container leading-relaxed">
        <strong>Permissions &amp; Sync:</strong> Role and channel overrides are managed in Discord under <em>Server Settings → Integrations → Bots and Apps → Custom</em>. After enabling or disabling commands in the dashboard, save and click <strong>Sync commands</strong>.
      </p>
    </M3Card>

    <Teleport to="body">
      <div
        v-if="activeTooltip"
        ref="tooltipEl"
        data-dynamic-tooltip
        role="tooltip"
        :style="tooltipStyle"
        class="fixed z-50 w-72 max-w-[calc(100vw-2rem)] rounded-xl bg-inverse-surface text-inverse-on-surface p-3.5 m3-elevation-3 text-xs leading-relaxed"
      >
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <div class="flex items-center gap-1.5 font-mono font-medium text-inverse-primary">
            <M3Icon name="info" size="xs" />
            <span>{{ activeTooltip.argLabel }}</span>
          </div>
          <button
            type="button"
            @click="activeTooltip = null"
            class="text-inverse-on-surface/70 hover:text-inverse-on-surface cursor-pointer"
            aria-label="Close tooltip"
          >
            <M3Icon name="close" size="xs" />
          </button>
        </div>
        <p class="text-inverse-on-surface/90">
          {{ activeTooltip.reason }}
        </p>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import M3Card from '~/components/m3/M3Card.vue'
import M3Button from '~/components/m3/M3Button.vue'
import M3Badge from '~/components/m3/M3Badge.vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import M3SegmentedButton from '~/components/m3/M3SegmentedButton.vue'
import { ALL_COMMANDS } from '~/composables/commands'

definePageMeta({
  layout: 'support',
})

useHead({
  title: 'Commands & Context Menus — Custom Docs',
})

const searchQuery = ref('')
const kindFilter = ref('all')
const moduleFilter = ref('All modules')
const activeTooltip = ref(null)
const tooltipEl = ref(null)

const kindOptions = [
  { label: 'All', value: 'all' },
  { label: 'Slash', value: 'slash' },
  { label: 'Context menus', value: 'context-menu' },
]

const moduleOptions = ['All modules', 'Moderation', 'Cases', 'Leaderboards']

const filteredCommands = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return ALL_COMMANDS.filter((cmd) => {
    if (kindFilter.value !== 'all' && cmd.kind !== kindFilter.value) return false
    if (moduleFilter.value !== 'All modules' && cmd.module !== moduleFilter.value) return false
    if (!q) return true
    const haystack = [
      cmd.kind === 'slash' ? `/${cmd.name}` : cmd.name,
      cmd.name,
      cmd.description,
      cmd.module,
      cmd.defaultPermission,
      cmd.kind === 'context-menu' ? 'context menu user menu' : 'slash command',
      ...cmd.args.map((a) => `${a.name} ${a.dynamicReason || ''}`),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
})

const moduleTone = (mod) => {
  switch (mod) {
    case 'Moderation': return 'primary'
    case 'Cases': return 'warning'
    case 'Leaderboards': return 'success'
    default: return 'neutral'
  }
}

const resetFilters = () => {
  searchQuery.value = ''
  kindFilter.value = 'all'
  moduleFilter.value = 'All modules'
}

const toggleTooltip = (cmd, arg, event) => {
  const key = `${cmd.id}:${arg.name}`
  if (activeTooltip.value?.key === key) {
    activeTooltip.value = null
    return
  }
  const rect = event.currentTarget.getBoundingClientRect()
  const width = 288
  const margin = 16
  let left = rect.left + rect.width / 2 - width / 2
  left = Math.max(margin, Math.min(left, window.innerWidth - width - margin))
  const placeAbove = window.innerHeight - rect.bottom < 160 && rect.top > 160
  const top = placeAbove ? rect.top - 8 : rect.bottom + 8

  activeTooltip.value = {
    key,
    argLabel: arg.optional ? `${arg.name}?` : arg.name,
    reason: arg.dynamicReason,
    left,
    top,
    placeAbove,
  }
}

const tooltipStyle = computed(() => {
  if (!activeTooltip.value) return {}
  return {
    left: `${activeTooltip.value.left}px`,
    top: `${activeTooltip.value.top}px`,
    transform: activeTooltip.value.placeAbove ? 'translateY(-100%)' : 'none',
  }
})

const handleDocumentClick = (e) => {
  if (!activeTooltip.value) return
  if (e.target.closest?.('[data-dynamic-tooltip]') || e.target.closest?.('[data-dynamic-arg]')) return
  activeTooltip.value = null
}

const handleKeydown = (e) => {
  if (e.key === 'Escape') activeTooltip.value = null
}

const handleScrollOrResize = () => {
  if (activeTooltip.value) activeTooltip.value = null
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('scroll', handleScrollOrResize, { passive: true })
  window.addEventListener('resize', handleScrollOrResize, { passive: true })
})

onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick)
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('scroll', handleScrollOrResize)
  window.removeEventListener('resize', handleScrollOrResize)
})
</script>
