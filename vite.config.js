import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// 백엔드(FastAPI) 주소. 기본 8787 (backend/README 참고), VITE_API_TARGET 으로 바꿀 수 있다.
const API_TARGET = process.env.VITE_API_TARGET || 'http://localhost:8787'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': { target: API_TARGET, changeOrigin: true },
    },
  },
})
