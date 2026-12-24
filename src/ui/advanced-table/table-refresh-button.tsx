"use client";

import { RefreshIcon } from "../icons";
import { Tooltip } from "../tooltip";
import { useTranslations } from "../../core/i18n";
import { useRef } from "react";
import { useFloatRefreshWhenHidden } from "../floating-refresh";

export type TableRefreshButtonProps = {
  onRefresh: () => void;
  loading?: boolean;
};

export function TableRefreshButton({ onRefresh, loading = false }: TableRefreshButtonProps) {
  const t = useTranslations("common");
  const ref = useRef<HTMLButtonElement>(null);
  // Scrolled under the page header: ScrollToTop shows a floating copy.
  useFloatRefreshWhenHidden(ref, onRefresh, loading);

  return (
    <Tooltip content={t("refresh")}>
      <button
        ref={ref}
        type="button"
        onClick={onRefresh}
        aria-label={t("refresh")}
        aria-busy={loading || undefined}
        disabled={loading}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:pointer-events-none disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-slate-200"
      >
        {loading ? (
          <svg className="h-4 w-4 shrink-0 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : (
          <RefreshIcon className="h-4 w-4" />
        )}
      </button>
    </Tooltip>
  );
}
