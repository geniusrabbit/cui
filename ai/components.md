# Components

Generated from the source by `make api`. Do not edit by hand.

Required props are marked `*`. "+ native" means the component also takes the attributes of its HTML element.

## AccountPicker

Choice of one account. A search field appears from eight accounts.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `accounts`* | `AccountPickerOption[]` |  |  |
| `value`* | `string \| null` |  |  |
| `onChange`* | `(id: string) => void` |  |  |
| `label`* | `string` |  | Question above the list. |

## AdvancedTable

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `rows`* | `T[]` |  | Rows of the current page. Sorting, filtering and paging happen on the server. |
| `columns`* | `AdvancedTableColumn<T>[]` |  |  |
| `className` | `string` |  |  |
| `onRowClick` | `(row: T) => void` |  |  |
| `emptyState` | `string` |  |  |
| `loading` | `boolean` | `false` | Progress bar under the header. Existing rows stay; a spinner shows only without rows. |
| `loadingMessage` | `string` |  |  |
| `rowKey` | `(row: T, index: number) => string` |  |  |
| `selection` | `AdvancedTableSelectionConfig<T>` |  | Checkboxes and bulk actions. |
| `density` | `"sm" \| "md" \| "lg" \| "xl"` | `"md"` | Row and header cell padding. `lg` = original spacing; default is `md`. |
| `sorting` | `AdvancedTableSortingConfig` |  | Server-side sorting — only sortable columns become interactive. |
| `toolbarActions` | `ReactNode` |  | Custom toolbar actions shown in a bar above the table header. Hidden automatically when bulk selection bar is visible. While `loading`, these controls are inert. The refresh button stays outside that block. |
| `onRefresh` | `() => void \| Promise<unknown>` |  | Renders TableRefreshButton first in the toolbar. A returned promise keeps the spinner up and the other toolbar controls inert until it settles. `loading` does the same for the initial fetch. |
| `toolbarEnd` | `ReactNode` |  | Trailing toolbar control, pinned to the right (`ml-auto`). Stays outside the inert filter block while `loading`. |
| `body` | `ReactNode` |  | Replaces the `<table>` while keeping the toolbar, e.g. with a heatmap of the same data. |
| `summaryRow` | `T` |  | Optional totals/summary row, always rendered as the first body row, reusing the same `columns` (render/accessor) — excluded from sorting, pagination, selection and row click. |
| `summaryRowClassName` | `string` |  |  |
| `renderExpanded` | `(row: T) => ReactNode` |  | When set, a leading chevron column is added and row click toggles an extra full-width row. Do not also pass `onRowClick`. |
| `getSubRows` | `(row: T) => T[]` |  | Tree rows. Children render under the parent while it is expanded; the disclosure triangle sits in the first display column. Child keys are `parentKey/childKey`. Selection covers top-level `rows` only. Takes precedence over `renderExpanded`. |
| `isRowExpandable` | `(row: T) => boolean` |  | Triangle before children exist. A row is expandable when this is true or `getSubRows` already returned children. Lazy drill-down uses it so the first expand can fetch. |
| `onExpandedChange` | `(id: string, expanded: boolean) => void` |  | Fired when a tree row opens or closes. `id` is the `parent/child` path. |
| `treeColumnId` | `string` |  | Display column that holds the tree triangle. Defaults to the first column. Set it when the first column is a control. |
| `defaultExpandedIds` | `string[]` |  | Row keys (tree: `parent/child` paths) open on first render. |
| `expandedIds` | `ReadonlySet<string>` |  |  |
| `columnGroups` | `AdvancedTableColumnGroup[]` |  | Optional spanning header groups over contiguous leaf columns. When set, thead becomes two rows (ungrouped columns use rowSpan=2). |
| `border` | `ChromeBorder` |  |  |
| `rowClassName` | `(row: T) => string` |  | Extra class on each body `<tr>`. Summary, empty, and loading rows are skipped. |
| `rowStyle` | `(row: T) => CSSProperties` |  | Extra style on each body `<tr>` (CSS variables). Summary, empty, and loading rows are skipped. |
| `stickyHeader` | `boolean` | `false` | Keep the header under the page header while the content column scrolls. Horizontal column stickiness is unchanged. Off inside modals, pickers, and form fields. |
| `stickyHeaderOffset` | `number` |  | Pixels from the top of the content scrollport. Defaults to the page header height. |
| `unpinColumnsBelowLg` | `boolean` | `false` | Below the `lg` breakpoint, left/right column pins scroll with the table. The sticky header row stays. For wide tables on phones. |

## AppLayout

Application shell: menu, scrolling content column and overlay slot. Mount once, above the routes.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `sections`* | `NavSection[]` |  | Menu. Filter it by permissions before passing it in. |
| `children`* | `ReactNode` |  |  |
| `brand` | `ReactNode` |  | Logo or product name at the top of the menu. |
| `version` | `ReactNode` |  | Build version under the menu. |
| `sidebarFooter` | `ReactNode` |  | Bottom of the menu, usually `UserMenu`. |
| `headerTrailing` | `ReactNode` |  | Right side of every page header (clock, theme switch, balance). |
| `modal` | `ReactNode` |  | Overlay slot next to the content: the Next.js `@modal` slot or a routed `RightDrawer`. |

## ApproveRejectMenu

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant`* | `"approve" \| "reject"` |  |  |
| `labels`* | `ApproveRejectMenuLabels` |  |  |
| `startIcon`* | `ReactNode` |  |  |
| `onSubmit`* | `(comment: string) => void \| Promise<void>` |  |  |
| `blockedReason` | `string` |  | When set, the trigger still opens the panel but submit is hidden. |
| `submitting` | `boolean` |  |  |
| `defaultOpen` | `boolean` | `false` | Open the comment panel on mount (row overflow hands off to this popover). |
| `anchorRef` | `RefObject<HTMLElement \| null>` |  | Position the panel against this element. With `hideTrigger`, the icon button is omitted. |
| `hideTrigger` | `boolean` | `false` |  |
| `onClose` | `() => void` |  | Fired when the panel closes (outside click, Escape, or a successful submit). |

## AuthForm

Short form for `AuthLayout`: one column and one full-width button.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  | Fields. Set `autoComplete` on each, password managers rely on it. |
| `onSubmit`* | `(event: FormEvent<HTMLFormElement>) => void` |  | The browser submit is already prevented. Runs only when `required` and `type` checks pass. |
| `submitLabel`* | `string` |  |  |
| `submitting` | `boolean` | `false` |  |
| `submitDisabled` | `boolean` | `false` | Blocks the button, e.g. until a captcha is solved. |
| `error` | `ReactNode` |  | Error of the whole request, e.g. a wrong password. Field errors go to the fields. |
| `notice` | `ReactNode` |  | Why the user is here, e.g. an expired session. Hidden while there is an error. |
| `extra` | `ReactNode` |  | Small link above the button, e.g. "Forgot password?". |

## AuthLayout

Pages without a session: sign-in, registration, password reset, access for an application.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string` |  | Heading above the card. |
| `children`* | `ReactNode` |  | Card content: `AuthForm`, `ConnectAppForm` or `AuthMessage`. |
| `description` | `ReactNode` |  |  |
| `brand` | `ReactNode` |  | Logo with the product name. |
| `promo` | `AuthPromo` |  | What the product does, in a left column from the `lg` width. Without it the card is centered. |
| `footer` | `ReactNode` |  | Line under the card: a link to registration or back to sign-in. |

