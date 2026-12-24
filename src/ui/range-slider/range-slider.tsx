'use client';

import { useId, type InputHTMLAttributes } from 'react';
import { cn } from "../../lib/cn";
import { Label } from "../label";

export type RangeSliderProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'onChange' | 'min' | 'max' | 'step'
> & {
  label?: string;
  hint?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  /** Readout next to the label. Defaults to `{value}%`. */
  formatValue?: (value: number) => string;
};

export function RangeSlider({
  label,
  hint,
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  formatValue,
  disabled,
  id,
  className,
  ...props
}: RangeSliderProps) {
  const autoId = useId();
  const inputId = id || autoId;
  const shown = Number.isFinite(value) ? value : min;

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {label && <Label htmlFor={inputId}>{label}</Label>}
          {hint && (
            <p id={`${inputId}-hint`} className="text-xs text-slate-500 dark:text-slate-400">
              {hint}
            </p>
          )}
        </div>
        <span className="shrink-0 tabular-nums text-sm font-medium text-slate-700 dark:text-slate-300">
          {formatValue ? formatValue(shown) : `${shown}%`}
        </span>
      </div>
      <input
        {...props}
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={shown}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={shown}
        aria-describedby={hint ? `${inputId}-hint` : undefined}
        className="w-full cursor-pointer accent-accent disabled:cursor-not-allowed disabled:opacity-50"
      />
    </div>
  );
}
