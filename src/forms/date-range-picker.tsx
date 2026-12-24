'use client';

import { useCui } from "../core/context";
import { useTranslations } from "../core/i18n";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { addMonths, isSameMonth, startOfDay, startOfMonth } from 'date-fns';
import { cn } from "../lib/cn";
import { chromeBorderClass, chromeBorderErrorClass, type ChromeBorder } from "../lib/chrome-border";
import { useFieldChromeBorder } from "../ui/field-chrome-context";
import { Button } from "../ui/button";
import { glassPanelClassName } from "../ui/dropdown";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "../ui/icons";
import { Label } from "../ui/label";
import { DateRangeCalendarPanel } from "./date-range-calendar-panel";
import { createDefaultDateRangePresets, type DateRangePreset } from "../lib/dates/date-range-presets";
import {
  dateRangeFromDraft,
  draftFromDateRange,
  formatDisplayDate,
  initialViewMonth,
  nextViewMonth,
  normalizeDraftRange,
  selectRangeDay,
  toDateInputString,
  type DateRangeValue,
} from "../lib/dates/date-range-utils";

export type DateRangePickerProps = {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  label?: string;
  description?: string;
  placeholder?: string;
  allowEmptyEnd?: boolean;
  allowEmptyStart?: boolean;
  dimPastDates?: boolean;
  highlightWeekends?: boolean;
  independentCalendars?: boolean;
  enableMonthYearPicker?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
  border?: ChromeBorder;
  /**
   * Shortcuts to the left of the calendars. `"default"` is the common set in the language of
   * `CuiProvider`; pass an array (see `createDefaultDateRangePresets`) for your own.
   */
  presets?: DateRangePreset[] | 'default';
  /**
   * When true (default), a preset click commits the range and closes the popover.
   * When false, it only fills the draft selection.
   */
  applyPresetOnSelect?: boolean;
  labels?: {
    from?: string;
    to?: string;
    endPlaceholder?: string;
    apply?: string;
    close?: string;
    cancel?: string;
  };
};

const POPOVER_ESTIMATED_HEIGHT = 380;
const POPOVER_ESTIMATED_WIDTH = 576; // 36rem, matches the popover's min-w
const VIEWPORT_GAP = 8;
const COMPACT_QUERY = '(max-width: 767px)';

