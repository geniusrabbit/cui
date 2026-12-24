import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  isWithinInterval,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';

export type DateRangeValue = {
  start: string;
  end: string;
};

export const WEEKEND_COLUMN_INDEXES = new Set([0, 6]);

export function parseDateInput(value: string): Date | null {
  if (!value) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return null;

  return date;
}

export function toDateInputString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Start of day UTC for a `YYYY-MM-DD` value; `null` when empty/invalid (omit from API filter). */
export function toRangeStartIso(value: string): string | null {
  if (!parseDateInput(value)) return null;
  return new Date(`${value.trim()}T00:00:00.000Z`).toISOString();
}

/** End of day UTC for a `YYYY-MM-DD` value; `null` when empty/invalid (omit from API filter). */
export function toRangeEndIso(value: string): string | null {
  if (!parseDateInput(value)) return null;
  return new Date(`${value.trim()}T23:59:59.999Z`).toISOString();
}

export function formatDisplayDate(value: string): string {
  const date = parseDateInput(value);
  if (!date) return '';
  return format(date, 'dd/MM/yyyy');
}

export const CALENDAR_WEEK_ROWS = 6;

export function getMonthGrid(month: Date): Date[] {
  const intervalStart = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
  const intervalEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: intervalStart, end: intervalEnd });
  const minDays = CALENDAR_WEEK_ROWS * 7;

  if (days.length >= minDays) {
    return days;
  }

  const lastDay = days[days.length - 1];
  const padding = eachDayOfInterval({
    start: addDays(lastDay, 1),
    end: addDays(lastDay, minDays - days.length),
  });

  return [...days, ...padding];
}

export function getMonthWeeks(month: Date): Date[][] {
  const days = getMonthGrid(month);
  const weeks: Date[][] = [];

  for (let index = 0; index < days.length; index += 7) {
    weeks.push(days.slice(index, index + 7));
  }

  return weeks;
}

export function isWeekendColumn(columnIndex: number): boolean {
  return WEEKEND_COLUMN_INDEXES.has(columnIndex);
}

export function isPastDay(day: Date, today: Date = new Date()): boolean {
  return isBefore(startOfDay(day), startOfDay(today));
}

export function normalizeDraftRange(start: Date | null, end: Date | null) {
  if (!start || !end) {
    return { start, end };
  }

  if (isBefore(end, start)) {
    return { start: end, end: start };
  }

  return { start, end };
}

export function selectRangeDay(
  clicked: Date,
  start: Date | null,
  end: Date | null,
): { start: Date | null; end: Date | null } {
  if (!start || end) {
    return { start: clicked, end: null };
  }

  if (isBefore(clicked, start)) {
    return { start: clicked, end: null };
  }

  if (isSameDay(clicked, start)) {
    return { start, end: clicked };
  }

  return { start, end: clicked };
}

export type DayCellState = 'idle' | 'outside' | 'start' | 'end' | 'middle' | 'single';

export function getDayCellState(
  day: Date,
  month: Date,
  start: Date | null,
  end: Date | null,
): DayCellState {
  if (!isSameMonth(day, month)) {
    return 'outside';
  }

  if (!start) {
    return 'idle';
  }

  if (!end) {
    return isSameDay(day, start) ? 'single' : 'idle';
  }

  if (isSameDay(day, start) && isSameDay(day, end)) {
    return 'single';
  }

  if (isSameDay(day, start)) {
    return 'start';
  }

  if (isSameDay(day, end)) {
    return 'end';
  }

  if (isWithinInterval(day, { start, end })) {
    return 'middle';
  }

  return 'idle';
}

export function nextViewMonth(month: Date, direction: -1 | 1): Date {
  return addMonths(month, direction);
}

export function dateRangeFromDraft(start: Date | null, end: Date | null): DateRangeValue {
  return {
    start: start ? toDateInputString(start) : '',
    end: end ? toDateInputString(end) : '',
  };
}

export function draftFromDateRange(value: DateRangeValue) {
  return normalizeDraftRange(
    parseDateInput(value.start),
    parseDateInput(value.end),
  );
}

export function initialViewMonth(value: DateRangeValue): Date {
  return parseDateInput(value.start) ?? parseDateInput(value.end) ?? new Date();
}

export type CalendarNames = {
  /** Two-letter weekdays, Sunday first. */
  weekdays: string[];
  /** Short months, January first. */
  months: string[];
  monthTitle: (month: Date) => string;
};

export function calendarNames(locale: string): CalendarNames {
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  const month = new Intl.DateTimeFormat(locale, { month: 'short' });
  const longMonth = new Intl.DateTimeFormat(locale, { month: 'long' });
  const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  return {
    // 2023-01-01 is a Sunday.
    weekdays: Array.from({ length: 7 }, (_, index) =>
      capitalize(weekday.format(new Date(2023, 0, 1 + index)).slice(0, 2)),
    ),
    months: Array.from({ length: 12 }, (_, index) =>
      capitalize(month.format(new Date(2023, index, 1)).replace('.', '')),
    ),
    monthTitle: (date) => `${capitalize(longMonth.format(date))} ${date.getFullYear()}`,
  };
}

export function buildYearGrid(pageStartYear: number): number[] {
  return Array.from({ length: 12 }, (_, index) => pageStartYear + index);
}

export function yearGridPageStart(year: number): number {
  return year - (year % 12);
}

export function createMonthDate(year: number, monthIndex: number): Date {
  return new Date(year, monthIndex, 1);
}

export function shiftYearPage(pageStartYear: number, direction: -1 | 1): number {
  return pageStartYear + direction * 12;
}
