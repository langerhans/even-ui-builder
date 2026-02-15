<script setup lang="ts">
import { onMounted, provide, ref } from 'vue'
import { useLayoutBuilder } from './composables/useLayoutBuilder'
import CanvasArea from './components/CanvasArea.vue'
import Sidebar from './components/Sidebar.vue'
import CodeModal from './components/CodeModal.vue'

const builder = useLayoutBuilder()
provide('builder', builder)

const generatedCode = ref('')
const showModal = ref(false)

function handleGenerate() {
  generatedCode.value = builder.generateCode()
  showModal.value = true
}

provide('onGenerate', handleGenerate)
</script>

<template>
  <div class="flex h-screen font-sans">
    <CanvasArea />
    <Sidebar />
    <CodeModal v-model:open="showModal" :code="generatedCode" />
  </div>
</template>
