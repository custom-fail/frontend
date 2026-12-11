<template>
  <div class="min-h-screen bg-surface text-on-surface flex">
    <div
      v-if="isDrawerOpen"
      @click="isDrawerOpen = false"
      class="fixed inset-0 z-40 bg-black/32 lg:hidden"
    />

    <aside
      :class="[
        'fixed lg:sticky top-0 left-0 z-50 h-screen w-[280px] shrink-0 bg-surface-container-low border-r border-outline-variant flex flex-col transition-transform duration-200 ease-out',
        isDrawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      ]"
    >
      <div class="h-16 px-4 border-b border-outline-variant flex items-center justify-between gap-2">
        <NuxtLink to="/" class="flex items-center gap-2.5">
          <BotAvatar size="sm" />
          <span class="font-medium text-base text-on-surface">Custom</span>
        </NuxtLink>
        <NuxtLink
          to="/servers"
          class="m3-state-layer inline-flex items-center gap-1 text-xs font-medium text-primary px-2.5 py-1.5 rounded-full"
        >
          <M3Icon name="arrow-back" size="xs" />
          Servers
        </NuxtLink>
      </div>

      <div class="px-3 pt-4 pb-2">
        <div class="rounded-xl bg-surface-container-lowest p-3 border border-outline-variant flex items-center gap-3">
          <img
            v-if="guildIconUrl"
            :src="guildIconUrl"
            :alt="guildName"
            class="w-10 h-10 rounded-full object-cover shrink-0 bg-surface-container"
          />
          <div
            v-else
            class="w-10 h-10 rounded-full bg-primary-container text-on-primary-container font-medium text-sm flex items-center justify-center shrink-0"
          >
            {{ guildInitials }}
          </div>
          <div class="min-w-0 flex-1">
            <p class="font-medium text-sm text-on-surface truncate">{{ guildName }}</p>
            <p v-if="config?.premium" class="text-xs text-primary font-medium">
              Premium
            </p>
          </div>
        </div>
      </div>

      <nav :class="['flex-1 overflow-y-auto px-3 py-2 space-y-5', navDisabled ? 'opacity-50 pointer-events-none select-none' : '']">
        <div class="space-y-0.5">
          <component
            :is="navDisabled ? 'div' : NuxtLink"
            v-for="item in mainNav"
            :key="item.id"
            :to="navDisabled ? undefined : item.to"
            :aria-disabled="navDisabled || undefined"
            @click="!navDisabled && (isDrawerOpen = false)"
            :class="[
              'm3-state-layer flex items-center h-9 px-3 rounded-lg text-sm font-medium transition-colors',
              isActive(item.id)
                ? 'bg-secondary-container text-on-secondary-container'
                : 'text-on-surface-variant hover:text-on-surface'
            ]"
          >
            <span>{{ item.name }}</span>
          </component>
        </div>

        <div class="space-y-0.5">
          <p class="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-on-surface-variant/80">
            Moderation
          </p>
          <component
            :is="navDisabled ? 'div' : NuxtLink"
            v-for="item in moderationNav"
            :key="item.id"
            :to="navDisabled ? undefined : item.to"
            :aria-disabled="navDisabled || undefined"
            @click="!navDisabled && (isDrawerOpen = false)"
            :class="[
              'm3-state-layer flex items-center justify-between gap-3 h-9 px-3 rounded-lg text-sm font-medium transition-colors',
              isActive(item.id)
                ? 'bg-secondary-container text-on-secondary-container'
                : 'text-on-surface-variant hover:text-on-surface'
            ]"
          >
            <span>{{ item.name }}</span>
            <span
              v-if="item.enabled !== undefined"
              :class="['w-1.5 h-1.5 rounded-full', item.enabled ? 'bg-tertiary' : 'bg-outline-variant']"
            />
          </component>
        </div>

        <div class="space-y-0.5">
          <p class="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-on-surface-variant/80">
            Activity
          </p>
          <component
            :is="navDisabled ? 'div' : NuxtLink"
            v-for="item in activityNav"
            :key="item.id"
            :to="navDisabled ? undefined : item.to"
            :aria-disabled="navDisabled || undefined"
            @click="!navDisabled && (isDrawerOpen = false)"
            :class="[
              'm3-state-layer flex items-center justify-between gap-3 h-9 px-3 rounded-lg text-sm font-medium transition-colors',
              isActive(item.id)
                ? 'bg-secondary-container text-on-secondary-container'
                : 'text-on-surface-variant hover:text-on-surface'
            ]"
          >
            <span>{{ item.name }}</span>
            <span
              v-if="item.enabled !== undefined"
              :class="['w-1.5 h-1.5 rounded-full', item.enabled ? 'bg-tertiary' : 'bg-outline-variant']"
            />
          </component>
        </div>
      </nav>

      <div class="p-3 border-t border-outline-variant space-y-2">
        <div class="flex items-center px-3 py-2 rounded-lg bg-surface-container text-xs text-on-surface-variant">
          <span class="flex items-center gap-2">
            <span
              :class="[
                'w-2 h-2 rounded-full',
                connectionState === 'connected' ? 'bg-tertiary' :
                (connectionState === 'connecting' || connectionState === 'reconnecting') ? 'bg-warning' : 'bg-error'
              ]"
            />
            {{ connectionLabel }}
          </span>
        </div>

        <div v-if="authUser" class="flex items-center justify-between px-2 py-1">
          <div class="flex items-center gap-2.5 min-w-0">
            <img
              v-if="getAvatarUrl(authUser)"
              :src="getAvatarUrl(authUser)"
              :alt="authUser.username"
              class="w-8 h-8 rounded-full object-cover shrink-0"
            />
            <div class="min-w-0">
              <p class="text-xs font-medium text-on-surface truncate">{{ authUser.global_name || authUser.username }}</p>
              <p class="text-[11px] text-on-surface-variant truncate">@{{ authUser.username }}</p>
            </div>
          </div>
          <button
            @click="logout"
            title="Log out"
            class="m3-state-layer w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-error cursor-pointer"
          >
            <M3Icon name="logout" size="sm" />
          </button>
        </div>
      </div>
    </aside>

    <div class="flex-1 min-w-0 flex flex-col">
      <header class="sticky top-0 z-30 h-16 bg-surface border-b border-outline-variant px-4 sm:px-6 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <button
            @click="isDrawerOpen = true"
            class="m3-state-layer lg:hidden w-10 h-10 rounded-full flex items-center justify-center text-on-surface cursor-pointer"
            aria-label="Open navigation"
          >
            <M3Icon name="menu" size="md" />
          </button>
          <h1 class="text-[22px] font-normal tracking-normal text-on-surface truncate">
            {{ currentSectionTitle }}
          </h1>
        </div>

        <div class="flex items-center gap-2.5">
          <div
            v-if="users.length > 0"
            class="hidden sm:inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border border-outline-variant bg-surface-container-lowest text-xs font-medium text-on-surface-variant"
            title="Active editors connected to this server"
          >
            <M3Icon name="group" size="sm" class="text-primary" />
            <span>{{ users.length }} active</span>
          </div>

          <M3Button
            :variant="isSynced ? 'outlined' : 'filled'"
            size="sm"
            :loading="isSyncing"
            @click="syncCommands"
          >
            <template #icon>
              <M3Icon :name="isSynced ? 'check' : 'sync'" size="sm" />
            </template>
            <span class="hidden sm:inline">{{ isSynced ? 'Commands synced' : 'Sync commands' }}</span>
            <span class="sm:hidden">{{ isSynced ? 'Synced' : 'Sync' }}</span>
          </M3Button>
        </div>
      </header>

      <main class="flex-1 p-4 sm:p-6 lg:p-8 pb-24 max-w-5xl w-full mx-auto">
        <div v-if="isLoading" class="min-h-[60vh] flex flex-col items-center justify-center text-center gap-5">
          <BotAvatar size="xl" shadow />
          <div class="flex items-center gap-3">
            <span class="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <span class="text-base font-medium text-on-surface">Loading server configuration...</span>
          </div>
          <p class="text-xs text-on-surface-variant">
            Connecting to your Discord server
          </p>
        </div>

        <div v-else-if="!isReady && lastError" class="min-h-[60vh] flex items-center justify-center">
          <M3Card variant="outlined" padding="lg" class="max-w-md w-full text-center space-y-4">
            <div class="w-12 h-12 rounded-xl bg-error-container text-on-error-container mx-auto flex items-center justify-center">
              <M3Icon name="warning" size="md" />
            </div>
            <div class="space-y-1">
              <h2 class="text-lg font-medium text-on-surface">Failed to load server</h2>
              <p class="text-sm text-on-surface-variant">{{ lastError }}</p>
            </div>
            <div class="flex justify-center gap-3 pt-1">
              <M3Button variant="filled" size="sm" @click="retryConnection">Try again</M3Button>
              <M3Button variant="outlined" size="sm" to="/servers">Back to servers</M3Button>
            </div>
          </M3Card>
        </div>

        <slot v-else-if="isReady" />
      </main>
    </div>

    <ServerSaveBar
      :is-saved="isSaved"
      :is-saving="isSaving"
      :pending-changes="pendingChanges"
      :users="users"
      :users-data="usersData"
      :auth-user="authUser"
      @save="save"
    />
    <transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isReady && (connectionState === 'reconnecting' || connectionState === 'disconnected' || connectionState === 'error')"
        class="fixed inset-0 z-[100] bg-surface/92 backdrop-blur-xs flex items-center justify-center p-4"
        role="alertdialog"
        aria-modal="true"
        aria-live="assertive"
      >
        <M3Card variant="elevated" padding="lg" class="max-w-sm w-full text-center space-y-5">
          <BotAvatar size="xl" class="mx-auto" />
          <div class="space-y-2">
            <div class="flex items-center justify-center gap-2.5">
              <span class="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              <h2 class="text-lg font-medium text-on-surface">Reconnecting...</h2>
            </div>
            <p class="text-sm text-on-surface-variant">
              Connection to the server was lost. Attempting to reconnect automatically.
            </p>
          </div>
          <div class="flex justify-center gap-3 pt-1">
            <M3Button variant="filled" size="sm" @click="retryConnection">Reconnect now</M3Button>
            <M3Button variant="outlined" size="sm" to="/servers">Servers</M3Button>
          </div>
        </M3Card>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { computed, ref, shallowRef, watch, onMounted, onUnmounted, resolveComponent } from 'vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import M3Button from '~/components/m3/M3Button.vue'
