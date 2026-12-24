'use client';

import { useTranslations } from "../core/i18n";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { startOfDay, startOfMonth } from 'date-fns';
import { cn } from "../lib/cn";
import { chromeBorderClass, chromeBorderErrorClass, type ChromeBorder } from "../lib/chrome-border";
import { useFieldChromeBorder } from "../ui/field-chrome-context";
import { Button } from "../ui/button";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "../ui/icons";
import { Label } from "../ui/label";
import { DateRangeCalendarPanel } from "./date-range-calendar-panel";
import {
  formatDisplayDate,
  nextViewMonth,
  parseDateInput,
  toDateInputString,
} from "../lib/dates/date-range-utils";

export type DatePickerProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  description?: string;
  placeholder?: string;
  dimPastDates?: boolean;
  highlightWeekends?: boolean;
  enableMonthYearPicker?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
  border?: ChromeBorder;
  labels?: {
    apply?: string;
  };
};

type PopoverPlacement = 'bottom' | 'top';
type PopoverAlign = 'start' | 'end';

const POPOVER_ESTIMATED_HEIGHT = 380;
const POPOVER_ESTIMATED_WIDTH = 288;

function initialViewMonth(value: string): Date {
  return startOfMonth(parseDateInput(value) ?? new Date());
}

export function DatePicker({
  value,
  onChange,
  label,
  description,
  placeholder: placeholderProp,
  dimPastDates = true,
  highlightWeekends = false,
  enableMonthYearPicker = false,
  disabled,
  error,
  className,
  border,
  labels,
}: DatePickerProps) {
  const t = useTranslations("common");
  const placeholder = placeholderProp ?? t("selectDate");
  const resolvedBorder = useFieldChromeBorder(border);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<PopoverPlacement>('bottom');
  const [align, setAlign] = useState<PopoverAlign>('start');
  const [panelEpoch, setPanelEpoch] = useState(0);
  const [viewMonth, setViewMonth] = useState(() => initialViewMonth(value));
  const [draft, setDraft] = useState<Date | null>(() => parseDateInput(value));

  const applyLabel = labels?.apply ?? t("apply");

  const updatePlacement = useCallback(() => {
    if (!triggerRef.current) return;

    const rect = triggerRef.current.getBoundingClientRect();
    const popoverHeight = popoverRef.current?.offsetHeight ?? POPOVER_ESTIMATED_HEIGHT;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    setPlacement(spaceBelow < popoverHeight && spaceAbove > spaceBelow ? 'top' : 'bottom');

    const popoverWidth = popoverRef.current?.offsetWidth ?? POPOVER_ESTIMATED_WIDTH;
    const spaceRight = window.innerWidth - rect.left;
    const spaceLeft = rect.right;
    setAlign(spaceRight < popoverWidth && spaceLeft > spaceRight ? 'end' : 'start');
  }, []);

  const resetDraft = useCallback(() => {
    const parsed = parseDateInput(value);
    setDraft(parsed);
    setViewMonth(initialViewMonth(value));
  }, [value]);

  const openPicker = useCallback(() => {
    if (disabled) return;
    resetDraft();
    setPanelEpoch((current) => current + 1);
    setOpen(true);
  }, [disabled, resetDraft]);

  const closePicker = useCallback(() => {
    setOpen(false);
    resetDraft();
  }, [resetDraft]);

  const handleApply = useCallback(() => {
    if (!draft) return;
    onChange(toDateInputString(draft));
    setOpen(false);
  }, [draft, onChange]);

  const handleDayClick = useCallback((day: Date) => {
    const selected = startOfDay(day);
    setDraft(selected);
    setViewMonth(startOfMonth(selected));
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePlacement();
  }, [open, updatePlacement, viewMonth]);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        closePicker();
      }
    }

    function handleReposition() {
      updatePlacement();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) {
        return;
      }
      event.preventDefault();
      closePicker();
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [closePicker, open, updatePlacement]);

  const displayValue = useMemo(() => {
    if (!value) return placeholder;
    return formatDisplayDate(value) || placeholder;
  }, [placeholder, value]);

  const draftDisplayValue = useMemo(() => {
    if (!draft) return placeholder;
    return formatDisplayDate(toDateInputString(draft)) || placeholder;
  }, [draft, placeholder]);

  const opensUp = placement === 'top';

  return (
    <div className={cn('space-y-1', className)} ref={containerRef}>
      {label ? <Label>{label}</Label> : null}
      {description ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      ) : null}

      <div className={cn('relative', open && 'z-50')}>
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          aria-expanded={open}
          className={cn(
            'flex w-full items-center gap-2 rounded-lg bg-white px-3 py-2 text-left text-sm',
            'transition-colors focus:outline-none',
            'dark:bg-surface',
            chromeBorderClass(resolvedBorder),
            resolvedBorder &&
              'shadow-sm focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-500 dark:focus:ring-slate-800',
            resolvedBorder &&
              open &&
              'border-slate-400 ring-2 ring-slate-200 dark:border-slate-500 dark:ring-slate-800',
            !resolvedBorder && 'hover:bg-slate-50 dark:hover:bg-surface-hover',
            !resolvedBorder && open && 'bg-slate-50 dark:bg-surface-hover',
            error && chromeBorderErrorClass(resolvedBorder),
            disabled && 'cursor-not-allowed opacity-50',
          )}
          onClick={() => (open ? closePicker() : openPicker())}
        >
          <CalendarIcon className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
          <span
            className={cn(
              'min-w-0 flex-1 truncate',
              !value
                ? 'text-slate-400 dark:text-slate-500'
                : 'text-slate-900 dark:text-slate-100',
            )}
          >
            {displayValue}
          </span>
        </button>

        {open ? (
          <div
            ref={popoverRef}
            className={cn(
              'absolute max-w-[92vw] rounded-lg bg-white p-4 shadow-xl',
              'dark:bg-slate-900 dark:shadow-2xl',
              'min-w-[18rem]',
              align === 'end' ? 'right-0' : 'left-0',
              opensUp ? 'bottom-0' : 'top-0',
            )}
          >
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <button
                type="button"
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                aria-label={t("previousMonth")}
                onClick={() => setViewMonth((month) => nextViewMonth(month, -1))}
              >
                <ChevronLeftIcon className="h-4 w-4" />
              </button>

              <div className="flex min-w-0 flex-1 items-center justify-center gap-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                <CalendarIcon className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                <span className="truncate">{draftDisplayValue}</span>
              </div>

              <button
                type="button"
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                aria-label={t("nextMonth")}
                onClick={() => setViewMonth((month) => nextViewMonth(month, 1))}
              >
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </div>

            <DateRangeCalendarPanel
              key={panelEpoch}
              month={viewMonth}
              onMonthChange={setViewMonth}
              draftStart={draft}
              draftEnd={draft}
              dimPastDates={dimPastDates}
              highlightWeekends={highlightWeekends}
              enableMonthYearPicker={enableMonthYearPicker}
              showNavigation={false}
              onDayClick={handleDayClick}
            />

            <div className="mt-4 flex justify-end">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={!draft}
                onClick={handleApply}
              >
                {applyLabel}
              </Button>
            </div>
          </div>
        ) : null}
      </div>

      {error ? <p className="text-xs text-red-600 dark:text-red-400">{error}</p> : null}
    </div>
  );
}
