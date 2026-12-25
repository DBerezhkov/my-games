import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const port = Number(process.env.PORT ?? 8090);
export default defineConfig({
  root: "client", base: "/duo/",
  plugins: [react()],
  build: { outDir: "../../../dist/duo", emptyOutDir: true },
  server: {
    host: true,
    port: 5187,
    proxy: { "/duo/socket.io": { target: `http://localhost:${port}`, ws: true } },
  },
});
