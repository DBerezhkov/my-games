// сборка для общего сайта: npm run build the-fifth в корне. Отдельная сборка берёт apps/client/vite.config.ts
import { defineConfig } from 'vite'
export default defineConfig({ root: 'apps/client', base: './', resolve: { tsconfigPaths: true }, build: { target: 'es2022', outDir: '../../../../dist/the-fifth', emptyOutDir: true, chunkSizeWarningLimit: 1500 } })
