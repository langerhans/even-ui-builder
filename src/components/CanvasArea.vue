<script setup lang="ts">
import { onMounted, inject } from 'vue'
import type { useLayoutBuilder } from '../composables/useLayoutBuilder'

const builder = inject<ReturnType<typeof useLayoutBuilder>>('builder')!

onMounted(() => {
  builder.initStage('konva-container')
})
</script>

<template>
  <div class="flex-1 flex flex-col items-center justify-center relative bg-hud-dark p-8">
    <!-- Header -->
    <div class="absolute top-6 left-8 text-hud-green tracking-widest uppercase text-xs font-bold opacity-70">
      <i class="fas fa-glasses mr-2"></i> Even G2 UI Builder v1.2
    </div>

    <!-- Canvas Container -->
    <div class="relative">
      <div
        id="konva-container"
        class="hud-grid relative"
        :style="{ width: builder.CANVAS_WIDTH + 'px', height: builder.CANVAS_HEIGHT + 'px' }"
      >
        <div class="scanline"></div>
      </div>
    </div>

    <!-- Info Panel -->
    <div class="mt-6 max-w-[576px] w-full space-y-3">
      <div class="flex items-start gap-3 text-[11px] text-gray-500 bg-hud-panel border border-hud-border rounded px-4 py-3">
        <i class="fas fa-info-circle text-hud-green mt-0.5 shrink-0"></i>
        <div>
          <span class="text-gray-400 font-semibold">Canvas:</span>
          {{ builder.CANVAS_WIDTH }}&times;{{ builder.CANVAS_HEIGHT }}px &mdash; matches the Even G2 canvas resolution.
        </div>
      </div>
      <div class="flex items-start gap-3 text-[11px] text-gray-500 bg-hud-panel border border-hud-border rounded px-4 py-3">
        <i class="fas fa-exclamation-triangle text-yellow-600 mt-0.5 shrink-0"></i>
        <div>
          <span class="text-gray-400 font-semibold">Not yet configurable: </span>
          <code class="text-gray-400">borderWidth</code>,
          <code class="text-gray-400">borderColor</code>,
          <code class="text-gray-400">borderRadius</code>,
          <code class="text-gray-400">paddingLength</code>
          &mdash; these use SDK defaults in generated code.
        </div>
      </div>
      <div class="flex items-start gap-3 text-[11px] text-gray-500 bg-hud-panel border border-hud-border rounded px-4 py-3">
        <i class="fas fa-info-circle text-hud-green mt-0.5 shrink-0"></i>
        <div>
          <span class="text-gray-400 font-semibold">UI builder vs. glasses:</span>
          The UI builder does not use the same rendering engine as the Even G2 glasses, so there may be minor differences in how elements are displayed. Always test generated code on actual hardware for best results.
        </div>
      </div>
    </div>
  </div>
</template>
