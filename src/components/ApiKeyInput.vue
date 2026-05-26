<template>
  <div class="api-key-input">
    <el-collapse>
      <el-collapse-item title="API 配置">
        <div class="config-form">
          <el-input
            v-model="localEndpoint"
            placeholder="API Endpoint URL"
            size="default"
            class="config-field"
            @blur="onEndpointChange"
          >
            <template #prepend>Endpoint</template>
          </el-input>

          <el-input
            v-model="localModel"
            placeholder="模型名称"
            size="default"
            class="config-field"
            @blur="onModelChange"
          >
            <template #prepend>Model</template>
          </el-input>

          <el-input
            v-model="localKey"
            type="password"
            placeholder="sk-..."
            show-password
            size="default"
            class="config-field"
            @blur="onKeyChange"
          >
            <template #prepend>API Key</template>
          </el-input>

          <p class="config-hint">支持 OpenAI / DeepSeek / 通义千问 / 硅基流动 等兼容接口</p>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  apiConfig: { type: Object, required: true }
})

const emit = defineEmits(['update:key', 'update:endpoint', 'update:model'])

const localKey = ref(props.apiConfig.key || '')
const localEndpoint = ref(props.apiConfig.endpoint || '')
const localModel = ref(props.apiConfig.model || '')

watch(() => props.apiConfig.key, (v) => { localKey.value = v })
watch(() => props.apiConfig.endpoint, (v) => { localEndpoint.value = v })
watch(() => props.apiConfig.model, (v) => { localModel.value = v })

function onKeyChange() { emit('update:key', localKey.value) }
function onEndpointChange() { emit('update:endpoint', localEndpoint.value) }
function onModelChange() { emit('update:model', localModel.value) }
</script>

<style scoped>
.api-key-input { width: 100%; }

.config-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 4px 0;
}

.config-field { width: 100%; }

.config-hint {
  font-size: 11px;
  color: var(--app-text-secondary);
  margin: 0;
  line-height: 1.4;
}
</style>
