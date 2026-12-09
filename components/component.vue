<template>
  <div class="flex justify-center">
    <div class="max-w-[1500px] w-full">
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { Listbox, ListboxButton, ListboxOptions, ListboxOption, Switch } from "@headlessui/vue"

const { part } = defineProps(["part"])

const enabled = ref(true)
</script>