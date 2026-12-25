import { defineConfig } from 'vitest/config'
export default defineConfig({ base: './', build: { outDir: '../../dist/nutro', emptyOutDir: true, chunkSizeWarningLimit: 1500 }, server: { port: 8096 }, test: { testTimeout: 60000 } })
