<template>
  <div class="app-root">
    <ControlPanel
      :apiConfig="apiConfig"
      :isLoading="isLoading"
      :history="history"
      :favorites="favorites"
      @generate="onGenerate"
      @update:key="saveApiKey"
      @update:endpoint="saveApiEndpoint"
      @update:model="saveApiModel"
      @open-history="openDrawer('history')"
      @open-favorites="openDrawer('favorites')"
    />

    <ResultGrid
      :hooks="hooks"
      :isLoading="isLoading"
      :error="error"
      @toggle-favorite="toggleFavorite"
      @retry="retryLastGenerate"
    />

    <HistoryDrawer
      :visible="drawerVisible"
      :mode="drawerMode"
      :items="drawerItems"
      @close="drawerVisible = false"
    />
  </div>
</template>

<script setup>
import { ref, provide, onMounted } from 'vue'
import ControlPanel from './components/ControlPanel.vue'
import ResultGrid from './components/ResultGrid.vue'
import HistoryDrawer from './components/HistoryDrawer.vue'
import { useStorage } from './composables/useStorage.js'
import { useHookGenerator } from './composables/useHookGenerator.js'
import { useTheme } from './composables/useTheme.js'

const { applyGlobalTheme } = useTheme()
const {
  apiConfig, history, favorites,
  saveApiKey, saveApiEndpoint, saveApiModel,
  addToHistory, toggleFavorite, isFavorite
} = useStorage()

const { isLoading, error, hooks, generate } = useHookGenerator()

const drawerVisible = ref(false)
const drawerMode = ref('history')
const drawerItems = ref([])

const lastGenerateParams = ref(null)

provide('isFavorite', isFavorite)

onMounted(() => {
  applyGlobalTheme()
})

async function onGenerate(params) {
  lastGenerateParams.value = params
  await generate({
    topic: params.topic,
    platform: params.platform,
    contentType: params.contentType,
    apiKey: apiConfig.key,
    endpoint: apiConfig.endpoint,
    model: apiConfig.model
  })

  if (hooks.value.length > 0) {
    addToHistory({
      topic: params.topic,
      platform: params.platform,
      contentType: params.contentType,
      hooks: hooks.value
    })
  }
}

function retryLastGenerate() {
  if (lastGenerateParams.value) {
    onGenerate(lastGenerateParams.value)
  }
}

function openDrawer(mode) {
  drawerMode.value = mode
  drawerVisible.value = true
  if (mode === 'favorites') {
    drawerItems.value = favorites
  } else {
    drawerItems.value = history
  }
}
</script>

<style scoped>
.app-root {
  display: flex;
  width: 100vw;
  height: 100vh;
  background: var(--app-bg);
  overflow: hidden;
}

@media (max-width: 768px) {
  .app-root {
    flex-direction: column;
    overflow-y: auto;
  }
}
</style>
