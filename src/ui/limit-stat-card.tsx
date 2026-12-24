import { cn } from "../lib/cn";
import { chromeBorderClass, type ChromeBorder } from "../lib/chrome-border";

/** Full remaining is green, half is yellow, none left is red. */
function remainingFillColor(ratio: number): string {
  const t = Math.min(1, Math.max(0, ratio));
  const hue = t <= 0.5 ? 4 + 44 * (t / 0.5) : 48 + 108 * ((t - 0.5) / 0.5);
  return `hsl(${hue} 84% 46%)`;
}

export type LimitStatCardProps = {
  label: string;
  value: string;
  sub?: string;
  remainingPercent?: number | null;
  className?: string;
  border?: ChromeBorder;
};

export function LimitStatCard({
  label,
  value,
  sub,
  remainingPercent,
  className,
  border,
}: LimitStatCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl bg-white p-4 dark:bg-slate-900",
        chromeBorderClass(border),
        className,
      )}
    >
      {remainingPercent != null && (
        <>
          <div className="absolute inset-x-0 top-0 h-1 bg-slate-200 dark:bg-slate-700" aria-hidden>
            <div
              className="h-full"
              style={{
                width: `${Math.min(100, Math.max(0, remainingPercent))}%`,
                backgroundColor: remainingFillColor(remainingPercent / 100),
              }}
            />
          </div>
          <span className="absolute top-3 right-3 text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
            {remainingPercent.toFixed(2)}%
          </span>
        </>
      )}
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

/** Remaining budget as percent of limit; null when budget is missing or ≤ 0. */
export function remainingBudgetPercent(
  budget?: number,
  spent?: number,
  precision = 2,
): number | null {
  if (!budget || budget <= 0) return null;
  const factor = 10 ** precision;
  return Math.max(
    0,
    Math.round(((budget - (spent ?? 0)) / budget) * 100 * factor) / factor,
  );
}
