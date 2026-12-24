import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from "../../lib/cn";

export type DropdownItemProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: ReactNode;
  destructive?: boolean;
};

export function DropdownItem({ icon, destructive, children, className, ...props }: DropdownItemProps) {
  const pressed = props['aria-pressed'] === true || props['aria-pressed'] === 'true';

  return (
    <button
      className={cn(
        'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
        destructive
          ? 'text-destructive-600 hover:bg-destructive-50 dark:text-destructive-400 dark:hover:bg-destructive-900/20'
          : pressed
            ? 'bg-info-50 font-medium text-info-700 dark:bg-surface-hover dark:text-accent'
            : 'text-ink-700 hover:bg-surface-hover dark:text-foreground',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {icon && <span className="flex h-4 w-4 shrink-0">{icon}</span>}
      {children}
    </button>
  );
}
