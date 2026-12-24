import fs from "node:fs";
import { Marked } from "marked";
import { createHighlighter } from "shiki";
import type { Plugin } from "vite";

/**
 * `file.tsx?highlight` -> `{ code, html }`, `file.md?markdown` -> `{ code, html }`.
 * Highlighting runs at build time, so the site ships no highlighter.
 */
export function sources(): Plugin {
  const highlighter = createHighlighter({
    themes: ["github-light", "github-dark"],
    langs: ["tsx", "ts", "css", "bash", "json", "md"],
  });
  const themes = { light: "github-light", dark: "github-dark" };
  // Colors come as CSS variables; `.markdown-content` picks the pair of the current theme.
  const defaultColor = false;

  return {
    name: "cui-sources",
    enforce: "pre",
    async load(id) {
      const [file, query] = id.split("?");
      if (query !== "highlight" && query !== "markdown") return null;
      this.addWatchFile(file);
      const code = fs.readFileSync(file, "utf8").trim();
      const shiki = await highlighter;
      let html: string;
      if (query === "highlight") {
        html = shiki.codeToHtml(code, { lang: "tsx", themes, defaultColor });
      } else {
        const marked = new Marked({
          renderer: {
            code({ text, lang }) {
              const known = shiki.getLoadedLanguages().includes(lang ?? "");
              return shiki.codeToHtml(text, { lang: known ? lang! : "text", themes, defaultColor });
            },
          },
        });
        html = await marked.parse(code);
      }
      return `export default ${JSON.stringify({ code, html })};`;
    },
  };
}
