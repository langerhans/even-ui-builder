<script setup lang="ts">
import { inject } from 'vue'
import type { useLayoutBuilder } from '../composables/useLayoutBuilder'

const builder = inject<ReturnType<typeof useLayoutBuilder>>('builder')!

function iconForType(type: string) {
  if (type === 'text') return 'fa-font'
  if (type === 'list') return 'fa-list'
  if (type === 'image') return 'fa-image'
  return 'fa-square'
}
</script>

<template>
  <div class="flex-1 overflow-y-auto px-6 py-2">
    <h2 class="text-gray-400 text-xs font-bold uppercase tracking-wider mb-4 border-b border-gray-800 pb-2 flex justify-between">
      <span>Layers</span>
      <span class="text-hud-green">{{ builder.containerCount.value }}/{{ builder.MAX_CONTAINERS }}</span>
    </h2>
    <ul class="space-y-2">
      <li
        v-if="builder.containers.value.length === 0"
        class="text-gray-600 text-xs text-center italic py-4"
      >
        No active containers
      </li>
      <li
        v-for="(c, index) in builder.containers.value"
        :key="c.id"
        class="flex items-center justify-between bg-hud-black border border-hud-border p-2 rounded cursor-pointer hover:border-hud-green transition group"
        @click="builder.selectContainerById(c.id)"
      >
        <div class="flex items-center">
          <i :class="['fas', iconForType(c.type), 'text-hud-green w-6 opacity-70']"></i>
          <span class="text-xs font-mono text-gray-300">Container {{ index + 1 }}</span>
        </div>
        <i class="fas fa-chevron-right text-[10px] text-hud-green opacity-0 group-hover:opacity-100 transition"></i>
      </li>
    </ul>
  </div>
</template>
