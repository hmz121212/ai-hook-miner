<template>
  <div class="control-panel">
    <div class="panel-header">
      <h1 class="app-title">AI Hook Miner</h1>
      <p class="app-subtitle">一键生成 10 个爆款开头</p>
    </div>

    <div class="panel-form">
      <div class="form-group">
        <label class="form-label">创作主题</label>
        <el-input
          v-model="topic"
          placeholder="例如：减肥、编程入门、咖啡测评..."
          size="large"
          clearable
          @keyup.enter="onGenerate"
        />
      </div>

      <div class="form-group">
        <label class="form-label">目标平台</label>
        <el-select v-model="platform" size="large" class="full-width">
          <el-option
            v-for="p in platforms"
            :key="p.value"
            :label="p.label"
            :value="p.value"
          />
        </el-select>
      </div>

      <div class="form-group">
        <label class="form-label">内容类型</label>
        <el-select v-model="contentType" size="large" class="full-width">
          <el-option
            v-for="c in contentTypes"
            :key="c.value"
            :label="c.label"
            :value="c.value"
          />
        </el-select>
      </div>

      <div class="form-group">
        <ApiKeyInput
          :apiConfig="apiConfig"
          @update:key="onKeyUpdate"
          @update:endpoint="onEndpointUpdate"
          @update:model="onModelUpdate"
        />
      </div>

      <el-button
        type="primary"
        size="large"
        class="generate-btn"
        :loading="isLoading"
        :disabled="!topic.trim()"
        @click="onGenerate"
      >
        <el-icon v-if="!isLoading"><MagicStick /></el-icon>
        {{ isLoading ? '生成中...' : '✨ 生成 10 个 Hook' }}
      </el-button>
    </div>

    <div class="panel-footer">
      <el-button text size="small" @click="onOpenHistory">
        <el-icon><Clock /></el-icon>
        历史记录 ({{ history.length }})
      </el-button>
      <el-button text size="small" @click="onOpenFavorites">
        <el-icon><Star /></el-icon>
        收藏 ({{ favorites.length }})
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { MagicStick, Clock, Star } from '@element-plus/icons-vue'
import ApiKeyInput from './ApiKeyInput.vue'

const props = defineProps({
  apiConfig: { type: Object, required: true },
  isLoading: { type: Boolean, default: false },
  history: { type: Array, default: () => [] },
  favorites: { type: Array, default: () => [] }
})

const emit = defineEmits([
  'generate',
  'update:key',
  'update:endpoint',
  'update:model',
  'open-history',
  'open-favorites'
])

const topic = ref('')
const platform = ref('xiaohongshu')
const contentType = ref('video')

const platforms = [
  { label: '📕 小红书', value: 'xiaohongshu' },
  { label: '🎵 抖音', value: 'douyin' },
  { label: '📺 B站', value: 'bilibili' },
  { label: '▶️ YouTube', value: 'youtube' },
  { label: '🐦 X (Twitter)', value: 'x' }
]

const contentTypes = [
  { label: '🎬 视频', value: 'video' },
  { label: '📝 图文', value: 'image_text' },
  { label: '🛍️ 产品广告', value: 'product_ad' },
  { label: '📚 教程', value: 'tutorial' },
  { label: '💡 观点帖', value: 'opinion' }
]

function onGenerate() {
  if (!topic.value.trim()) return
  emit('generate', {
    topic: topic.value.trim(),
    platform: platform.value,
    contentType: contentType.value
  })
}

function onKeyUpdate(v) { emit('update:key', v) }
function onEndpointUpdate(v) { emit('update:endpoint', v) }
function onModelUpdate(v) { emit('update:model', v) }
function onOpenHistory() { emit('open-history') }
function onOpenFavorites() { emit('open-favorites') }
</script>

<style scoped>
.control-panel {
  width: 340px;
  min-width: 340px;
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 28px 24px;
  background: var(--app-surface);
  border-right: 1px solid var(--app-border);
  gap: 24px;
}

.panel-header { text-align: center; }
.app-title {
  font-size: 22px;
  font-weight: 800;
  background: var(--app-accent-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
  letter-spacing: -0.5px;
}
.app-subtitle {
  font-size: 13px;
  color: var(--app-text-secondary);
  margin: 6px 0 0;
}

.panel-form { display: flex; flex-direction: column; gap: 16px; flex: 1; overflow-y: auto; }

.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--app-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.full-width { width: 100%; }

.generate-btn {
  width: 100%;
  height: 48px;
  font-size: 15px;
  font-weight: 700;
  background: var(--app-accent-gradient);
  border: none;
  margin-top: 8px;
}

.panel-footer {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--app-border);
}

@media (max-width: 768px) {
  .control-panel {
    width: 100%;
    min-width: 0;
    height: auto;
    border-right: none;
    border-bottom: 1px solid var(--app-border);
    padding: 20px 16px;
    gap: 16px;
  }
  .panel-header { text-align: left; }
  .app-title { font-size: 20px; }
  .panel-footer { border-top: none; padding-top: 0; }
}
</style>
