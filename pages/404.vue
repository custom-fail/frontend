<template>
  <div class="min-h-screen bg-surface text-on-surface flex items-center justify-center p-4">
    <M3Card variant="outlined" padding="lg" class="max-w-md w-full text-center space-y-4">
      <M3Badge tone="warning">404</M3Badge>
      <h1 class="text-2xl font-normal text-on-surface">Page not found</h1>
      <p class="text-sm text-on-surface-variant">
        The page you are looking for doesn't exist or was moved.
      </p>
      <div class="pt-2">
        <M3Button variant="filled" to="/">Back to home</M3Button>
      </div>
    </M3Card>
  </div>
</template>

<script setup>
import M3Card from '~/components/m3/M3Card.vue'
import M3Badge from '~/components/m3/M3Badge.vue'
import M3Button from '~/components/m3/M3Button.vue'

definePageMeta({
  layout: 'none',
})
</script>
