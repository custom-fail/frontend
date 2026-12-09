<template>
  <div class="min-h-screen bg-surface text-on-surface flex items-center justify-center p-4">
    <M3Card variant="outlined" padding="lg" class="max-w-md w-full text-center space-y-4">
      <div class="w-12 h-12 rounded-xl bg-error-container text-on-error-container mx-auto flex items-center justify-center">
        <M3Icon name="warning" size="md" />
      </div>
      <h1 class="text-2xl font-normal text-on-surface">Access restricted</h1>
      <p class="text-sm text-on-surface-variant">
        You do not have permission to view this resource, or your session has expired.
      </p>
      <div class="flex justify-center gap-3 pt-2">
        <M3Button variant="filled" :href="getLoginUrl()">Sign in with Discord</M3Button>
        <M3Button variant="outlined" to="/">Home</M3Button>
      </div>
    </M3Card>
  </div>
</template>

<script setup>
import M3Card from '~/components/m3/M3Card.vue'
import M3Button from '~/components/m3/M3Button.vue'
import M3Icon from '~/components/m3/M3Icon.vue'

definePageMeta({
  layout: 'none',
})

const { getLoginUrl } = useAuthHelpers()
</script>
