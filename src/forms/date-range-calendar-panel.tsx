'use client';

import { useTranslations } from "../core/i18n";
import { useCui } from "../core/context";
import { useMemo, useState } from 'react';
import { format, getMonth, getYear } from 'date-fns';
import { cn } from "../lib/cn";
import { ChevronLeftIcon, ChevronRightIcon } from "../ui/icons";
import {
  calendarNames,
  buildYearGrid,
  createMonthDate,
  getDayCellState,
  getMonthWeeks,
  isPastDay,
  isWeekendColumn,
  nextViewMonth,
  shiftYearPage,
  yearGridPageStart,
  type DayCellState,
} from "../lib/dates/date-range-utils";

type CalendarPickerMode = 'days' | 'years' | 'months';

type DayStyleOptions = {
  dimPastDates: boolean;
  highlightWeekends: boolean;
  isPast: boolean;
  isWeekend: boolean;
};

function isSelectedState(state: DayCellState): boolean {
  return state === 'start' || state === 'end' || state === 'middle' || state === 'single';
}

function dayCellClassName(state: DayCellState, options: DayStyleOptions) {
  const selected = isSelectedState(state);

  return cn(
    'relative z-[1] h-8 w-full text-xs transition-colors',
    selected &&
      (state === 'start' || state === 'end' || state === 'single') &&
      'bg-info-500 font-medium text-white hover:bg-info-600 dark:hover:bg-info-400',
    selected && state === 'middle' && 'bg-info-100 font-medium text-info-900 dark:bg-info-950/70 dark:text-info-100',
    selected && state === 'start' && 'rounded-l-md',
    selected && state === 'end' && 'rounded-r-md',
    selected && state === 'single' && 'rounded-md',
    !selected &&
      state === 'outside' &&
      'text-border-strong hover:bg-transparent',
    !selected &&
      state !== 'outside' &&
      options.dimPastDates &&
      options.isPast &&
      'font-normal text-subtle hover:bg-background dark:text-ink-600 dark:hover:bg-surface-hover/50',
    !selected &&
      state !== 'outside' &&
      (!options.dimPastDates || !options.isPast) &&
      'font-medium text-ink-800 hover:bg-surface-hover dark:text-foreground',
    !selected &&
      options.highlightWeekends &&
      options.isWeekend &&
      state !== 'outside' &&
      'font-semibold',
  );
}

function pickerCellClassName(active = false) {
  return cn(
    'rounded-md px-2 py-2 text-xs font-medium transition-colors',
    active
      ? 'bg-info-500 text-white'
      : 'text-ink-700 hover:bg-surface-hover dark:text-border-strong',
  );
}

export type DateRangeCalendarPanelProps = {
  month: Date;
  onMonthChange: (month: Date) => void;
  draftStart: Date | null;
  draftEnd: Date | null;
  dimPastDates: boolean;
  highlightWeekends: boolean;
  enableMonthYearPicker?: boolean;
  showNavigation?: boolean;
  onDayClick: (day: Date) => void;
};

