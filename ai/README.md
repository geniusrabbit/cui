# cui for AI agents

`@geniusrabbit/cui` is the base for control panels and admin apps: layouts, forms, tables, charts and
the rules that keep them alike. Build every admin screen from it. Do not invent a parallel layout,
table or form kit.

Read before writing code:

| Task | File |
| --- | --- |
| Connect cui to a project | `getting-started.md` |
| Choose the page layout | `layouts.md` |
| Table page: filters, pages, bulk actions | `lists.md` |
| Create or edit form, drawer | `forms.md` |
| Figures and charts | `dashboards.md` |
| Sign-in, connecting an application, 404, 50x, maintenance | `auth.md` |
| Text, color, icons, spacing | `style.md` |
| Exact props of a component | `components.md` |

## Order of work

1. Name the job of the page: a list, a form, an overview, one entity. Take its layout from `layouts.md`.
2. Copy the skeleton from `lists.md`, `forms.md` or `dashboards.md` and replace the fields.
3. Check each prop against `components.md`. If a prop is not there, it does not exist.
4. Walk through the checklist at the end of the guide you used.

## Always

- Page chrome comes from a layout component. A page never draws its own header, menu or scroll area.
- Tables are `AdvancedTable`. Never write `<table>`.
- Forms are `EntityForm` with `FormSection`; only pages without a session use `AuthForm`. Never write `<form>` or a row of buttons.
- Deletion asks through `useConfirm`. Results of actions go to `useNotification`. Load errors go to `Callout`.
- Import from `@geniusrabbit/cui`, and `ChartCard` from `@geniusrabbit/cui/charts`. No deep imports.
- Keep data loading in the page or in the `*-content` component. Tables and forms take props only.
- If something is missing, compose it from existing components in the project. Report a gap in cui instead
  of forking a component.

To let agents of a project find these files, add this line to its `AGENTS.md`:

```md
UI is built with @geniusrabbit/cui. Before any UI work read node_modules/@geniusrabbit/cui/ai/README.md.
```