## AuthMessage

Replaces the form in `AuthLayout` once there is nothing left to fill in: a sent letter, an expired link.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string` |  |  |
| `variant` | `"success" \| "warning" \| "error"` | `"success"` |  |
| `description` | `ReactNode` |  |  |
| `action` | `ReactNode` |  |  |

## Avatar

Round picture of a user or an account. The name must stand next to it: the picture is decorative.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `name`* | `string` |  | Its first letter replaces a missing or broken picture. |
| `url` | `string \| null` |  |  |
| `className` | `string` | `"h-8 w-8"` | Size. Default `h-8 w-8`. |

## Badge

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"error" \| "success" \| "warning" \| "neutral" \| "info" \| "pending"` | `"neutral"` |  |
| `size` | `'sm' \| 'md'` | `"sm"` |  |
| `pill` | `boolean` | `true` | Default pill (`rounded-full`). `false` → square (`rounded-sm`) for codes. |

+ native

## Button

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"ghost" \| "success" \| "primary" \| "secondary" \| "warn" \| "danger"` | `"primary"` |  |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` |  |
| `startIcon` | `ReactNode` |  |  |
| `endIcon` | `ReactNode` |  |  |
| `iconOnly` | `boolean` | `false` |  |
| `disabled` | `boolean` | `false` |  |
| `loading` | `boolean` | `false` |  |
| `className` | `string` |  |  |
| `border` | `ChromeBorder` |  | Outer stroke. Default off. Inside FormSection, secondary uses both themes (fill matches the section). |
| `href` | `string` |  |  |

+ native

## Callout

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  |  |
| `variant` | `"error" \| "success" \| "warning"` | `"error"` |  |
| `border` | `ChromeBorder` |  |  |
| `className` | `string` |  |  |

+ native

## Card

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `as` | `ElementType` | `"div"` |  |
| `header` | `ReactNode` |  |  |
| `footer` | `ReactNode` |  |  |
| `padding` | `"none" \| "sm" \| "md" \| "lg"` | `"md"` |  |
| `border` | `ChromeBorder` |  |  |

+ native

## ChartCard

Import from `@geniusrabbit/cui/charts`.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string` |  |  |
| `data`* | `ChartDataPoint[]` |  |  |
| `series`* | `ChartSeries[]` |  |  |
| `description` | `string` |  |  |
| `type` | `"area" \| "bar" \| "line"` | `"area"` |  |
| `xAxisKey` | `string` | `"date"` |  |
| `scale` | `ChartYScale` |  | Starting Y scale. Omitted starts on log₂; pass `"linear"` for values of one order of magnitude. |
| `onScaleChange` | `(scale: "linear" \| "log2" \| "log10") => void` |  | Preset picks. Persist it here if the choice should survive a reload. |
| `titleLeading` | `ReactNode` |  | Sits immediately left of the title block. |
| `plot` | `ReactNode` |  | Replaces the plot. The title, scale menu, and actions stay. |
| `actions` | `ReactNode` |  |  |
| `className` | `string` |  |  |
| `height` | `number` | `240` |  |
| `loading` | `boolean` | `false` |  |
| `unavailable` | `boolean` | `false` |  |
| `unavailableLabel` | `string` |  |  |
| `border` | `ChromeBorder` |  |  |

## ChartGrid

Pairs of `ChartCard` or `Card` from the `lg` breakpoint.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  |  |
| `className` | `string` |  |  |

## ConfirmDialog

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string` |  |  |
| `open`* | `boolean` |  |  |
| `onClose`* | `() => void` |  |  |
| `onConfirm`* | `() => void` |  |  |
| `description` | `string` |  |  |
| `confirmLabel` | `string` |  |  |
| `cancelLabel` | `string` |  |  |
| `variant` | `"danger" \| "primary"` | `"danger"` |  |

## ConfirmProvider

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  |  |

## ConnectAppForm

Access of an external application (MCP client, OAuth) to one account. Goes into `AuthLayout`.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `app`* | `{ name: string; logoUrl?: string \| null }` |  | Who asks for access. The name comes from the application itself, so it proves nothing. |
| `redirectUri`* | `string` |  | Where the access goes. Its host is always shown: this is what the user can check. |
| `user`* | `{ name: string; avatarUrl?: string \| null }` |  | Signed-in user. |
| `accounts`* | `AccountPickerOption[]` |  |  |
| `accountId`* | `string \| null` |  |  |
| `onAccountChange`* | `(id: string) => void` |  |  |
| `onAllow`* | `() => void` |  |  |
| `onDeny`* | `() => void` |  |  |
| `onUserChange` | `() => void` |  | Signs out and returns to the same request. |
| `permissions` | `string[]` | `[]` | What the application will be able to do, in plain words rather than scope names. |
| `submitting` | `boolean` | `false` |  |
| `error` | `ReactNode` |  |  |

## CopyInput

