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
              <span className="text-subtle">{prefix}</span>
            )}
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          className={cn(
            "block w-full rounded-lg bg-surface px-3 py-2 text-sm text-foreground shadow-card",
            "placeholder:text-subtle",
            "transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-border",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "dark:bg-muted-bg dark:text-foreground dark:placeholder:text-muted",
            "dark:focus:ring-accent/20",
            chromeBorderClass(resolvedBorder),
            resolvedBorder &&
              "focus:border-subtle dark:focus:border-accent",
            error && chromeBorderErrorClass(resolvedBorder),
            error &&
              resolvedBorder &&
              "focus:border-destructive-400 focus:ring-destructive-200",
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
              <span className="text-subtle">{suffix}</span>
            )}
          </div>
        )}
      </div>
      {error && (
        <p id={`${inputId}-error`} className="text-xs text-destructive-600 dark:text-destructive-400">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${inputId}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
