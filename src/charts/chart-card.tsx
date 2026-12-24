"use client";

import { useRef, useState, type ReactNode } from "react";
import { useTranslations } from "../core/i18n";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { scaleLog } from "d3-scale";
import { Dropdown, DropdownItem } from "../ui/dropdown";
import { cn } from "../lib/cn";
import { chromeBorderClass, type ChromeBorder } from "../lib/chrome-border";
import { EMPTY_VALUE_PLACEHOLDER } from "../lib/empty-placeholder";

export type ChartDataPoint = Record<string, unknown>;

export type ChartSeries = {
  key: string;
  name: string;
  color?: string;
};

/** Y-axis scale. `"log"` is log base 2. A tuple sets another base greater than 1. */
export type ChartYScale =
  | "linear"
  | "log"
  | "log2"
  | "log10"
  | readonly ["log", number];

export type ChartCardProps = {
  title: string;
  description?: string;
  data: ChartDataPoint[];
  series: ChartSeries[];
  type?: "area" | "bar" | "line";
  xAxisKey?: string;
  /** Starting Y scale. Omitted starts on log₂; pass `"linear"` for values of one order of magnitude. */
  scale?: ChartYScale;
  /** Preset picks. Persist it here if the choice should survive a reload. */
  onScaleChange?: (scale: "linear" | "log2" | "log10") => void;
  /** Sits immediately left of the title block. */
  titleLeading?: ReactNode;
  /** Replaces the plot. The title, scale menu, and actions stay. */
  plot?: ReactNode;
  actions?: ReactNode;
  className?: string;
  height?: number;
  loading?: boolean;
  unavailable?: boolean;
  unavailableLabel?: string;
  border?: ChromeBorder;
};

type ScalePreset = "linear" | "log2" | "log10";

const defaultColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];

const barCursor = { className: "fill-surface-hover" };

const tooltipContentStyle = {
  backgroundColor: "var(--chart-tooltip)",
  border: "1px solid var(--chart-tooltip-border)",
  borderRadius: "8px",
  fontSize: "12px",
};

const tooltipLabelStyle = { color: "var(--chart-tooltip-foreground)" };

function formatTooltipValue(value: unknown, log: boolean): string | number {
  if (log && (value == null || value === "")) return 0;
  if (value == null || value === "") return EMPTY_VALUE_PLACEHOLDER;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return EMPTY_VALUE_PLACEHOLDER;
    if (Number.isInteger(value)) return value.toLocaleString();
    return value.toLocaleString(undefined, { maximumFractionDigits: 4 });
  }
  if (typeof value === "string") return value;
  return String(value);
}

function formatAxisTick(value: unknown): string {
  if (value == null || value === "") return EMPTY_VALUE_PLACEHOLDER;
  return String(value);
}

function formatLogTick(value: unknown): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return formatAxisTick(value);
  const rounded = Math.round(value);
  if (Math.abs(value - rounded) <= Math.abs(value) * 1e-6) return String(rounded);
  return String(value);
}

function displayLabel(value: string | undefined, emptyMeansPlaceholder: boolean): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  if (trimmed) return trimmed;
  return emptyMeansPlaceholder ? EMPTY_VALUE_PLACEHOLDER : undefined;
}

/** `null` means a linear axis. Omitted `scale` and `"log"` are base 2. */
function baseFromScale(scale: ChartYScale | undefined): number | null {
  if (scale === "linear") return null;
  if (scale == null || scale === "log" || scale === "log2") return 2;
  if (scale === "log10") return 10;
  if (Array.isArray(scale) && scale[0] === "log") {
    const base = scale[1];
    if (typeof base === "number" && Number.isFinite(base) && base > 1) return base;
  }
  return null;
}

function scaleSignature(scale: ChartYScale | undefined): string {
  const base = baseFromScale(scale);
  return base == null ? "linear" : `log:${base}`;
}

function presetForBase(base: number | null): ScalePreset | "custom" {
  if (base == null) return "linear";
  if (base === 2) return "log2";
  if (base === 10) return "log10";
  return "custom";
}

const LOG_RAW_PREFIX = "\u0000log:";

function logRawKey(key: string): string {
  return `${LOG_RAW_PREFIX}${key}`;
}

