# Working on cui

This file is for changes to cui itself. To build screens **with** cui, read `ai/README.md`.

cui is the shared base of several control panels. A change here changes all of them.

## Rules

- `src` knows nothing about a domain, an API, a router or an i18n library. Links go through `core/link`, the
  path through `core/navigation`, strings through `core/i18n`.
- Every visible string and `aria-label` is in `src/core/messages.ts`, in English and Russian.
- New visual decisions follow `ai/style.md`. Use tokens; no hex values in components.
- No new runtime dependency without a clear need. `recharts` is imported only in `src/charts`.
- A file with hooks or handlers starts with `"use client"`.
- `cn` only joins classes. Do not pass a class that conflicts with one the component already sets.
- Icons live in `src/ui/icons` and use `currentColor`.

## Adding or changing a component

1. Search `src/ui`, `src/forms` and `src/layout` first. Extend with a prop only if two projects need it.
2. Describe each non-obvious prop with a one-line `/** */` comment. The props reference is built from them.
3. Export the component and its props type from `src/index.ts`.
4. Add an example in `site/examples/<group>/` and list it in `site/registry.ts`. The site shows the file as is.
5. If the way to build pages changes, update the guide in `ai/` and the demo in `site/demo`.
6. Run `make api`, then `make check`. Look at the page in both themes and at phone width.

`ai/components.md` and `site/generated` are generated. Do not edit them.

## Commands

`make dev` site on port 3400, `make check` everything CI checks, `make build` package, `make site` static site.
