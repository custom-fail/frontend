<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div class="space-y-1">
        <h1 class="text-3xl font-normal text-on-surface">Select a server</h1>
        <p class="text-sm text-on-surface-variant">
          Servers where you have Manage Server or Administrator permissions.
        </p>
      </div>

      <M3TextField
        v-model="search"
        placeholder="Search servers"
        class="w-full md:w-72"
      >
        <template #leading>
          <M3Icon name="search" size="sm" class="text-on-surface-variant" />
        </template>
      </M3TextField>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <button
        v-for="f in filters"
        :key="f.id"
        type="button"
        @click="filterMode = f.id"
        :class="[
          'm3-state-layer inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border',
          filterMode === f.id
            ? 'bg-secondary-container text-on-secondary-container border-transparent'
            : 'bg-surface-container-lowest text-on-surface-variant border-outline hover:text-on-surface'
        ]"
      >
        <M3Icon v-if="filterMode === f.id" name="check" size="xs" />
        <span>{{ f.label }} ({{ f.count }})</span>
      </button>
    </div>

    <div v-if="loading" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="i in 6"
        :key="i"
        class="h-36 rounded-xl bg-surface-container animate-pulse border border-outline-variant"
      />
    </div>

    <M3Card v-else-if="errorMsg" variant="outlined" padding="lg" class="text-center space-y-4">
      <M3Icon name="warning" size="xl" class="text-error mx-auto" />
      <div class="space-y-1">
        <h2 class="font-medium text-lg text-on-surface">Could not load servers</h2>
        <p class="text-sm text-on-surface-variant">{{ errorMsg }}</p>
      </div>
      <M3Button variant="tonal" @click="fetchGuilds">Retry</M3Button>
    </M3Card>

    <M3Card v-else-if="filteredGuilds.length === 0" variant="outlined" padding="lg" class="text-center space-y-2">
      <M3Icon name="discord" size="xl" class="text-on-surface-variant mx-auto" />
      <h2 class="font-medium text-lg text-on-surface">No matching servers</h2>
      <p class="text-sm text-on-surface-variant">
        Make sure you have Manage Server permissions on at least one Discord server.
      </p>
    </M3Card>

    <div v-else class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <M3Card
        v-for="guild in filteredGuilds"
        :key="guild.id"
        variant="outlined"
        padding="none"
        class="overflow-hidden flex flex-col justify-between group hover:m3-elevation-2"
      >
        <div class="relative h-36 bg-surface-container-high overflow-hidden flex items-center justify-center border-b border-outline-variant/60">
          <img
            v-if="guild.iconUrl"
            :src="guild.iconUrl"
            :alt="guild.name"
            class="absolute inset-0 w-full h-full object-cover scale-125 blur-lg opacity-55 group-hover:scale-130 transition-transform duration-300"
          />
          <div
            v-else
            class="absolute inset-0 bg-gradient-to-br from-primary-container/70 via-secondary-container/60 to-surface-container"
          />
          <div class="absolute inset-0 bg-white/15" />

          <img
            v-if="guild.iconUrl"
            :src="guild.iconUrl"
            :alt="guild.name"
            class="relative z-10 w-20 h-20 rounded-full object-cover m3-elevation-2 ring-4 ring-surface-container-lowest"
          />
          <div
            v-else
            class="relative z-10 w-20 h-20 rounded-full bg-primary-container text-on-primary-container font-medium text-2xl flex items-center justify-center m3-elevation-2 ring-4 ring-surface-container-lowest"
          >
            {{ getInitials(guild.name) }}
          </div>

          <div class="absolute top-3 right-3 z-10">
            <M3Badge :tone="guild.isMutual ? 'success' : 'neutral'">
              {{ guild.isMutual ? 'Added' : 'Not added' }}
            </M3Badge>
          </div>
        </div>

        <div class="p-4 flex items-center justify-between gap-3 bg-surface-container-lowest">
          <div class="min-w-0">
            <h2 class="font-medium text-base text-on-surface truncate">{{ guild.name }}</h2>
            <p class="text-xs text-on-surface-variant mt-0.5">
              {{ guild.owner ? 'Owner' : 'Manager' }}
            </p>
          </div>

          <M3Button v-if="guild.isMutual" variant="filled" size="sm" :to="`/servers/${guild.id}`" class="shrink-0">
            Open
          </M3Button>
          <M3Button v-else variant="outlined" size="sm" :href="getInviteUrl(guild.id)" external class="shrink-0">
            <template #icon><M3Icon name="add" size="sm" /></template>
            Invite
          </M3Button>
        </div>
      </M3Card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import M3Card from '~/components/m3/M3Card.vue'
import M3Button from '~/components/m3/M3Button.vue'
import M3Badge from '~/components/m3/M3Badge.vue'
import M3TextField from '~/components/m3/M3TextField.vue'
import M3Icon from '~/components/m3/M3Icon.vue'

definePageMeta({
  middleware: 'auth',
  layout: 'default',
  ssr: false,
})

const { getGuildIconUrl, getInviteUrl, hasManagePermissions, getLoginUrl } = useAuthHelpers()
const { getGuilds } = useLoginControls()

const loading = ref(true)
const errorMsg = ref('')
const rawGuilds = ref([])
const mutualIds = ref([])
const search = ref('')
const filterMode = ref('all')

const fetchGuilds = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await getGuilds()
    rawGuilds.value = res.guilds || []
    mutualIds.value = res.mutual || []
  } catch (err) {
    if (err.message === 'UNAUTHORIZED') {
      navigateTo(getLoginUrl(), { external: true })
      return
    }
    errorMsg.value = err.message || 'Could not load guilds from backend.'
  } finally {
    loading.value = false
  }
}

onMounted(fetchGuilds)

const manageableGuilds = computed(() => {
  return rawGuilds.value
    .filter((g) => hasManagePermissions(g))
    .map((g) => ({
      ...g,
      isMutual: mutualIds.value.includes(g.id),
      iconUrl: getGuildIconUrl(g.id, g.icon, 256),
    }))
    .sort((a, b) => Number(b.isMutual) - Number(a.isMutual) || a.name.localeCompare(b.name))
})

const filters = computed(() => [
  { id: 'all', label: 'All', count: manageableGuilds.value.length },
  { id: 'mutual', label: 'Added', count: manageableGuilds.value.filter((g) => g.isMutual).length },
  { id: 'invite', label: 'Not added', count: manageableGuilds.value.filter((g) => !g.isMutual).length },
])

const filteredGuilds = computed(() => {
  const q = search.value.trim().toLowerCase()
  return manageableGuilds.value.filter((g) => {
    if (filterMode.value === 'mutual' && !g.isMutual) return false
    if (filterMode.value === 'invite' && g.isMutual) return false
    if (q && !g.name.toLowerCase().includes(q)) return false
    return true
  })
})

const getInitials = (name) => {
  return (name || 'S')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
}
</script>