import M3Card from '~/components/m3/M3Card.vue'
import BotAvatar from '~/components/discord/BotAvatar.vue'
import ServerSaveBar from '~/components/ServerSaveBar.vue'
import { useGuildConfigSync, closeGuildConnection } from '~/composables/confguration'

const NuxtLink = resolveComponent('NuxtLink')
const route = useRoute()
const { getGuildIconUrl, getAvatarUrl } = useAuthHelpers()
const logout = useLogout()

const isDrawerOpen = ref(false)
const authUser = ref(null)

onMounted(async () => {
  const { user } = await useAuth()
  authUser.value = user
})

const guildState = shallowRef(useGuildConfigSync())

const config = computed(() => guildState.value.config.value)
const guildInfo = computed(() => guildState.value.guildInfo.value)
const users = computed(() => guildState.value.users.value || [])
const usersData = computed(() => guildState.value.usersData.value || {})
const pendingChanges = computed(() => guildState.value.pendingChanges.value || [])
const isSaved = computed(() => guildState.value.isSaved.value)
const isSynced = computed(() => guildState.value.isSynced.value)
const isSaving = computed(() => guildState.value.isSaving.value)
const isSyncing = computed(() => guildState.value.isSyncing.value)
const isReady = computed(() => guildState.value.isReady.value)
const isLoading = computed(() => guildState.value.isLoading.value)
const connectionState = computed(() => guildState.value.connectionState.value)
const lastError = computed(() => guildState.value.lastError.value)
const save = () => guildState.value.save()
const syncCommands = () => guildState.value.syncCommands()
const retryConnection = () => {
  guildState.value = guildState.value.reconnect()
}

