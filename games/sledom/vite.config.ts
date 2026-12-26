import { defineConfig } from 'vitest/config'
export default defineConfig({ base: './', build: { outDir: '../../dist/sledom', emptyOutDir: true, chunkSizeWarningLimit: 1500 }, server: { port: 8098 }, test: { testTimeout: 60000 } })
