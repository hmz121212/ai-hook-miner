<template>
  <div class="hook-card" :class="{ 'is-favorite': hook.isFavorite }">
    <div class="hook-header">
      <el-tag
        :style="styleTagStyle"
        size="small"
        effect="dark"
        round
      >
        {{ hook.style }}
      </el-tag>
      <div class="hook-score">
        <span class="score-value">{{ hook.clickScore.toFixed(1) }}</span>
        <span class="score-label">点击欲</span>
      </div>
    </div>

    <p class="hook-text">{{ hook.text }}</p>

    <div class="hook-reason" v-if="hook.reason">
      <el-icon :size="14"><InfoFilled /></el-icon>
      <span>{{ hook.reason }}</span>
    </div>

    <div class="hook-actions">
      <el-button
        text
        size="small"
        @click="onCopy"
      >
        <el-icon :size="14"><CopyDocument /></el-icon>
        复制
      </el-button>
      <el-button
        text
        size="small"
        @click="onToggleFav"
      >
        <el-icon :size="14">
          <StarFilled v-if="hook.isFavorite" />
          <Star v-else />
        </el-icon>
        {{ hook.isFavorite ? '已收藏' : '收藏' }}
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { CopyDocument, Star, StarFilled, InfoFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  hook: { type: Object, required: true }
})

const emit = defineEmits(['toggle-favorite'])

const scoreColorMap = {
  high: { bg: 'rgba(16,185,129,0.15)', fg: '#10b981' },
  mid: { bg: 'rgba(245,158,11,0.15)', fg: '#f59e0b' },
  low: { bg: 'rgba(239,68,68,0.15)', fg: '#ef4444' }
}

const styleTagStyle = computed(() => ({
  background: 'rgba(124,58,237,0.12)',
  borderColor: 'rgba(124,58,237,0.3)',
  color: '#a78bfa'
}))

const scoreStyle = computed(() => {
  if (props.hook.clickScore >= 7.5) return scoreColorMap.high
  if (props.hook.clickScore >= 5) return scoreColorMap.mid
  return scoreColorMap.low
})

async function onCopy() {
  try {
    await navigator.clipboard.writeText(props.hook.text)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败，请手动复制')
  }
}

function onToggleFav() {
  emit('toggle-favorite', props.hook)
}
</script>

<style scoped>
.hook-card {
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.hook-card:hover {
  border-color: rgba(124,58,237,0.4);
  box-shadow: var(--app-card-shadow);
}
.hook-card.is-favorite {
  border-color: rgba(245,158,11,0.3);
}

.hook-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.hook-score {
  display: flex;
  align-items: baseline;
  gap: 4px;
}
.score-value {
  font-size: 18px;
  font-weight: 700;
  color: v-bind('scoreStyle.fg');
}
.score-label {
  font-size: 11px;
  color: var(--app-text-secondary);
}

.hook-text {
  font-size: 15px;
  line-height: 1.6;
  color: var(--app-text-primary);
  margin: 0;
}

.hook-reason {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 12px;
  color: var(--app-text-secondary);
  line-height: 1.5;
  background: rgba(124,58,237,0.06);
  padding: 8px 10px;
  border-radius: 8px;
}
.hook-reason .el-icon { flex-shrink: 0; margin-top: 1px; }

.hook-actions {
  display: flex;
  gap: 4px;
  padding-top: 4px;
  border-top: 1px solid var(--app-border);
}
</style>
