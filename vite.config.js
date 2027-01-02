import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [{ name: 'live-backend', apply: 'build', enforce: 'pre', transform(code, id) { if (id.includes('/src/') && code.includes('http://localhost:3001')) return { code: code.replaceAll('http://localhost:3001', 'https://stoic-ultra-backend.onrender.com'), map: null }; } }, react()],
})