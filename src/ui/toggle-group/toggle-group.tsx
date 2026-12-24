"use client";

import type { ReactNode } from "react";
import { useFieldChromeBorder } from "../field-chrome-context";
import { cn } from "../../lib/cn";
import { chromeBorderClass, type ChromeBorder } from "../../lib/chrome-border";

type ToggleGroupOption<T extends string> = {
  value: T;
  label: string;
  /** Replaces the default selected fill for this option. */
  activeClassName?: string;
  /** Shown before the label while this option is selected. */
  activeIcon?: ReactNode;
  /** Shown but not selectable. */
  disabled?: boolean;
};

export type ToggleGroupProps<T extends string> = {
  options: ToggleGroupOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  size?: "sm" | "md";
  border?: ChromeBorder;
  disabled?: boolean;
};

const toggleButtonClassName = (
  active: boolean,
  size: "sm" | "md",
  activeClassName?: string,
) =>
  cn(
    "rounded-md font-medium transition-colors",
    size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm",
    active
      ? (activeClassName ??
        "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100")
      : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200",
  );

const toggleGroupShellClassName = (border?: ChromeBorder) =>
  cn(
    "inline-flex flex-wrap gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800",
    chromeBorderClass(border),
  );

export function ToggleGroup<T extends string>({
  options,
  value,
  onChange,
  className,
  size = "sm",
  border,
  disabled = false,
}: ToggleGroupProps<T>) {
  const resolvedBorder = useFieldChromeBorder(border);
  return (
    <div
      className={cn(
        toggleGroupShellClassName(resolvedBorder),
        disabled && "opacity-50",
        className,
      )}
    >
      {options.map((option) => {
        const isSelected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled || option.disabled}
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              toggleButtonClassName(isSelected, size, option.activeClassName),
              (disabled || option.disabled) && "cursor-not-allowed",
              option.disabled && !disabled && "opacity-50",
            )}
          >
            <span className="flex items-center justify-center gap-1.5">
              {isSelected ? option.activeIcon : null}
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export type ToggleGroupMultiProps<T extends string> = {
  options: ToggleGroupOption<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  className?: string;
  size?: "sm" | "md";
  /** Minimum number of selected options — defaults to 1. */
  minSelected?: number;
  border?: ChromeBorder;
  disabled?: boolean;
};

export function ToggleGroupMulti<T extends string>({
  options,
  value,
  onChange,
  className,
  size = "sm",
  minSelected = 1,
  border,
  disabled = false,
}: ToggleGroupMultiProps<T>) {
  const resolvedBorder = useFieldChromeBorder(border);

  function toggle(optionValue: T) {
    if (disabled) return;
    if (value.includes(optionValue)) {
      if (value.length <= minSelected) {
        return;
      }
      onChange(value.filter((item) => item !== optionValue));
      return;
    }
    onChange([...value, optionValue]);
  }

  return (
    <div
      className={cn(
        toggleGroupShellClassName(resolvedBorder),
        disabled && "opacity-50",
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          disabled={disabled}
          aria-pressed={value.includes(option.value)}
          onClick={() => toggle(option.value)}
          className={cn(
            toggleButtonClassName(value.includes(option.value), size, option.activeClassName),
            disabled && "cursor-not-allowed",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
