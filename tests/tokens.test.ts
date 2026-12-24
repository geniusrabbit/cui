import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const files = ["src", "site"].flatMap((dir) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !/(^|\/)(generated|dist)\//.test(file))
    .map((file) => join(dir, file)),
);
const theme = readFileSync("src/theme.css", "utf8");

const palette =
  /(?<![\w-])(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}(?!\w)/g;
const hex = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi;

function found(pattern: RegExp, paths: string[]) {
  return paths.flatMap((path) =>
    (readFileSync(path, "utf8").match(pattern) ?? []).map((match) => `${path}: ${match}`),
  );
}

describe("theme tokens", () => {
  it("components use no Tailwind palette", () => {
    expect(found(palette, files)).toEqual([]);
    expect(theme.match(palette)).toBeNull();
  });

  it("components use no hex colors", () => {
    expect(found(hex, files.filter((file) => file.startsWith("src")))).toEqual([]);
  });

  it("every shade used by a component is defined", () => {
    const shades = files.flatMap(
      (path) =>
        readFileSync(path, "utf8").match(
          /(?<=-)(?:ink|info|success|warning|destructive|exclude|pending)-\d{2,3}(?!\w)/g,
        ) ?? [],
    );
    const missing = [...new Set(shades)].filter(
      (shade) => !theme.includes(`--color-${shade}: var(--${shade});`) || !theme.includes(`\n  --${shade}: `),
    );
    expect(missing).toEqual([]);
  });
});
