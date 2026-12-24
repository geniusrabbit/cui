"use client";

import { useTranslations } from "../../core/i18n";
import { Button } from "../button";
import { DropdownItem } from "../dropdown";
import {
    ChevronDownFilledIcon,
    CloseIcon,
    PauseIcon,
    PlayIcon,
    TrashIcon,
} from "../icons";
import { cn } from "../../lib/cn";
import type { ReactNode } from "react";
import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { createPortal } from "react-dom";
import {
    resolveAdvancedTableDensity,
    type AdvancedTableDensity,
} from "./advanced-table-density";

export type AdvancedTableBulkAction<T> = {
  id: string;
  label: string;
  icon?: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  /** Hides the action while it applies to none of the selected rows. Default: always shown. */
  isAvailable?: (rows: T[]) => boolean;
  onClick: (rows: T[]) => void | Promise<void>;
};

export type AdvancedTableSelectionGroup<T> = {
  id: string;
  label: string;
  match: (row: T) => boolean;
};

export type AdvancedTableSelectVariant = "default" | "outline" | "ghost";

export type AdvancedTableSelectionConfig<T> = {
  groups?: AdvancedTableSelectionGroup<T>[];
  bulkActions?: AdvancedTableBulkAction<T>[];
  /** Split-checkbox control styling. `ghost` — no border/bg, hover fill only (typical in table headers). */
  selectVariant?: AdvancedTableSelectVariant;
  /**
   * When set, rows that return false get an empty checkbox cell and stay out of
   * select-all, All / None, groups, and the bulk-action set.
   */
  isRowSelectable?: (row: T) => boolean;
  /**
   * Tree tables (`getSubRows`): also put checkboxes on visible child rows.
   * Ids are the `parent/child` paths; collapsing a branch drops its checks.
   * Default false: top-level rows only.
   */
  selectNested?: boolean;
};

function everyRowSelectable() {
  return true;
}

type RowWithId = { id: string } | { ID: string };

const idOf = (row: RowWithId) => ("ID" in row ? row.ID : row.id);

export function createDefaultBulkActions<T extends RowWithId>(handlers: {
  onDelete?: (ids: string[]) => void | Promise<void>;
  onRun?: (ids: string[]) => void | Promise<void>;
  onPause?: (ids: string[]) => void | Promise<void>;
  /** Translated labels. `useDefaultBulkActions` fills them from `CuiProvider`. */
  labels?: { delete?: string; run?: string; pause?: string };
}): AdvancedTableBulkAction<T>[] {
  const actions: AdvancedTableBulkAction<T>[] = [];

  if (handlers.onDelete) {
    actions.push({
      id: "delete",
      label: handlers.labels?.delete ?? "Delete",
      icon: <TrashIcon className="h-4 w-4" />,
      variant: "danger",
      onClick: (rows) => handlers.onDelete!(rows.map(idOf)),
    });
  }
  if (handlers.onRun) {
    actions.push({
      id: "run",
      label: handlers.labels?.run ?? "Run",
      icon: (
        <PlayIcon className="h-4 w-4 text-success-600 dark:text-success-400" />
      ),
      onClick: (rows) => handlers.onRun!(rows.map(idOf)),
    });
  }
  if (handlers.onPause) {
    actions.push({
      id: "pause",
      label: handlers.labels?.pause ?? "Pause",
      icon: (
        <PauseIcon className="h-4 w-4 text-warning-500 dark:text-warning-400" />
      ),
      onClick: (rows) => handlers.onPause!(rows.map(idOf)),
    });
  }

  return actions;
}

/** `createDefaultBulkActions` with labels in the language of `CuiProvider`. */
export function useDefaultBulkActions<T extends RowWithId>(
  handlers: Parameters<typeof createDefaultBulkActions<T>>[0],
): AdvancedTableBulkAction<T>[] {
  const t = useTranslations("common");
  return createDefaultBulkActions<T>({
    ...handlers,
    labels: { delete: t("delete"), run: t("run"), pause: t("pause"), ...handlers.labels },
  });
}

