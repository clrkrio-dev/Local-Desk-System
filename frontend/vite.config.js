import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const backend = 'http://127.0.0.1:4000'
// /api/stats is the fallback; /ws/stats streams the same readings.
const proxy = {
  '/api': backend,
  '/ws': { target: backend, ws: true },
}

export default defineConfig({
  plugins: [react()],
  // iPad Air 2 tops out at iPadOS 15, so compile for Safari 15.
  build: { target: 'safari15', cssTarget: 'safari15' },
  server: { port: 5173, proxy },
  preview: { port: 4173, proxy },
})
