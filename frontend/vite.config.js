import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// El proxy hace que front y back compartan origen: la cookie JSESSIONID viaja sola.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': 'http://localhost:8081',
      '/ws': 'http://localhost:8081',
    },
  },
})