onUnmounted(() => {
  closeGuildConnection()
})

watch(
  () => route.params.id,
  (newId, oldId) => {
    if (newId && newId !== 'undefined' && newId !== oldId) {
      guildState.value = useGuildConfigSync()
    }
  }
)

const extractGuildId = () => {
  const paramId = route.params?.id
  if (paramId && paramId !== 'undefined') return String(paramId)
  const pathMatch = route.path.match(/^\/servers\/([^/]+)/)
  if (pathMatch?.[1] && !['undefined', 'setup'].includes(pathMatch[1])) {
    return pathMatch[1]
  }
  if (config.value?.guild_id) return String(config.value.guild_id)
  return ''
}

const lastValidGuildId = ref(extractGuildId())

const guildId = computed(() => {
  const current = extractGuildId()
  if (current) {
    lastValidGuildId.value = current
    return current
  }
  return lastValidGuildId.value
})

const navDisabled = computed(() => !isReady.value || !guildId.value)

const guildName = computed(() => {
  return guildInfo.value?.oauth2?.name || guildInfo.value?.cached?.name || (guildId.value ? `Server ${guildId.value}` : 'Server')
})

const guildIconUrl = computed(() => {
  const icon = guildInfo.value?.oauth2?.icon || guildInfo.value?.cached?.icon
  return getGuildIconUrl(guildId.value, icon)
})

