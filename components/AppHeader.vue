<template>
  <header
    :class="[
      'sticky top-0 z-40 h-16 border-b transition-colors duration-300',
      isOverHero
        ? 'bg-[#fbe46b]/95 backdrop-blur-md border-transparent'
        : 'bg-surface/95 backdrop-blur-md border-outline-variant'
    ]"
  >
    <div class="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
      <NuxtLink to="/" class="flex items-center gap-3">
        <BotAvatar size="sm" />
        <span
          :class="[
            'text-lg font-medium tracking-tight transition-colors duration-300',
            isOverHero ? 'text-on-primary-container' : 'text-on-surface'
          ]"
        >
          Custom
        </span>
      </NuxtLink>

      <nav class="hidden md:flex items-center gap-1">
        <M3Button
          variant="text"
          to="/support/commands"
          :class="isOverHero ? '!text-on-primary-container' : ''"
        >
          Commands
        </M3Button>
        <M3Button
          variant="text"
          to="/support"
          :class="isOverHero ? '!text-on-primary-container' : ''"
        >
          Documentation
        </M3Button>
        <M3Button
          variant="text"
          href="https://discord.gg/7HUDwwZjGt"
          external
          :class="isOverHero ? '!text-on-primary-container' : ''"
        >
          Support Server
        </M3Button>
      </nav>

      <div class="flex items-center gap-2">
        <template v-if="auth.authenticated && auth.user">
          <M3Button
            variant="tonal"
            to="/servers"
            :class="isOverHero ? '!bg-on-primary-container/12 !text-on-primary-container' : ''"
          >
            <template #icon><M3Icon name="dashboard" size="sm" /></template>
            Dashboard
          </M3Button>
          <div
            :class="[
              'hidden sm:flex items-center gap-2 pl-1.5 pr-1 py-1 rounded-full border transition-colors duration-300',
              isOverHero
                ? 'bg-on-primary-container/10 border-on-primary-container/15'
                : 'bg-surface-container border-outline-variant'
            ]"
          >
            <img
              v-if="getAvatarUrl(auth.user)"
              :src="getAvatarUrl(auth.user)"
              :alt="auth.user.username"
              class="w-7 h-7 rounded-full object-cover"
            />
            <span
              :class="[
                'text-xs font-medium pr-1 transition-colors duration-300',
                isOverHero ? 'text-on-primary-container' : 'text-on-surface'
              ]"
            >
              {{ auth.user.global_name || auth.user.username }}
            </span>
            <button
              @click="logout"
              title="Log out"
              :class="[
                'm3-state-layer w-7 h-7 rounded-full flex items-center justify-center hover:text-error cursor-pointer transition-colors duration-300',
                isOverHero ? 'text-on-primary-container/80' : 'text-on-surface-variant'
              ]"
            >
              <M3Icon name="logout" size="sm" />
            </button>
          </div>
        </template>
        <template v-else>
          <M3Button
            variant="filled"
            :href="getLoginUrl()"
            :class="isOverHero ? '!bg-on-primary-container !text-primary-container' : ''"
          >
            <template #icon><M3Icon name="discord" size="sm" /></template>
            Sign in with Discord
          </M3Button>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup>
import { reactive, ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import M3Button from '~/components/m3/M3Button.vue'
import BotAvatar from '~/components/discord/BotAvatar.vue'

const route = useRoute()
const { getLoginUrl, getAvatarUrl } = useAuthHelpers()
const logout = useLogout()

const auth = reactive({
  authenticated: false,
  user: null,
})

const isOverHero = ref(route.path === '/')

const updateHeroState = () => {
  if (route.path !== '/') {
    isOverHero.value = false
    return
  }
  const hero = document.getElementById('hero-section')
  if (!hero) {
    isOverHero.value = window.scrollY < 420
    return
  }
  isOverHero.value = hero.getBoundingClientRect().bottom > 64
}

watch(
  () => route.path,
  async () => {
    await nextTick()
    updateHeroState()
  }
)

onMounted(async () => {
  updateHeroState()
  window.addEventListener('scroll', updateHeroState, { passive: true })
  window.addEventListener('resize', updateHeroState, { passive: true })

  const res = await useAuth()
  auth.authenticated = res.authenticated
  auth.user = res.user
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateHeroState)
  window.removeEventListener('resize', updateHeroState)
})
</script>
