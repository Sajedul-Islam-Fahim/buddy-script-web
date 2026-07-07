import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Optional: proxy /api calls to Laravel in dev (alternative to env var)
      // '/api': { target: 'http://localhost:8000', changeOrigin: true }
    },
  },
});
