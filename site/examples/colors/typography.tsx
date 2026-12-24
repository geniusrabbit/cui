const styles = [
  { name: "Page title", className: "text-sm font-medium" },
  { name: "Drawer title", className: "text-lg font-semibold" },
  { name: "Body, tables, fields", className: "text-sm" },
  { name: "Secondary text", className: "text-sm text-muted" },
  { name: "Hints and captions", className: "text-xs text-muted" },
  { name: "IDs and codes", className: "font-mono text-xs" },
];

export default function Typography() {
  return (
    <div className="space-y-3 text-foreground">
      {styles.map((style) => (
        <div key={style.name} className="flex flex-wrap items-baseline justify-between gap-x-6">
          <span className={style.className}>{style.name}</span>
          <code className="font-mono text-xs text-muted">{style.className}</code>
        </div>
      ))}
    </div>
  );
}