const guildInitials = computed(() => {
  return guildName.value
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'S'
})

const connectionLabel = computed(() => {
  switch (connectionState.value) {
    case 'connected': return 'Connected'
    case 'connecting': return 'Connecting...'
    case 'reconnecting': return 'Reconnecting...'
    case 'error': return 'Connection error'
    default: return 'Disconnected'
  }
})

const mainNav = computed(() => [
  { id: 'overview', name: 'Overview', to: `/servers/${guildId.value}` },
])

const moderationNav = computed(() => [
  {
    id: 'moderation',
    name: 'Moderation',
    to: `/servers/${guildId.value}/moderation`,
    enabled: Boolean(config.value?.moderation),
  },
  {
    id: 'automod',
    name: 'AutoMod',
    to: `/servers/${guildId.value}/automod`,
    enabled: Boolean(config.value?.moderation?.automod),
  },
  {
    id: 'cases',
    name: 'Cases',
    to: `/servers/${guildId.value}/cases`,
    enabled: Boolean(
      config.value?.enabled_commands?.case_details ||
      config.value?.enabled_commands?.case_list ||
      config.value?.enabled_commands?.case_last
    ),
  },
])

const activityNav = computed(() => [
  {
    id: 'levels',
    name: 'Levels',
    to: `/servers/${guildId.value}/levels`,
    enabled: Boolean(config.value?.levels),
  },
  {
    id: 'top',
    name: 'Leaderboards',
    to: `/servers/${guildId.value}/top`,
    enabled: Boolean(config.value?.top),
  },
])

const isActive = (id) => {
  const path = route.path
  if (id === 'overview') return path === `/servers/${guildId.value}` || path === `/servers/${guildId.value}/`
  return path.includes(`/servers/${guildId.value}/${id}`)
}

const currentSectionTitle = computed(() => {
  if (route.path.includes('/moderation')) return 'Moderation'
  if (route.path.includes('/automod')) return 'AutoMod'
  if (route.path.includes('/cases')) return 'Cases'
  if (route.path.includes('/levels')) return 'Levels'
  if (route.path.includes('/top')) return 'Leaderboards'
  return 'Overview'
})
</script>
