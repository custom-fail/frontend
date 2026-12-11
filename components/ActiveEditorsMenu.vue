<template>
  <div v-if="editors.length > 0" ref="rootEl" class="relative">
    <button
      type="button"
      @click="isOpen = !isOpen"
      :aria-expanded="isOpen"
      title="Active editors connected to this server"
      :class="[
        'm3-state-layer inline-flex items-center gap-2 h-9 pl-2 pr-3 rounded-full border transition-colors cursor-pointer',
        isOpen
          ? 'border-primary bg-surface-container-low text-on-surface'
          : 'border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
      ]"
    >
      <div class="flex items-center -space-x-2">
        <template v-for="editor in visibleAvatars" :key="editor.id">
          <img
            v-if="editor.avatarUrl"
            :src="editor.avatarUrl"
            :alt="editor.name"
            class="w-6 h-6 rounded-full object-cover ring-2 ring-surface-container-lowest bg-surface-container"
          />
          <span
            v-else
            class="w-6 h-6 rounded-full ring-2 ring-surface-container-lowest bg-primary-container text-on-primary-container text-[10px] font-medium inline-flex items-center justify-center"
          >
            {{ editor.initial }}
          </span>
        </template>
        <span
          v-if="extraCount > 0"
          class="w-6 h-6 rounded-full ring-2 ring-surface-container-lowest bg-secondary-container text-on-secondary-container text-[10px] font-medium inline-flex items-center justify-center"
        >
          +{{ extraCount }}
        </span>
      </div>

      <span class="hidden sm:inline text-xs font-medium">
        {{ editors.length }} {{ editors.length === 1 ? 'user' : 'users' }}
      </span>
      <M3Icon
        name="chevron-right"
        size="xs"
        :class="['transition-transform duration-150', isOpen ? '-rotate-90' : 'rotate-90']"
      />
    </button>

    <transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 -translate-y-1 scale-[0.98]"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 -translate-y-1 scale-[0.98]"
    >
      <div
        v-if="isOpen"
        class="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl bg-surface-container-lowest border border-outline-variant m3-elevation-2 overflow-hidden z-50"
      >
        <div class="px-4 py-2.5 border-b border-outline-variant bg-surface-container-low flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-on-surface">
            Active editors ({{ editors.length }})
          </span>
          <span class="w-2 h-2 rounded-full bg-tertiary" />
        </div>

        <div class="max-h-72 overflow-y-auto divide-y divide-outline-variant/60">
          <div
            v-for="editor in editors"
            :key="editor.id"
            class="px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <div class="relative shrink-0">
                <img
                  v-if="editor.avatarUrl"
                  :src="editor.avatarUrl"
                  :alt="editor.name"
                  class="w-8 h-8 rounded-full object-cover bg-surface-container"
                />
                <span
                  v-else
                  class="w-8 h-8 rounded-full bg-primary-container text-on-primary-container text-xs font-medium inline-flex items-center justify-center"
                >
                  {{ editor.initial }}
                </span>
                <span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-tertiary ring-2 ring-surface-container-lowest" />
              </div>

              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <p class="text-xs font-medium text-on-surface truncate">
                    {{ editor.name }}
                  </p>
                  <span
                    v-if="editor.isSelf"
                    class="text-[10px] font-medium text-primary bg-primary-container/60 px-1.5 py-0.2 rounded shrink-0"
                  >
                    You
                  </span>
                </div>
                <p v-if="editor.username" class="text-[11px] text-on-surface-variant truncate">
                  @{{ editor.username }}
                </p>
              </div>
            </div>

            <span
              v-if="editor.sessions > 1"
              class="shrink-0 text-[11px] font-medium bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full"
            >
              {{ editor.sessions }} sessions
            </span>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import M3Icon from '~/components/m3/M3Icon.vue'

const props = defineProps({
  users: { type: Array, default: () => [] },
  usersData: { type: Object, default: () => ({}) },
  authUser: { type: Object, default: null },
})

const { getAvatarUrl } = useAuthHelpers()
const rootEl = ref(null)
const isOpen = ref(false)

const editors = computed(() => {
  const counts = new Map()
  const order = []

  for (const entry of props.users || []) {
    if (entry === null || entry === undefined) continue
    let id = null
    let explicitSessions = null

    if (typeof entry === 'string' || typeof entry === 'number') {
      id = String(entry)
    } else if (typeof entry === 'object') {
      id = String(entry.id ?? entry.user_id ?? entry.user?.id ?? '')
      if (typeof entry.sessions === 'number') explicitSessions = entry.sessions
      else if (typeof entry.session_count === 'number') explicitSessions = entry.session_count
    }

    if (!id) continue
    if (!counts.has(id)) {
      order.push(id)
      counts.set(id, explicitSessions ?? 1)
    } else {
      counts.set(id, explicitSessions ?? counts.get(id) + 1)
    }
  }

  const selfId = props.authUser?.id ? String(props.authUser.id) : null

  return order.map((id) => {
    const info = props.usersData?.[id] || (selfId === id ? props.authUser : null)
    const name = info?.global_name || info?.username || `User ${id}`
    const username = info?.username || ''
    const dataSessions = info?.sessions ?? info?.session_count
    const sessions = typeof dataSessions === 'number' ? dataSessions : counts.get(id) || 1
    return {
      id,
      name,
      username,
      avatarUrl: info ? getAvatarUrl(info) : null,
      initial: (name[0] || 'U').toUpperCase(),
      sessions,
      isSelf: Boolean(selfId && id === selfId),
    }
  })
})

const visibleAvatars = computed(() => editors.value.slice(0, 4))
const extraCount = computed(() => Math.max(0, editors.value.length - 4))

const handleClickOutside = (e) => {
  if (!isOpen.value) return
  if (rootEl.value && !rootEl.value.contains(e.target)) {
    isOpen.value = false
  }
}

const handleKeydown = (e) => {
  if (e.key === 'Escape') isOpen.value = false
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  window.removeEventListener('keydown', handleKeydown)
})
</script>