Read-only `Input` with a built-in copy-to-clipboard button.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value`* | `string` |  |  |
| `label` | `string` |  |  |
| `error` | `string` |  |  |
| `border` | `ChromeBorder` |  |  |
| `prefix` | `ReactNode` |  |  |
| `required` | `boolean` |  |  |
| `hint` | `string` |  |  |
| `prefixInteractive` | `boolean` |  | Lets the prefix receive clicks. Default prefixes stay inert. |
| `prefixInsetClassName` | `string` |  | Left padding when `prefix` is set. Default `pl-9`. |
| `suffixInsetClassName` | `string` | `"pr-10"` | Right padding when `suffix` is set. Default `pr-9`. |
| `containerClassName` | `string` |  |  |
| `ref` | `Ref<HTMLInputElement>` |  |  |
| `copyLabel` | `string` |  | Accessible label of the copy button. |
| `copiedLabel` | `string` |  | Accessible label shown for 2 s after a successful copy. |

+ native

## CuiProvider

Mount once at the application root. Connects cui to the router and the language, and mounts notifications, confirm dialogs and window-wide file drop.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  |  |
| `linkComponent` | `ElementType` | `"a"` | Router link (`next/link`, a React Router wrapper). Must accept `href`. Default `<a>`. |
| `pathname` | `string` | `""` | Current path without the query string, from the router. |
| `locale` | `string` | `"en"` | `ru…` picks the built-in Russian copy, anything else English. Also names months and weekdays. |
| `messages` | `CuiMessagesOverride` |  | Overrides for single strings, or a whole translation. |
| `brandSpinner` | `ReactNode` |  | Replaces the round spinner in empty loading tables, e.g. an animated logo. |
| `notificationPosition` | `"top-left" \| "top-right" \| "bottom-left" \| "bottom-right"` | `"bottom-right"` |  |
| `notificationDuration` | `number` | `5000` | Auto-dismiss of notifications, ms. |

## CursorPagination

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `page`* | `number` |  |  |
| `hasNextPage`* | `boolean` |  |  |
| `onPrevious`* | `() => void` |  |  |
| `onNext`* | `() => void` |  |  |
| `disabled` | `boolean` | `false` |  |

## DashboardLayout

Overview page: one filter row, figures, charts.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string` |  |  |
| `children`* | `ReactNode` |  | `StatGrid` first, then full-width charts, then `ChartGrid`. |
| `heading` | `ReactNode` |  | Replaces the title `h1` with any node. For a path use `breadcrumbs`. |
| `breadcrumbs` | `HeaderCrumb[]` |  | Path to this page. The last crumb is the page itself; replaces the title. |
| `icon` | `ReactNode` |  | Same visual size as the title row (e.g. section icon or EntityStatusIndicator). |
| `titleEdit` | `GeneralLayoutTitleEdit` |  | When set, title renders as inline-editable. Omit = static title. |
| `actions` | `PageAction[]` |  |  |
| `trailing` | `ReactNode` |  | Right side of the header. Default: `headerTrailing` of `AppLayout`, or the UTC clock and theme switch. |
| `description` | `ReactNode` |  |  |
| `action` | `ReactNode` |  |  |
| `error` | `ReactNode` |  | Load error. Cards below stay mounted with `unavailable`. |
| `toolbar` | `ReactNode` |  | Refresh and period, shared by every card on the page. |

## DatePicker

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value`* | `string` |  |  |
| `onChange`* | `(value: string) => void` |  |  |
| `label` | `string` |  |  |
| `description` | `string` |  |  |
| `placeholder` | `string` |  |  |
| `dimPastDates` | `boolean` | `true` |  |
| `highlightWeekends` | `boolean` | `false` |  |
| `enableMonthYearPicker` | `boolean` | `false` |  |
| `disabled` | `boolean` |  |  |
| `error` | `string` |  |  |
| `className` | `string` |  |  |
| `border` | `ChromeBorder` |  |  |
| `labels` | `{ apply?: string; }` |  |  |

## DateRangePicker

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value`* | `DateRangeValue` |  |  |
| `onChange`* | `(value: DateRangeValue) => void` |  |  |
| `label` | `string` |  |  |
| `description` | `string` |  |  |
| `placeholder` | `string` |  |  |
| `allowEmptyEnd` | `boolean` | `true` |  |
| `allowEmptyStart` | `boolean` | `true` |  |
| `dimPastDates` | `boolean` | `true` |  |
| `highlightWeekends` | `boolean` | `false` |  |
| `independentCalendars` | `boolean` | `false` |  |
| `enableMonthYearPicker` | `boolean` | `false` |  |
| `disabled` | `boolean` |  |  |
| `error` | `string` |  |  |
| `className` | `string` |  |  |
| `border` | `ChromeBorder` |  |  |
| `presets` | `DateRangePreset[] \| 'default'` |  | Shortcuts to the left of the calendars. `"default"` is the common set in the language of `CuiProvider`; pass an array (see `createDefaultDateRangePresets`) for your own. |
| `applyPresetOnSelect` | `boolean` | `true` | When true (default), a preset click commits the range and closes the popover. When false, it only fills the draft selection. |
| `labels` | `{ from?: string; to?: string; endPlaceholder?: string; apply?: string; close?: string; cancel?: string; }` |  |  |

## DateSortToggle

Newest-first sort switch for list toolbars: Created at / Updated at.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value`* | `"createdAt" \| "updatedAt"` |  |  |
| `onChange`* | `(value: ListDateSort) => void` |  |  |

## DetailLayout

One entity or a settings area split into tabs with their own URLs.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string` |  |  |
| `children`* | `ReactNode` |  | Content of the current tab. A list inside a tab uses `<ListLayout bare>`. |
| `heading` | `ReactNode` |  | Replaces the title `h1` with any node. For a path use `breadcrumbs`. |
| `breadcrumbs` | `HeaderCrumb[]` |  | Path to this page. The last crumb is the page itself; replaces the title. |
| `icon` | `ReactNode` |  | Same visual size as the title row (e.g. section icon or EntityStatusIndicator). |
| `titleEdit` | `GeneralLayoutTitleEdit` |  | When set, title renders as inline-editable. Omit = static title. |
| `actions` | `PageAction[]` |  |  |
| `trailing` | `ReactNode` |  | Right side of the header. Default: `headerTrailing` of `AppLayout`, or the UTC clock and theme switch. |
| `description` | `ReactNode` |  |  |
| `tabs` | `LinkTab[]` |  | One URL per tab. The active one follows `pathname` of `CuiProvider`. |

## Dropdown

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `trigger`* | `ReactNode` |  |  |
| `children`* | `ReactNode` |  |  |
| `align` | `"left" \| "right"` | `"right"` |  |
| `className` | `string` |  |  |
| `border` | `ChromeBorder` |  |  |
| `disabled` | `boolean` | `false` |  |
| `matchWidth` | `boolean` | `false` | Makes the menu as wide as the trigger, but not narrower than 192px. For full-width triggers. |
| `onOpenChange` | `(open: boolean) => void` |  | Fires after the menu opens or closes. Not called for the initial closed state. |

## DropdownItem

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `icon` | `ReactNode` |  |  |
| `destructive` | `boolean` |  |  |

+ native

## EmptyState

