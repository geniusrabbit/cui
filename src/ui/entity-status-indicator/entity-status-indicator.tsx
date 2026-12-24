"use client";

import { useTranslations } from "../../core/i18n";
import { LockIcon } from "../icons";
import { Tooltip } from "../tooltip";
import { cn } from "../../lib/cn";
import type { ReactNode } from "react";
import {
  resolveEntityStatusDot,
  type EntityStatusDotTone,
} from "./resolve-dot";

export type EntityStatusIndicatorProps = {
  status: "PENDING" | "APPROVED" | "REJECTED" | string;
  active: "ACTIVE" | "PAUSED" | string;
  private?: "PUBLIC" | "PRIVATE" | string;
  message?: string | null;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  /** Overlay badge scale. `sm` ≈ half of `md` — for compact page headers. */
  size?: "sm" | "md";
};

const DOT_CLASSES: Record<EntityStatusDotTone, { dot: string; ring: string }> = {
  gray: { dot: "bg-slate-400 dark:bg-slate-500", ring: "bg-slate-400" },
  red: { dot: "bg-red-500 dark:bg-destructive", ring: "bg-red-400" },
  amber: { dot: "bg-amber-400 dark:bg-warning", ring: "bg-amber-400" },
  green: { dot: "bg-emerald-500 dark:bg-success", ring: "bg-emerald-400" },
};

const SIZE = {
  md: {
    dotWrap: "h-2.5 w-2.5",
    dot: "h-2.5 w-2.5",
    lockWrap: "h-3.5 w-3.5",
    lockIcon: "h-2.5 w-2.5",
    statusPos: "absolute left-0 top-0 z-10 -translate-x-1/2 -translate-y-1/2",
    lockPos: "absolute bottom-0 right-0 z-10 translate-x-1/2 translate-y-1/2",
  },
  sm: {
    dotWrap: "h-1.5 w-1.5",
    dot: "h-1.5 w-1.5",
    lockWrap: "h-2 w-2",
    lockIcon: "h-1.5 w-1.5",
    statusPos: "absolute left-0 top-0 z-10 -translate-x-1/2 -translate-y-1/2",
    lockPos: "absolute bottom-0 right-0 z-10 translate-x-1/2 translate-y-1/2",
  },
} as const;

function StatusDot({
  tone,
  pulse,
  label,
  size = "md",
}: {
  tone: EntityStatusDotTone;
  pulse: boolean;
  label: string;
  size?: "sm" | "md";
}) {
  const colors = DOT_CLASSES[tone];
  const s = SIZE[size];

  const dot = (
    <span
      className={cn("relative inline-flex items-center justify-center", s.dotWrap)}
    >
      {pulse ? (
        <span
          className={cn(
            "absolute inline-flex h-full w-full rounded-full opacity-70",
            colors.ring,
          )}
          style={{ animation: "ping-low 10s linear infinite" }}
        />
      ) : null}
      <span
        className={cn("relative inline-flex rounded-full", s.dot, colors.dot)}
      />
    </span>
  );

  return (
    <span className={s.statusPos}>
      <Tooltip content={label}>{dot}</Tooltip>
    </span>
  );
}

export function EntityStatusIndicator({
  status,
  active,
  private: privateStatus,
  message,
  children,
  className,
  ariaLabel,
  size = "md",
}: EntityStatusIndicatorProps) {
  const t = useTranslations("status");
  const resolved = resolveEntityStatusDot(status, active);
  const statusName = t(resolved.key);
  const rejectReason =
    String(status).toUpperCase() === "REJECTED" ? message?.trim() : "";
  const tooltip = rejectReason ? `${statusName}: ${rejectReason}` : statusName;
  const isPrivate = String(privateStatus ?? "").toUpperCase() === "PRIVATE";
  const label =
    ariaLabel ?? (isPrivate ? `${statusName}, ${t("PRIVATE")}` : statusName);
  const s = SIZE[size];

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        className,
      )}
      aria-label={label}
      role="img"
    >
      {children}
      <StatusDot
        tone={resolved.tone}
        pulse={resolved.pulse}
        label={tooltip}
        size={size}
      />
      {isPrivate ? (
        <span
          className={cn(
            "flex items-center justify-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-slate-200 dark:bg-surface dark:text-muted dark:ring-border",
            s.lockPos,
            s.lockWrap,
          )}
          aria-hidden="true"
        >
          <LockIcon className={s.lockIcon} />
        </span>
      ) : null}
    </div>
  );
}
