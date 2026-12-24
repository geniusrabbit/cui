import type { HTMLAttributes } from 'react';
import { cn } from "../../lib/cn";

export type BadgeVariant = 'success' | 'warning' | 'error' | 'neutral' | 'info' | 'pending';

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  /** Default pill (`rounded-full`). `false` → square (`rounded`) for codes. */
  pill?: boolean;
};

const variantStyles: Record<BadgeVariant, string> = {
  success:
    'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-success/10 dark:text-success dark:ring-success/30',
  warning:
    'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-warning/10 dark:text-warning dark:ring-warning/30',
  error:
    'bg-red-50 text-red-700 ring-red-600/20 dark:bg-destructive/10 dark:text-destructive dark:ring-destructive/30',
  neutral:
    'bg-slate-100 text-slate-600 ring-slate-500/10 dark:bg-surface-hover dark:text-muted dark:ring-border',
  info:
    'bg-blue-50 text-blue-700 ring-blue-700/10 dark:bg-accent/10 dark:text-accent dark:ring-accent/30',
  pending:
    'bg-violet-50 text-violet-700 ring-violet-700/10 dark:bg-surface-hover dark:text-muted dark:ring-border',
};

export function Badge({
  variant = 'neutral',
  size = 'sm',
  pill = true,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium ring-1 ring-inset',
        pill ? 'rounded-full' : 'rounded',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm',
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
