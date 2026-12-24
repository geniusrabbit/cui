import {
  endOfMonth,
  endOfYear,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
  subYears,
} from 'date-fns';

export type DateRangePresetRange = {
  start: Date | null;
  end: Date | null;
};

export type DateRangePreset = {
  id: string;
  label: string;
  getRange: () => DateRangePresetRange;
};

export type DateRangePresetLabels = {
  today: string;
  yesterday: string;
  thisWeek: string;
  thisMonth: string;
  lastMonth: string;
  last30Days: string;
  last90Days: string;
  thisYear: string;
  lastYear: string;
};

/**
 * Common presets for `DateRangePicker`. `presets="default"` calls this with the labels of
 * `CuiProvider`; call it yourself to add or drop items.
 */
export function createDefaultDateRangePresets(labels: DateRangePresetLabels): DateRangePreset[] {
  return [
    {
      id: 'today',
      label: labels.today,
      getRange: () => {
        const today = new Date();
        return { start: today, end: today };
      },
    },
    {
      id: 'yesterday',
      label: labels.yesterday,
      getRange: () => {
        const yesterday = subDays(new Date(), 1);
        return { start: yesterday, end: yesterday };
      },
    },
    {
      id: 'thisWeek',
      label: labels.thisWeek,
      getRange: () => {
        const today = new Date();
        return { start: startOfWeek(today, { weekStartsOn: 0 }), end: today };
      },
    },
    {
      id: 'thisMonth',
      label: labels.thisMonth,
      getRange: () => {
        const today = new Date();
        return { start: startOfMonth(today), end: endOfMonth(today) };
      },
    },
    {
      id: 'lastMonth',
      label: labels.lastMonth,
      getRange: () => {
        const lastMonth = subMonths(new Date(), 1);
        return { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) };
      },
    },
    {
      id: 'last30Days',
      label: labels.last30Days,
      getRange: () => {
        const today = new Date();
        return { start: subDays(today, 29), end: today };
      },
    },
    {
      id: 'last90Days',
      label: labels.last90Days,
      getRange: () => {
        const today = new Date();
        return { start: subDays(today, 89), end: today };
      },
    },
    {
      id: 'thisYear',
      label: labels.thisYear,
      getRange: () => {
        const today = new Date();
        return { start: startOfYear(today), end: today };
      },
    },
    {
      id: 'lastYear',
      label: labels.lastYear,
      getRange: () => {
        const lastYear = subYears(new Date(), 1);
        return { start: startOfYear(lastYear), end: endOfYear(lastYear) };
      },
    },
  ];
}