Placeholder for an empty card grid, tab or page. Tables take a string in `emptyState`.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string` |  |  |
| `description` | `ReactNode` |  |  |
| `icon` | `ReactNode` |  |  |
| `action` | `ReactNode` |  | Button that fixes the emptiness, e.g. "New source". |
| `className` | `string` |  |  |

## EntityForm

Create or edit form: error, sections, buttons. The same component works on a page and in a drawer.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  | `FormSection` blocks. |
| `onSubmit` | `(event: FormEvent<HTMLFormElement>) => void` |  | The browser submit is already prevented. Pass Formik's `handleSubmit` as is. |
| `onCancel` | `() => void` |  | Leaves the form. Inside `RightDrawer` the drawer slides out and calls its own `onClose` instead. |
| `submitLabel` | `string` |  | Default "Save changes". On create pass the action, e.g. "New source". |
| `submitting` | `boolean` | `false` |  |
| `submitDisabled` | `boolean` | `false` | Blocks the submit button, e.g. until something changes. |
| `error` | `ReactNode` |  | Error of the whole request. Field errors go to the fields. |
| `readOnly` | `boolean` | `false` | Locks every field and hides the submit button. Sections can still be expanded. |
| `actionsStart` | `ReactNode` |  | Left side of the button row: delete, "reset to defaults". |
| `className` | `string` |  |  |

## EntityInlineListField

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value`* | `string \| string[]` |  |  |
| `onChange`* | `(value: string \| string[]) => void` |  |  |
| `label` | `string` |  |  |
| `description` | `string` |  |  |
| `options` | `EntityMultiSelectOption[]` | `[]` |  |
| `placeholder` | `string` | `t("search")` |  |
| `disabled` | `boolean` |  |  |
| `loading` | `boolean` |  |  |
| `error` | `string` |  |  |
| `className` | `string` |  |  |
| `multiple` | `boolean` |  | Allow selecting multiple values. Defaults to true. |
| `maxHeight` | `string` | `"max-h-64"` | Max height of the scrollable list. Defaults to 'max-h-64'. |
| `showSelectedCount` | `boolean` | `false` | Show the count of selected items next to the label. |
| `searchable` | `boolean` | `true` | Show a search input inside the list. Defaults to true. |

## EntityMultiSelectField

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value`* | `string \| string[]` |  |  |
| `onChange`* | `(value: string \| string[]) => void` |  |  |
| `label` | `string` |  |  |
| `description` | `string` |  |  |
| `options` | `EntityMultiSelectOption[]` | `[]` |  |
| `placeholder` | `string` | `t("searchAndSelect")` |  |
| `disabled` | `boolean` |  |  |
| `loading` | `boolean` |  |  |
| `error` | `string` |  |  |
| `className` | `string` |  |  |
| `allowCreate` | `boolean` | `false` |  |
| `multiple` | `boolean` |  |  |
| `enableBulkPaste` | `boolean` | `!allowCreate` |  |
| `showChipValue` | `boolean` | `false` |  |
| `showSelectedCount` | `boolean` | `false` |  |
| `enableClearAll` | `boolean` | `false` |  |
| `clearAllTooltip` | `string` | `t("clearAll")` |  |
| `compact` | `boolean` | `false` | Fixed single-line h-8 control for table toolbars — chips scroll horizontally. |
| `border` | `ChromeBorder` |  |  |
| `tone` | `"exclude"` |  | Rose border and chips. Used by Include \| Exclude when the field is excluding. |
| `embedded` | `boolean` | `false` | Frameless trigger for a composite field shell (see `EntityMultiSelectShell`). |
| `onQueryChange` | `(query: string) => void` |  | Fired whenever the typed search query changes, including resets to `""` (after picking an option, clearing, or bulk-pasting). |
| `onOpen` | `() => void` |  | Fired once each time the listbox opens. |
| `onEditingComplete` | `(value: string \| string[]) => void` |  | Fired when an edit session ends, with the selection just written. A session ends when an open listbox closes (outside click, Escape, Clear all) or a single-select pick closes it. Chip add/remove on a closed listbox or `hideDropdown` also ends immediately. Multi-select clicks and chip removal while the listbox stays open wait until it closes. |
| `hideDropdown` | `boolean` | `false` | Chip input only — never open the listbox. Use with `allowCreate` for freeform values. Enter and comma still add chips. |

## EntityStatusIndicator

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `status`* | `"PENDING" \| "APPROVED" \| "REJECTED" \| string` |  |  |
| `active`* | `"ACTIVE" \| "PAUSED" \| string` |  |  |
| `children`* | `ReactNode` |  |  |
| `private` | `"PUBLIC" \| "PRIVATE" \| string` |  |  |
| `message` | `string \| null` |  |  |
| `className` | `string` |  |  |
| `ariaLabel` | `string` |  |  |
| `size` | `"sm" \| "md"` | `"md"` | Overlay badge scale. `sm` ≈ half of `md` — for compact page headers. |

## EntityTreeMultiSelectField

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value`* | `string \| string[]` |  |  |
| `onChange`* | `(value: string \| string[]) => void` |  |  |
| `label` | `string` |  |  |
| `className` | `string` |  |  |
| `description` | `string` |  |  |
| `placeholder` | `string` | `t("searchAndSelect")` |  |
| `disabled` | `boolean` |  |  |
| `loading` | `boolean` |  |  |
| `error` | `string` |  |  |
| `allowCreate` | `boolean` | `false` |  |
| `multiple` | `boolean` |  |  |
| `enableBulkPaste` | `boolean` | `!allowCreate` |  |
| `showChipValue` | `boolean` | `false` |  |
| `showSelectedCount` | `boolean` | `false` |  |
| `enableClearAll` | `boolean` | `false` |  |
| `clearAllTooltip` | `string` | `t("clearAll")` |  |
| `compact` | `boolean` | `false` | Fixed single-line h-8 control for table toolbars — chips scroll horizontally. |
| `border` | `ChromeBorder` |  |  |
| `tone` | `"exclude"` |  | Rose border and chips. Used by Include \| Exclude when the field is excluding. |
| `embedded` | `boolean` |  | Frameless trigger for a composite field shell (see `EntityMultiSelectShell`). |
| `onQueryChange` | `(query: string) => void` |  | Fired whenever the typed search query changes, including resets to `""` (after picking an option, clearing, or bulk-pasting). |
| `onOpen` | `() => void` |  | Fired once each time the listbox opens. |
| `onEditingComplete` | `(value: string \| string[]) => void` |  | Fired when an edit session ends, with the selection just written. A session ends when an open listbox closes (outside click, Escape, Clear all) or a single-select pick closes it. Chip add/remove on a closed listbox or `hideDropdown` also ends immediately. Multi-select clicks and chip removal while the listbox stays open wait until it closes. |
| `hideDropdown` | `boolean` |  | Chip input only — never open the listbox. Use with `allowCreate` for freeform values. Enter and comma still add chips. |
| `options` | `EntityMultiSelectTreeOption[]` | `[]` |  |
| `defaultExpandedDepth` | `number` | `0` | Depth expanded by default when query is empty. Default: 0 (only roots). |

## FormFieldsLocked

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  |  |
| `locked` | `boolean` | `false` |  |

## FormGrid

Short related fields side by side. One column on phones.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  |  |
| `columns` | `2 \| 3` | `2` | Columns from the `md` breakpoint. |
| `className` | `string` |  |  |

## FormLayout