/** Below `md` the panel is full screen; `false` on the server. */
function useCompactViewport(): boolean {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(COMPACT_QUERY);
    const sync = () => setCompact(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return compact;
}

function initialCalendarMonths(value: DateRangeValue) {
  const left = initialViewMonth(value);
  return { left, right: addMonths(left, 1) };
}

export function DateRangePicker({
  value,
  onChange,
  label,
  description,
  placeholder: placeholderProp,
  allowEmptyEnd = true,
  allowEmptyStart = true,
  dimPastDates = true,
  highlightWeekends = false,
  independentCalendars = false,
  enableMonthYearPicker = false,
  disabled,
  error,
  className,
  border,
  presets,
  applyPresetOnSelect = true,
  labels,
}: DateRangePickerProps) {
  const t = useTranslations("common");
  const placeholder = placeholderProp ?? t("selectDateRange");
  const presetMessages = useCui().messages.common.dateRangePresets;
  const resolvedBorder = useFieldChromeBorder(border);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState({ top: 0, left: 0 });
  const [panelEpoch, setPanelEpoch] = useState(0);
  const [leftMonth, setLeftMonth] = useState(() => initialCalendarMonths(value).left);
  const [rightMonth, setRightMonth] = useState(() => initialCalendarMonths(value).right);
  const [draftStart, setDraftStart] = useState<Date | null>(null);
  const [draftEnd, setDraftEnd] = useState<Date | null>(null);

  const endPlaceholder = labels?.endPlaceholder ?? t("endDate");
  const applyLabel = labels?.apply ?? t("apply");
  const closeLabel = labels?.close ?? t("close");
  const cancelLabel = labels?.cancel ?? t("cancel");
  const compact = useCompactViewport();
  const resolvedPresets = useMemo(
    () => (presets === 'default' ? createDefaultDateRangePresets(presetMessages) : presets),
    [presets, presetMessages],
  );

  const linkedViewMonth = leftMonth;
  const setLinkedViewMonth = useCallback((month: Date) => {
    setLeftMonth(month);
    setRightMonth(addMonths(month, 1));
  }, []);

  const handleLeftMonthChange = useCallback(
    (month: Date) => {
      if (independentCalendars) {
        setLeftMonth(month);
        return;
      }
      setLinkedViewMonth(month);
    },
    [independentCalendars, setLinkedViewMonth],
  );

  const handleRightMonthChange = useCallback(
    (month: Date) => {
      if (independentCalendars) {
        setRightMonth(month);
        return;
      }
      setLinkedViewMonth(addMonths(month, -1));
    },
    [independentCalendars, setLinkedViewMonth],
  );

  const updatePlacement = useCallback(() => {
    if (!triggerRef.current) return;

    const rect = triggerRef.current.getBoundingClientRect();

    // Vertical: open downward by default, flip to open upward only when there isn't enough
    // room below but there is more room above. The panel covers the trigger: its top matches
    // the trigger top when opening down, its bottom matches the trigger bottom when opening up.
    const popoverHeight = popoverRef.current?.offsetHeight ?? POPOVER_ESTIMATED_HEIGHT;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const opensUp = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
    const fitHeight = Math.min(popoverHeight, window.innerHeight - VIEWPORT_GAP * 2);
    const preferredTop = opensUp ? rect.bottom - popoverHeight : rect.top;
    const top = Math.min(
      Math.max(VIEWPORT_GAP, preferredTop),
      window.innerHeight - fitHeight - VIEWPORT_GAP,
    );

    // Horizontal: grow right from the trigger's left edge, or left from its right edge when
    // there isn't enough room to the right but there is more room to the left.
    const popoverWidth = popoverRef.current?.offsetWidth ?? POPOVER_ESTIMATED_WIDTH;
    const spaceRight = window.innerWidth - rect.left;
    const spaceLeft = rect.right;
    const alignEnd = spaceRight < popoverWidth && spaceLeft > spaceRight;

    setAnchor({
      top,
      left: alignEnd ? rect.right - popoverWidth : rect.left,
    });
  }, []);

  const resetDraft = useCallback(() => {
    const draft = draftFromDateRange(value);
    const months = initialCalendarMonths(value);
    setDraftStart(draft.start);
    setDraftEnd(draft.end);
    setLeftMonth(months.left);
    setRightMonth(months.right);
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

  useEffect(() => {
    if (disabled && open) closePicker();
  }, [disabled, open, closePicker]);

  const handleApply = useCallback(() => {
    if (!allowEmptyStart && !draftStart) return;
    if (!allowEmptyEnd && !draftEnd) return;

    onChange(dateRangeFromDraft(draftStart, draftEnd));
    setOpen(false);
  }, [allowEmptyEnd, allowEmptyStart, draftEnd, draftStart, onChange]);

  const handleDayClick = useCallback(
    (day: Date) => {
      const next = selectRangeDay(day, draftStart, draftEnd);
      setDraftStart(next.start);
      setDraftEnd(next.end);
    },
    [draftEnd, draftStart],
  );

  const handlePresetSelect = useCallback(
    (preset: DateRangePreset) => {
      const range = preset.getRange();
      const nextStart = range.start ? startOfDay(range.start) : null;
      const nextEnd = range.end ? startOfDay(range.end) : null;
      const normalized = normalizeDraftRange(nextStart, nextEnd);

      if (applyPresetOnSelect) {
        if (!allowEmptyStart && !normalized.start) return;
        if (!allowEmptyEnd && !normalized.end) return;
        onChange(dateRangeFromDraft(normalized.start, normalized.end));
        setOpen(false);
        return;
      }

      setDraftStart(normalized.start);
      setDraftEnd(normalized.end);

      if (!normalized.start) return;

      // Independent calendars can show the preset's start/end months side by side directly
      // (no navigation needed); linked calendars always show [month, month + 1], so just jump
      // to the start month there.
      if (independentCalendars && normalized.end && !isSameMonth(normalized.start, normalized.end)) {
        setLeftMonth(startOfMonth(normalized.start));
        setRightMonth(startOfMonth(normalized.end));
        return;
      }

      setLinkedViewMonth(startOfMonth(normalized.start));
    },
    [
      allowEmptyEnd,
      allowEmptyStart,
      applyPresetOnSelect,
      independentCalendars,
      onChange,
      setLinkedViewMonth,
    ],
  );

  const isPresetActive = useCallback(
    (preset: DateRangePreset) => {
      if (!draftStart && !draftEnd) return false;

      const range = preset.getRange();
      const presetStart = range.start ? toDateInputString(startOfDay(range.start)) : null;
      const presetEnd = range.end ? toDateInputString(startOfDay(range.end)) : null;
      const currentStart = draftStart ? toDateInputString(draftStart) : null;
      const currentEnd = draftEnd ? toDateInputString(draftEnd) : null;

      return presetStart === currentStart && presetEnd === currentEnd;
    },
    [draftEnd, draftStart],
  );

  useLayoutEffect(() => {
    if (!open || compact) return;
    updatePlacement();
  }, [compact, leftMonth, open, rightMonth, updatePlacement]);

  useEffect(() => {
    if (!open || !compact) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [compact, open]);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (containerRef.current?.contains(target) || popoverRef.current?.contains(target)) {
        return;
      }
      closePicker();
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
    if (!value.start && !value.end) {
      return placeholder;
    }

    const startText = value.start ? formatDisplayDate(value.start) : '…';
    const endText = value.end ? formatDisplayDate(value.end) : endPlaceholder;

    return `${startText} — ${endText}`;
  }, [endPlaceholder, placeholder, value.end, value.start]);

  // Live version of `displayValue` driven by the in-progress selection — rendered as the
  // popover's own header (see below) so it updates immediately as the user clicks days,
  // instead of waiting for Apply.
  const draftDisplayValue = useMemo(() => {
    if (!draftStart && !draftEnd) {
      return placeholder;
    }

    const startText = draftStart ? formatDisplayDate(toDateInputString(draftStart)) : '…';
    const endText = draftEnd ? formatDisplayDate(toDateInputString(draftEnd)) : endPlaceholder;

    return `${startText} — ${endText}`;
  }, [draftEnd, draftStart, endPlaceholder, placeholder]);

  const canApply =
    (allowEmptyStart || Boolean(draftStart)) && (allowEmptyEnd || Boolean(draftEnd));

  const popover =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={popoverRef}
            style={compact ? undefined : { top: anchor.top, left: anchor.left }}
            className={cn(
              // Portaled so AdvancedTable overflow-hidden and the page scrollport cannot clip it.
              // Fixed coords cover the trigger the same way the old top-0/bottom-0 + left-0/right-0
              // anchor did: panel top = trigger top (down) or panel bottom = trigger bottom (up);
              // panel left = trigger left (grow right) or panel right = trigger right (grow left).
              'fixed z-[400] flex flex-col p-4',
              compact
                ? 'inset-0 bg-white dark:bg-slate-900'
                : cn(
                    glassPanelClassName,
                    'max-h-[calc(100dvh-1rem)] max-w-[92vw]',
                    resolvedPresets && resolvedPresets.length > 0 ? 'min-w-[46rem]' : 'min-w-[36rem]',
                  ),
            )}
          >
            <div className="mb-4 flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              {!independentCalendars ? (
                <button
                  type="button"
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  aria-label={t("previousMonth")}
                  onClick={() => setLinkedViewMonth(nextViewMonth(linkedViewMonth, -1))}
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </button>
              ) : (
                <span className="w-6 shrink-0" aria-hidden="true" />
              )}

              <div className="flex min-w-0 flex-1 items-center justify-center gap-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                <CalendarIcon className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                <span className="truncate">{draftDisplayValue}</span>
              </div>

              {!independentCalendars ? (
                <button
                  type="button"
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  aria-label={t("nextMonth")}
                  onClick={() => setLinkedViewMonth(nextViewMonth(linkedViewMonth, 1))}
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              ) : (
                <span className="w-6 shrink-0" aria-hidden="true" />
              )}

              {compact ? (
                <button
                  type="button"
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  aria-label={closeLabel}
                  onClick={closePicker}
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto md:flex-row">
              {resolvedPresets && resolvedPresets.length > 0 ? (
                <div className="flex shrink-0 flex-col gap-0.5 border-b border-slate-100 pb-4 dark:border-slate-800 md:w-36 md:border-b-0 md:border-r md:pr-4 md:pb-0">
                  {resolvedPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetSelect(preset)}
                      className={cn(
                        'rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                        isPresetActive(preset)
                          ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100',
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="grid flex-1 gap-6 md:grid-cols-2">
                <DateRangeCalendarPanel
                  key={`left-${panelEpoch}`}
                  month={leftMonth}
                  onMonthChange={handleLeftMonthChange}
                  draftStart={draftStart}
                  draftEnd={draftEnd}
                  dimPastDates={dimPastDates}
                  highlightWeekends={highlightWeekends}
                  enableMonthYearPicker={enableMonthYearPicker}
                  showNavigation={independentCalendars}
                  onDayClick={handleDayClick}
                />
                <DateRangeCalendarPanel
                  key={`right-${panelEpoch}`}
                  month={rightMonth}
                  onMonthChange={handleRightMonthChange}
                  draftStart={draftStart}
                  draftEnd={draftEnd}
                  dimPastDates={dimPastDates}
                  highlightWeekends={highlightWeekends}
                  enableMonthYearPicker={enableMonthYearPicker}
                  showNavigation={independentCalendars}
                  onDayClick={handleDayClick}
                />
              </div>
            </div>

            <div
              className={cn(
                'mt-4 flex shrink-0 justify-end gap-2',
                compact && 'border-t border-slate-100 pt-3 dark:border-slate-800',
              )}
            >
              <Button type="button" variant="ghost" size="sm" onClick={closePicker}>
                {cancelLabel}
              </Button>
              <Button type="button" variant="secondary" size="sm" disabled={!canApply} onClick={handleApply}>
                {applyLabel}
              </Button>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className={cn('space-y-1', className)} ref={containerRef}>
      {label ? <Label>{label}</Label> : null}
      {description ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      ) : null}

      <div>
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          aria-expanded={open}
          className={cn(
            'inline-flex w-fit max-w-full items-center gap-2 rounded-lg bg-white px-3 py-2 text-left text-sm',
            'transition-colors focus:outline-none',
            'dark:bg-surface',
            chromeBorderClass(resolvedBorder),
            resolvedBorder &&
              'shadow-sm focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-500 dark:focus:ring-slate-800',
            // The trigger is always a complete, independently-rounded control — the
            // popover below is its own separate floating panel (with its own header, see below),
            // not a visually-merged extension of this button, since the popover can be wider
            // than the trigger (min-w-[36rem] for the two calendar panels).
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
              'whitespace-nowrap',
              !value.start && !value.end
                ? 'text-slate-400 dark:text-slate-500'
                : 'text-slate-900 dark:text-slate-100',
            )}
          >
            {displayValue}
          </span>
        </button>
        {popover}
      </div>

      {error ? <p className="text-xs text-red-600 dark:text-red-400">{error}</p> : null}
    </div>
  );
}

export type { DateRangeValue };
