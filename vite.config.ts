import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { scores } from './server/scores.ts'
const api = scores(fileURLToPath(new URL('./data/scores.json', import.meta.url)))
export default defineConfig({
  base: './', server: { port: 8090 }, build: { chunkSizeWarningLimit: 1500 }, test: { testTimeout: 60000 },
  plugins: [{ name: 'scores', configureServer(s) { s.middlewares.use('/api/scores', api) }, configurePreviewServer(s) { s.middlewares.use('/api/scores', api) } }],
})
