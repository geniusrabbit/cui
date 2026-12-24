# Style

## Surfaces

- The page is `background`, blocks on it are `surface`. Difference in fill separates them, so cards, tables
  and toolbar fields have **no border by default**.
- Fields inside `FormSection` get a border by themselves, because their fill matches the section.
- Pass `border` only when a block sits on the same color. `border="light"` and `border="dark"` limit it to
  one theme.
- Never put a card inside a card.

## Color

- Use tokens only: `bg-surface`, `text-foreground`, `text-muted`, `text-subtle`, `border-border`, `text-info`.
  A hex value or a Tailwind palette class (`bg-gray-*`, `text-slate-*`, `text-blue-*`) ignores the colors of
  the project and does not follow the dark theme.
- Tokens change with the theme by themselves. Add a `dark:` variant only when the dark theme needs another
  token. Shades such as `ink-700` or `success-50` are internal to cui.
- Test every page in both themes.
- Status colors mean one thing: green is running or approved, amber is paused or needs attention, red is
  rejected or failed, gray is waiting or draft. Always with text or a tooltip.
- One primary button per page. Delete is `danger` in a dialog and `destructive` in a menu.

## Type

`text-sm` is the base size. `text-xs text-muted` is for hints and second lines, `font-mono text-xs` for IDs
and codes. Titles come from layouts and sections; pages do not add their own `h1`.

## Spacing

Layouts set the distance between blocks. Inside your own content use `gap-*` or `space-y-*` in steps of 2:
2 within a control, 4 between cards, 6 between fields and sections. Do not add outer margins to components.

## Icons

Take them from cui, size with `h-4 w-4`, color comes from the text. An icon-only button needs `aria-label` and
a `Tooltip`. Menu, title and create button of one entity use one icon.

`cn` joins classes and does not resolve conflicts: `className="p-8"` does not reliably override the padding of
a component. Use its props.

## Text

- Buttons say the action: "New source", "Delete". The same word stays in the dialog and the notification:
  "Delete", then "Source deleted".
- Errors say what happened and what to do. No codes, no apologies.
- Sentence case everywhere.
- An empty value is `——` (`EMPTY_VALUE_PLACEHOLDER`), never `null` or a blank cell.
