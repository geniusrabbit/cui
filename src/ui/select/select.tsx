"use client";

import { useId } from "react";
import type { SelectHTMLAttributes } from "react";
import { ChevronDownFilledIcon, InfoCircleIcon } from "../icons";
import { Tooltip } from "../tooltip";
import { cn } from "../../lib/cn";
import {
  chromeBorderClass,
  chromeBorderErrorClass,
  type ChromeBorder,
} from "../../lib/chrome-border";
import { useFieldChromeBorder } from "../field-chrome-context";
import { Label } from "../label";

export type SelectOption = {
  value: string | number;
  label: string;
  /** Shown but not selectable. */
  disabled?: boolean;
};

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  /** Hover text for an info icon after the required mark. */
  labelInfo?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  options?: SelectOption[];
  placeholder?: string;
  /** When true (default), the empty placeholder option cannot be re-selected. */
  placeholderDisabled?: boolean;
  containerClassName?: string;
  border?: ChromeBorder;
};

export function Select({
  label,
  labelInfo,
  error,
  hint,
  required,
  options,
  placeholder,
  placeholderDisabled = true,
  containerClassName,
  className,
  id,
  children,
  border,
  ...props
}: SelectProps) {
  const autoId = useId();
  const selectId = id || autoId;
  const resolvedBorder = useFieldChromeBorder(border);

  return (
    <div className={cn("space-y-1", containerClassName)}>
      {label && (
        <div className="flex items-center gap-1">
          <Label htmlFor={selectId} required={required} className="w-fit">
            {label}
          </Label>
          {labelInfo && (
            <Tooltip content={labelInfo}>
              <button
                type="button"
                aria-label={labelInfo}
                className="inline-flex text-slate-400 dark:text-muted"
              >
                <InfoCircleIcon className="h-3.5 w-3.5" />
              </button>
            </Tooltip>
          )}
        </div>
      )}
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={!!error}
          aria-describedby={error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined}
          className={cn(
            "block w-full appearance-none rounded-lg bg-white px-3 py-2 pr-8 text-sm text-slate-900 shadow-sm",
            "transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-slate-200",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "dark:bg-muted-bg dark:text-foreground",
            "dark:focus:ring-accent/20",
            chromeBorderClass(resolvedBorder),
            resolvedBorder &&
              "focus:border-slate-400 dark:focus:border-accent",
            error && chromeBorderErrorClass(resolvedBorder),
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled={placeholderDisabled}>
              {placeholder}
            </option>
          )}
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
          <ChevronDownFilledIcon className="h-4 w-4 text-slate-400" />
        </div>
      </div>
      {error && (
        <p id={`${selectId}-error`} className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${selectId}-hint`} className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      )}
    </div>
  );
}