Full page for one create or edit form. The form column is capped at `max-w-4xl`.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string` |  |  |
| `children`* | `ReactNode` |  | `EntityForm`, usually in a shared `*-content` component the drawer reuses. |
| `heading` | `ReactNode` |  | Replaces the title `h1` with any node. For a path use `breadcrumbs`. |
| `breadcrumbs` | `HeaderCrumb[]` |  | Path to this page. The last crumb is the page itself; replaces the title. |
| `icon` | `ReactNode` |  | Same visual size as the title row (e.g. section icon or EntityStatusIndicator). |
| `titleEdit` | `GeneralLayoutTitleEdit` |  | When set, title renders as inline-editable. Omit = static title. |
| `actions` | `PageAction[]` |  |  |
| `trailing` | `ReactNode` |  | Right side of the header. Default: `headerTrailing` of `AppLayout`, or the UTC clock and theme switch. |

## FormSection

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string` |  |  |
| `children`* | `ReactNode` |  |  |
| `description` | `string` |  |  |
| `icon` | `ReactNode` |  |  |
| `className` | `string` |  |  |
| `bodyClassName` | `string` |  |  |
| `collapsible` | `boolean` | `false` |  |
| `defaultCollapsed` | `boolean` | `false` |  |
| `disabled` | `boolean` | `false` | Dims the section and blocks all interaction (pointer + keyboard) with its fields via `inert`. |
| `disabledMessage` | `string` |  | Short badge shown next to the title while `disabled` (e.g. "Select ad format first"). |
| `border` | `ChromeBorder` |  |  |
| `trailing` | `ReactNode` |  | Sits on the right of a non-collapsible title row. |
| `expandKey` | `number` | `0` |  |

## GeneralLayout

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string` |  |  |
| `children`* | `ReactNode` |  |  |
| `heading` | `ReactNode` |  | Replaces the title `h1` with any node. For a path use `breadcrumbs`. |
| `breadcrumbs` | `HeaderCrumb[]` |  | Path to this page. The last crumb is the page itself; replaces the title. |
| `icon` | `ReactNode` |  | Same visual size as the title row (e.g. section icon or EntityStatusIndicator). |
| `titleEdit` | `GeneralLayoutTitleEdit` |  | When set, title renders as inline-editable. Omit = static title. |
| `actions` | `PageAction[]` |  |  |
| `trailing` | `ReactNode` |  | Right side of the header. Default: `headerTrailing` of `AppLayout`, or the UTC clock and theme switch. |
| `className` | `string` |  |  |

## HeaderBreadcrumbs

Breadcrumb row for `GeneralLayout` `heading`. The last crumb is the current page.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `crumbs`* | `HeaderCrumb[]` |  |  |
| `ariaLabel` | `string` |  | Accessible name of the `nav`. |

## InlineEdit

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value`* | `string` |  | Current saved value |
| `onSave`* | `(value: string) => Promise<void> \| void` |  | Called when the user commits a new value (blur or Enter). May be async. |
| `className` | `string` |  | Extra className applied to both the display container and the input |
| `disabled` | `boolean` | `false` |  |
| `placeholder` | `string` |  |  |
| `aria-label` | `string` |  |  |

## Input

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `required` | `boolean` |  |  |
| `label` | `string` |  |  |
| `error` | `string` |  |  |
| `hint` | `string` |  |  |
| `prefix` | `ReactNode` |  |  |
| `prefixInteractive` | `boolean` |  | Lets the prefix receive clicks. Default prefixes stay inert. |
| `prefixInsetClassName` | `string` | `"pl-9"` | Left padding when `prefix` is set. Default `pl-9`. |
| `suffix` | `ReactNode` |  |  |
| `suffixInteractive` | `boolean` |  | Lets the suffix receive clicks. Default suffixes stay inert. |
| `suffixInsetClassName` | `string` | `"pr-9"` | Right padding when `suffix` is set. Default `pr-9`. |
| `containerClassName` | `string` |  |  |
| `border` | `ChromeBorder` |  |  |
| `ref` | `Ref<HTMLInputElement>` |  |  |

+ native

## KeyValueList

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `entries`* | `KeyValueEntry[]` |  |  |
| `className` | `string` |  |  |

## Label

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `required` | `boolean` |  |  |

+ native

## LimitStatCard

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label`* | `string` |  |  |
| `value`* | `string` |  |  |
| `sub` | `string` |  |  |
| `remainingPercent` | `number \| null` |  |  |
| `className` | `string` |  |  |
| `border` | `ChromeBorder` |  |  |

## Link

Renders `linkComponent` from `CuiProvider`, or a plain `<a>` without one.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `href`* | `string \| undefined` |  |  |
| `ref` | `Ref<HTMLAnchorElement>` |  |  |

+ native

## LinkTabs

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label`* | `string` |  |  |
| `tabs`* | `LinkTab[]` |  |  |
| `className` | `string` |  |  |

## ListLayout

Page with one list.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string` |  |  |
| `children`* | `ReactNode` |  | `AdvancedTable` or a card grid. Filters go in the table's `toolbarActions`. |
| `heading` | `ReactNode` |  | Replaces the title `h1` with any node. For a path use `breadcrumbs`. |
| `breadcrumbs` | `HeaderCrumb[]` |  | Path to this page. The last crumb is the page itself; replaces the title. |
| `icon` | `ReactNode` |  | Same visual size as the title row (e.g. section icon or EntityStatusIndicator). |
| `titleEdit` | `GeneralLayoutTitleEdit` |  | When set, title renders as inline-editable. Omit = static title. |
| `actions` | `PageAction[]` |  |  |
| `trailing` | `ReactNode` |  | Right side of the header. Default: `headerTrailing` of `AppLayout`, or the UTC clock and theme switch. |
| `description` | `ReactNode` |  |  |
| `action` | `ReactNode` |  | Create button and other primary buttons above the list, aligned right. |
| `error` | `ReactNode` |  | Load error. Shown as a red callout; keep the table mounted below it. |
| `pagination` | `ReactNode` |  | `Pagination` or `CursorPagination` under the list. |
| `bare` | `boolean` | `false` | Skips the page header. For a list inside a tab of another page. |

## Modal

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `open`* | `boolean` |  |  |
| `onClose`* | `() => void` |  |  |
| `children`* | `ReactNode` |  |  |
| `title` | `string` |  |  |
| `titleLeading` | `ReactNode` |  | Sits immediately before the title, e.g. a status dot. |
| `description` | `string` |  |  |
| `footer` | `ReactNode` |  |  |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| '3xl' \| 'full'` | `"md"` |  |
| `border` | `ChromeBorder` |  |  |
| `className` | `string` |  |  |
| `bodyClassName` | `string` |  | Inner body wrapper. Default `overflow-y-auto p-6`. Pass `p-0` + overflow for a custom scroll layout. |

