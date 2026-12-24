'use client';

import { useId, type InputHTMLAttributes } from 'react';
import { cn } from "../../lib/cn";

export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label?: string;
  description?: string;
};

export function Switch({ label, description, className, id, ...props }: SwitchProps) {
  const autoId = useId();
  const switchId = id || autoId;

  return (
    <div className="flex items-center gap-3">
      <label htmlFor={switchId} className="relative inline-flex cursor-pointer items-center">
        <input
          id={switchId}
          type="checkbox"
          className="sr-only peer"
          aria-labelledby={label ? `${switchId}-label` : undefined}
          aria-describedby={description ? `${switchId}-description` : undefined}
          {...props}
        />
        <div
          className={cn(
            'h-5 w-9 rounded-full bg-slate-200 transition-colors',
            'peer-checked:bg-blue-500',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-blue-400 peer-focus-visible:ring-offset-2',
            'peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
            'dark:bg-slate-700 dark:peer-checked:bg-blue-600',
            'after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition-transform',
            'peer-checked:after:translate-x-4',
            className,
          )}
        />
      </label>
      {(label || description) && (
        <div>
          {label && (
            <p id={`${switchId}-label`} className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {label}
            </p>
          )}
          {description && (
            <p id={`${switchId}-description`} className="text-xs text-slate-500 dark:text-slate-400">
              {description}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
