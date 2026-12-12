<template>
  <div class="space-y-10 max-w-4xl">
    <M3Card variant="elevated" padding="lg" class="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
      <div class="flex items-start gap-4">
        <BotAvatar size="lg" class="mt-0.5" />
        <div class="space-y-1.5">
          <h1 class="text-2xl sm:text-3xl font-normal text-on-surface">Custom Documentation</h1>
          <p class="text-sm text-on-surface-variant max-w-lg leading-relaxed">
            Learn how to invite Custom, configure Moderation, AutoMod, Cases, and Leaderboards, and sync slash commands with Discord.
          </p>
        </div>
      </div>

      <M3Button variant="filled" size="sm" to="/support/getting-started" class="shrink-0">
        Getting started
      </M3Button>
    </M3Card>

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <M3TextField
        v-model="search"
        placeholder="Search guides, commands, or topics..."
        class="w-full sm:max-w-md"
      >
        <template #leading>
          <M3Icon name="search" size="sm" class="text-on-surface-variant" />
        </template>
      </M3TextField>
      <p class="text-xs text-on-surface-variant">
        {{ totalMatched }} {{ totalMatched === 1 ? 'article' : 'articles' }}
      </p>
    </div>

    <M3Card v-if="filteredSections.length === 0" variant="outlined" padding="lg" class="text-center space-y-2">
      <p class="text-sm font-medium text-on-surface">No matching documentation found</p>
      <p class="text-xs text-on-surface-variant">Try searching for "moderation", "automod", "cases", or "top".</p>
    </M3Card>

    <div v-else class="space-y-8">
      <section v-for="section in filteredSections" :key="section.name" class="space-y-3">
        <h2 class="text-base font-medium text-on-surface">{{ section.name }}</h2>
        <div class="grid sm:grid-cols-2 gap-4">
          <M3Card
            v-for="page in section.pages"
            :key="page.slug"
            :to="`/support/${page.slug}`"
            variant="outlined"
            padding="lg"
            interactive
            class="flex items-start justify-between gap-4"
          >
            <div class="space-y-1.5 min-w-0">
              <h3 class="font-medium text-base text-on-surface">{{ page.title }}</h3>
              <p class="text-xs text-on-surface-variant leading-relaxed">
                {{ page.description }}
              </p>
            </div>
            <M3Icon name="chevron-right" size="md" class="text-on-surface-variant shrink-0 mt-0.5" />
          </M3Card>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import M3Card from '~/components/m3/M3Card.vue'
import M3Button from '~/components/m3/M3Button.vue'
import M3TextField from '~/components/m3/M3TextField.vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import BotAvatar from '~/components/discord/BotAvatar.vue'
import { useDocs } from '~/composables/support'

definePageMeta({
  layout: 'support',
})

useHead({
  title: 'Documentation — Custom',
})

const { sections } = useDocs()
const search = ref('')

const filteredSections = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return sections
  return sections
    .map((sec) => ({
      ...sec,
      pages: sec.pages.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.rawText.includes(q)
      ),
    }))
    .filter((sec) => sec.pages.length > 0)
})

const totalMatched = computed(() =>
  filteredSections.value.reduce((acc, s) => acc + s.pages.length, 0)
)
</script>
