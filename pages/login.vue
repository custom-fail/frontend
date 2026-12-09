<template>
  <div class="min-h-screen bg-surface text-on-surface flex items-center justify-center p-4">
    <M3Card variant="outlined" padding="lg" class="max-w-md w-full text-center space-y-5">
      <div class="w-12 h-12 rounded-xl bg-primary-container text-on-primary-container mx-auto flex items-center justify-center">
        <div
          v-if="status === 'loading'"
          class="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin"
        />
        <M3Icon v-else-if="status === 'error'" name="warning" size="lg" class="text-error" />
        <M3Icon v-else name="check" size="lg" class="text-tertiary" />
      </div>

      <div class="space-y-1.5">
        <h1 class="text-xl font-medium text-on-surface">
          {{ status === 'loading' ? 'Signing in with Discord' : status === 'error' ? 'Authentication failed' : 'Signed in' }}
        </h1>
        <p class="text-sm text-on-surface-variant">
          {{ message }}
        </p>
      </div>

      <div v-if="status === 'error'" class="flex justify-center gap-3 pt-2">
        <M3Button variant="filled" :href="getLoginUrl()">Try again</M3Button>
        <M3Button variant="outlined" to="/">Go home</M3Button>
      </div>
    </M3Card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import M3Card from '~/components/m3/M3Card.vue'
import M3Button from '~/components/m3/M3Button.vue'
import M3Icon from '~/components/m3/M3Icon.vue'

definePageMeta({
  layout: 'none',
})

const route = useRoute()
const { getLoginUrl } = useAuthHelpers()
const { send } = useLoginBroadcast()
const { login } = useLoginControls()

const status = ref('loading')
const message = ref('Exchanging authorization code with the backend...')

onMounted(async () => {
  const code = route.query.code
  if (!code) {
    status.value = 'error'
    message.value = 'No Discord authorization code was provided in the callback URL.'
    return
  }

  const result = await login(String(code))
  if (!result.ok) {
    status.value = 'error'
    message.value = result.error || 'Could not verify Discord login with the backend.'
    return
  }

  status.value = 'success'
  message.value = `Welcome, ${result.user?.global_name || result.user?.username}. Redirecting to your servers...`

  const redirectTo = localStorage.getItem('redirectTo')
  if (redirectTo) localStorage.removeItem('redirectTo')

  send()
  setTimeout(() => {
    navigateTo(redirectTo || '/servers')
  }, 400)
})
</script>
