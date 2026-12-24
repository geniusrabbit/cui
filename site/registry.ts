import type { ComponentType } from "react";

type Source = { code: string; html: string };

const exampleModules = import.meta.glob<{ default: ComponentType }>("./examples/*/*.tsx", {
  eager: true,
});
const exampleSources = import.meta.glob<Source>("./examples/*/*.tsx", {
  eager: true,
  query: "?highlight",
  import: "default",
});
const demoSources = import.meta.glob<Source>("./demo/pages/*.tsx", {
  eager: true,
  query: "?highlight",
  import: "default",
});
const demoAppSources = import.meta.glob<Source>("./demo/*.tsx", {
  eager: true,
  query: "?highlight",
  import: "default",
});
const guideSources = import.meta.glob<Source>("../ai/*.md", {
  eager: true,
  query: "?markdown",
  import: "default",
});

export type Example = {
  file: string;
  title: string;
  description?: string;
  /** Wide examples render without inner padding. */
  flush?: boolean;
};

export type Group = {
  id: string;
  title: string;
  icon: string;
  description: string;
  examples: Example[];
  /** Components whose props tables close the page. */
  api: string[];
};

export type LayoutDoc = {
  id: string;
  title: string;
  icon: string;
  description: string;
  /** Route inside the demo application, or several states of the page to switch between. */
  demo: string | { label: string; path: string }[];
  /** Files of `demo/pages` in reading order. */
  files: string[];
  rules: string[];
  api: string[];
};

export type Guide = { id: string; title: string; icon: string; file: string };

export function getExample(groupId: string, file: string) {
  const path = `./examples/${groupId}/${file}.tsx`;
  return { Component: exampleModules[path].default, source: exampleSources[path] };
}

export function getDemoSource(file: string): Source {
  return demoSources[`./demo/pages/${file}`] ?? demoAppSources[`./demo/${file}`];
}

export function getGuideSource(file: string): Source {
  return guideSources[`../ai/${file}`];
}

/** The site shows the same files that ship to AI agents in the package. */
export const guides: Guide[] = [
  { id: "start", title: "Getting started", icon: "dashboard", file: "getting-started.md" },
  { id: "layouts", title: "Choosing a layout", icon: "collections", file: "layouts.md" },
  { id: "lists", title: "Lists", icon: "filter", file: "lists.md" },
  { id: "forms", title: "Forms", icon: "approval", file: "forms.md" },
  { id: "dashboards", title: "Dashboards", icon: "chart", file: "dashboards.md" },
  { id: "auth", title: "Sign-in and errors", icon: "users", file: "auth.md" },
  { id: "style", title: "Style", icon: "categories", file: "style.md" },
];

