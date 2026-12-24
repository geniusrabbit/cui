import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export type EmptyStateProps = {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  /** Button that fixes the emptiness, e.g. "New source". */
  action?: ReactNode;
  className?: string;
};

/** Placeholder for an empty card grid, tab or page. Tables take a string in `emptyState`. */
export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-dashed border-slate-300 px-6 py-12 text-center dark:border-border",
        className,
      )}
    >
      {icon ? <div className="text-slate-400 dark:text-muted [&_svg]:h-8 [&_svg]:w-8">{icon}</div> : null}
      <div className="max-w-md space-y-1">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</p>
        {description ? (
          <p className="text-sm text-slate-500 dark:text-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
