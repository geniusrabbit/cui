const tokens = [
  { name: "background", use: "Page", className: "bg-background" },
  { name: "surface", use: "Cards, table, menu", className: "bg-surface" },
  { name: "surface-hover", use: "Hover on a surface", className: "bg-surface-hover" },
  { name: "foreground", use: "Text", className: "bg-foreground" },
  { name: "muted", use: "Secondary text", className: "bg-muted" },
  { name: "border", use: "Dividers", className: "bg-border" },
  { name: "border-strong", use: "Focused and hovered strokes", className: "bg-border-strong" },
  { name: "primary", use: "Main button of a page", className: "bg-primary" },
  { name: "accent", use: "Focus and active elements", className: "bg-accent" },
  { name: "success", use: "Approved, running", className: "bg-success" },
  { name: "warning", use: "Pending, near a limit", className: "bg-warning" },
  { name: "destructive", use: "Errors, delete", className: "bg-destructive" },
];

export default function Tokens() {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
      {tokens.map((token) => (
        <div key={token.name} className="flex items-center gap-3">
          <span
            className={`h-10 w-10 shrink-0 rounded-lg border border-slate-200 dark:border-border-strong ${token.className}`}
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