function isPositive(value: unknown): value is number {
  return typeof value === "number" && value > 0 && Number.isFinite(value);
}

/** Log cannot plot 0. Lines and areas pin it to the axis floor so the stroke stays continuous. Bars use that same floor as the domain minimum so the smallest positive bar has height. */
function logPlot(
  data: ChartDataPoint[],
  series: ChartSeries[],
  base: number,
  pinFloor: boolean,
): { domain: [number, number]; data: ChartDataPoint[] } | null {
  let min = Infinity;
  let max = -Infinity;
  let hasFloor = false;
  for (const row of data) {
    for (const item of series) {
      const value = row[item.key];
      if (isPositive(value)) {
        if (value < min) min = value;
        if (value > max) max = value;
      } else if (typeof value === "number" && Number.isFinite(value)) {
        hasFloor = true;
      }
    }
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) return null;
  const floor = min / base;
  const domain: [number, number] =
    min === max
      ? [floor, min * base]
      : hasFloor || !pinFloor
        ? [floor, max]
        : [min, max];
  if (!hasFloor) return { domain, data };
  return {
    domain,
    data: data.map((row) => {
      let changed = false;
      const next: ChartDataPoint = { ...row };
      for (const item of series) {
        const value = next[item.key];
        if (typeof value === "number" && !isPositive(value) && Number.isFinite(value)) {
          next[logRawKey(item.key)] = value;
          next[item.key] = pinFloor ? floor : null;
          changed = true;
        }
      }
      return changed ? next : row;
    }),
  };
}

