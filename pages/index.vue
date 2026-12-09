<template>
  <div class="bg-surface text-on-surface scroll-smooth">
    <section id="hero-section" class="relative overflow-hidden bg-[linear-gradient(180deg,_#fbe46b_0%,_#fce878_45%,_#f2d243_100%)]">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-20 sm:pt-20 sm:pb-24 lg:py-40 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div class="lg:col-span-7 text-center lg:text-left flex flex-col items-center lg:items-start">
          <h1 class="text-4xl sm:text-5xl lg:text-[54px] font-normal tracking-tight leading-[1.12] text-on-primary-container">
            Calm, fast moderation for your Discord server.
          </h1>

          <p class="mt-5 text-base sm:text-lg text-on-primary-container/75 leading-relaxed max-w-xl">
            Slash commands, custom AutoMod rules, case history, and activity leaderboards — all configured from one dashboard.
          </p>

          <div class="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3">
            <M3Button variant="filled" size="lg" :href="getInviteUrl()" external class="!bg-on-primary-container !text-primary-container">
              <template #icon><M3Icon name="add" size="sm" /></template>
              Add to Discord
            </M3Button>

            <M3Button v-if="isAuthenticated" variant="outlined" size="lg" to="/servers" class="!bg-surface/85 !border-on-primary-container/20 !text-on-primary-container hover:!bg-surface">
              <template #icon><M3Icon name="dashboard" size="sm" /></template>
              Open Dashboard
            </M3Button>
            <M3Button v-else variant="outlined" size="lg" :href="getLoginUrl()" class="!bg-surface/85 !border-on-primary-container/20 !text-on-primary-container hover:!bg-surface">
              <template #icon><M3Icon name="discord" size="sm" /></template>
              Sign in with Discord
            </M3Button>
          </div>

          <div class="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-2">
            <a
              v-for="link in sectionLinks"
              :key="link.href"
              :href="link.href"
              class="m3-state-layer inline-flex items-center h-8 px-3.5 rounded-lg border border-on-primary-container/15 bg-on-primary-container/8 text-xs font-medium text-on-primary-container hover:bg-on-primary-container/14 transition-colors"
            >
              {{ link.label }}
            </a>
          </div>
        </div>

        <div class="lg:col-span-5 flex items-center justify-center order-first lg:order-last">
          <svg
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            class="w-28 h-28 sm:w-36 sm:h-36 lg:w-64 lg:h-64 text-on-primary-container select-none"
            aria-label="Custom bot mark"
          >
            <path
              d="M10 32L36 50L10 68"
              stroke="currentColor"
              stroke-width="11"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M90 32L64 50L90 68"
              stroke="currentColor"
              stroke-width="11"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      </div>
    </section>

    <section id="moderation" class="border-t border-outline-variant bg-surface-container-low/70">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div class="lg:col-span-5 space-y-4">
          <p class="text-xs font-medium text-primary">Moderation</p>
          <h2 class="text-3xl font-normal text-on-surface leading-tight">
            Slash commands and right-click context menus.
          </h2>
          <p class="text-sm text-on-surface-variant leading-relaxed">
            Enable only the commands your moderators need. Switch between Discord native timeouts and mute roles, notify punished users by DM, and log every action automatically.
          </p>
          <div class="flex flex-wrap gap-1.5 pt-2">
            <span
              v-for="cmd in ['timeout', 'mute', 'warn', 'kick', 'ban', 'clear']"
              :key="cmd"
              class="font-mono text-xs bg-primary-container/60 text-on-primary-container px-2.5 py-1 rounded-md"
            >
              /{{ cmd }}
            </span>
          </div>
        </div>

        <div class="lg:col-span-7">
          <DiscordContextModalPreview />
        </div>
      </div>
    </section>

    <section id="automod" class="border-t border-outline-variant bg-surface">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div class="lg:col-span-7 order-2 lg:order-1">
          <DiscordAutoModPreview />
        </div>

        <div class="lg:col-span-5 order-1 lg:order-2 space-y-4">
          <p class="text-xs font-medium text-primary">AutoMod</p>
          <h2 class="text-3xl font-normal text-on-surface leading-tight">
            Custom rules with built-in Discord AutoMod integration.
          </h2>
          <p class="text-sm text-on-surface-variant leading-relaxed">
            Works alongside Discord's native AutoMod to log blocked messages and record moderation cases automatically. You can also build custom regex, scam link, invite, and caps filters with channel and role ignores.
          </p>
        </div>
      </div>
    </section>

    <section id="cases" class="border-t border-outline-variant bg-surface-container-low/70">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div class="lg:col-span-5 space-y-4">
          <p class="text-xs font-medium text-primary">Cases</p>
          <h2 class="text-3xl font-normal text-on-surface leading-tight">
            Searchable punishment history for every member.
          </h2>
          <p class="text-sm text-on-surface-variant leading-relaxed">
            Every warning, timeout, kick, and ban is recorded as a numbered case. Moderators can look up past offenses, edit reasons, or clean up history directly inside Discord.
          </p>
          <div class="flex flex-wrap gap-1.5 pt-2">
            <span
              v-for="cmd in ['case details', 'case list', 'case last', 'case edit', 'case remove']"
              :key="cmd"
              class="font-mono text-xs bg-primary-container/60 text-on-primary-container px-2.5 py-1 rounded-md"
            >
              /{{ cmd }}
            </span>
          </div>
        </div>

        <div class="lg:col-span-7">
          <DiscordEmbedPreview
            command="case details"
            invoker="Moderator"
            timestamp="23:50"
            authorName="moderator 494386855974928386"
            color="#7c7767"
            :lines="[
              { label: 'Member', value: '@Member', mention: true },
              { label: 'Action', value: 'Warn' },
              { label: 'Reason', value: 'Repeated off-topic messages' },
            ]"
            footer="Case #42 • Today at 23:50"
          />
        </div>
      </div>
    </section>

    <section id="activity" class="border-t border-outline-variant bg-surface">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div class="lg:col-span-7 order-2 lg:order-1">
          <DiscordEmbedPreview
            command="top week me"
            invoker="Alex"
            timestamp="Today at 12:15"
            title="Top of the week for Alex"
            color="#3f6836"
            :description="[
              'You are **4** with **412** messages',
              '',
              'You need **268** messages to be **1**',
              'You need **128** messages to be **2**',
              'You need **48** messages to be **3**',
              '',
              '**48** messages to beat next user',
              '**35** messages for user before (to you)',
            ].join('\n')"
          />
        </div>

        <div class="lg:col-span-5 order-1 lg:order-2 space-y-4">
          <p class="text-xs font-medium text-primary">Activity</p>
          <h2 class="text-3xl font-normal text-on-surface leading-tight">
            Reward active members with daily and weekly leaderboards.
          </h2>
          <p class="text-sm text-on-surface-variant leading-relaxed">
            Track daily and weekly message leaderboards with optional webhook recaps. Members can check server rankings and their own progress anytime with <code class="text-primary">/top day</code> and <code class="text-primary">/top week</code>.
          </p>
        </div>
      </div>
    </section>

    <section class="border-t border-outline-variant bg-surface-container-low/70">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center flex flex-col items-center gap-4">
        <BotAvatar size="xl" />
        <h2 class="text-2xl sm:text-3xl font-normal text-on-surface">
          Ready to add Custom to your server?
        </h2>
        <p class="text-sm text-on-surface-variant max-w-md">
          Invite the bot and configure moderation, AutoMod, cases, and leaderboards from one dashboard.
        </p>
        <div class="flex flex-wrap justify-center gap-3 pt-2">
          <M3Button variant="filled" size="lg" :href="getInviteUrl()" external>
            <template #icon><M3Icon name="add" size="sm" /></template>
            Add to Discord
          </M3Button>
          <M3Button variant="outlined" size="lg" :to="isAuthenticated ? '/servers' : undefined" :href="!isAuthenticated ? getLoginUrl() : undefined">
            {{ isAuthenticated ? 'Open Dashboard' : 'Sign in with Discord' }}
          </M3Button>
        </div>
      </div>
    </section>

    <footer class="border-t border-outline-variant bg-surface">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-on-surface-variant">
        <div class="flex items-center gap-2.5">
          <BotAvatar size="xs" />
          <span class="font-medium text-on-surface">Custom Bot</span>
        </div>
        <div class="flex flex-wrap items-center gap-6">
          <a href="https://discord.gg/7HUDwwZjGt" target="_blank" rel="noopener noreferrer" class="hover:text-on-surface transition-colors">
            Support Server
          </a>
          <a :href="getInviteUrl()" target="_blank" rel="noopener noreferrer" class="hover:text-on-surface transition-colors">
            Invite Bot
          </a>
          <a href="https://github.com/custom-fail/" target="_blank" rel="noopener noreferrer" class="hover:text-on-surface transition-colors">
            GitHub
          </a>
          <NuxtLink to="/support" class="hover:text-on-surface transition-colors">
            Documentation
          </NuxtLink>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import M3Button from '~/components/m3/M3Button.vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import BotAvatar from '~/components/discord/BotAvatar.vue'
import DiscordEmbedPreview from '~/components/discord/DiscordEmbedPreview.vue'
import DiscordContextModalPreview from '~/components/discord/DiscordContextModalPreview.vue'
import DiscordAutoModPreview from '~/components/discord/DiscordAutoModPreview.vue'

definePageMeta({
  layout: 'main',
})

const { getLoginUrl, getInviteUrl } = useAuthHelpers()
const isAuthenticated = ref(false)

const sectionLinks = [
  { label: 'Moderation', href: '#moderation' },
  { label: 'AutoMod', href: '#automod' },
  { label: 'Cases', href: '#cases' },
  { label: 'Activity', href: '#activity' },
]

onMounted(async () => {
  const { authenticated } = await useAuth()
  isAuthenticated.value = authenticated
})
</script>
