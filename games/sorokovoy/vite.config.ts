import { defineConfig } from 'vitest/config'
export default defineConfig({ base: './', build: { outDir: '../../dist/sorokovoy', emptyOutDir: true, chunkSizeWarningLimit: 1500 }, server: { port: 8104 }, test: { testTimeout: 60000 } })
