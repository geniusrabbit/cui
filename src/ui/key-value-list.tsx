"use client";

import type { ReactNode } from "react";

type KeyValueEntry = {
  key: string;
  value: ReactNode;
};

export type KeyValueListProps = {
  entries: KeyValueEntry[];
  className?: string;
};

export function KeyValueList({ entries, className }: KeyValueListProps) {
  return (
    <dl
      className={
        className ??
        "grid grid-cols-[minmax(7rem,max-content)_1fr] gap-x-4 gap-y-1.5 text-sm"
      }
    >
      {entries.map((entry) => (
        <div key={entry.key} className="contents">
          <dt className="text-muted">{entry.key}</dt>
          <dd
            className={
              typeof entry.value === "string"
                ? "min-w-0 break-all font-mono text-ink-800 dark:text-foreground"
                : "min-w-0 text-ink-800 dark:text-foreground"
            }
          >
            {entry.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