export function DateRangeCalendarPanel({
  month,
  onMonthChange,
  draftStart,
  draftEnd,
  dimPastDates,
  highlightWeekends,
  enableMonthYearPicker = false,
  showNavigation = false,
  onDayClick,
}: DateRangeCalendarPanelProps) {
  const t = useTranslations("common");
  const { locale } = useCui();
  const names = useMemo(() => calendarNames(locale), [locale]);
  const [pickerMode, setPickerMode] = useState<CalendarPickerMode>('days');
  const [pickerYear, setPickerYear] = useState<number | null>(null);
  const [yearPageStart, setYearPageStart] = useState(() => yearGridPageStart(getYear(month)));

  const weeks = useMemo(() => getMonthWeeks(month), [month]);
  const today = useMemo(() => new Date(), []);
  const years = useMemo(() => buildYearGrid(yearPageStart), [yearPageStart]);
  const currentYear = getYear(month);
  const currentMonth = getMonth(month);

  function openYearPicker() {
    if (!enableMonthYearPicker) return;
    setYearPageStart(yearGridPageStart(currentYear));
    setPickerYear(null);
    setPickerMode('years');
  }

  function handleYearSelect(year: number) {
    setPickerYear(year);
    setPickerMode('months');
  }

  function handleMonthSelect(monthIndex: number) {
    if (pickerYear == null) return;
    onMonthChange(createMonthDate(pickerYear, monthIndex));
    setPickerMode('days');
    setPickerYear(null);
  }

  const title = pickerMode === 'years'
    ? `${years[0]} – ${years[years.length - 1]}`
    : pickerMode === 'months'
      ? String(pickerYear ?? currentYear)
      : names.monthTitle(month);

  return (
    <div className="min-w-[15rem]">
      <div className="mb-3 flex items-center justify-between gap-1">
        {showNavigation || (enableMonthYearPicker && pickerMode !== 'days') ? (
          <button
            type="button"
            className="rounded-md p-1 text-muted hover:bg-surface-hover hover:text-ink-800 dark:hover:text-foreground"
            aria-label={t("previousMonth")}
            onClick={() => {
              if (pickerMode === 'years') {
                setYearPageStart((current) => shiftYearPage(current, -1));
                return;
              }
              if (pickerMode === 'months') {
                setPickerYear((year) => (year ?? currentYear) - 1);
                return;
              }
              onMonthChange(nextViewMonth(month, -1));
            }}
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
        ) : (
          <span className="w-6" />
        )}

        <button
          type="button"
          disabled={!enableMonthYearPicker}
          className={cn(
            'min-w-0 flex-1 truncate px-1 text-center text-sm font-semibold',
            enableMonthYearPicker
              ? 'text-foreground hover:text-info-600 dark:hover:text-info-400'
              : 'cursor-default text-foreground',
          )}
          onClick={openYearPicker}
        >
          {title}
        </button>

        {showNavigation || (enableMonthYearPicker && pickerMode !== 'days') ? (
          <button
            type="button"
            className="rounded-md p-1 text-muted hover:bg-surface-hover hover:text-ink-800 dark:hover:text-foreground"
            aria-label={t("nextMonth")}
            onClick={() => {
              if (pickerMode === 'years') {
                setYearPageStart((current) => shiftYearPage(current, 1));
                return;
              }
              if (pickerMode === 'months') {
                setPickerYear((year) => (year ?? currentYear) + 1);
                return;
              }
              onMonthChange(nextViewMonth(month, 1));
            }}
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        ) : (
          <span className="w-6" />
        )}
      </div>

      {pickerMode === 'years' ? (
        <div className="grid grid-cols-3 gap-1">
          {years.map((year) => (
            <button
              key={year}
              type="button"
              className={pickerCellClassName(year === currentYear)}
              onClick={() => handleYearSelect(year)}
            >
              {year}
            </button>
          ))}
        </div>
      ) : null}

      {pickerMode === 'months' ? (
        <div className="grid grid-cols-3 gap-1">
          {names.months.map((label, monthIndex) => (
            <button
              key={label}
              type="button"
              className={pickerCellClassName(
                pickerYear === currentYear && monthIndex === currentMonth,
              )}
              onClick={() => handleMonthSelect(monthIndex)}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      {pickerMode === 'days' ? (
        <div className="grid grid-cols-7">
          {names.weekdays.map((weekday, columnIndex) => (
            <div
              key={weekday}
              className={cn(
                'flex flex-col',
                highlightWeekends &&
                  isWeekendColumn(columnIndex) &&
                  'rounded-sm bg-background dark:bg-surface-hover/45',
              )}
            >
              <div
                className={cn(
                  'flex h-7 items-center justify-center text-[11px] text-muted',
                  highlightWeekends && isWeekendColumn(columnIndex) && 'font-semibold',
                )}
              >
                {weekday}
              </div>
              {weeks.map((week) => {
                const day = week[columnIndex];
                const state = getDayCellState(day, month, draftStart, draftEnd);
                const isWeekend = isWeekendColumn(columnIndex);

                return (
                  <div key={day.toISOString()} className="flex items-center justify-center px-0.5 py-0.5">
                    <button
                      type="button"
                      disabled={state === 'outside'}
                      className={dayCellClassName(state, {
                        dimPastDates,
                        highlightWeekends,
                        isPast: isPastDay(day, today),
                        isWeekend,
                      })}
                      onClick={() => onDayClick(day)}
                    >
                      {format(day, 'd')}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
