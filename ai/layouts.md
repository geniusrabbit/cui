# Choosing a layout

One layout per page, picked by what the user does there.

| The user… | Layout | Reference |
| --- | --- | --- |
| finds one item among many | `ListLayout` | [List](#/layouts/list) |
| fills in or changes one item | `FormLayout`, and `RightDrawer` for links inside the app | [Form](#/layouts/form), [Drawer](#/layouts/form-drawer) |
| watches how things go | `DashboardLayout` | [Dashboard](#/layouts/dashboard) |
| works with one item in several aspects | `DetailLayout` with tabs | [Detail](#/layouts/detail) |
| changes settings of the account | `FormLayout`; `DetailLayout` with tabs from the third group on | |
| signs in, registers, resets a password | `AuthLayout` | [Sign-in](#/layouts/auth) |
| gives an MCP client access to an account | `AuthLayout` with `ConnectAppForm` | [Connect](#/layouts/connect) |
| gets a 404, a 50x or maintenance | `StatusPage` | [Errors](#/layouts/status) |
| something none of these cover | `GeneralLayout` with free content | |

## How they nest

```text
CuiProvider            once, at the root
└─ AppLayout           once, for the signed-in area: menu, scroll, drawers
   ├─ ListLayout | FormLayout | DashboardLayout | DetailLayout | GeneralLayout
   │  └─ page content
   └─ modal: RightDrawer
```

- A page has exactly one layout. Inside a tab of `DetailLayout` a list uses `<ListLayout bare>`, which
  draws no header.
- A drawer goes to the `modal` slot of `AppLayout` and never contains a layout component.
- Lists and dashboards take the full width. Forms are capped by `FormLayout`. Never add a width of your own
  to the page.

## Page header

All layouts share the header of `GeneralLayout`:

- `title` is always required. `icon` is the icon of the menu section.
- `titleEdit` makes the name editable in place. Use it on a detail page, never on a form.
- `breadcrumbs` replace the title. Use them on a full-page edit form and on nested items. A create page
  and a first-level page have none.
- `actions` is the `…` menu after the title: rare actions of the whole page. Delete is last, with
  `separated` and `destructive`.
- The main button is not in the header. It is the `action` of `ListLayout` or the submit button of a form.

## Menu

`sections` of `AppLayout` is plain data: groups of links, at most one nested level. Remove items without
permission before passing it in. Group by area of work, not by database table.

The bottom of the menu, `sidebarFooter`, is a `UserMenu`. It opens at the width of the block and always has the
same order: current account, other accounts, `actions` with icons, "Sign out".

```tsx
<UserMenu
  name={user.email}
  subtitle={account.title}
  avatarUrl={account.avatarUrl}
  accounts={otherAccounts}
  onAccountSelect={switchAccount}
  actions={[{ id: "settings", label: "Settings", icon: <SettingsIcon />, href: "/settings" }]}
  onSignOut={signOut}
/>
```

- `accounts` does not include the current one. An empty list hides the section.
- If the list needs a request, load it in `onOpenChange`.
