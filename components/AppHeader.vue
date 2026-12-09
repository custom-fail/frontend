<template>
  <header class="sticky top-0 z-40 h-16 bg-surface border-b border-outline-variant">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
      <NuxtLink to="/" class="flex items-center gap-3">
        <BotAvatar size="sm" />
        <span class="text-lg font-medium tracking-tight text-on-surface">Custom</span>
      </NuxtLink>

      <nav class="hidden md:flex items-center gap-1">
        <M3Button variant="text" to="/support">Documentation</M3Button>
        <M3Button variant="text" :href="getInviteUrl()" external>
          Invite Bot
        </M3Button>
      </nav>

      <div class="flex items-center gap-2">
        <template v-if="auth.authenticated && auth.user">
          <M3Button variant="tonal" to="/servers">
            <template #icon><M3Icon name="dashboard" size="sm" /></template>
            Dashboard
          </M3Button>
          <div class="hidden sm:flex items-center gap-2 pl-1.5 pr-1 py-1 rounded-full bg-surface-container border border-outline-variant">
            <img
              v-if="getAvatarUrl(auth.user)"
              :src="getAvatarUrl(auth.user)"
              :alt="auth.user.username"
              class="w-7 h-7 rounded-full object-cover"
            />
            <span class="text-xs font-medium text-on-surface pr-1">{{ auth.user.global_name || auth.user.username }}</span>
            <button
              @click="logout"
              title="Log out"
              class="m3-state-layer w-7 h-7 rounded-full flex items-center justify-center text-on-surface-variant hover:text-error cursor-pointer"
            >
              <M3Icon name="logout" size="sm" />
            </button>
          </div>
        </template>
        <template v-else>
          <M3Button variant="filled" :href="getLoginUrl()">
            <template #icon><M3Icon name="discord" size="sm" /></template>
            Sign in with Discord
          </M3Button>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import M3Button from '~/components/m3/M3Button.vue'
import BotAvatar from '~/components/discord/BotAvatar.vue'

const { getLoginUrl, getInviteUrl, getAvatarUrl } = useAuthHelpers()
const logout = useLogout()

const auth = reactive({
  authenticated: false,
  user: null,
})

onMounted(async () => {
  const res = await useAuth()
  auth.authenticated = res.authenticated
  auth.user = res.user
})
</script>
