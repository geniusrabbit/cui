import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { sources } from "./site/sources-plugin";

const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url));

export default defineConfig({
  plugins: [sources()],
  resolve: {
    alias: [
      { find: /^@geniusrabbit\/cui\/charts$/, replacement: src("charts/index.ts") },
      { find: /^@geniusrabbit\/cui$/, replacement: src("index.ts") },
    ],
  },
  test: { environment: "jsdom", globals: true, setupFiles: ["tests/setup.ts"] },
});
