"use client";

import { useId } from "react";
import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import {
  chromeBorderClass,
  chromeBorderErrorClass,
  type ChromeBorder,
} from "../../lib/chrome-border";
import { useFieldChromeBorder } from "../field-chrome-context";
import { Label } from "../label";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  label?: string;
  error?: string;
  hint?: string;
  prefix?: ReactNode;
  /** Lets the prefix receive clicks. Default prefixes stay inert. */
  prefixInteractive?: boolean;
  /** Left padding when `prefix` is set. Default `pl-9`. */
  prefixInsetClassName?: string;
  suffix?: ReactNode;
  /** Lets the suffix receive clicks. Default suffixes stay inert. */
  suffixInteractive?: boolean;
  /** Right padding when `suffix` is set. Default `pr-9`. */
  suffixInsetClassName?: string;
  required?: boolean;
  containerClassName?: string;
  border?: ChromeBorder;
  ref?: Ref<HTMLInputElement>;
};

export function Input({
  label,
  error,
  hint,
  prefix,
  prefixInteractive,
  prefixInsetClassName = "pl-9",
  suffix,
  suffixInteractive,
  suffixInsetClassName = "pr-9",
  required,
  containerClassName,
  className,
  id,
  border,
  ref,
  ...props
}: InputProps) {
  const autoId = useId();
  const inputId = id || autoId;
  const resolvedBorder = useFieldChromeBorder(border);

  return (
    <div className={cn("space-y-1", containerClassName)}>
      {label && (
        <Label htmlFor={inputId} required={required}>
          {label}
        </Label>
      )}
      <div className="relative">
        {prefix && (
          <div
            className={cn(
              "absolute inset-y-0 left-0 flex items-center",
              prefixInteractive ? "z-10 pl-1" : "pointer-events-none pl-3",
            )}
          >
            {prefixInteractive ? (
              prefix
            ) : (
              <span className="text-slate-400 dark:text-slate-500">{prefix}</span>
            )}
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "block w-full rounded-lg bg-white px-3 py-2 text-sm text-slate-900 shadow-sm",
            "placeholder:text-slate-400",
            "transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-slate-200",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "dark:bg-muted-bg dark:text-foreground dark:placeholder:text-muted",
            "dark:focus:ring-accent/20",
            chromeBorderClass(resolvedBorder),
            resolvedBorder &&
              "focus:border-slate-400 dark:focus:border-accent",
            error && chromeBorderErrorClass(resolvedBorder),
            error &&
              resolvedBorder &&
              "focus:border-red-400 focus:ring-red-200",
            prefix ? prefixInsetClassName : undefined,
            suffix ? suffixInsetClassName : undefined,
            className,
          )}
          aria-invalid={!!error}
          aria-describedby={
            error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
          }
          {...props}
        />
        {suffix && (
          <div
            className={cn(
              "absolute inset-y-0 right-0 flex items-center",
              suffixInteractive ? "z-10 pr-1" : "pointer-events-none pr-3",
            )}
          >
            {suffixInteractive ? (
              suffix
            ) : (
              <span className="text-slate-400 dark:text-slate-500">{suffix}</span>
            )}
          </div>
        )}
      </div>
      {error && (
        <p id={`${inputId}-error`} className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${inputId}-hint`} className="text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </p>
      )}
    </div>
  );
}
