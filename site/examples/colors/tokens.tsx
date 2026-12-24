const tokens = [
  { name: "background", use: "Page", className: "bg-background" },
  { name: "surface", use: "Cards, table, menu", className: "bg-surface" },
  { name: "surface-hover", use: "Hover on a surface", className: "bg-surface-hover" },
  { name: "foreground", use: "Text", className: "bg-foreground" },
  { name: "muted", use: "Secondary text", className: "bg-muted" },
  { name: "subtle", use: "Placeholders, quiet icons", className: "bg-subtle" },
  { name: "border", use: "Dividers", className: "bg-border" },
  { name: "border-strong", use: "Focused and hovered strokes", className: "bg-border-strong" },
  { name: "primary", use: "Main button of a page", className: "bg-primary" },
  { name: "accent", use: "Focus and active elements", className: "bg-accent" },
  { name: "info", use: "Links, switches, picked dates", className: "bg-info" },
  { name: "success", use: "Approved, running", className: "bg-success" },
  { name: "warning", use: "Pending, near a limit", className: "bg-warning" },
  { name: "destructive", use: "Errors, delete", className: "bg-destructive" },
  { name: "pending", use: "Waiting for review", className: "bg-pending" },
  { name: "overlay", use: "Backdrop of a dialog", className: "bg-overlay" },
  { name: "floating", use: "Scroll-to-top button", className: "bg-floating" },
  { name: "chart-1", use: "Chart series 1", className: "bg-(--chart-1)" },
  { name: "chart-2", use: "Chart series 2", className: "bg-(--chart-2)" },
  { name: "chart-3", use: "Chart series 3", className: "bg-(--chart-3)" },
  { name: "chart-4", use: "Chart series 4", className: "bg-(--chart-4)" },
  { name: "chart-5", use: "Chart series 5", className: "bg-(--chart-5)" },
  { name: "chart-6", use: "Chart series 6", className: "bg-(--chart-6)" },
];

export default function Tokens() {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
      {tokens.map((token) => (
        <div key={token.name} className="flex items-center gap-3">
          <span
            className={`h-10 w-10 shrink-0 rounded-lg border border-border dark:border-border-strong ${token.className}`}
          />
          <div>
            <dt className="font-mono text-xs text-foreground">{token.name}</dt>
            <dd className="text-xs text-muted">{token.use}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
