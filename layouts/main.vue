<template>
  <div class="min-h-screen flex flex-col bg-surface text-on-surface">
    <AppHeader />
    <main class="flex-1">
      <slot />
    </main>
  </div>
</template>

<script setup>
import AppHeader from '~/components/AppHeader.vue'
</script>
