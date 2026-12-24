"use client";

import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Callout } from "../ui/callout";

export type PageBodyProps = {
  description?: ReactNode;
  /** Primary buttons in a row above the content, aligned right. */
  action?: ReactNode;
  /** Load error. Shown as a red callout above the content. */
  error?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Shared vertical rhythm of `ListLayout` and `DashboardLayout`. */
export function PageBody({ description, action, error, children, className }: PageBodyProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {description || action ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {description ? (
            <p className="min-w-0 text-sm text-slate-500 dark:text-muted">{description}</p>
          ) : null}
          {action ? <div className="ml-auto flex flex-wrap items-center gap-2">{action}</div> : null}
        </div>
      ) : null}
      {error ? <Callout variant="error">{error}</Callout> : null}
      {children}
    </div>
  );
}
