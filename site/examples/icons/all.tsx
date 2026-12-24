import * as cui from "@geniusrabbit/cui";
import { SearchBar, useNotification } from "@geniusrabbit/cui";
import { useState, type ComponentType } from "react";

const icons = Object.entries(cui).filter(([name]) => name.endsWith("Icon")) as [
  string,
  ComponentType<{ className?: string }>,
][];

export default function AllIcons() {
  const [query, setQuery] = useState("");
  const { notify } = useNotification();
  const found = icons.filter(([name]) => name.toLowerCase().includes(query.toLowerCase()));

  async function copy(name: string) {
    await navigator.clipboard.writeText(`<${name} className="h-4 w-4" />`);
    notify({ title: `${name} copied`, duration: 2000 });
  }

  return (
    <div className="space-y-4">
      <div className="max-w-xs">
        <SearchBar value={query} onSearch={setQuery} placeholder="Icon name" debounceMs={0} />
      </div>
      <div className="grid grid-cols-2 gap-1 sm:grid-cols-4 xl:grid-cols-6">
        {found.map(([name, Icon]) => (
          <button
            key={name}
            type="button"
            onClick={() => copy(name)}
            className="flex min-w-0 flex-col items-center gap-2 rounded-lg px-2 py-3 text-foreground transition-colors hover:bg-surface-hover"
          >
            <Icon className="h-5 w-5" />
            <span className="w-full truncate text-center text-[11px] text-muted">{name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
