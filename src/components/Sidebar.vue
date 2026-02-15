<script setup lang="ts">
import { inject } from 'vue'
import type { useLayoutBuilder } from '../composables/useLayoutBuilder'
import ToolButtons from './ToolButtons.vue'
import LayerList from './LayerList.vue'
import Inspector from './Inspector.vue'

const builder = inject<ReturnType<typeof useLayoutBuilder>>('builder')!
const onGenerate = inject<() => void>('onGenerate')!
</script>

<template>
  <div class="w-80 bg-hud-panel border-l border-hud-border flex flex-col shadow-2xl z-20">
    <!-- Header -->
    <div class="p-6 border-b border-hud-border">
      <h1 class="text-hud-green text-xl font-bold uppercase tracking-wider mb-1">Tools</h1>
      <p class="text-gray-500 text-xs">Add widgets to the display.</p>
    </div>

    <!-- Add Buttons -->
    <ToolButtons />

    <!-- Layers -->
    <LayerList />

    <!-- Inspector -->
    <Inspector />

    <!-- Generate -->
    <div class="p-6 border-t border-hud-border bg-hud-panel">
      <button
        class="w-full bg-hud-green text-black font-bold py-3 px-4 rounded hover:bg-white transition flex justify-center items-center shadow-[0_0_15px_rgba(74,222,128,0.4)] cursor-pointer"
        @click="onGenerate"
      >
        <i class="fas fa-code mr-2"></i> GENERATE CODE
      </button>
    </div>
  </div>
</template>
