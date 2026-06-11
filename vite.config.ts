import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Dev server proxies API calls to the FastAPI backend (job-be) so the
// frontend uses same-origin paths and no CORS setup is needed.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Respect PORT so preview tooling can assign a free port.
    port: Number(process.env.PORT) || 5173,
    strictPort: false,
    proxy: {
      '/api': 'http://localhost:8000',
      '/health': 'http://localhost:8000',
    },
  },
})