export const layouts: LayoutDoc[] = [
  {
    id: "app",
    title: "Application",
    icon: "app",
    description:
      "AppLayout holds the menu, the scrolling content column and the overlay slot. Mount it once above the routes.",
    demo: "/demo/dashboard",
    files: ["demo-app.tsx", "demo-user-menu.tsx", "router-link.tsx"],
    rules: [
      "The menu comes in as data. Filter it by permissions before passing it in.",
      "Every page renders its own GeneralLayout header, directly or through a layout below.",
      "Drawers go to the modal slot, not inside a page.",
      "UserMenu sits in sidebarFooter: current account, other accounts, settings, sign out.",
    ],
    api: ["AppLayout", "CuiProvider", "UserMenu", "GeneralLayout"],
  },
  {
    id: "list",
    title: "List",
    icon: "collections",
    description:
      "ListLayout with one AdvancedTable: filters in the table toolbar, pages under the table, a create button above.",
    demo: "/demo/sources",
    files: ["source-list-page.tsx", "source-table.tsx"],
    rules: [
      "Keep the table in its own component. The page owns loading, filters and mutations.",
      "An error does not replace the table. It goes above, in the error prop.",
      "Rows open the edit form by link, so a new browser tab works too.",
    ],
    api: ["ListLayout", "AdvancedTable", "Pagination", "TableRowActions"],
  },
  {
    id: "form",
    title: "Edit form",
    icon: "approval",
    description:
      "FormLayout with an EntityForm of FormSection blocks. This is the page a direct link or a reload opens.",
    demo: "/demo/sources/101/edit",
    files: ["source-form-pages.tsx", "source-edit-content.tsx", "source-form.tsx"],
    rules: [
      "Three layers: page or drawer, content with data, form with fields only.",
      "The form gets initialValues and onSubmit. It knows nothing about the API.",
      "Field errors go to the fields, a failed request goes to the error prop of EntityForm.",
    ],
    api: ["FormLayout", "EntityForm", "FormSection", "FormGrid"],
  },
  {
    id: "form-drawer",
    title: "Form in a drawer",
    icon: "media",
    description:
      "The same content component in a RightDrawer over the list. Links inside the application open this one.",
    demo: "/demo/drawer/101",
    files: ["source-form-pages.tsx", "source-edit-content.tsx"],
    rules: [
      "The drawer and the page share one content component. Never copy the form.",
      "Cancel inside a drawer slides it out. EntityForm finds the drawer by itself.",
      "The user can switch the drawer to full width or a modal. The choice is remembered.",
    ],
    api: ["RightDrawer", "EntityForm"],
  },
  {
    id: "dashboard",
    title: "Dashboard",
    icon: "dashboard",
    description:
      "DashboardLayout with one toolbar, a StatGrid of figures, a full-width main chart and a ChartGrid of details.",
    demo: "/demo/dashboard",
    files: ["dashboard-page.tsx"],
    rules: [
      "One period and one refresh button drive every card on the page.",
      "While loading, cards stay in place with the loading prop. Do not swap them for a spinner.",
      "Figures first, the main chart second, details last.",
    ],
    api: ["DashboardLayout", "StatCard", "ChartCard", "DateRangePicker"],
  },
  {
    id: "detail",
    title: "Detail with tabs",
    icon: "campaign",
    description:
      "DetailLayout for one entity or a settings area. Each tab has its own URL, the header keeps the name and actions.",
    demo: "/demo/sources/101",
    files: ["source-detail-page.tsx"],
    rules: [
      "The name is editable in the header. Everything else is edited in the form.",
      "Page actions live in the menu after the title, delete is last and separated.",
      "A list inside a tab uses ListLayout with bare.",
    ],
    api: ["DetailLayout", "LinkTabs", "PageActionsMenu", "EntityStatusIndicator"],
  },
  {
    id: "auth",
    title: "Sign-in",
    icon: "users",
    description:
      "AuthLayout with a short AuthForm: sign-in, registration, password reset. After the last step AuthMessage replaces the form.",
    demo: [
      { label: "Sign in", path: "/demo/auth/sign-in" },
      { label: "Registration", path: "/demo/auth/sign-up" },
      { label: "Forgot password", path: "/demo/auth/forgot-password" },
      { label: "New password", path: "/demo/auth/new-password" },
    ],
    files: ["auth-pages.tsx"],
    rules: [
      "One column, one button. The link to the neighbour page is in the footer.",
      "Every field has autoComplete, or password managers do not work.",
      "Password reset answers the same for a known and an unknown email.",
    ],
    api: ["AuthLayout", "AuthForm", "AuthMessage"],
  },
  {
    id: "connect",
    title: "Connect an application",
    icon: "oauth-clients",
    description:
      "Access for an MCP client or another OAuth application. Without a session the user signs in on the same page, then picks an account.",
    demo: [
      { label: "Signed out", path: "/demo/connect" },
      { label: "Signed in", path: "/demo/connect/signed-in" },
      { label: "Expired", path: "/demo/connect/expired" },
    ],
    files: ["connect-page.tsx", "auth-pages.tsx"],
    rules: [
      "The host that gets access is always visible. The name of the application can be faked.",
      "Nothing is allowed without a click, even with one account.",
      "Signing in keeps the same request. The user never starts over.",
    ],
    api: ["ConnectAppForm", "AccountPicker", "AuthLayout", "AuthMessage"],
  },
  {
    id: "status",
    title: "Errors and maintenance",
    icon: "services",
    description:
      "StatusPage for 404, 500, 502, 503, 504 and maintenance, with built-in text. Inside AppLayout it keeps the menu.",
    demo: [
      { label: "404", path: "/demo/status/404" },
      { label: "404 in the panel", path: "/demo/missing" },
      { label: "500", path: "/demo/status/500" },
      { label: "503", path: "/demo/status/503" },
      { label: "Maintenance", path: "/demo/status/maintenance" },
    ],
    files: ["status-pages.tsx"],
    rules: [
      "Give a way out: the main page for 404, a retry for 50x.",
      "Show the request ID in details, never the text of the exception.",
      "502, 503 and 504 come when the application is down. The web server needs static copies of them.",
    ],
    api: ["StatusPage"],
  },
];

