import { SearchBar } from "@geniusrabbit/cui";
import { useState } from "react";

export default function Search() {
  const [query, setQuery] = useState("");

  return (
    <div className="max-w-sm space-y-2">
      <SearchBar value={query} onSearch={setQuery} placeholder="Name, URL or ID" />
      <p className="text-xs text-slate-500 dark:text-muted">
        {query ? `Searching for “${query}”` : "Nothing searched yet"}
      </p>
    </div>
  );
}
