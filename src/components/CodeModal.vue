<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  open: boolean
  code: string
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const copied = ref(false)

function close() {
  emit('update:open', false)
}

async function copyCode() {
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    // Fallback: select text for manual copy
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
      @click.self="close"
    >
      <div class="bg-hud-panel border border-hud-border rounded-lg w-[700px] max-h-[80vh] flex flex-col shadow-2xl">
        <!-- Header -->
        <div class="flex items-center justify-between p-4 border-b border-hud-border">
          <h2 class="text-hud-green text-sm font-bold uppercase tracking-wider flex items-center">
            <i class="fas fa-code mr-2"></i> Generated Code
          </h2>
          <div class="flex gap-2">
            <button
              class="text-xs px-3 py-1.5 border border-hud-green text-hud-green rounded hover:bg-hud-green hover:text-black transition cursor-pointer"
              @click="copyCode"
            >
              <i :class="['fas', copied ? 'fa-check' : 'fa-copy', 'mr-1']"></i>
              {{ copied ? 'Copied!' : 'Copy' }}
            </button>
            <button
              class="text-xs px-3 py-1.5 border border-gray-600 text-gray-400 rounded hover:border-gray-400 transition cursor-pointer"
              @click="close"
            >
              <i class="fas fa-times mr-1"></i> Close
            </button>
          </div>
        </div>

        <!-- Code -->
        <div class="flex-1 overflow-auto p-4">
          <pre class="text-xs text-hud-green font-mono whitespace-pre-wrap leading-relaxed">{{ code }}</pre>
        </div>
      </div>
    </div>
  </Teleport>
</template>
