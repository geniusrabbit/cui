import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { sources } from "./sources-plugin";

const siteDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(siteDir, "..");

export default defineConfig({
  root: siteDir,
  // Relative URLs: the build works from any folder of any host.
  base: "./",
  plugins: [sources(), react(), tailwindcss()],
  resolve: {
    alias: [
      { find: "@geniusrabbit/cui/charts", replacement: path.join(root, "src/charts/index.ts") },
      { find: /^@geniusrabbit\/cui$/, replacement: path.join(root, "src/index.ts") },
    ],
  },
  server: { port: 3400 },
  preview: { port: 3400 },
  build: { outDir: path.join(siteDir, "dist"), emptyOutDir: true, chunkSizeWarningLimit: 1500 },
});
