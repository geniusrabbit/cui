"use client";

import { useId } from "react";
import type { TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import {
  chromeBorderClass,
  chromeBorderErrorClass,
  type ChromeBorder,
} from "../../lib/chrome-border";
import { useFieldChromeBorder } from "../field-chrome-context";
import { Label } from "../label";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  containerClassName?: string;
  border?: ChromeBorder;
};

export function Textarea({
  label,
  error,
  hint,
  required,
  containerClassName,
  className,
  id,
  border,
  ...props
}: TextareaProps) {
  const autoId = useId();
  const textareaId = id || autoId;
  const resolvedBorder = useFieldChromeBorder(border);

  return (
    <div className={cn("space-y-1", containerClassName)}>
      {label && (
        <Label htmlFor={textareaId} required={required}>
          {label}
        </Label>
      )}
      <textarea
        id={textareaId}
        required={required}
        className={cn(
          "block w-full rounded-lg bg-surface px-3 py-2 text-sm text-foreground shadow-card",
          "placeholder:text-subtle resize-y min-h-[80px]",
          "transition-colors",
          "focus:outline-none focus:ring-2 focus:ring-border",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "dark:bg-muted-bg dark:text-foreground dark:placeholder:text-muted",
          "dark:focus:ring-accent/20",
          chromeBorderClass(resolvedBorder),
          resolvedBorder && "focus:border-subtle dark:focus:border-accent",
          error && chromeBorderErrorClass(resolvedBorder),
          error &&
            resolvedBorder &&
            "focus:border-destructive-400 focus:ring-destructive-200",
          className,
        )}
          aria-invalid={!!error}
          aria-describedby={error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined}
        {...props}
      />
      {error && (
        <p id={`${textareaId}-error`} className="text-xs text-destructive-600 dark:text-destructive-400">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${textareaId}-hint`} className="text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}
