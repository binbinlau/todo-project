import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import removeCorsPlugin from './src/plugins/removeCorsPlugin.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    removeCorsPlugin()
  ],
  base: './',
  // 优化构建配置
  build: {
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: undefined,
        // 确保资源文件命名一致
        assetFileNames: 'assets/[name]-[hash].[ext]',
        entryFileNames: 'assets/[name]-[hash].js'
      }
    }
  }
})
