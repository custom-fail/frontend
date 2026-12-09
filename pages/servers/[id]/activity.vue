<script setup>
const route = useRoute()
await navigateTo(`/servers/${route.params.id}/top`, { replace: true })
</script>
<template>
  <div />
</template>