export function ChartCard({
  title,
  description,
  data,
  series,
  type = "area",
  xAxisKey = "date",
  scale,
  onScaleChange,
  titleLeading,
  plot,
  actions,
  className,
  height = 240,
  loading = false,
  unavailable = false,
  unavailableLabel: unavailableLabelProp,
  border,
}: ChartCardProps) {
  const t = useTranslations("common");
  const unavailableLabel = unavailableLabelProp ?? t("noData");
  const incomingSignature = scaleSignature(scale);
  const [appliedSignature, setAppliedSignature] = useState(incomingSignature);
  const [base, setBase] = useState<number | null>(() => baseFromScale(scale));
  if (appliedSignature !== incomingSignature) {
    setAppliedSignature(incomingSignature);
    setBase(baseFromScale(scale));
  }

  const lastDataRef = useRef<ChartDataPoint[]>([]);
  if (data.length > 0) {
    lastDataRef.current = data;
  }
  const displayedData =
    data.length > 0 ? data : loading ? lastDataRef.current : data;
  const showPlaceholder = unavailable || displayedData.length === 0;
  const titleText = displayLabel(title, true) ?? EMPTY_VALUE_PLACEHOLDER;
  const descriptionText = displayLabel(description, true);

  const logPlotResult =
    base == null ? null : logPlot(displayedData, series, base, type !== "bar");
  const plotLog = logPlotResult != null;
  const logDomain = logPlotResult?.domain ?? null;
  const plotData = logPlotResult?.data ?? displayedData;
  const preset = presetForBase(base);

  const scaleOptions: { value: ScalePreset; label: string }[] = [
    { value: "linear", label: t("chartScale.linear") },
    { value: "log2", label: t("chartScale.log2") },
    { value: "log10", label: t("chartScale.log10") },
  ];

  const renderChart = () => {
    const commonProps = {
      data: plotData,
      margin: { top: 5, right: 5, left: plotLog ? 0 : -10, bottom: 0 },
    };

    const axisProps = {
      tick: { fontSize: 11, fill: "var(--chart-axis)" },
      axisLine: false as const,
      tickLine: false as const,
    };

    const yAxis = plotLog && logPlotResult ? (
      <YAxis
        {...axisProps}
        type="number"
        scale={scaleLog().base(base ?? 2)}
        domain={logPlotResult.domain}
        width="auto"
        tickFormatter={formatLogTick}
      />
    ) : (
      <YAxis {...axisProps} />
    );

    const tooltipFormatter = (value: unknown, _name: unknown, item: unknown) => {
      const entry = item as { dataKey?: unknown; payload?: ChartDataPoint } | undefined;
      const dataKey = entry?.dataKey == null ? "" : String(entry.dataKey);
      const raw = dataKey ? entry?.payload?.[logRawKey(dataKey)] : undefined;
      if (plotLog && typeof raw === "number") return 0;
      return formatTooltipValue(value, plotLog);
    };
    const tooltip = <Tooltip contentStyle={tooltipContentStyle} labelStyle={tooltipLabelStyle} formatter={tooltipFormatter} />;
    const barTooltip = (
      <Tooltip contentStyle={tooltipContentStyle} labelStyle={tooltipLabelStyle} formatter={tooltipFormatter} cursor={barCursor} />
    );

    if (type === "bar") {
      return (
        <BarChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={xAxisKey} tickFormatter={formatAxisTick} {...axisProps} />
          {yAxis}
          {barTooltip}
          <Legend />
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.name}
              fill={s.color || defaultColors[i % defaultColors.length]}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      );
    }

    if (type === "line") {
      return (
        <LineChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={xAxisKey} tickFormatter={formatAxisTick} {...axisProps} />
          {yAxis}
          {tooltip}
          <Legend />
          {series.map((s, i) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name}
              stroke={s.color || defaultColors[i % defaultColors.length]}
              strokeWidth={2}
              dot={false}
            />
          ))}
        </LineChart>
      );
    }

    return (
      <AreaChart {...commonProps}>
        <defs>
          {series.map((s, i) => (
            <linearGradient
              key={s.key}
              id={`gradient-${s.key}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="5%"
                stopColor={s.color || defaultColors[i % defaultColors.length]}
                stopOpacity={0.15}
              />
              <stop
                offset="95%"
                stopColor={s.color || defaultColors[i % defaultColors.length]}
                stopOpacity={0}
              />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey={xAxisKey} tickFormatter={formatAxisTick} {...axisProps} />
        {yAxis}
        {tooltip}
        <Legend />
        {series.map((s, i) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color || defaultColors[i % defaultColors.length]}
            strokeWidth={2}
            fill={`url(#gradient-${s.key})`}
            baseValue={plotLog && logDomain ? logDomain[0] : undefined}
          />
        ))}
      </AreaChart>
    );
  };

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
      <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 items-center gap-2">
          {titleLeading ? <div className="shrink-0">{titleLeading}</div> : null}
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground">
              {titleText}
            </h3>
            <div className="mt-0.5 text-xs text-muted">
            <Dropdown
              align="left"
              disabled={loading}
              trigger={
                <button
                  type="button"
                  disabled={loading}
                  aria-label={t("chartScale.label")}
                  className={cn(
                    "underline decoration-dotted underline-offset-2",
                    loading ? "cursor-default" : "cursor-pointer",
                  )}
                >
                  {preset === "linear"
                    ? t("chartScale.linear")
                    : preset === "log10"
                      ? t("chartScale.log10")
                      : preset === "log2"
                        ? t("chartScale.log2")
                        : `log ${base}`}
                </button>
              }
            >
              {scaleOptions.map((option) => (
                <DropdownItem
                  key={option.value}
                  aria-pressed={preset === option.value}
                  onClick={() => {
                    if (option.value === "linear") setBase(null);
                    else if (option.value === "log2") setBase(2);
                    else setBase(10);
                    onScaleChange?.(option.value);
                  }}
                >
                  {option.label}
                </DropdownItem>
              ))}
            </Dropdown>
              {descriptionText !== undefined && <span>{` · ${descriptionText}`}</span>}
            </div>
          </div>
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center justify-end gap-2">{actions}</div>
        ) : null}
      </div>
      {plot != null ? (
        plot
      ) : showPlaceholder ? (
        <div
          className="flex items-center justify-center"
          style={{ height }}
          role="img"
          aria-label={unavailable ? unavailableLabel : undefined}
          aria-busy={loading || undefined}
        >
          <span
            className="select-none text-2xl font-light tracking-[0.35em] text-subtle"
            aria-hidden
          >
            {EMPTY_VALUE_PLACEHOLDER}
          </span>
        </div>
      ) : (
        <div
          className={cn(loading && "pointer-events-none opacity-40")}
          aria-busy={loading || undefined}
        >
          <ResponsiveContainer width="100%" height={height}>
            {renderChart()}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
