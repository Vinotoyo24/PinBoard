import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Forward API + auth calls to the backend during local dev.
      // Because this keeps everything on the same browser-facing origin
      // (localhost:5173), the session cookie set by the backend just
      // works here without extra CORS configuration.
      '/api': 'http://localhost:4000',
      '/auth': 'http://localhost:4000'
    }
  }
})
