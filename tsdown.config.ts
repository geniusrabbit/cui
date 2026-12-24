import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts", "src/charts/index.ts"],
  format: "esm",
  platform: "neutral",
  dts: true,
  clean: true,
  // One output file per module keeps each file's "use client" directive.
  unbundle: true,
});
