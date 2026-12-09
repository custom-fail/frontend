<template>
  <div class="space-y-4">
    <div class="rounded-xl bg-[#f2f3f5] border border-outline-variant p-4 sm:p-5 text-left font-sans">
      <div class="grid md:grid-cols-12 gap-5 items-center">
        <div class="md:col-span-6 flex items-start justify-center">
          <div class="relative inline-flex items-start gap-1.5">
            <div class="w-40 rounded-[4px] bg-white border border-[#e3e5e8] p-1.5 shadow-[0_8px_16px_rgba(0,0,0,0.1)] text-[13px] select-none">
              <div class="px-2 py-1.5 rounded-[2px] text-[#313338] font-medium">
                Profile
              </div>
              <div class="px-2 py-1.5 rounded-[2px] text-[#313338] font-medium">
                Mention
              </div>
              <div class="px-2 py-1.5 rounded-[2px] text-[#313338] font-medium">
                Message
              </div>
              <div class="my-1 mx-1 border-t border-[#e3e5e8]" />
              <div class="px-2 py-1.5 rounded-[2px] bg-primary-container text-on-primary-container font-medium flex items-center justify-between">
                <span>Apps</span>
                <M3Icon name="chevron-right" size="xs" />
              </div>
              <div class="my-1 mx-1 border-t border-[#e3e5e8]" />
              <div class="px-2 py-1.5 rounded-[2px] text-[#313338] font-medium">
                Roles
              </div>
              <div class="px-2 py-1.5 rounded-[2px] text-[#313338] font-medium">
                Copy User ID
              </div>
            </div>

            <div class="w-36 mt-[86px] rounded-[4px] bg-white border border-[#e3e5e8] p-1.5 shadow-[0_8px_16px_rgba(0,0,0,0.1)] text-[13px] select-none">
              <div
                v-for="item in menuItems"
                :key="item.label"
                :class="[
                  'px-2 py-1.5 rounded-[2px] font-medium flex items-center justify-between',
                  item.active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-[#313338]'
                ]"
              >
                <span>{{ item.label }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="md:col-span-6">
          <div class="rounded-[5px] bg-white border border-[#e3e5e8] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.1)]">
            <div class="px-4 pt-4 pb-3 flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <BotAvatar size="xs" />
                <span class="text-[15px] font-semibold text-[#060607] truncate">Timeout @Member</span>
              </div>
              <M3Icon name="close" size="sm" class="text-[#4e5058] shrink-0" />
            </div>

            <div class="px-4 pb-4 space-y-3.5">
              <div class="space-y-1.5">
                <label class="block text-[11px] font-bold uppercase tracking-wide text-[#4e5058]">
                  Duration <span class="text-[#da373c]">*</span>
                </label>
                <div class="rounded-[3px] bg-[#e3e5e8]/70 border border-[#d4d7dc] px-2.5 py-2 text-[13px] text-[#060607]">
                  10m
                </div>
              </div>

              <div class="space-y-1.5">
                <label class="block text-[11px] font-bold uppercase tracking-wide text-[#4e5058]">
                  Reason
                </label>
                <div class="rounded-[3px] bg-[#e3e5e8]/70 border border-[#d4d7dc] px-2.5 py-2 text-[13px] text-[#060607] min-h-[68px] leading-relaxed">
                  Spamming links in #general
                </div>
              </div>
            </div>

            <div class="px-4 py-3 bg-[#f2f3f5] border-t border-[#e3e5e8] flex items-center justify-end gap-3">
              <span class="px-2 py-1.5 text-[13px] font-medium text-[#4e5058]">
                Cancel
              </span>
              <span class="px-4 py-1.5 rounded-[3px] text-[13px] font-medium bg-primary-container text-on-primary-container">
                Submit
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import M3Icon from '~/components/m3/M3Icon.vue'
import BotAvatar from '~/components/discord/BotAvatar.vue'

const menuItems = [
  { label: 'Timeout', active: true },
  { label: 'Mute', active: false },
  { label: 'Warn', active: false },
  { label: 'Kick', active: false },
  { label: 'Ban', active: false },
]
</script>
