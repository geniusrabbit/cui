# Getting started

cui needs React 19. The package is private and installs from GitHub; the build runs on install.

```bash
npm install github:geniusrabbit/cui
npm install recharts # only for ChartCard
```

Pin a commit or a tag for reproducible installs: `github:geniusrabbit/cui#<commit>`.

## Styles

**The project uses Tailwind 4.** Import the theme after Tailwind. The utility classes of cui are found
automatically.

```css
@import "tailwindcss";
@import "@geniusrabbit/cui/theme.css";
```

**The project has no Tailwind.** Import the compiled file once. It includes the Tailwind reset.

```ts
import "@geniusrabbit/cui/styles.css";
```

Fonts come from two variables. Without them the system font is used.

```css
:root {
  --font-geist-sans: "Geist", sans-serif;
  --font-geist-mono: "Geist Mono", monospace;
}
```

## Next.js

`CuiProvider` needs the router, so it lives in a client component.

```tsx
"use client";

import { CuiProvider } from "@geniusrabbit/cui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <CuiProvider linkComponent={Link} pathname={usePathname()} locale="en">
      {children}
    </CuiProvider>
  );
}
```

`app/layout.tsx` applies the saved theme before the first paint:

```tsx
import { THEME_INIT_SCRIPT } from "@geniusrabbit/cui";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

The shell goes to the layout of the signed-in area. The `@modal` slot is for drawers, see
[Forms](#/guides/forms).

```tsx
"use client";

import { AppLayout, type NavSection } from "@geniusrabbit/cui";
import type { ReactNode } from "react";

const sections: NavSection[] = [
  {
    title: "Traffic",
    items: [{ label: "Sources", href: "/sources", icon: "rtb-source" }],
  },
];

export default function ControlLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <AppLayout sections={sections} brand="Control" modal={modal}>
      {children}
    </AppLayout>
  );
}
```

## React Router

The router wants `to` where cui passes `href`, so wrap its link.

```tsx
import { CuiProvider } from "@geniusrabbit/cui";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { Link, useLocation } from "react-router";

function RouterLink({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <Link to={href} {...props} />;
}

export function Providers({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <CuiProvider linkComponent={RouterLink} pathname={pathname}>
      {children}
    </CuiProvider>
  );
}
```

## Language

Built-in strings are English and Russian: `locale="ru"` switches them, together with month and weekday
names. Override single strings through `messages`:

```tsx
<CuiProvider messages={{ common: { save: "Apply" } }}>…</CuiProvider>
```

Texts of the project itself stay in the project's own translations.

## Own colors

Every color of the components comes from one list of CSS variables. Override the ones you need after the
theme import, or after `styles.css`. The [Colors and type](#/components/colors) page shows them all.

```css
:root {
  --primary: #0f766e;
  --primary-hover: #115e59;
  --accent: #0d9488;
  --accent-hover: #0f766e;
}
:root.dark {
  --primary: #2dd4bf;
  --primary-hover: #14b8a6;
  --primary-foreground: #042f2e;
  --accent: #2dd4bf;
  --accent-hover: #14b8a6;
  --accent-foreground: #042f2e;
  --info: #2dd4bf;
}
```

| Variables | What they color |
| --- | --- |
| `--background`, `--surface`, `--surface-hover`, `--muted-bg` | Page, blocks on it, hover, quiet fills |
| `--foreground`, `--muted`, `--subtle` | Text, secondary text, placeholders and icons |
| `--border`, `--border-strong` | Dividers and strokes |
| `--primary`, `--primary-hover`, `--primary-foreground` | Main button |
| `--accent`, `--accent-hover`, `--accent-foreground` | Focus and active elements |
| `--info` | Links, switches, picked dates; follows `--accent` in the light theme |
| `--success`, `--warning`, `--destructive`, `--pending` | Statuses, notices, delete buttons |
| `--chart-1` to `--chart-6` | Chart series in order |
| `--chart-axis`, `--chart-grid`, `--chart-tooltip`, `--chart-tooltip-border`, `--chart-tooltip-foreground` | The rest of a chart |
| `--card-shadow`, `--popover-shadow`, `--dialog-shadow`, `--menu-shadow` | Shadows |
| `--auth-background`, `--auth-glow-start`, `--auth-glow-end` | Backdrop of the sign-in pages |
| `--overlay`, `--floating`, `--floating-hover`, `--floating-foreground` | Backdrop of dialogs, scroll-to-top button |

- Write the dark theme as `:root.dark`. A plain `.dark` is weaker than the selector of cui and has no effect.
- A variable set in `:root` applies to the dark theme too, unless cui or the project sets it in `:root.dark`.
- Light and dark shades, such as the fill of a badge or the text on it, are computed from these variables. Do
  not set `--success-50`, `--ink-700` and the like.
- Size and type: `--radius-sm` to `--radius-2xl` for corners, `--spacing` for density, `--text-xs` to
  `--text-2xl` for font sizes, `--font-geist-sans` and `--font-geist-mono` for fonts.
