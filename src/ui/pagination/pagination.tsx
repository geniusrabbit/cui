"use client";

import { useTranslations } from "../../core/i18n";
import { cn } from "../../lib/cn";
import { Select } from "../select";
import { Button } from "../button";

export type PaginationProps = {
  page: number;
  total: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  /** Keeps the bar mounted and blocks page-size and page controls. */
  disabled?: boolean;
  className?: string;
};

export function Pagination({
  page,
  total,
  pageSize = 20,
  onPageChange,
  pageSizeOptions,
  onPageSizeChange,
  disabled = false,
  className,
}: PaginationProps) {
  const t = useTranslations("common.pagination");
  const totalPages = Math.max(1, Math.ceil(total / pageSize) || 1);
  const showPageSize = Boolean(pageSizeOptions?.length && onPageSizeChange);
  const showPageButtons = totalPages > 1;

  if (total === 0 || (!showPageButtons && !showPageSize)) {
    return null;
  }

  const getPages = () => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
        pages.push(i);
      }
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 text-sm",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        {showPageSize ? (
          <Select
            aria-label={t("pageSize")}
            border={true}
            disabled={disabled}
            value={String(pageSize)}
            onChange={(event) => onPageSizeChange?.(Number(event.target.value))}
            options={pageSizeOptions!.map((size) => ({
              value: size,
              label: String(size),
            }))}
            containerClassName="w-auto"
            className="h-8 min-w-[4.5rem] !py-1"
          />
        ) : null}
        <p className="text-slate-500 dark:text-slate-400">
          {t("pageOf", { page, totalPages, total })}
        </p>
      </div>
      {showPageButtons ? (
        <div className="flex items-center gap-1">
          <Button
            variant="secondary"
            size="sm"
            disabled={disabled || page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            {t("previous")}
          </Button>
          {getPages().map((p, i) =>
            p === "..." ? (
              <span key={`ellipsis-${i}`} className="px-2 text-slate-400">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                disabled={disabled}
                onClick={() => onPageChange(p)}
                className={cn(
                  "h-7 min-w-7 rounded-md px-2 text-xs font-medium transition-colors",
                  disabled && "cursor-not-allowed opacity-50",
                  p === page
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                )}
              >
                {p}
              </button>
            ),
          )}
          <Button
            variant="secondary"
            size="sm"
            disabled={disabled || page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            {t("next")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
