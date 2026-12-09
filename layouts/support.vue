<template>
  <div class="min-h-screen flex flex-col bg-surface text-on-surface">
    <AppHeader />

    <div class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 flex gap-8">
      <aside class="hidden lg:block w-64 shrink-0 py-8 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto border-r border-outline-variant pr-4">
        <div class="space-y-6">
          <div class="space-y-1">
            <NuxtLink
              to="/support"
              :class="[
                'm3-state-layer flex items-center gap-2.5 h-10 px-3.5 rounded-full text-sm font-medium transition-colors',
                isDocsHome
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'text-on-surface-variant hover:text-on-surface'
              ]"
            >
              <M3Icon name="cases" size="sm" />
              <span>Overview</span>
            </NuxtLink>
          </div>

          <div v-for="section in sections" :key="section.name" class="space-y-1">
            <p class="px-3.5 py-1 text-xs font-medium text-on-surface-variant">
              {{ section.name }}
            </p>
            <NuxtLink
              v-for="page in section.pages"
              :key="page.slug"
              :to="`/support/${page.slug}`"
              :class="[
                'm3-state-layer flex items-center h-10 px-3.5 rounded-full text-sm transition-colors',
                currentSlug === page.slug
                  ? 'bg-secondary-container text-on-secondary-container font-medium'
                  : 'text-on-surface-variant hover:text-on-surface'
              ]"
            >
              <span class="truncate">{{ page.title }}</span>
            </NuxtLink>
          </div>
        </div>
      </aside>

      <main class="flex-1 min-w-0 py-8">
        <div class="lg:hidden mb-6 flex items-center justify-between gap-2 pb-4 border-b border-outline-variant">
          <NuxtLink to="/support" class="text-sm font-medium text-primary">
            Documentation
          </NuxtLink>
          <select
            :value="currentSlug"
            @change="onMobileSelect"
            class="h-9 rounded border border-outline bg-surface-container-lowest px-3 text-xs text-on-surface"
          >
            <option value="">Overview</option>
            <optgroup v-for="section in sections" :key="section.name" :label="section.name">
              <option v-for="page in section.pages" :key="page.slug" :value="page.slug">
                {{ page.title }}
              </option>
            </optgroup>
          </select>
        </div>

        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AppHeader from '~/components/AppHeader.vue'
import M3Icon from '~/components/m3/M3Icon.vue'
import { useDocs } from '~/composables/support'

const route = useRoute()
const router = useRouter()
const { sections } = useDocs()

const isDocsHome = computed(() => route.path === '/support' || route.path === '/support/')
const currentSlug = computed(() => {
  if (route.params.name) return String(route.params.name)
  const match = route.path.match(/^\/support\/([^/]+)\/?$/)
  return match ? match[1] : ''
})

const onMobileSelect = (e) => {
  const val = e.target.value
  router.push(val ? `/support/${val}` : '/support')
}
</script>
