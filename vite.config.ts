import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

/* two pages: Settings (index.html and settings.html) and Connectors (connectors.html) */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5290 },
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        settings: resolve(__dirname, 'settings.html'),
        connectors: resolve(__dirname, 'connectors.html'),
      },
    },
  },
})
