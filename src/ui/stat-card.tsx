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
        "rounded-xl bg-white p-4 dark:bg-slate-900",
        chromeBorderClass(border),
        unavailable && "opacity-80",
        unavailable && border && "border-dashed",
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {title}
          </p>
          {showPlaceholder ? (
            <p
              className={cn(
                "mt-1.5 text-2xl font-bold tracking-[0.15em]",
                unavailable
                  ? "text-slate-400 dark:text-slate-500"
                  : "text-slate-300 dark:text-slate-600",
              )}
              aria-label={loading ? undefined : unavailableLabel}
            >
              {EMPTY_VALUE_PLACEHOLDER}
            </p>
          ) : (
            <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {value}
            </p>
          )}
          {description && !unavailable && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {description}
            </p>
          )}
          {trend && !showPlaceholder && (
            <div className="mt-2 flex items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium",
                  isPositive
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                    : "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400",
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
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  {trend.label}
                </span>
              )}
            </div>
          )}
        </div>
        {icon && (
          <div className="ml-3 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
