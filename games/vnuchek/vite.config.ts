import { defineConfig } from 'vitest/config'
export default defineConfig({ base: './', server: { port: 8095 }, build: { outDir: '../../dist/vnuchek', emptyOutDir: true, chunkSizeWarningLimit: 1500 }, test: { testTimeout: 60000 } })
