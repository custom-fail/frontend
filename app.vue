<template>
  <NuxtLayout>
    <NuxtLoadingBar color="#6e5d00" :height="3" :duration="1000" />
    <NuxtPage />
  </NuxtLayout>
</template>

<style>
body {
  background-color: var(--color-surface);
  color: var(--color-on-surface);
  overflow-x: hidden;
}

* {
  scrollbar-color: rgba(70, 70, 79, 0.28) transparent;
  scrollbar-width: thin;
}

::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(70, 70, 79, 0.25);
  border-radius: 9999px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(70, 70, 79, 0.42);
}
</style>
