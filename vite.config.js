import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: '/ai-hook-miner/',
  plugins: [vue()],
  css: {
    preprocessorOptions: {
      scss: {}
    }
  }
})
