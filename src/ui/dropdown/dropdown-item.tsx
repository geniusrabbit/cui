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
          ? 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20'
          : pressed
            ? 'bg-blue-50 font-medium text-blue-700 dark:bg-surface-hover dark:text-accent'
            : 'text-slate-700 hover:bg-slate-100 dark:text-foreground dark:hover:bg-surface-hover',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {icon && <span className="h-4 w-4">{icon}</span>}
      {children}
    </button>
  );
}
