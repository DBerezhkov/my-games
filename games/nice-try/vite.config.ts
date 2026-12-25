import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { config } from './server/config.ts'
import { scores } from './server/scores.ts'
const api = scores(fileURLToPath(new URL('../../data/scores.json', import.meta.url)))
export default defineConfig({
  base: './', server: { port: 8091 }, build: { outDir: '../../dist/nice-try', emptyOutDir: true, chunkSizeWarningLimit: 1500 }, test: { testTimeout: 60000 },
  plugins: [{ name: 'api', configureServer(s) { s.middlewares.use('/api/scores', api); s.middlewares.use('/api/config', config) } }],
})
