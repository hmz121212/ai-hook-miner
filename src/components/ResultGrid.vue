<template>
  <div class="result-grid">
    <!-- Empty state -->
    <div v-if="!hooks.length && !isLoading && !error" class="empty-state">
      <div class="empty-icon">✨</div>
      <h3>等待生成</h3>
      <p>填写主题并点击生成， 10 个爆款 Hook 将在这里展示</p>
    </div>

    <!-- Loading state -->
    <div v-if="isLoading" class="loading-state">
      <el-icon class="loading-icon" :size="32"><Loading /></el-icon>
      <h3>AI 正在生成 Hook...</h3>
      <p>通常需要 3-8 秒，复杂主题可能稍长</p>
    </div>

    <!-- Error state -->
    <div v-if="error && !isLoading" class="error-state">
      <div class="error-icon">⚠️</div>
      <h3>生成失败</h3>
      <p>{{ error }}</p>
      <el-button @click="$emit('retry')" type="primary">重试</el-button>
    </div>

    <!-- Results -->
    <div v-if="hooks.length && !isLoading" class="hooks-grid">
      <HookCard
        v-for="hook in hooks"
        :key="hook.id"
        :hook="hook"
        @toggle-favorite="onToggleFav"
      />
    </div>
  </div>
</template>

<script setup>
import { Loading } from '@element-plus/icons-vue'
import HookCard from './HookCard.vue'

defineProps({
  hooks: { type: Array, default: () => [] },
  isLoading: { type: Boolean, default: false },
  error: { type: String, default: null }
})

const emit = defineEmits(['toggle-favorite', 'retry'])

function onToggleFav(hook) {
  emit('toggle-favorite', hook)
}
</script>

<style scoped>
.result-grid {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.empty-state, .loading-state, .error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  text-align: center;
  gap: 12px;
}
.empty-icon, .error-icon { font-size: 48px; }
.empty-state h3, .loading-state h3, .error-state h3 {
  font-size: 18px;
  color: var(--app-text-primary);
  margin: 0;
}
.empty-state p, .loading-state p, .error-state p {
  font-size: 14px;
  color: var(--app-text-secondary);
  max-width: 400px;
  margin: 0;
  line-height: 1.5;
}

.loading-icon { animation: spin 1s linear infinite; color: var(--app-accent); }
@keyframes spin { to { transform: rotate(360deg); } }

.hooks-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  align-items: start;
}

@media (max-width: 768px) {
  .result-grid { padding: 16px; }
  .hooks-grid { grid-template-columns: 1fr; }
}

@media (max-width: 1200px) and (min-width: 769px) {
  .hooks-grid { grid-template-columns: repeat(2, 1fr); }
}
</style>
