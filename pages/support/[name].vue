<template>
  <div v-if="entry" class="flex gap-10">
    <article class="flex-1 min-w-0 max-w-3xl">
      <div class="mb-4 flex items-center gap-1.5 text-xs text-on-surface-variant">
        <NuxtLink to="/support" class="hover:text-primary">Docs</NuxtLink>
        <span>/</span>
        <span>{{ entry.doc.section }}</span>
      </div>

      <div class="docs-prose" v-html="entry.doc.html" />

      <div class="mt-12 pt-6 border-t border-outline-variant grid sm:grid-cols-2 gap-4">
        <M3Card
          v-if="entry.prev"
          :to="`/support/${entry.prev.slug}`"
          variant="outlined"
          padding="md"
          interactive
        >
          <p class="text-xs text-on-surface-variant">Previous</p>
          <p class="text-sm font-medium text-on-surface mt-0.5">{{ entry.prev.title }}</p>
        </M3Card>
        <div v-else />

        <M3Card
          v-if="entry.next"
          :to="`/support/${entry.next.slug}`"
          variant="outlined"
          padding="md"
          interactive
          class="sm:text-right"
        >
          <p class="text-xs text-on-surface-variant">Next</p>
          <p class="text-sm font-medium text-on-surface mt-0.5">{{ entry.next.title }}</p>
        </M3Card>
      </div>
    </article>

    <aside
      v-if="entry.doc.toc.length > 0"
      class="hidden xl:block w-52 shrink-0 sticky top-24 self-start space-y-2"
    >
      <p class="text-xs font-medium text-on-surface">On this page</p>
      <ul class="space-y-1.5 border-l border-outline-variant pl-3">
        <li v-for="item in entry.doc.toc" :key="item.id">
          <a
            :href="`#${item.id}`"
            :class="[
              'block text-xs text-on-surface-variant hover:text-primary transition-colors',
              item.level === 3 ? 'pl-2.5' : ''
            ]"
          >
            {{ item.text }}
          </a>
        </li>
      </ul>
    </aside>
  </div>

  <M3Card v-else variant="outlined" padding="lg" class="max-w-md mx-auto text-center space-y-4">
    <h1 class="text-xl font-medium text-on-surface">Article not found</h1>
    <p class="text-sm text-on-surface-variant">
      The documentation page you requested doesn't exist.
    </p>
    <M3Button variant="filled" to="/support">Browse documentation</M3Button>
  </M3Card>
</template>

<script setup>
import { computed } from 'vue'
import M3Card from '~/components/m3/M3Card.vue'
import M3Button from '~/components/m3/M3Button.vue'
import { useDocs } from '~/composables/support'

definePageMeta({
  layout: 'support',
})

const route = useRoute()
const { getDocBySlug } = useDocs()

const entry = computed(() => getDocBySlug(String(route.params.name || '')))

useHead(() => ({
  title: entry.value ? `${entry.value.doc.title} — Custom Docs` : 'Documentation — Custom',
}))
</script>
