import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import svgLoader from 'vite-svg-loader'
import { defaultExclude } from 'vitest/config'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue(), svgLoader()],
  test: {
    exclude: [...defaultExclude, 'e2e/**'],
  },
  server: {
    allowedHosts: ['.up.railway.app', 'localhost', 'basketball.tomslanda.com'],
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