export function useRowSelection<T>(
  rows: T[],
  getRowId: (row: T, index: number) => string,
  isSelectable: (row: T) => boolean = everyRowSelectable,
) {
  const [selected, setSelected] = useState<Set<string>>(() => new Set());

  const rowIds = useMemo(
    () =>
      rows.flatMap((row, index) =>
        isSelectable(row) ? [getRowId(row, index)] : [],
      ),
    [rows, getRowId, isSelectable],
  );

  useEffect(() => {
    setSelected((prev) => {
      const valid = new Set(rowIds);
      const next = new Set([...prev].filter((id) => valid.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [rowIds]);

  const selectedRows = useMemo(
    () =>
      rows.filter(
        (row, index) =>
          isSelectable(row) && selected.has(getRowId(row, index)),
      ),
    [rows, selected, getRowId, isSelectable],
  );

  const allSelected =
    rowIds.length > 0 && rowIds.every((id) => selected.has(id));
  const someSelected = selected.size > 0 && !allSelected;

  const toggleRow = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    setSelected((prev) => {
      if (rowIds.length === 0) return prev;
      const allCurrent = rowIds.every((id) => prev.has(id));
      return allCurrent ? new Set() : new Set(rowIds);
    });
  }, [rowIds]);

  const selectMatching = useCallback(
    (match: (row: T) => boolean) => {
      setSelected(
        new Set(
          rows
            .map((row, index) => ({ row, index }))
            .filter(({ row }) => isSelectable(row) && match(row))
            .map(({ row, index }) => getRowId(row, index)),
        ),
      );
    },
    [rows, getRowId, isSelectable],
  );

  const clear = useCallback(() => setSelected(new Set()), []);

  return {
    selected,
    selectedRows,
    allSelected,
    someSelected,
    toggleRow,
    toggleAll,
    selectMatching,
    clear,
  };
}

export type SelectHeaderProps<T> = {
  allSelected: boolean;
  someSelected: boolean;
  onToggleAll: () => void;
  onSelectAll: () => void;
  onClear: () => void;
  groups?: AdvancedTableSelectionGroup<T>[];
  onSelectGroup: (match: (row: T) => boolean) => void;
  variant?: AdvancedTableSelectVariant;
};

function selectControlVariantClasses(
  variant: AdvancedTableSelectVariant,
  open: boolean,
) {
  switch (variant) {
    case "default":
      return cn(
        "border hover:border-border-strong hover:bg-surface-hover dark:hover:border-ink-600",
        open
          ? "border-border-strong bg-surface-hover dark:border-ink-600"
          : "border-border/80 bg-surface dark:border-border-strong",
      );
    case "outline":
      return cn(
        "border hover:border-border-strong hover:bg-background dark:hover:border-ink-600 dark:hover:bg-surface/40",
        open
          ? "border-border-strong bg-background dark:border-ink-600 dark:bg-surface/40"
          : "border-border bg-transparent dark:border-border-strong",
      );
    case "ghost":
      return cn(
        "hover:bg-surface-hover",
        open && "bg-surface-hover",
      );
  }
}

export function AdvancedTableSelectHeader<T>({
  allSelected,
  someSelected,
  onToggleAll,
  onSelectAll,
  onClear,
  groups,
  onSelectGroup,
  variant = "ghost",
}: SelectHeaderProps<T>) {
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const anchorRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updateMenuPosition = useCallback(() => {
    if (!anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    setMenuPosition({ top: rect.bottom + 4, left: rect.left });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updateMenuPosition();
    window.addEventListener("scroll", updateMenuPosition, true);
    window.addEventListener("resize", updateMenuPosition);
    return () => {
      window.removeEventListener("scroll", updateMenuPosition, true);
      window.removeEventListener("resize", updateMenuPosition);
    };
  }, [open, updateMenuPosition]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (anchorRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const closeAnd = useCallback((action: () => void) => {
    action();
    setOpen(false);
  }, []);

  const menu =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={menuRef}
            style={{ top: menuPosition.top, left: menuPosition.left }}
            className="fixed z-[200] min-w-44 rounded-xl bg-surface py-1 font-normal shadow-popover"
          >
            <DropdownItem
              type="button"
              className="font-normal"
              onClick={() => closeAnd(onSelectAll)}
            >
              {t("all")}
            </DropdownItem>
            <DropdownItem
              type="button"
              className="font-normal"
              onClick={() => closeAnd(onClear)}
            >
              {t("none")}
            </DropdownItem>
            {groups?.map((group) => (
              <DropdownItem
                key={group.id}
                type="button"
                className="font-normal"
                onClick={() => closeAnd(() => onSelectGroup(group.match))}
              >
                {group.label}
              </DropdownItem>
            ))}
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <div ref={anchorRef} className="relative inline-flex">
        <div
          className={cn(
            "group inline-flex items-stretch overflow-hidden rounded-md transition-colors",
            selectControlVariantClasses(variant, open),
          )}
        >
          <label className={selectionCheckboxWrapperClassName}>
            <input
              type="checkbox"
              checked={allSelected}
              ref={(el) => {
                if (el) el.indeterminate = someSelected;
              }}
              onChange={onToggleAll}
              onClick={(event) => event.stopPropagation()}
              className={selectionCheckboxClassName}
              aria-label={t("selectAllRows")}
            />
          </label>

          <button
            type="button"
            aria-label={t("selectionOptions")}
            aria-expanded={open}
            onClick={() => {
              setOpen((value) => !value);
              if (!open) updateMenuPosition();
            }}
            className={cn(
              "inline-flex items-center justify-center px-1 py-1.5 transition-colors",
              "text-muted group-hover:text-ink-700 dark:group-hover:text-border-strong",
            )}
          >
            <ChevronDownFilledIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {menu}
    </>
  );
}

export type BulkActionBarProps<T> = {
  count: number;
  actions: AdvancedTableBulkAction<T>[];
  rows: T[];
  onClear: () => void;
  busy?: boolean;
};

export function AdvancedTableBulkActionBar<T>({
  count,
  actions,
  rows,
  onClear,
  busy,
}: BulkActionBarProps<T>) {
  const t = useTranslations("common");
  if (count === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-border/60 bg-info-50/80 pl-1.5 pr-4 py-2.5 dark:border-border-strong/60 dark:bg-info-950/30">
      <div className="flex items-center gap-2 text-sm font-normal text-ink-600 dark:text-ink-300">
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-surface/80 dark:hover:bg-surface-hover"
          aria-label={t("clearSelection")}
        >
          <CloseIcon className="h-4 w-4" />
        </button>
        <span>{t("selectedCount", { count })}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {actions
          .filter((action) => action.isAvailable?.(rows) ?? true)
          .map((action) => (
          <Button
            key={action.id}
            type="button"
            size="sm"
            variant={action.variant ?? "secondary"}
            disabled={busy}
            startIcon={action.icon}
            onClick={() => void action.onClick(rows)}
          >
            {action.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function AdvancedTableSelectCell({
  checked,
  onToggle,
}: {
  checked: boolean;
  onToggle: () => void;
}) {
  const t = useTranslations("common");
  return (
    <label className={selectionCheckboxWrapperClassName}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        onClick={(event) => event.stopPropagation()}
        className={selectionCheckboxClassName}
        aria-label={t("selectRow")}
      />
    </label>
  );
}

export const selectionCheckboxClassName =
  "h-4 w-4 rounded-sm border-border-strong text-foreground focus:ring-muted dark:border-ink-600 dark:bg-surface-hover";

export const selectionCheckboxWrapperClassName =
  "flex cursor-pointer items-center pl-1.5 pr-0.5 py-1.5";

export function selectionColumnClassName(density: AdvancedTableDensity = "md") {
  return resolveAdvancedTableDensity(density).selectionColumn;
}
