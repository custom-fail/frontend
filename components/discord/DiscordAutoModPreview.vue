<template>
  <div class="rounded-xl bg-white border border-outline-variant p-4 sm:p-5 text-left font-sans space-y-4">
    <div class="space-y-3">
      <div class="flex items-start gap-3">
        <img
          :src="automodAvatar"
          alt="AutoMod"
          class="w-10 h-10 rounded-full object-cover shrink-0"
        />

        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center gap-1.5 text-sm leading-snug">
            <span class="font-medium text-primary">AutoMod</span>
            <span class="inline-flex items-center gap-0.5 bg-primary-container text-on-primary-container text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wide">
              <M3Icon name="check" size="xs" class="!w-2.5 !h-2.5" />
              OFFICIAL
            </span>
            <span class="text-[#313338]">has blocked a message in</span>
            <span class="inline-flex items-center gap-0.5 bg-primary-container/60 text-on-primary-container text-xs font-medium px-1.5 py-0.5 rounded">
              # general
            </span>
            <span class="text-[11px] text-[#5c5848]">Today at 12:04</span>
          </div>

          <div class="mt-3 pl-3 sm:pl-4 flex items-start gap-3">
            <div class="w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant/60 text-on-surface-variant text-xs font-medium flex items-center justify-center shrink-0">
              M
            </div>
            <div class="min-w-0 space-y-1">
              <div class="text-sm font-medium text-[#1e1c13]">Member</div>
              <div class="text-sm text-[#1e1c13]">
                <span class="bg-warning-container/90 text-on-warning-container px-1 py-0.5 rounded-sm">discord.gg/discord-developers</span>
              </div>
              <div class="text-xs text-[#5c5848] flex flex-wrap items-center gap-1.5 pt-0.5">
                <span>Keyword: *discord.gg/*</span>
                <span>•</span>
                <span>Rule: Block Invites</span>
              </div>
            </div>
          </div>

          <div class="mt-3.5 pl-3 sm:pl-4 flex flex-wrap items-center gap-2 text-xs font-medium text-primary">
            <span class="inline-flex items-center gap-1">
              <M3Icon name="shield" size="xs" />
              Actions
            </span>
            <span class="text-outline-variant">•</span>
            <span>Jump to Surrounding</span>
            <span class="text-outline-variant">•</span>
            <span>Report Issues</span>
          </div>
        </div>
      </div>
    </div>

    <div class="rounded-lg bg-primary-container/45 border border-primary/20 px-3.5 py-2.5 flex items-center gap-2.5 min-w-0">
      <BotAvatar size="xs" />
      <p class="text-xs text-on-primary-container truncate">
        <span class="font-medium">Integrated with Custom</span> — Case #143 recorded automatically
      </p>
    </div>
  </div>
</template>

<script setup>
import M3Icon from '~/components/m3/M3Icon.vue'
import BotAvatar from '~/components/discord/BotAvatar.vue'
import automodAvatar from '~/assets/32336875baac6ac1.png'
</script>
