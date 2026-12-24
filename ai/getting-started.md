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

Override the variables after the theme import, or after `styles.css`. The full list is on the
[Colors and type](#/components/colors) page.

```css
:root {
  --primary: #0f766e;
  --primary-hover: #115e59;
}
:root.dark {
  --primary: #2dd4bf;
  --primary-hover: #14b8a6;
  --primary-foreground: #042f2e;
}
```

- Write the dark theme as `:root.dark`. A plain `.dark` is weaker than the selector of cui and has no effect.
- Many components use the Tailwind scales directly. Override those the same way: `--color-slate-*` for
  text, borders and fills, `--color-blue-*` for switches and the active menu item, `--color-emerald-*`,
  `--color-amber-*` and `--color-red-*` for statuses.
- Chart series do not follow the variables. Pass `color` in `series` of `ChartCard`. The tooltip and the axis
  labels of a chart, and the scroll-to-top button, have fixed colors.
