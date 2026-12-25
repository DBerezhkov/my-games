import { defineConfig } from "vitest/config";
export default defineConfig({ test: { include: ["tests/**/*.test.ts", "games/**/*.test.ts"], testTimeout: 60_000 } });
