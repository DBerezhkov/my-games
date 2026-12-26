import { defineConfig } from 'vitest/config'
export default defineConfig({ base: './', build: { outDir: '../../dist/poludnitsa', emptyOutDir: true, chunkSizeWarningLimit: 1500 }, server: { port: 8099 }, test: { testTimeout: 60000 } })
