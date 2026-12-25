import { defineConfig } from 'vite'
const target = `http://127.0.0.1:${process.env.PORT ?? 2567}`
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 1500 }, server: { port: 5173, strictPort: true, proxy: { '/net': { target, ws: true }, '/health': target } } })
