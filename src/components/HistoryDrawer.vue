<template>
  <el-drawer
    :model-value="visible"
    @update:model-value="onClose"
    :title="drawerTitle"
    direction="rtl"
    size="420px"
  >
    <template v-if="items.length === 0">
      <div class="empty-drawer">
        <p>{{ emptyText }}</p>
      </div>
    </template>

    <template v-else>
      <div class="drawer-list">
        <div
          v-for="item in items"
          :key="item.id"
          class="history-entry"
        >
          <div class="entry-header">
            <span class="entry-topic">{{ item.topic }}</span>
            <el-tag size="small" round>{{ item.platform }}</el-tag>
            <el-tag size="small" round type="info">{{ item.contentType }}</el-tag>
          </div>
          <div class="entry-hooks">
            <p
              v-for="hook in (item.hooks || []).slice(0, 3)"
              :key="hook.id"
              class="entry-hook-text"
            >
              <el-tag size="small" effect="plain" class="hook-style-mini">{{ hook.style }}</el-tag>
              {{ hook.text }}
            </p>
            <p v-if="(item.hooks || []).length > 3" class="more-hooks">
              ...还有 {{ item.hooks.length - 3 }} 个 Hook
            </p>
          </div>
          <div class="entry-time">{{ formatTime(item.createdAt) }}</div>
        </div>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  mode: { type: String, default: 'history' },
  items: { type: Array, default: () => [] }
})

const emit = defineEmits(['close'])

const drawerTitle = computed(() =>
  props.mode === 'favorites' ? '收藏的 Hook' : '历史记录'
)

const emptyText = computed(() =>
  props.mode === 'favorites' ? '还没有收藏任何 Hook' : '还没有生成记录'
)

function formatTime(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  const now = new Date()
  const diff = now - d
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`
  return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function onClose() { emit('close') }
</script>

<style scoped>
.empty-drawer {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: var(--app-text-secondary);
  font-size: 14px;
}

.drawer-list { display: flex; flex-direction: column; gap: 12px; }

.history-entry {
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: 10px;
  padding: 12px;
}

.entry-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.entry-topic {
  font-weight: 700;
  font-size: 14px;
  color: var(--app-text-primary);
}

.entry-hooks { display: flex; flex-direction: column; gap: 4px; }
.entry-hook-text {
  font-size: 13px;
  color: var(--app-text-secondary);
  margin: 0;
  display: flex;
  align-items: flex-start;
  gap: 6px;
}
.hook-style-mini { flex-shrink: 0; font-size: 11px; }
.more-hooks {
  font-size: 12px;
  color: var(--app-text-secondary);
  opacity: 0.7;
  margin: 4px 0 0;
}

.entry-time {
  font-size: 11px;
  color: var(--app-text-secondary);
  opacity: 0.6;
  margin-top: 8px;
}
</style>
