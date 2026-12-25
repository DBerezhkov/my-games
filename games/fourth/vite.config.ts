import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const port = Number(process.env.PORT ?? 8090);
export default defineConfig({
  root: "client", base: "/fourth/",
  plugins: [react()],
  build: { outDir: "../../../dist/fourth", emptyOutDir: true },
  server: {
    host: true,
    port: 5186,
    proxy: { "/fourth/socket.io": { target: `http://localhost:${port}`, ws: true }, "/fourth/a": `http://localhost:${port}`, "/fourth/v": `http://localhost:${port}` },
  },
});