## NotificationItem

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `id`* | `string` |  |  |
| `title`* | `string` |  |  |
| `onDismiss`* | `(id: string) => void` |  |  |
| `variant` | `"error" \| "warning" \| "info" \| "primary" \| "accent"` | `"info"` |  |
| `body` | `string` |  |  |
| `icon` | `ReactNode` |  | Custom icon node — overrides the default variant icon |
| `image` | `string` |  | URL of an image shown below the text |
| `video` | `string` |  | URL of a video shown below the text |
| `link` | `NotificationLink` |  | Optional CTA link rendered at the bottom |
| `dismissible` | `boolean` | `true` | Show the dismiss ✕ button. Defaults to true |
| `duration` | `number` |  | Auto-dismiss after N ms. 0 = sticky. Falls back to provider default |
| `onMouseEnter` | `() => void` |  |  |
| `onMouseLeave` | `() => void` |  |  |
| `exiting` | `boolean` | `false` |  |

## NotificationProvider

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  |  |
| `position` | `"top-left" \| "top-right" \| "bottom-left" \| "bottom-right"` | `"bottom-right"` | Corner where the stack appears. Default: `bottom-right` |
| `duration` | `number` | `5000` | Auto-dismiss delay in ms. 0 = sticky. Default: 5000 |
| `zClass` | `string` | `"z-[200]"` | z-index class for the stack container. Default: `z-[200]` |

## PageActionsMenu

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `actions`* | `PageAction[]` |  |  |
| `ariaLabel` | `string` |  |  |
| `className` | `string` |  |  |

## Pagination

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `page`* | `number` |  |  |
| `total`* | `number` |  |  |
| `onPageChange`* | `(page: number) => void` |  |  |
| `pageSize` | `number` | `20` |  |
| `pageSizeOptions` | `number[]` |  |  |
| `onPageSizeChange` | `(pageSize: number) => void` |  |  |
| `disabled` | `boolean` | `false` | Keeps the bar mounted and blocks page-size and page controls. |
| `className` | `string` |  |  |

## ProcessingStatus

Badge for processing status. Returns null when PROCESSED. Animated dots only for in-flight statuses (UNDEFINED / PROGRESS). ERROR / DELETED are terminal — static badge, no dots.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `status`* | `"UNDEFINED" \| "PROGRESS" \| "PROCESSED" \| "ERROR" \| "DELETED"` |  | Renders nothing when PROCESSED. |
| `className` | `string` |  |  |

## RangeSlider

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value`* | `number` |  |  |
| `onChange`* | `(value: number) => void` |  |  |
| `label` | `string` |  |  |
| `hint` | `string` |  |  |
| `min` | `number` | `0` |  |
| `max` | `number` | `100` |  |
| `step` | `number` | `1` |  |
| `formatValue` | `(value: number) => string` |  | Readout next to the label. Defaults to `{value}%`. |

+ native

## RightDrawer

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `open`* | `boolean` |  |  |
| `title`* | `string` |  |  |
| `onClose`* | `() => void` |  |  |
| `children`* | `ReactNode` |  |  |
| `className` | `string` |  |  |
| `width` | `"form" \| "narrow"` | `"form"` | `form` is the create/edit width. `narrow` is a side checklist. |

## RunPauseButton

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `active`* | `string` |  | `"ACTIVE"` shows Pause, anything else shows Run. |
| `danger` | `boolean` |  | Colors the Pause icon red: the item runs but hit a limit. |
| `rejected` | `boolean` |  | Colors both icons red: the item is rejected. |
| `pending` | `boolean` |  | Colors both icons gray: the item waits for approval. |
| `onRun` | `() => void` |  |  |
| `onPause` | `() => void` |  |  |

## SearchBar

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `onSearch`* | `(value: string) => void` |  |  |
| `value` | `string` | `""` |  |
| `placeholder` | `string` |  |  |
| `debounceMs` | `number` | `300` |  |
| `className` | `string` |  |  |
| `border` | `ChromeBorder` |  |  |

## SectionHeader

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string \| undefined` |  |  |
| `description` | `string` |  |  |
| `icon` | `ReactNode` |  |  |
| `action` | `ReactNode` |  |  |

+ native

## Select

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `required` | `boolean` |  |  |
| `label` | `string` |  |  |
| `labelInfo` | `string` |  | Hover text for an info icon after the required mark. |
| `error` | `string` |  |  |
| `hint` | `string` |  |  |
| `options` | `SelectOption[]` |  |  |
| `placeholder` | `string` |  |  |
| `placeholderDisabled` | `boolean` | `true` | When true (default), the empty placeholder option cannot be re-selected. |
| `containerClassName` | `string` |  |  |
| `border` | `ChromeBorder` |  |  |

+ native

## SelectionActionsMenu

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `cancelLabel`* | `string` |  |  |
| `actionsLabel`* | `string` |  |  |
| `onCancel`* | `() => void` |  |  |
| `actions`* | `SelectionAction[]` |  |  |
| `cancelDisabled` | `boolean` | `false` |  |
| `actionsDisabled` | `boolean` | `false` |  |

## Sidebar

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `sections`* | `NavSection[]` |  |  |
| `brand` | `ReactNode` |  | Logo or product name beside the collapse button. Hidden while collapsed. |
| `version` | `ReactNode` |  | Build version under the menu. Hidden while collapsed. |
| `footer` | `ReactNode` |  | Pinned to the bottom, usually `UserMenu`. |
| `className` | `string` |  |  |

## SidebarProvider

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  |  |

## SidebarToggle

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `className` | `string` |  |  |

## Spinner

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `className` | `string` | `"h-5 w-5"` |  |
| `variant` | `'default' \| 'brand'` | `"default"` | `brand` shows `brandSpinner` from `CuiProvider`, when set. |

+ native

## StatCard

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title`* | `string` |  |  |
| `value` | `string \| number \| null` |  |  |
| `trend` | `Trend` |  |  |
| `icon` | `ReactNode` |  |  |
| `className` | `string` |  |  |
| `description` | `string` |  |  |
| `loading` | `boolean` | `false` |  |
| `unavailable` | `boolean` | `false` |  |
| `unavailableLabel` | `string` |  |  |
| `border` | `ChromeBorder` |  |  |

## StatGrid

Row of `StatCard`: one, two, then four columns.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  |  |
| `className` | `string` |  |  |

## StatusPage

Not found, server error or maintenance. Fills the window on its own; inside `AppLayout` it keeps the menu. Renders without `CuiProvider` too, for static files of a web server.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `kind`* | `StatusPageKind` |  | Picks the built-in text. |
| `brand` | `ReactNode` |  | Logo with the product name. Not shown inside `AppLayout`. |
| `title` | `string` |  |  |
| `description` | `ReactNode` |  |  |
| `homeHref` | `string` |  | "Go to the main page" link. Leave it out when that page is down too. |
| `onRetry` | `() => void` |  | "Try again" button: `reset` of a Next.js `error.tsx` or a page reload. |
| `actions` | `ReactNode` |  | Extra links, e.g. a status page or support. |
| `details` | `ReactNode` |  | Request ID or time of the error. The user sends it to support. |

## StatusSignal

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `status`* | `StatusSignalStatus` |  |  |
| `active` | `string` |  | When set, colors follow the EntityStatusIndicator cascade (green only when APPROVED + ACTIVE). Omit for approve-only entities. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` |  |
| `pulse` | `"low" \| "medium" \| "high"` |  |  |
| `className` | `string` |  |  |

