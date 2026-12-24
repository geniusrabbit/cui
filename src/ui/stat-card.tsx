"use client";

import { useTranslations } from "../core/i18n";
import type { ReactNode } from "react";
import { TrendUpIcon } from "./icons";
import { cn } from "../lib/cn";
import { chromeBorderClass, type ChromeBorder } from "../lib/chrome-border";
import { EMPTY_VALUE_PLACEHOLDER } from "../lib/empty-placeholder";

type Trend = {
  value: number;
  label?: string;
};

export type StatCardProps = {
  title: string;
  value?: string | number | null;
  trend?: Trend;
  icon?: ReactNode;
  className?: string;
  description?: string;
  loading?: boolean;
  unavailable?: boolean;
  unavailableLabel?: string;
  border?: ChromeBorder;
};

export function StatCard({
  title,
  value,
  trend,
  icon,
  className,
  description,
  loading = false,
  unavailable = false,
  unavailableLabel: unavailableLabelProp,
  border,
}: StatCardProps) {
  const t = useTranslations("common");
  const unavailableLabel = unavailableLabelProp ?? t("noData");
  const isPositive = trend && trend.value >= 0;
  const showPlaceholder = loading || unavailable;

  return (
    <div
      className={cn(
        "rounded-xl bg-surface p-4",
        chromeBorderClass(border),
        unavailable && "opacity-80",
        unavailable && border && "border-dashed",
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-muted">
            {title}
          </p>
          {showPlaceholder ? (
            <p
              className={cn(
                "mt-1.5 text-2xl font-bold tracking-[0.15em]",
                unavailable
                  ? "text-subtle"
                  : "text-border-strong dark:text-ink-600",
              )}
              aria-label={loading ? undefined : unavailableLabel}
            >
              {EMPTY_VALUE_PLACEHOLDER}
            </p>
          ) : (
            <p className="mt-1.5 text-2xl font-bold text-foreground">
              {value}
            </p>
          )}
          {description && !unavailable && (
            <p className="mt-0.5 text-xs text-muted">
              {description}
            </p>
          )}
          {trend && !showPlaceholder && (
            <div className="mt-2 flex items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium",
                  isPositive
                    ? "bg-success-50 text-success-700 dark:bg-success-900/30 dark:text-success-400"
                    : "bg-destructive-50 text-destructive-700 dark:bg-destructive-900/30 dark:text-destructive-400",
                )}
              >
                <TrendUpIcon
                  className={cn(
                    "h-3 w-3",
                    isPositive ? "rotate-0" : "rotate-180",
                  )}
                />
                {Math.abs(trend.value)}%
              </span>
              {trend.label && (
                <span className="text-xs text-subtle">
                  {trend.label}
                </span>
              )}
            </div>
          )}
        </div>
        {icon && (
          <div className="ml-3 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-surface-hover text-ink-600 dark:text-muted">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
