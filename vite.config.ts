import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  build: {
    // Las fotos de src/assets/img viajan como archivos con hash (srcset AVIF/WebP), nunca incrustadas en el JS:
    // las variantes pequeñas (escudo, retratos de 64 px) superarían el límite de 4 KB y engordarían el bundle.
    assetsInlineLimit: (filePath) => (filePath.includes('/src/assets/img/') ? false : undefined),
  },
  server: {
    // FPL no envía CORS: en desarrollo el navegador la consulta a través de este proxy (VITE_FPL_LIVE=/fpl-api).
    // No existe en producción: allí solo hay snapshot (ARCHITECTURE §10).
    proxy: {
      '/fpl-api': {
        target: 'https://fantasy.premierleague.com/api',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/fpl-api/, ''),
      },
    },
  },
})