export const groups: Group[] = [
  {
    id: "buttons",
    title: "Buttons",
    icon: "adunit",
    description: "Actions and links that look like actions.",
    examples: [
      { file: "variants", title: "Variants", description: "One primary button per page. Everything else is secondary or ghost." },
      { file: "sizes", title: "Sizes and states" },
      { file: "icon-only", title: "Icon only", description: "Always with aria-label and a Tooltip with the same text." },
    ],
    api: ["Button"],
  },
  {
    id: "inputs",
    title: "Text fields",
    icon: "accounting",
    description: "Label, hint and error are props of the field. No wrapper is needed.",
    examples: [
      { file: "text", title: "Input and Textarea" },
      { file: "affixes", title: "Prefix and suffix", description: "Units, icons, or a control with prefixInteractive." },
      { file: "copy", title: "Read-only value with copy" },
      { file: "search", title: "Search", description: "Debounced: onSearch fires 300 ms after the last key." },
      { file: "inline-edit", title: "Inline edit", description: "Enter or blur saves, Escape cancels." },
    ],
    api: ["Input", "Textarea", "CopyInput", "SearchBar", "InlineEdit", "Label"],
  },
  {
    id: "selects",
    title: "Selects",
    icon: "filter",
    description: "Select for short fixed lists, the multi-select family for everything with search.",
    examples: [
      { file: "select", title: "Select" },
      { file: "multi", title: "Multi-select", description: "Search, chips and paste of a comma-separated list." },
      { file: "tree", title: "Tree", description: "Nested options, e.g. categories or versions." },
      { file: "free-values", title: "Free values", description: "Chips without a catalog. Enter or comma adds one." },
      { file: "inline-list", title: "Inline list", description: "Always visible, for a short set that matters." },
    ],
    api: ["Select", "EntityMultiSelectField", "EntityTreeMultiSelectField", "EntityInlineListField"],
  },
  {
    id: "toggles",
    title: "Switches and sliders",
    icon: "optimizer",
    description: "On/off, one of a few, and a value in a range.",
    examples: [
      { file: "switch", title: "Switch" },
      { file: "toggle-group", title: "Toggle group", description: "Two to four short options. More than that is a Select." },
      { file: "range", title: "Range slider" },
    ],
    api: ["Switch", "ToggleGroup", "ToggleGroupMulti", "RangeSlider"],
  },
  {
    id: "dates",
    title: "Dates",
    icon: "conversions",
    description: "Values are YYYY-MM-DD strings, an empty string means no date.",
    examples: [
      { file: "single", title: "One date" },
      { file: "range", title: "Period with presets" },
      { file: "open-range", title: "Open end", description: "A schedule may have no end date." },
    ],
    api: ["DatePicker", "DateRangePicker"],
  },
  {
    id: "form-blocks",
    title: "Form structure",
    icon: "approval",
    description: "EntityForm is the form, FormSection a block of it, FormGrid a row of short fields.",
    examples: [
      { file: "form", title: "Form with local state" },
      { file: "formik", title: "Form with Formik", description: "Any form library works: cui fields are controlled inputs." },
      { file: "sections", title: "Section states", description: "Collapsed, and locked until another field is set." },
      { file: "read-only", title: "Read-only", description: "The same form for review screens." },
    ],
    api: ["EntityForm", "FormSection", "FormGrid"],
  },
  {
    id: "table",
    title: "Table",
    icon: "collections",
    description: "AdvancedTable is the only table. Sorting and paging are server-side.",
    examples: [
      { file: "basic", title: "Columns", description: "Numbers align right, long text truncates.", flush: true },
      { file: "sorting", title: "Sorting", flush: true },
      { file: "selection", title: "Selection and bulk actions", description: "Check rows to swap the toolbar for the actions.", flush: true },
      { file: "toolbar", title: "Filters in the toolbar", flush: true },
      { file: "row-actions", title: "Row actions", description: "State button left of the name, pencil and menu on the right.", flush: true },
      { file: "expandable", title: "Expandable rows", flush: true },
      { file: "tree", title: "Tree, totals and column groups", flush: true },
      { file: "states", title: "Empty and loading", flush: true },
    ],
    api: ["AdvancedTable", "TableRowActions", "TableRefreshButton", "RunPauseButton"],
  },
  {
    id: "pagination",
    title: "Pagination",
    icon: "changelog",
    description: "By page number when the total is known, by cursor when it is not.",
    examples: [
      { file: "pages", title: "Pages" },
      { file: "cursor", title: "Cursor" },
    ],
    api: ["Pagination", "CursorPagination"],
  },
  {
    id: "status",
    title: "Status",
    icon: "tracking",
    description: "Color never stands alone: each status has text or a tooltip.",
    examples: [
      { file: "badge", title: "Badge" },
      { file: "tag", title: "Tag" },
      { file: "indicator", title: "Status on an icon", description: "Approval and run state in one dot, a lock for private." },
      { file: "signal", title: "Status on a preview" },
      { file: "processing", title: "Processing", description: "Renders nothing once the job is PROCESSED." },
    ],
    api: ["Badge", "Tag", "EntityStatusIndicator", "StatusSignal", "ProcessingStatus"],
  },
  {
    id: "feedback",
    title: "Feedback",
    icon: "antifraud",
    description: "Results of actions, errors, waiting and emptiness.",
    examples: [
      { file: "callout", title: "Callout", description: "Stays on the page: load errors and warnings." },
      { file: "notifications", title: "Notifications", description: "Leaves by itself: results of an action." },
      { file: "confirm", title: "Confirmation", description: "The only way to ask before deleting." },
      { file: "empty", title: "Empty state" },
      { file: "spinner", title: "Spinner and tooltip" },
    ],
    api: ["Callout", "ConfirmDialog", "EmptyState", "Spinner", "Tooltip"],
  },
  {
    id: "overlays",
    title: "Overlays",
    icon: "media",
    description: "Dropdown for a menu, Modal for a short question, RightDrawer for a form.",
    examples: [
      { file: "dropdown", title: "Dropdown" },
      { file: "modal", title: "Modal", description: "Buttons go to footer and stay visible while the body scrolls." },
      { file: "drawer", title: "Right drawer" },
      { file: "approve", title: "Approve and reject with a comment" },
    ],
    api: ["Dropdown", "DropdownItem", "Modal", "RightDrawer", "ApproveRejectMenu"],
  },
  {
    id: "navigation",
    title: "Navigation",
    icon: "router",
    description: "Tabs with URLs for pages, local tabs for small panels.",
    examples: [
      { file: "tabs", title: "Local tabs" },
      { file: "link-tabs", title: "Tabs with URLs" },
      { file: "breadcrumbs", title: "Breadcrumbs", description: "Pass them to a layout through the breadcrumbs prop." },
      { file: "page-actions", title: "Page actions menu" },
    ],
    api: ["Tabs", "LinkTabs", "HeaderBreadcrumbs", "PageActionsMenu"],
  },
  {
    id: "cards",
    title: "Cards and figures",
    icon: "billing",
    description: "Borderless by default. Pass border only on a surface of the same color.",
    examples: [
      { file: "stat", title: "StatCard" },
      { file: "limit", title: "Remaining limit" },
      { file: "card", title: "Card" },
      { file: "key-value", title: "Key-value list" },
      { file: "section-header", title: "Section header" },
    ],
    api: ["StatCard", "LimitStatCard", "Card", "KeyValueList", "SectionHeader"],
  },
  {
    id: "charts",
    title: "Charts",
    icon: "chart",
    description: "ChartCard comes from @geniusrabbit/cui/charts and needs recharts in the project.",
    examples: [
      { file: "area", title: "Area" },
      { file: "bar", title: "Bar" },
      { file: "line", title: "Line with a log scale", description: "Series of different magnitude stay readable on log₂. The user can switch the scale." },
      { file: "states", title: "Loading and no data" },
    ],
    api: ["ChartCard"],
  },
  {
    id: "icons",
    title: "Icons",
    icon: "geo",
    description: "SVG icons in currentColor. Size and color come from className. Click one to copy its tag.",
    examples: [{ file: "all", title: "All icons" }],
    api: [],
  },
  {
    id: "colors",
    title: "Colors and type",
    icon: "categories",
    description: "Tokens of theme.css. Override the CSS variables to rebrand a project.",
    examples: [
      { file: "tokens", title: "Tokens" },
      { file: "typography", title: "Type" },
      { file: "brand", title: "Own main color", description: "The variables can be set on :root, or on a subtree as here." },
    ],
    api: [],
  },
];
