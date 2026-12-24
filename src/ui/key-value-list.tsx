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
          <dt className="text-slate-500 dark:text-slate-400">{entry.key}</dt>
          <dd
            className={
              typeof entry.value === "string"
                ? "min-w-0 break-all font-mono text-slate-800 dark:text-slate-100"
                : "min-w-0 text-slate-800 dark:text-slate-100"
            }
          >
            {entry.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
