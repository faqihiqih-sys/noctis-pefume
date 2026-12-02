import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

const FRAMER_LIQUID_GLASS_URL =
  'https://framerusercontent.com/modules/rfqTcWKuiRILKfqHFsPc/qaPSA3Qsw8SJIAljfabf/LiquidGlassButtons.js';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'framer-liquid-glass-loader',
      resolveId(id) {
        if (id === FRAMER_LIQUID_GLASS_URL) {
          return '\0framer-liquid-glass';
        }
      },
      async load(id) {
        if (id === '\0framer-liquid-glass') {
          const response = await fetch(FRAMER_LIQUID_GLASS_URL);
          if (!response.ok) {
            throw new Error(`Gagal memuat modul Framer: ${response.status}`);
          }
          return await response.text();
        }
      },
    },
  ],
  resolve: {
    alias: {
      framer: fileURLToPath(new URL('./src/shims/framer.tsx', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    sourcemap: false,
    minify: 'esbuild',
    cssMinify: true,
    assetsInlineLimit: 0,
  },
});