import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180, // Force a fresh port to bypass browser caches
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000', // Explicitly use IPv4 loopback IP to prevent IPv6 ECONNREFUSED issues on Windows
        changeOrigin: true,
        secure: false
      }
    }
  }
})
