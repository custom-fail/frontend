<template>
  <div class="bg-surface text-on-surface scroll-smooth">
    <section class="max-w-3xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center flex flex-col items-center">
      <BotAvatar size="hero" online shadow />

      <div class="mt-7 inline-flex items-center gap-2">
        <span class="text-xl font-medium text-on-surface">Custom</span>
        <span class="inline-flex items-center gap-0.5 bg-primary-container text-on-primary-container text-[11px] font-medium px-2 py-0.5 rounded uppercase tracking-wide">
          <M3Icon name="check" size="xs" class="!w-3 !h-3" />
          APP
        </span>
      </div>

      <h1 class="mt-4 text-4xl sm:text-5xl font-normal tracking-tight leading-[1.15] text-on-surface">
        Calm, fast moderation for your Discord server.
      </h1>

      <p class="mt-4 text-base text-on-surface-variant leading-relaxed max-w-xl">
        Slash commands, custom AutoMod rules, case history, and activity leaderboards — all configured live from one dashboard.
      </p>

      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <M3Button variant="filled" size="lg" :href="getInviteUrl()" external>
          <template #icon><M3Icon name="add" size="sm" /></template>
          Add to Discord
        </M3Button>

        <M3Button v-if="isAuthenticated" variant="outlined" size="lg" to="/servers">
          <template #icon><M3Icon name="dashboard" size="sm" /></template>
          Open Dashboard
        </M3Button>
        <M3Button v-else variant="outlined" size="lg" :href="getLoginUrl()">
          <template #icon><M3Icon name="discord" size="sm" /></template>
          Sign in with Discord
        </M3Button>
      </div>

      <div class="mt-12 flex flex-wrap items-center justify-center gap-2">
        <a
          v-for="link in sectionLinks"
          :key="link.href"
          :href="link.href"
          class="m3-state-layer inline-flex items-center h-8 px-3.5 rounded-lg border border-outline-variant bg-surface-container-lowest text-xs font-medium text-on-surface-variant hover:text-on-surface transition-colors"
        >
          {{ link.label }}
        </a>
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
          <DiscordEmbedPreview
            command="timeout member:@Member duration:10m reason:Spamming links"
            invoker="Moderator"
            title="Case #142 • Timeout"
            description="Member has been timed out and notified via Direct Message."
            color="#d4b82c"
            :fields="[
              { name: 'User', value: '@Member (9888...0632)', inline: true },
              { name: 'Duration', value: '10 minutes', inline: true },
              { name: 'Reason', value: 'Spamming links', inline: false },
            ]"
            footer="Custom Moderation • Logged to #mod-logs"
          />
        </div>
      </div>
    </section>

    <section id="automod" class="border-t border-outline-variant bg-surface">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div class="lg:col-span-7 order-2 lg:order-1">
          <DiscordEmbedPreview
            title="AutoMod Triggered • Scam Links"
            description="Message was automatically deleted and logged."
            color="#ba1a1a"
            :fields="[
              { name: 'Channel', value: '#general', inline: true },
              { name: 'Action', value: 'Delete + Timeout (5m)', inline: true },
              { name: 'Rule', value: 'Flagged Scam Link', inline: false },
            ]"
            footer="Custom AutoMod"
          />
        </div>

        <div class="lg:col-span-5 order-1 lg:order-2 space-y-4">
          <p class="text-xs font-medium text-primary">AutoMod</p>
          <h2 class="text-3xl font-normal text-on-surface leading-tight">
            Custom rules that catch spam before moderators do.
          </h2>
          <p class="text-sm text-on-surface-variant leading-relaxed">
            Start with one-click presets for scam links, invites, caps lock, and mass mentions — or build custom regex rules with channel whitelists, role ignores, and automatic timeouts.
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
            command="case details number:42"
            invoker="Moderator"
            title="Case #42 • Warn"
            description="Issued to @Member by @Moderator"
            color="#c9a800"
            :fields="[
              { name: 'Target', value: '@Member', inline: true },
              { name: 'Moderator', value: '@Moderator', inline: true },
              { name: 'Reason', value: 'Repeated off-topic messages', inline: false },
            ]"
            footer="Use /case edit number:42 to update this reason"
          />
        </div>
      </div>
    </section>

    <section id="activity" class="border-t border-outline-variant bg-surface">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div class="lg:col-span-7 order-2 lg:order-1">
          <DiscordEmbedPreview
            command="top week all"
            invoker="CommunityMember"
            title="Weekly Activity Leaderboard"
            description="Top active members in this server over the last 7 days."
            color="#3f6836"
            :fields="[
              { name: '#1 @Alex', value: '14,820 XP', inline: true },
              { name: '#2 @Sam', value: '11,405 XP', inline: true },
              { name: '#3 @Jordan', value: '9,110 XP', inline: false },
            ]"
            footer="Use /top week me to check your rank"
          />
        </div>

        <div class="lg:col-span-5 order-1 lg:order-2 space-y-4">
          <p class="text-xs font-medium text-primary">Activity &amp; Top</p>
          <h2 class="text-3xl font-normal text-on-surface leading-tight">
            Reward active members with daily and weekly leaderboards.
          </h2>
          <p class="text-sm text-on-surface-variant leading-relaxed">
            Configure XP per message, cooldowns, and optional webhook recaps. Members can check server rankings anytime with <code class="text-primary">/top day</code> and <code class="text-primary">/top week</code>.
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
          Invite the bot and configure modules live with real-time WebSocket sync.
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

definePageMeta({
  layout: 'main',
})

const { getLoginUrl, getInviteUrl } = useAuthHelpers()
const isAuthenticated = ref(false)

const sectionLinks = [
  { label: 'Moderation', href: '#moderation' },
  { label: 'AutoMod', href: '#automod' },
  { label: 'Cases', href: '#cases' },
  { label: 'Activity & Top', href: '#activity' },
]

onMounted(async () => {
  const { authenticated } = await useAuth()
  isAuthenticated.value = authenticated
})
</script>
