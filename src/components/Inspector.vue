<script setup lang="ts">
import { inject, watch } from 'vue'
import type { useLayoutBuilder } from '../composables/useLayoutBuilder'

const builder = inject<ReturnType<typeof useLayoutBuilder>>('builder')!

function onPropChange() {
  builder.updateSelectedProps()
}
</script>

<template>
  <div
    v-if="builder.selectedId.value"
    class="p-6 border-t border-hud-border bg-hud-black"
  >
    <h2 class="text-hud-green text-xs font-bold uppercase mb-3 flex items-center">
      <i class="fas fa-cog mr-2"></i> Properties
    </h2>

    <!-- Position / Size -->
    <div class="grid grid-cols-2 gap-2 mb-3">
      <div>
        <label class="text-[9px] text-gray-500 block mb-1">X POS</label>
        <input
          type="number"
          v-model.number="builder.inspector.value.x"
          class="hud-input w-full p-1 text-xs rounded"
          @change="onPropChange"
        />
      </div>
      <div>
        <label class="text-[9px] text-gray-500 block mb-1">Y POS</label>
        <input
          type="number"
          v-model.number="builder.inspector.value.y"
          class="hud-input w-full p-1 text-xs rounded"
          @change="onPropChange"
        />
      </div>
      <div>
        <label class="text-[9px] text-gray-500 block mb-1">WIDTH</label>
        <input
          type="number"
          v-model.number="builder.inspector.value.w"
          class="hud-input w-full p-1 text-xs rounded"
          @change="onPropChange"
        />
      </div>
      <div>
        <label class="text-[9px] text-gray-500 block mb-1">HEIGHT</label>
        <input
          type="number"
          v-model.number="builder.inspector.value.h"
          class="hud-input w-full p-1 text-xs rounded"
          @change="onPropChange"
        />
      </div>
    </div>

    <!-- List Options -->
    <div v-if="builder.inspector.value.showListOptions" class="mb-3">
      <label class="flex items-center p-2 border border-hud-border rounded bg-hud-dark cursor-pointer hover:border-hud-green transition">
        <input
          type="checkbox"
          v-model="builder.inspector.value.borderEnabled"
          class="mr-2 accent-hud-green"
          @change="onPropChange"
        />
        <span class="text-[10px] text-hud-green font-bold">ENABLE ITEM BORDER</span>
      </label>
    </div>

    <!-- Content -->
    <div>
      <label class="text-[9px] text-gray-500 block mb-1">CONTENT / LABEL</label>
      <textarea
        v-model="builder.inspector.value.text"
        :disabled="builder.inspector.value.textDisabled"
        class="hud-input w-full p-1 text-xs rounded h-20 resize-none"
        @input="onPropChange"
      ></textarea>
    </div>

    <!-- Delete -->
    <button
      class="w-full mt-4 text-xs text-red-400 hover:text-red-300 border border-red-900 hover:border-red-500 p-2 rounded transition cursor-pointer"
      @click="builder.deleteSelected()"
    >
      <i class="fas fa-trash mr-1"></i> Remove Container
    </button>
  </div>
</template>
