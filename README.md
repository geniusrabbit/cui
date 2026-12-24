# cui

React framework for control panels and admin apps: layouts for lists, edit forms and dashboards, a component
kit and guides for AI agents. The look and the rules come from the AdNet control panel.

## See it

```bash
make deps
make dev   # http://localhost:3400
```

The site has guides, live layouts of a small demo application, and every component with its code and props.

## Use it

```bash
npm install github:geniusrabbit/cui
```

```css
@import "tailwindcss";
@import "@geniusrabbit/cui/theme.css";
```

```tsx
import { AppLayout, CuiProvider, ListLayout } from "@geniusrabbit/cui";
import { ChartCard } from "@geniusrabbit/cui/charts"; // needs recharts
```

Setup for Next.js, React Router and projects without Tailwind: [ai/getting-started.md](ai/getting-started.md).

## For AI agents

[ai/README.md](ai/README.md) is the entry point for agents that build screens with cui. The files ship in the
package, so a project only needs one line in its `AGENTS.md`:

```md
UI is built with @geniusrabbit/cui. Before any UI work read node_modules/@geniusrabbit/cui/ai/README.md.
```

[AGENTS.md](AGENTS.md) is for work on cui itself.

## Layout of the repository

| Path | What |
| --- | --- |
| `src/core` | provider, router link, built-in strings |
| `src/layout` | application shell and page layouts |
| `src/forms` | form shell, dates, multi-selects |
| `src/ui` | components and icons |
| `src/charts` | `ChartCard`, a separate entry |
| `src/theme.css` | tokens and dark theme |
| `ai` | guides, also shown on the site |
| `site` | documentation site, examples, demo application |

Run `make` to see all commands. `make check` runs what CI runs.
