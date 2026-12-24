"use client";

import { useTranslations } from "../../core/i18n";
import { cn } from "../../lib/cn";

type BadgeVariant = "info" | "warning" | "error" | "neutral";

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  info: "bg-info-50 text-info-700 ring-info-700/10 dark:bg-accent/10 dark:text-accent dark:ring-accent/30",
  warning:
    "bg-warning-50 text-warning-700 ring-warning-600/20 dark:bg-warning/10 dark:text-warning dark:ring-warning/30",
  error:
    "bg-destructive-50 text-destructive-700 ring-destructive-600/20 dark:bg-destructive/10 dark:text-destructive dark:ring-destructive/30",
  neutral:
    "bg-surface-hover text-ink-600 ring-muted/10 dark:text-muted dark:ring-border",
};

/** Lifecycle of a file or a background job. */
export type ProcessingState = "UNDEFINED" | "PROGRESS" | "PROCESSED" | "ERROR" | "DELETED";

const STATUS_VARIANTS: Record<ProcessingState, BadgeVariant> = {
  UNDEFINED: "neutral",
  PROGRESS: "warning",
  PROCESSED: "neutral", // never rendered — kept for completeness
  ERROR: "error",
  DELETED: "neutral",
};

export type ProcessingStatusProps = {
  /** Renders nothing when PROCESSED. */
  status: ProcessingState;
  className?: string;
};

/** True while the job is still running (not a logical end). */
export function isInFlightProcessingStatus(
  status: ProcessingState | null | undefined,
): boolean {
  return (
    status === "UNDEFINED" ||
    status === "PROGRESS"
  );
}

/** Badge for processing status. Returns null when PROCESSED.
 *  Animated dots only for in-flight statuses (UNDEFINED / PROGRESS).
 *  ERROR / DELETED are terminal — static badge, no dots. */
export function ProcessingStatus({ status, className }: ProcessingStatusProps) {
  const t = useTranslations("processing");
  if (status === "PROCESSED") return null;

  const variant = STATUS_VARIANTS[status] ?? "neutral";
  const label = t(status);
  const inFlight = isInFlightProcessingStatus(status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        VARIANT_STYLES[variant],
        className,
      )}
      aria-label={label}
    >
      {label}
      {inFlight && (
        <span aria-hidden="true" className="inline-flex tracking-tight">
          <span style={{ animation: "proc-dot-1 2s linear infinite" }}>.</span>
          <span style={{ animation: "proc-dot-2 2s linear infinite" }}>.</span>
          <span style={{ animation: "proc-dot-3 2s linear infinite" }}>.</span>
        </span>
      )}
    </span>
  );
}
