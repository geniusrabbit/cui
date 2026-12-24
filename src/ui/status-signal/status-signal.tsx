"use client";

import { useTranslations, type Translate } from "../../core/i18n";
import { Tooltip } from "../tooltip";
import {
  resolveEntityStatusDot,
  type EntityStatusDotTone,
} from "../entity-status-indicator/resolve-dot";
import { cn } from "../../lib/cn";
import type { CSSProperties } from "react";

export type StatusSignalStatus = string;

type StatusConfig = {
  ring: string;
  dot: string;
};

const STATUS_CONFIG: Record<
  string,
  StatusConfig & { defaultPulse: StatusSignalPulse | null }
> = {
  APPROVED: {
    ring: "bg-success-400",
    dot: "bg-success-500",
    defaultPulse: "low",
  },
  PENDING: {
    ring: "bg-warning-400",
    dot: "bg-warning-500",
    defaultPulse: "high",
  },
  REJECTED: {
    ring: "bg-destructive-400",
    dot: "bg-destructive-500",
    defaultPulse: "low",
  },
  ARCHIVED: {
    ring: "bg-subtle",
    dot: "bg-muted",
    defaultPulse: null,
  },
};

const DEFAULT_CONFIG: StatusConfig & { defaultPulse: StatusSignalPulse } = {
  ring: "bg-subtle",
  dot: "bg-muted",
  defaultPulse: "high",
};

const CASCADE_TONE: Record<EntityStatusDotTone, StatusConfig> = {
  gray: { ring: "bg-subtle", dot: "bg-muted" },
  red: { ring: "bg-destructive-400", dot: "bg-destructive-500" },
  amber: { ring: "bg-warning-400", dot: "bg-warning-500" },
  green: { ring: "bg-success-400", dot: "bg-success-500" },
};

// high → Tailwind animate-ping (1 s cycle, continuous)
// medium → ping-medium keyframe: pings every 3 s, the ping itself takes ~1 s
// low → ping-low keyframe: pings every 10 s, the ping itself takes ~1 s
const PULSE_ANIMATION: Record<
  StatusSignalPulse,
  { cls: string; style?: CSSProperties }
> = {
  high: { cls: "animate-ping" },
  medium: { cls: "", style: { animation: "ping-medium 3s linear infinite" } },
  low: { cls: "", style: { animation: "ping-low 10s linear infinite" } },
};

export type StatusSignalPulse = "low" | "medium" | "high";

const SIZE_MAP = {
  sm: { outer: "h-4 w-4", inner: "h-2 w-2" },
  md: { outer: "h-5 w-5", inner: "h-2.5 w-2.5" },
  lg: { outer: "h-6 w-6", inner: "h-3 w-3" },
} as const;

export type StatusSignalSize = keyof typeof SIZE_MAP;

export type StatusSignalProps = {
  status: StatusSignalStatus;
  /**
   * When set, colors follow the EntityStatusIndicator cascade (green only
   * when APPROVED + ACTIVE). Omit for approve-only entities.
   */
  active?: string;
  size?: StatusSignalSize;
  pulse?: StatusSignalPulse;
  className?: string;
};

function resolveConfig(
  status: string,
  active: string | undefined,
): { config: StatusConfig; defaultPulse: StatusSignalPulse | null } {
  if (active != null && active !== "") {
    const resolved = resolveEntityStatusDot(status, active);
    return {
      config: CASCADE_TONE[resolved.tone],
      defaultPulse: resolved.pulse ? "low" : null,
    };
  }
  const key = String(status).toUpperCase();
  const found = STATUS_CONFIG[key] ?? DEFAULT_CONFIG;
  return { config: found, defaultPulse: found.defaultPulse };
}

function statusName(
  t: Translate,
  status: string,
  active: string | undefined,
): string {
  if (active != null && active !== "") {
    return t(resolveEntityStatusDot(status, active).key);
  }
  const key = String(status).toUpperCase();
  if (
    key === "APPROVED" ||
    key === "PENDING" ||
    key === "REJECTED" ||
    key === "ARCHIVED"
  ) {
    return t(key);
  }
  return t("UNKNOWN");
}

export function StatusSignal({
  status,
  active,
  size = "md",
  pulse,
  className,
}: StatusSignalProps) {
  const t = useTranslations("status");
  const { config, defaultPulse } = resolveConfig(status, active);
  const label = statusName(t, status, active);
  const sizes = SIZE_MAP[size];
  const pulseKind = pulse ?? defaultPulse;
  const pulseAnim = pulseKind ? PULSE_ANIMATION[pulseKind] : null;

  return (
    <Tooltip content={label}>
      <span
        className={cn(
          "relative inline-flex items-center justify-center",
          sizes.outer,
          className,
        )}
        aria-label={label}
      >
        {pulseAnim ? (
          <span
            className={cn(
              "absolute inline-flex h-full w-full rounded-full opacity-70",
              pulseAnim.cls,
              config.ring,
            )}
            style={pulseAnim.style}
          />
        ) : null}
        <span
          className={cn(
            "relative inline-flex rounded-full",
            sizes.inner,
            config.dot,
          )}
        />
      </span>
    </Tooltip>
  );
}