## Switch

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `string` |  |  |
| `description` | `string` |  |  |

+ native

## TableRefreshButton

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `onRefresh`* | `() => void` |  |  |
| `loading` | `boolean` | `false` |  |

## TableRowActions

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `actions`* | `TableRowAction[]` |  |  |
| `children` | `ReactNode` |  | Visible controls (Edit and other primary buttons). The overflow menu follows them. |
| `menuLabel` | `string` |  | Defaults to `common.actions`. |
| `menuRef` | `Ref<HTMLDivElement>` |  | Anchor for a popover that opens from an overflow item, e.g. `ApproveRejectMenu`. |

## TableRowActionsMenu

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `actions`* | `TableRowAction[]` |  |  |
| `ariaLabel`* | `string` |  |  |

## Tabs

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `tabs`* | `Tab[]` |  |  |
| `defaultTab` | `string` |  |  |
| `activeTab` | `string` |  |  |
| `onTabChange` | `(tabId: string) => void` |  |  |
| `className` | `string` |  |  |
| `contentClassName` | `string` |  |  |
| `variant` | `'underline' \| 'pills'` | `"underline"` |  |

## Tag

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  |  |
| `variant` | `"solid" \| "ghost"` | `"solid"` |  |

+ native

## Textarea

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `required` | `boolean` |  |  |
| `label` | `string` |  |  |
| `error` | `string` |  |  |
| `hint` | `string` |  |  |
| `containerClassName` | `string` |  |  |
| `border` | `ChromeBorder` |  |  |

+ native

## ThemeToggle

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `className` | `string` |  |  |

## ToggleGroup

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `options`* | `ToggleGroupOption<T>[]` |  |  |
| `value`* | `T` |  |  |
| `onChange`* | `(value: T) => void` |  |  |
| `className` | `string` |  |  |
| `size` | `"sm" \| "md"` | `"sm"` |  |
| `border` | `ChromeBorder` |  |  |
| `disabled` | `boolean` | `false` |  |

## ToggleGroupMulti

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `options`* | `ToggleGroupOption<T>[]` |  |  |
| `value`* | `T[]` |  |  |
| `onChange`* | `(value: T[]) => void` |  |  |
| `className` | `string` |  |  |
| `size` | `"sm" \| "md"` | `"sm"` |  |
| `minSelected` | `number` | `1` | Minimum number of selected options — defaults to 1. |
| `border` | `ChromeBorder` |  |  |
| `disabled` | `boolean` | `false` |  |

## Tooltip

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `content`* | `string` |  |  |
| `children`* | `ReactElement` |  |  |
| `className` | `string` |  |  |

## UserMenu

User block for `sidebarFooter` of `AppLayout`. Shrinks to the avatar with a collapsed menu.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `name`* | `string` |  |  |
| `subtitle` | `string` |  | Account or role under the name. |
| `avatarUrl` | `string \| null` |  |  |
| `accounts` | `UserMenuAccount[]` | `[]` | Other accounts of the user, without the current one. |
| `onAccountSelect` | `(id: string) => void` |  | Switches to one of `accounts`. |
| `actions` | `PageAction[]` | `[]` | Rows between the accounts and "Sign out": settings, install. Give each an icon. |
| `onSignOut` | `() => void` |  | Adds the "Sign out" row. |
| `onOpenChange` | `(open: boolean) => void` |  | Fires after the menu opens or closes. Load `accounts` here if they are not known yet. |

## UtcClock

