import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Three.js is loaded lazily on the watches page, so its chunk is allowed to be larger.
    chunkSizeWarningLimit: 700,
  },
})
