<script setup lang="ts">
import { inject } from 'vue'
import type { useLayoutBuilder } from '../composables/useLayoutBuilder'
import type { ContainerType } from '../types'

const builder = inject<ReturnType<typeof useLayoutBuilder>>('builder')!

const tools: { type: ContainerType; icon: string; label: string }[] = [
  { type: 'text', icon: 'fa-font', label: 'TEXT' },
  { type: 'list', icon: 'fa-list', label: 'LIST' },
  { type: 'image', icon: 'fa-image', label: 'IMG' },
]
</script>

<template>
  <div class="p-6 grid grid-cols-3 gap-3">
    <button
      v-for="tool in tools"
      :key="tool.type"
      :disabled="builder.isMaxed.value"
      class="hud-btn flex flex-col items-center justify-center p-3 border border-hud-green text-hud-green rounded bg-hud-dim hover:bg-opacity-20 cursor-pointer"
      @click="builder.addContainer(tool.type)"
    >
      <i :class="['fas', tool.icon, 'mb-2 text-lg']"></i>
      <span class="text-[10px] font-bold">{{ tool.label }}</span>
    </button>
  </div>
</template>