## WindowFileDropProvider

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children`* | `ReactNode` |  |  |

# Types

## AccountPickerOption

- `id: string`
- `name: string`
- `description?: string` Second line: role, ID or the reason why the account is disabled.
- `avatarUrl?: string | null`
- `disabled?: boolean`

## AdvancedTableAction

- `id: string`
- `label: string`
- `onClick: (row: T) => void`
- `variant?: "primary" | "secondary" | "ghost" | "danger"`
- `className?: string`
- `icon?: ReactNode`
- `showLabel?: boolean`
- `ariaLabel?: string`

## AdvancedTableBulkAction

- `id: string`
- `label: string`
- `icon?: ReactNode`
- `variant?: "primary" | "secondary" | "ghost" | "danger"`
- `isAvailable?: (rows: T[]) => boolean` Hides the action while it applies to none of the selected rows. Default: always shown.
- `onClick: (rows: T[]) => void | Promise<void>`

## AdvancedTableColumn

- `id: string`
- `header: string`
- `accessor?: keyof T`
- `render?: (row: T) => ReactNode`
- `actions?: AdvancedTableAction<T>[]`
- `align?: "left" | "center" | "right"`
- `headerClassName?: string`
- `cellClassName?: string`
- `sortable?: boolean` Enables server-side sort UI when `sorting` prop is passed to AdvancedTable.
- `truncate?: boolean` Ellipsis overflow for text cells (`max-w-xs truncate` on `<td>`). For compound cells (flex + controls), also put `min-w-0 truncate` on the text node.
- `sticky?: "left" | "right"` Freeze column on horizontal scroll. Prefer leading `left` / trailing `right` pins. The freeze edge always gets a 1px rule (right of the last left pin, left of the first right pin) painted on the sticky cell so it stays with the column.
- `divider?: "before" | "after" | "both"` Vertical rule on this leaf column edge (section separators). Freeze-edge rules come from `sticky`.

## AdvancedTableColumnGroup

- `id: string`
- `header: string` Label in the spanning header cell. Empty string = blank span.
- `columnIds: string[]` Contiguous leaf column ids from `columns` (table order).
- `divider?: "before" | "after" | "both"` Vertical rule on the group edge; mirrored onto body cells of edge columns.
- `headerClassName?: string`

## AdvancedTableSelectionConfig

- `groups?: AdvancedTableSelectionGroup<T>[]`
- `bulkActions?: AdvancedTableBulkAction<T>[]`
- `selectVariant?: "ghost" | "default" | "outline"` Split-checkbox control styling. `ghost` — no border/bg, hover fill only (typical in table headers).
- `isRowSelectable?: (row: T) => boolean` When set, rows that return false get an empty checkbox cell and stay out of select-all, All / None, groups, and the bulk-action set.
- `selectNested?: boolean` Tree tables (`getSubRows`): also put checkboxes on visible child rows. Ids are the `parent/child` paths; collapsing a branch drops its checks. Default false: top-level rows only.

## AdvancedTableSelectionGroup

- `id: string`
- `label: string`
- `match: (row: T) => boolean`

## AdvancedTableSortingConfig

- `sort: AdvancedTableSortState`
- `onSortChange: (sort: AdvancedTableSortState) => void`

## AdvancedTableSortState

- `columnId: string`
- `direction: "desc" | "asc"`

## ApproveRejectMenuLabels

- `triggerAria: string`
- `commentLabel: string`
- `commentPlaceholder: string`
- `submit: string`

## AuthPromo

- `title: string`
- `description?: ReactNode`
- `points?: { title: string; description?: ReactNode; icon?: ReactNode }[]`

## ChartSeries

- `key: string`
- `name: string`
- `color?: string`

## ConfirmDialogOptions

- `title: string`
- `description?: string`
- `confirmLabel?: string`
- `cancelLabel?: string`
- `variant?: "danger" | "primary"`

## CuiContextValue

- `linkComponent: ElementType` Component rendered for every internal link. Receives `href` and anchor props.
- `pathname: string` Current path without the query string. Marks active menu items and tabs.
- `locale: string` BCP 47 tag used for month and weekday names.
- `messages: CuiMessages`
- `brandSpinner?: ReactNode` Replaces the round spinner in empty loading tables.

## DateRangePreset

- `id: string`
- `label: string`
- `getRange: () => DateRangePresetRange`

## DateRangePresetLabels

- `today: string`
- `yesterday: string`
- `thisWeek: string`
- `thisMonth: string`
- `lastMonth: string`
- `last30Days: string`
- `last90Days: string`
- `thisYear: string`
- `lastYear: string`

## DateRangeValue

- `start: string`
- `end: string`

## EntityMultiSelectOption

- `value: string`
- `label: string`
- `icon?: string`
- `aliases?: string[]`

## GeneralLayoutTitleEdit

- `onCommit: (next: string) => void | Promise<void>`
- `disabled?: boolean`
- `ariaLabel?: string`

## HeaderCrumb

- `label: string`
- `href?: string`

## LinkTab

- `href: string`
- `label: string`
- `exact?: boolean` Match only the exact pathname. Default matches href and href/…

## NavItem

- `label: string`
- `href: string`
- `icon?: NavigationIconName | ReactNode` Name from `navigationIcons`, or any node (sized `h-4 w-4`).
- `children?: NavItem[]` One nested level.

## NavSection

- `title: string`
- `items: NavItem[]`

## NotificationData

- `id: string`
- `variant?: "error" | "warning" | "info" | "primary" | "accent"`
- `title: string`
- `body?: string`
- `icon?: ReactNode` Custom icon node — overrides the default variant icon
- `image?: string` URL of an image shown below the text
- `video?: string` URL of a video shown below the text
- `link?: NotificationLink` Optional CTA link rendered at the bottom
- `dismissible?: boolean` Show the dismiss ✕ button. Defaults to true
- `duration?: number` Auto-dismiss after N ms. 0 = sticky. Falls back to provider default

## NotificationLink

- `href: string`
- `label: string`

## PageAction

- `id: string`
- `label: string`
- `onClick?: () => void`
- `href?: string`
- `icon?: ReactNode`
- `destructive?: boolean`
- `shortcut?: string`
- `separated?: boolean` Draws a full-width rule above this item.

## ResolvedEntityStatusDot

- `tone: "gray" | "red" | "amber" | "green"`
- `pulse: boolean`
- `key: "PENDING" | "REJECTED" | "ACTIVE" | "PAUSED" | "UNKNOWN"` i18n key under `status.*` (Pending / Rejected / Active / Paused).

## SelectionAction

- `id: string`
- `label: string`
- `onClick: () => void`
- `icon?: ReactNode`
- `destructive?: boolean`

## SelectOption

- `value: string | number`
- `label: string`
- `disabled?: boolean` Shown but not selectable.

## Tab

- `id: string`
- `label: string`
- `content?: ReactNode`
- `disabled?: boolean`

## TableRowAction

- `id: string`
- `label: string`
- `onClick?: () => void`
- `href?: string` Soft navigation. Opens a drawer intercept the same way as an Edit `Link`.
- `icon?: ReactNode`
- `destructive?: boolean`
- `disabled?: boolean`

## UserMenuAccount

- `id: string`
- `name: string`
- `avatarUrl?: string | null`

# Icons

`AccessPointIcon`, `AccountingIcon`, `AccountsIcon`, `AdUnitIcon`, `AntifraudIcon`, `AppIcon`, `ApprovalIcon`, `BackupIcon`, `BillingIcon`, `BrowsersIcon`, `CalendarIcon`, `CampaignIcon`, `CategoriesIcon`, `ChangelogIcon`, `ChartNavIcon`, `CheckIcon`, `ChevronDownFilledIcon`, `ChevronDownIcon`, `ChevronLeftIcon`, `ChevronRightIcon`, `ChevronUpIcon`, `ClockIcon`, `CloseIcon`, `CollapseAllIcon`, `CollectionsIcon`, `CopyIcon`, `CursorClickIcon`, `DashboardIcon`, `DeviceTypeIcon`, `DollarCircleIcon`, `DomainScoringIcon`, `DownloadIcon`, `DrawerLayoutIcon`, `EllipsisIcon`, `ErrorCircleIcon`, `ExpandAllIcon`, `EyeIcon`, `FilterIcon`, `FullscreenLayoutIcon`, `GeoIcon`, `GridDotsIcon`, `GripIcon`, `InfoCircleIcon`, `KeyIcon`, `LanguageIcon`, `LineChartIcon`, `LinkIcon`, `LockIcon`, `LogOutIcon`, `LogoIcon`, `MediaNavIcon`, `MenuIcon`, `ModalLayoutIcon`, `MoonIcon`, `OAuthClientsIcon`, `OptimizerIcon`, `OsIcon`, `PauseIcon`, `PencilIcon`, `PercentCircleIcon`, `PermissionsIcon`, `PlayIcon`, `PlusIcon`, `PrintIcon`, `RefreshIcon`, `RolesIcon`, `RouterIcon`, `RtbIcon`, `RtbSourceIcon`, `ScrollTopIcon`, `SearchIcon`, `ServicesIcon`, `SettingsIcon`, `SidebarCollapseIcon`, `SortIcon`, `SuccessCircleIcon`, `SunIcon`, `TableIcon`, `TargetIcon`, `TimeWindowIcon`, `TrackingIcon`, `TransferIcon`, `TrashIcon`, `TrendUpIcon`, `TriangleRightFilledIcon`, `UnlinkIcon`, `UploadIcon`, `UsersIcon`, `VirusCheckIcon`, `WalletIcon`, `WarningTriangleIcon`
