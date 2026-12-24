import type { LabelHTMLAttributes } from 'react';
import { cn } from "../../lib/cn";

export type LabelProps = LabelHTMLAttributes<HTMLLabelElement> & {
  required?: boolean;
};

export function Label({ children, required, className, ...props }: LabelProps) {
  return (
    <label
      className={cn(
        'block text-sm font-medium text-slate-700 dark:text-slate-300',
        className,
      )}
      {...props}
    >
      {children}
      {required && (
        <span className="ml-1 text-red-500 dark:text-red-400" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}
