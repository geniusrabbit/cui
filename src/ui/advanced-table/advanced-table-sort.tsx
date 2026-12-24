'use client';

import { ChevronDownIcon, ChevronUpIcon, SortIcon } from "../icons";
import { cn } from "../../lib/cn";

export type AdvancedTableSortDirection = 'asc' | 'desc';

export type AdvancedTableSortState = {
  columnId: string;
  direction: AdvancedTableSortDirection;
};

export type AdvancedTableSortingConfig = {
  sort: AdvancedTableSortState;
  onSortChange: (sort: AdvancedTableSortState) => void;
};

export type SortableHeaderProps = {
  label: string;
  align?: 'left' | 'center' | 'right';
  active: boolean;
  direction: AdvancedTableSortDirection;
  onClick: () => void;
};

export function SortableHeader({ label, align, active, direction, onClick }: SortableHeaderProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1 font-light uppercase tracking-[0.14em] transition-colors',
        'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200',
        active && 'text-slate-700 dark:text-slate-200',
        align === 'right' && 'ml-auto',
        align === 'center' && 'mx-auto',
      )}
    >
      <span>{label}</span>
      {active ? (
        direction === 'desc' ? (
          <ChevronDownIcon className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <ChevronUpIcon className="h-3.5 w-3.5 shrink-0" />
        )
      ) : (
        <SortIcon className="h-3.5 w-3.5 shrink-0 text-slate-400/45 dark:text-slate-500/45" />
      )}
    </button>
  );
}

export function resolveNextSortState(
  current: AdvancedTableSortState,
  columnId: string,
): AdvancedTableSortState {
  if (current.columnId === columnId) {
    return {
      columnId,
      direction: current.direction === 'desc' ? 'asc' : 'desc',
    };
  }

  return { columnId, direction: 'desc' };
}
