import { defineConfig } from 'vite';

export default defineConfig({
  root: 'client', base: '/two-souls/',
  build: { outDir: '../../../dist/two-souls', emptyOutDir: true, chunkSizeWarningLimit: 2000 },
  server: {
    port: 5173,
    host: true,
    proxy: { '/two-souls/socket.io': { target: 'http://localhost:8090', ws: true } },
  },
});
