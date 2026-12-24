import type { HTMLAttributes } from 'react';
import { cn } from "../../lib/cn";

export type BadgeVariant = 'success' | 'warning' | 'error' | 'neutral' | 'info' | 'pending';

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  /** Default pill (`rounded-full`). `false` → square (`rounded-sm`) for codes. */
  pill?: boolean;
};

const variantStyles: Record<BadgeVariant, string> = {
  success:
    'bg-success-50 text-success-700 ring-success-600/20 dark:bg-success/10 dark:text-success dark:ring-success/30',
  warning:
    'bg-warning-50 text-warning-700 ring-warning-600/20 dark:bg-warning/10 dark:text-warning dark:ring-warning/30',
  error:
    'bg-destructive-50 text-destructive-700 ring-destructive-600/20 dark:bg-destructive/10 dark:text-destructive dark:ring-destructive/30',
  neutral:
    'bg-surface-hover text-ink-600 ring-muted/10 dark:text-muted dark:ring-border',
  info:
    'bg-info-50 text-info-700 ring-info-700/10 dark:bg-accent/10 dark:text-accent dark:ring-accent/30',
  pending:
    'bg-pending-50 text-pending-700 ring-pending-700/10 dark:bg-surface-hover dark:text-muted dark:ring-border',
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
        pill ? 'rounded-full' : 'rounded-sm',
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
