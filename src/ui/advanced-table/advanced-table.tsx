"use client";

import { Button } from "../button";
import { FieldChromeContext } from "../field-chrome-context";
import { Spinner } from "../spinner";
import { cn } from "../../lib/cn";
import { chromeBorderClass, type ChromeBorder } from "../../lib/chrome-border";
import type { CSSProperties, MouseEvent as ReactMouseEvent, ReactNode } from "react";
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "../../core/i18n";
import { ChevronDownIcon, TriangleRightFilledIcon } from "../icons";
import {
  AdvancedTableBulkActionBar,
  AdvancedTableSelectCell,
  AdvancedTableSelectHeader,
  useRowSelection,
  type AdvancedTableSelectionConfig,
} from "./advanced-table-bulk";
import {
  resolveAdvancedTableDensity,
  type AdvancedTableDensity,
} from "./advanced-table-density";
import {
  bodyRowHoverBgClassName,
  columnDividerAfterClassName,
  columnDividerBeforeClassName,
  resolveColumnChrome,
  resolveHeaderSegments,
  stickyBodyBgClassName,
  stickyBodySelectedBgClassName,
  stickyHeaderBgClassName,
  stickyLeftEdgeLineClassName,
  stickyLeftEdgeShadowClassName,
  stickyRightEdgeLineClassName,
  stickyRightEdgeShadowClassName,
  stickySummaryBgClassName,
  type AdvancedTableColumnGroup,
  type AdvancedTableDivider,
  type ColumnSticky,
} from "./advanced-table-layout";
import { TableRefreshButton } from "./table-refresh-button";
import {
  resolveNextSortState,
  SortableHeader,
  type AdvancedTableSortingConfig,
} from "./advanced-table-sort";

type TableRow = {
  /** Used as the row key when `rowKey` is not set. */
  id?: string;
  /** Same as `id`, for APIs that spell it `ID`. */
  ID?: unknown;
};

export type AdvancedTableAction<T extends TableRow> = {
  id: string;
  label: string;
  onClick: (row: T) => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  className?: string;
  icon?: ReactNode;
  showLabel?: boolean;
  ariaLabel?: string;
};

export type AdvancedTableColumn<T extends TableRow> = {
  id: string;
  header: string;
  accessor?: keyof T;
  render?: (row: T) => ReactNode;
  actions?: AdvancedTableAction<T>[];
  align?: "left" | "center" | "right";
  headerClassName?: string;
  cellClassName?: string;
  /** Enables server-side sort UI when `sorting` prop is passed to AdvancedTable. */
  sortable?: boolean;
  /**
   * Ellipsis overflow for text cells (`max-w-xs truncate` on `<td>`).
   * For compound cells (flex + controls), also put `min-w-0 truncate` on the text node.
   */
  truncate?: boolean;
  /**
   * Freeze column on horizontal scroll. Prefer leading `left` / trailing `right` pins.
   * The freeze edge always gets a 1px rule (right of the last left pin, left of
   * the first right pin) painted on the sticky cell so it stays with the column.
   */
  sticky?: ColumnSticky;
  /** Vertical rule on this leaf column edge (section separators). Freeze-edge rules come from `sticky`. */
  divider?: AdvancedTableDivider;
};

export type { AdvancedTableColumnGroup, AdvancedTableDivider };

export type AdvancedTableProps<T extends TableRow> = {
  /** Rows of the current page. Sorting, filtering and paging happen on the server. */
  rows: T[];
  columns: AdvancedTableColumn<T>[];
  className?: string;
  onRowClick?: (row: T) => void;
  emptyState?: string;
  /** Progress bar under the header. Existing rows stay; a spinner shows only without rows. */
  loading?: boolean;
  loadingMessage?: string;
  rowKey?: (row: T, index: number) => string;
  /** Checkboxes and bulk actions. */
  selection?: AdvancedTableSelectionConfig<T>;
  /** Row and header cell padding. `lg` = original spacing; default is `md`. */
  density?: AdvancedTableDensity;
  /** Server-side sorting — only sortable columns become interactive. */
  sorting?: AdvancedTableSortingConfig;
  /**
   * Custom toolbar actions shown in a bar above the table header.
   * Hidden automatically when bulk selection bar is visible.
   * While `loading`, these controls are inert. The refresh button stays outside that block.
   */
  toolbarActions?: ReactNode;
  /**
   * Renders TableRefreshButton first in the toolbar.
   * A returned promise keeps the spinner up and the other toolbar controls inert until it settles.
   * `loading` does the same for the initial fetch.
   */
  onRefresh?: () => void | Promise<unknown>;
  /**
   * Trailing toolbar control, pinned to the right (`ml-auto`).
   * Stays outside the inert filter block while `loading`.
   */
  toolbarEnd?: ReactNode;
  /**
   * Replaces the `<table>` while keeping the toolbar, e.g. with a heatmap of the same data.
   */
  body?: ReactNode;
  /**
   * Optional totals/summary row, always rendered as the first body row,
   * reusing the same `columns` (render/accessor) — excluded from sorting,
   * pagination, selection and row click.
   */
  summaryRow?: T;
  summaryRowClassName?: string;
  /**
   * When set, a leading chevron column is added and row click toggles an
   * extra full-width row. Do not also pass `onRowClick`.
   */
  renderExpanded?: (row: T) => ReactNode;
  /**
   * Tree rows. Children render under the parent while it is expanded; the
   * disclosure triangle sits in the first display column. Child keys are
   * `parentKey/childKey`. Selection covers top-level `rows` only.
   * Takes precedence over `renderExpanded`.
   */
  getSubRows?: (row: T) => T[] | undefined;
  /**
   * Triangle before children exist. A row is expandable when this is true or
   * `getSubRows` already returned children. Lazy drill-down uses it so
   * the first expand can fetch.
   */
  isRowExpandable?: (row: T) => boolean;
  /** Fired when a tree row opens or closes. `id` is the `parent/child` path. */
  onExpandedChange?: (id: string, expanded: boolean) => void;
  /**
   * Display column that holds the tree triangle. Defaults to the first column.
   * Set it when the first column is a control.
   */
  treeColumnId?: string;
  /** Row keys (tree: `parent/child` paths) open on first render. */
  defaultExpandedIds?: string[];
  expandedIds?: ReadonlySet<string>;
  /**
   * Optional spanning header groups over contiguous leaf columns.
   * When set, thead becomes two rows (ungrouped columns use rowSpan=2).
   */
  columnGroups?: AdvancedTableColumnGroup[];
  border?: ChromeBorder;
  /**
   * Extra class on each body `<tr>`. Summary, empty, and loading rows are skipped.
   */
  rowClassName?: (row: T) => string | undefined;
  /**
   * Extra style on each body `<tr>` (CSS variables). Summary, empty, and loading rows are skipped.
   */
  rowStyle?: (row: T) => CSSProperties | undefined;
  /**
   * Keep the header under the page header while the content column scrolls.
   * Horizontal column stickiness is unchanged. Off inside modals, pickers, and form fields.
   */
  stickyHeader?: boolean;
  /**
   * Pixels from the top of the content scrollport. Defaults to the page header height.
   */
  stickyHeaderOffset?: number;
  /**
   * Below the `lg` breakpoint, left/right column pins scroll with the table.
   * The sticky header row stays. For wide tables on phones.
   */
  unpinColumnsBelowLg?: boolean;
};

type VisibleRow<T> = {
  row: T;
  id: string;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
  index: number;
  topLevel: boolean;
};

function entryId<T>(entry: VisibleRow<T>): string {
  return entry.id;
}

type TreeCellState = {
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
  onToggle: () => void;
};

const TREE_INDENT_REM = 1.25;

function resolveAlignment(align?: AdvancedTableColumn<TableRow>["align"]) {
  switch (align) {
    case "center":
      return "text-center";
    case "right":
      return "text-right";
    default:
      return "text-left";
  }
}

const tableFrameClassName =
  "overflow-hidden rounded-lg bg-white dark:bg-slate-900";

const tableRowDividerClassName =
  "border-t border-slate-200/50 dark:border-slate-800/70";

function dividerClassNames(before: boolean, after: boolean) {
  return cn(before && columnDividerBeforeClassName, after && columnDividerAfterClassName);
}

function stickyStyle(
  sticky: ColumnSticky | undefined,
  leftOffsets: Record<string, number>,
  rightOffsets: Record<string, number>,
  columnId: string,
): CSSProperties | undefined {
  if (sticky === "left") {
    return { left: leftOffsets[columnId] ?? 0 };
  }
  if (sticky === "right") {
    return { right: rightOffsets[columnId] ?? 0 };
  }
  return undefined;
}

/** Nearest ancestor that can scroll vertically. Skips the table's own horizontal scroller. */
function findVerticalScrollParent(el: HTMLElement): HTMLElement | null {
  let node = el.parentElement;
  while (node && node !== document.documentElement) {
    const overflowY = getComputedStyle(node).overflowY;
    if (overflowY === "auto" || overflowY === "scroll") return node;
    node = node.parentElement;
  }
  return null;
}

/** Same shift on every header cell. Transform stays off `thead` so column `sticky` keeps working. */
function applyHeaderShift(head: HTMLTableSectionElement, shift: number) {
  const y = shift > 0.5 ? shift : 0;
  if (y) head.dataset.stuck = "";
  else delete head.dataset.stuck;
  const transform = y ? `translateY(${y}px)` : "";
  head.querySelectorAll("th").forEach((cell) => {
    const th = cell as HTMLElement;
    if (th.style.transform !== transform) th.style.transform = transform;
  });
}

/**
 * Row-toggle clicks ignore links, buttons and form controls in the row, and
 * clicks that bubble through React portals (row menus) from outside the row.
 */
function isNestedControlClick(event: ReactMouseEvent<HTMLElement>): boolean {
  const target = event.target as Element | null;
  if (!target || !event.currentTarget.contains(target)) return true;
  const control = target.closest(
    'a, button, input, select, textarea, label, [role="button"], [role="menuitem"]',
  );
  return !!control && control !== event.currentTarget && event.currentTarget.contains(control);
}

export function AdvancedTable<T extends TableRow>({
  rows,
  columns,
  className,
  onRowClick,
  emptyState: emptyStateProp,
  loading = false,
  loadingMessage: loadingMessageProp,
  rowKey,
  selection,
  density = "md",
  sorting,
  toolbarActions,
  onRefresh,
  toolbarEnd,
  body,
  summaryRow,
  summaryRowClassName,
  columnGroups,
  renderExpanded,
  getSubRows,
  isRowExpandable,
  onExpandedChange,
  treeColumnId,
  defaultExpandedIds,
  expandedIds: controlledExpandedIds,
  border,
  rowClassName,
  rowStyle,
  stickyHeader = false,
  stickyHeaderOffset,
  unpinColumnsBelowLg = false,
}: AdvancedTableProps<T>) {
  const t = useTranslations("common");
  const emptyState = emptyStateProp ?? t("noData");
  const loadingMessage = loadingMessageProp ?? t("loading");
  const [bulkBusy, setBulkBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const refreshLock = useRef(false);
  const [internalExpandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(defaultExpandedIds ?? []),
  );
  const expandedIds: ReadonlySet<string> = controlledExpandedIds ?? internalExpandedIds;
  const isTree = !!getSubRows;

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && getSubRows && renderExpanded) {
      console.warn("AdvancedTable: renderExpanded is ignored when getSubRows is set.");
    }
  }, [getSubRows, renderExpanded]);
  const toolbarBusy = loading || refreshing;

  function handleRefresh() {
    if (!onRefresh || refreshLock.current) return;
    refreshLock.current = true;
    setRefreshing(true);
    Promise.resolve(onRefresh()).finally(() => {
      refreshLock.current = false;
      setRefreshing(false);
    });
  }
  const spacing = resolveAdvancedTableDensity(density);

  function toggleExpanded(id: string) {
    const opening = !expandedIds.has(id);
    if (controlledExpandedIds) {
      onExpandedChange?.(id, opening);
      return;
    }
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    onExpandedChange?.(id, opening);
  }

  const resolveRowKey = useMemo(
    () =>
      rowKey ??
      ((row: T, index: number) =>
        row.id ?? (row.ID != null ? String(row.ID) : String(index))),
    [rowKey],
  );

  const getRowId = useMemo(
    () => (row: T, index: number) => resolveRowKey(row, index),
    [resolveRowKey],
  );

  const visibleRows = useMemo(() => {
    const out: VisibleRow<T>[] = [];
    function walk(list: T[], depth: number, parentId: string | null) {
      list.forEach((row, index) => {
        const ownKey = resolveRowKey(row, index);
        const id = parentId == null ? ownKey : `${parentId}/${ownKey}`;
        const children = getSubRows?.(row) ?? [];
        const hasChildren = children.length > 0 || (isRowExpandable?.(row) ?? false);
        const expanded = hasChildren && expandedIds.has(id);
        out.push({ row, id, depth, hasChildren, expanded, index: out.length, topLevel: depth === 0 });
        if (expanded && children.length > 0) walk(children, depth + 1, id);
      });
    }
    if (getSubRows) {
      walk(rows, 0, null);
    } else {
      rows.forEach((row, index) => {
        out.push({
          row,
          id: getRowId(row, index),
          depth: 0,
          hasChildren: false,
          expanded: false,
          index,
          topLevel: true,
        });
      });
    }
    return out;
  }, [rows, getSubRows, isRowExpandable, expandedIds, resolveRowKey, getRowId]);

  // Selection works on visible entries so `selectNested` can check child rows
  // by their path id. Without it only top-level entries are candidates, which
  // keeps the old `rows` behaviour (a top-level entry id is its row key).
  const selectNested = !!selection?.selectNested && !!getSubRows;
  const selectionEntries = useMemo(
    () => (selectNested ? visibleRows : visibleRows.filter((entry) => entry.topLevel)),
    [selectNested, visibleRows],
  );
  const isRowSelectable = selection?.isRowSelectable;
  const entrySelectable = useCallback(
    (entry: VisibleRow<T>) => isRowSelectable?.(entry.row) ?? true,
    [isRowSelectable],
  );
  const entrySelection = useRowSelection(selectionEntries, entryId, entrySelectable);
  const rowSelection = useMemo(
    () => ({
      ...entrySelection,
      selectedRows: entrySelection.selectedRows.map((entry) => entry.row),
      selectMatching: (match: (row: T) => boolean) =>
        entrySelection.selectMatching((entry) => match(entry.row)),
    }),
    [entrySelection],
  );

  const hasBody = body != null;
  const selectable = !!selection?.bulkActions?.length;
  const expandable = !!renderExpanded && !isTree;
  const extraLeadingColumns = (selectable ? 1 : 0) + (expandable ? 1 : 0);

  const displayColumns = useMemo(() => {
    const idColumnIndex = columns.findIndex((column) => column.id === "id");
    return idColumnIndex > 0
      ? [
          columns[idColumnIndex],
          ...columns.slice(0, idColumnIndex),
          ...columns.slice(idColumnIndex + 1),
        ]
      : columns;
  }, [columns]);

  const colSpan = displayColumns.length + extraLeadingColumns;
  const treeColumnIndex = (() => {
    if (!treeColumnId) return 0;
    const index = displayColumns.findIndex((column) => column.id === treeColumnId);
    return index >= 0 ? index : 0;
  })();

  const headerSegments = useMemo(
    () => resolveHeaderSegments(displayColumns, columnGroups),
    [displayColumns, columnGroups],
  );
  const hasColumnGroups = headerSegments.some((segment) => segment.type === "group");
  const resolvedGroups = useMemo(
    () =>
      headerSegments
        .filter(
          (segment): segment is Extract<typeof segment, { type: "group" }> =>
            segment.type === "group",
        )
        .map((segment) => segment.group),
    [headerSegments],
  );
  const columnChrome = useMemo(
    () => resolveColumnChrome(displayColumns, resolvedGroups),
    [displayColumns, resolvedGroups],
  );

  const hasStickyLeftColumn = displayColumns.some(
    (column) => column.sticky === "left",
  );
  /** Pin the selection column when a left-sticky data column is present. */
  const pinSelection = selectable && hasStickyLeftColumn;
  const hasAnySticky = displayColumns.some((column) => column.sticky);

  const selectionThRef = useRef<HTMLTableCellElement | null>(null);
  const headerCellRefs = useRef<Map<string, HTMLTableCellElement>>(new Map());
  const theadRef = useRef<HTMLTableSectionElement | null>(null);
  const tableWrapRef = useRef<HTMLDivElement | null>(null);
  const headerShiftRef = useRef(0);
  const [leftOffsets, setLeftOffsets] = useState<Record<string, number>>({});
  const [rightOffsets, setRightOffsets] = useState<Record<string, number>>({});
  const [selectionLeft] = useState(0);
  const [progressTop, setProgressTop] = useState(0);

  useLayoutEffect(() => {
    if (!hasAnySticky && !selectable) {
      setLeftOffsets({});
      setRightOffsets({});
      return;
    }

    let left = 0;
    if (pinSelection) {
      left = selectionThRef.current?.offsetWidth ?? 0;
    }

    const nextLeft: Record<string, number> = {};
    for (const column of displayColumns) {
      if (column.sticky !== "left") continue;
      nextLeft[column.id] = left;
      const el = headerCellRefs.current.get(column.id) ?? null;
      left += el?.offsetWidth ?? 0;
    }

    let right = 0;
    const nextRight: Record<string, number> = {};
    for (let i = displayColumns.length - 1; i >= 0; i -= 1) {
      const column = displayColumns[i]!;
      if (column.sticky !== "right") continue;
      nextRight[column.id] = right;
      const el = headerCellRefs.current.get(column.id) ?? null;
      right += el?.offsetWidth ?? 0;
    }

    setLeftOffsets(nextLeft);
    setRightOffsets(nextRight);
  }, [
    displayColumns,
    pinSelection,
    hasAnySticky,
    hasColumnGroups,
    density,
    selectable,
    rows,
    summaryRow,
    columnGroups,
  ]);

  useLayoutEffect(() => {
    const head = theadRef.current;
    if (!head) return;
    const update = () => setProgressTop(head.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(head);
    return () => observer.disconnect();
  }, [hasColumnGroups, displayColumns.length, density, selectable, expandable]);

  useLayoutEffect(() => {
    const head = theadRef.current;
    if (!stickyHeader || !head) {
      headerShiftRef.current = 0;
      if (head) applyHeaderShift(head, 0);
      return;
    }
    const wrap = tableWrapRef.current;
    if (!wrap) return;

    const scroller = findVerticalScrollParent(wrap);
    const pageHeader =
      stickyHeaderOffset == null
        ? (scroller?.querySelector("header.sticky") ?? null)
        : null;

    const update = () => {
      const currentHead = theadRef.current;
      if (!currentHead) return;
      const scrollerTop = scroller?.getBoundingClientRect().top ?? 0;
      const offset = stickyHeaderOffset ?? pageHeader?.getBoundingClientRect().height ?? 0;
      const wrapRect = wrap.getBoundingClientRect();
      const max = Math.max(0, wrapRect.height - currentHead.offsetHeight);
      const delta = scrollerTop + offset - wrapRect.top;
      const next = Math.min(Math.max(delta, 0), max);
      headerShiftRef.current = next;
      applyHeaderShift(currentHead, next);
    };

    update();
    scroller?.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(wrap);
    if (pageHeader) observer.observe(pageHeader);
    observer.observe(head);
    return () => {
      scroller?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
      applyHeaderShift(head, 0);
    };
  }, [stickyHeader, stickyHeaderOffset, hasColumnGroups, displayColumns.length, density, hasBody]);

  useLayoutEffect(() => {
    const head = theadRef.current;
    if (!head) return;
    applyHeaderShift(head, stickyHeader ? headerShiftRef.current : 0);
  });

  const bulkActions =
    selection?.bulkActions?.map((action) => ({
      ...action,
      onClick: async (selectedRows: T[]) => {
        setBulkBusy(true);
        try {
          await action.onClick(selectedRows);
          rowSelection.clear();
        } catch {
          // A rejected action keeps the checks; the caller reports the error.
        } finally {
          setBulkBusy(false);
        }
      },
    })) ?? [];

  const showBulkBar = selectable && rowSelection.selected.size > 0;

  const showToolbar = !showBulkBar && (!!toolbarActions || !!onRefresh || !!toolbarEnd);

  const columnById = useMemo(
    () => new Map(displayColumns.map((column) => [column.id, column])),
    [displayColumns],
  );

  function setHeaderRef(columnId: string, el: HTMLTableCellElement | null) {
    if (el) {
      headerCellRefs.current.set(columnId, el);
    } else {
      headerCellRefs.current.delete(columnId);
    }
  }

  function renderLeafHeader(column: AdvancedTableColumn<T>, opts?: { rowSpan?: number }) {
    const chrome = columnChrome.get(column.id);
    const sticky = chrome?.sticky;
    return (
      <th
        key={column.id}
        ref={(el) => setHeaderRef(column.id, el)}
        rowSpan={opts?.rowSpan}
        className={cn(
          spacing.headerCell,
          resolveAlignment(column.align),
          column.headerClassName,
          dividerClassNames(!!chrome?.dividerBefore, !!chrome?.dividerAfter),
          sticky && "sticky z-20",
          sticky && stickyHeaderBgClassName,
          chrome?.stickyEdge && sticky === "left" && stickyLeftEdgeLineClassName,
          chrome?.stickyEdge && sticky === "right" && stickyRightEdgeLineClassName,
          chrome?.stickyEdge && sticky === "left" && stickyLeftEdgeShadowClassName,
          chrome?.stickyEdge && sticky === "right" && stickyRightEdgeShadowClassName,
        )}
        style={stickyStyle(sticky, leftOffsets, rightOffsets, column.id)}
      >
        {column.sortable && sorting ? (
          <SortableHeader
            label={column.header}
            align={column.align}
            active={sorting.sort.columnId === column.id}
            direction={sorting.sort.direction}
            onClick={() =>
              sorting.onSortChange(resolveNextSortState(sorting.sort, column.id))
            }
          />
        ) : (
          column.header
        )}
      </th>
    );
  }

  function renderCellContent(row: T, column: AdvancedTableColumn<T>) {
    if (column.actions) {
      return (
        <div
          className={cn(
            "flex items-center gap-2",
            column.align === "right" && "justify-end",
            column.align === "center" && "justify-center",
          )}
        >
          {column.actions.map((action) => (
            <Button
              key={action.id}
              variant={action.variant ?? "ghost"}
              size="sm"
              type="button"
              className={cn(
                action.icon && action.showLabel === false ? "w-8 px-0" : undefined,
                action.className,
              )}
              onClick={(event) => {
                event.stopPropagation();
                action.onClick(row);
              }}
              aria-label={
                action.ariaLabel ??
                (action.showLabel === false ? action.label : undefined)
              }
            >
              {action.icon}
              {action.showLabel === false ? null : action.label}
            </Button>
          ))}
        </div>
      );
    }
    if (column.render) return column.render(row);
    if (column.accessor) return String(row[column.accessor] ?? "");
    return null;
  }

  function renderDataCell(
    row: T,
    column: AdvancedTableColumn<T>,
    index: number,
    opts: {
      selected?: boolean;
      summary?: boolean;
      truncate?: boolean;
      tree?: TreeCellState;
    },
  ) {
    const chrome = columnChrome.get(column.id);
    const sticky = chrome?.sticky;
    const rawContent = opts.summary
      ? column.render
        ? column.render(row)
        : column.accessor
          ? String(row[column.accessor] ?? "")
          : null
      : renderCellContent(row, column);
    const tree = opts.tree;
    const cellContent = tree ? (
      <div
        className="flex min-w-0 items-center gap-1"
        style={{ paddingLeft: `${tree.depth * TREE_INDENT_REM}rem` }}
      >
        {tree.hasChildren ? (
          <button
            type="button"
            className="-my-1 flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-500/15 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:focus-visible:ring-accent"
            aria-expanded={tree.expanded}
            aria-label={tree.expanded ? t("collapseRow") : t("expandRow")}
            onClick={(event) => {
              event.stopPropagation();
              tree.onToggle();
            }}
          >
            <TriangleRightFilledIcon
              className={cn("h-3.5 w-3.5 transition-transform", tree.expanded && "rotate-90")}
            />
          </button>
        ) : (
          <span className="-my-1 h-6 w-6 shrink-0" aria-hidden="true" />
        )}
        <div className="min-w-0 flex-1">{rawContent}</div>
      </div>
    ) : (
      rawContent
    );

    return (
      <td
        key={opts.summary ? `summary-${column.id}` : `${column.id}-${index}`}
        className={cn(
          spacing.bodyCell,
          resolveAlignment(column.align),
          opts.truncate && column.truncate && "max-w-xs truncate",
          column.cellClassName,
          dividerClassNames(!!chrome?.dividerBefore, !!chrome?.dividerAfter),
          sticky && "sticky z-10",
          opts.summary
            ? sticky && stickySummaryBgClassName
            : opts.selected
              ? stickyBodySelectedBgClassName
              : cn(bodyRowHoverBgClassName, sticky && stickyBodyBgClassName),
          chrome?.stickyEdge && sticky === "left" && stickyLeftEdgeLineClassName,
          chrome?.stickyEdge && sticky === "right" && stickyRightEdgeLineClassName,
          chrome?.stickyEdge && sticky === "left" && stickyLeftEdgeShadowClassName,
          chrome?.stickyEdge && sticky === "right" && stickyRightEdgeShadowClassName,
        )}
        style={stickyStyle(sticky, leftOffsets, rightOffsets, column.id)}
        title={
          opts.truncate && column.truncate && typeof cellContent === "string"
            ? cellContent
            : undefined
        }
      >
        {cellContent}
      </td>
    );
  }

  const selectionStickyClassName = cn(
    pinSelection && "sticky left-0 z-30",
    pinSelection && stickyHeaderBgClassName,
  );

  const selectionBodyStickyClassName = (selected: boolean, summary: boolean) =>
    cn(
      !summary &&
        (selected ? stickyBodySelectedBgClassName : bodyRowHoverBgClassName),
      pinSelection && "sticky left-0 z-20",
      pinSelection &&
        (summary
          ? stickySummaryBgClassName
          : selected
            ? stickyBodySelectedBgClassName
            : stickyBodyBgClassName),
    );

  return (
    <div
      className={cn(
        tableFrameClassName,
        chromeBorderClass(border),
        unpinColumnsBelowLg && "unpin-columns-below-lg",
        className,
      )}
    >
      {showBulkBar && (
        <AdvancedTableBulkActionBar
          count={rowSelection.selected.size}
          actions={bulkActions}
          rows={rowSelection.selectedRows}
          onClear={rowSelection.clear}
          busy={bulkBusy}
        />
      )}
      {showToolbar && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200/60 pl-1.5 pr-4 py-1.5 dark:border-slate-700/60">
          {onRefresh ? (
            <TableRefreshButton onRefresh={handleRefresh} loading={toolbarBusy} />
          ) : null}
          {toolbarActions ? (
            <FieldChromeContext.Provider value={true}>
              <div
                className="flex min-w-0 flex-wrap items-center gap-2"
                inert={toolbarBusy ? true : undefined}
              >
                {toolbarActions}
              </div>
            </FieldChromeContext.Provider>
          ) : null}
          {toolbarEnd ? <div className="ml-auto flex shrink-0 items-center">{toolbarEnd}</div> : null}
        </div>
      )}

      {body != null ? (
        <div className="relative">
          <div
            className={cn(
              "pointer-events-none absolute inset-x-0 top-0 z-30 h-[2px] overflow-hidden transition-opacity duration-300",
              toolbarBusy ? "opacity-100" : "opacity-0",
            )}
            aria-hidden={!toolbarBusy}
          >
            <div
              className="absolute inset-y-0 w-1/2 bg-blue-500 dark:bg-blue-400"
              style={{
                animation: toolbarBusy ? "table-indeterminate 1.5s linear infinite" : "none",
              }}
            />
          </div>
          {body}
        </div>
      ) : (
      <div ref={tableWrapRef} className="relative overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead
            ref={theadRef}
            className="bg-slate-100 text-xs font-light uppercase tracking-[0.14em] text-slate-500 dark:bg-slate-800 dark:text-slate-400 [&_th]:font-light"
          >
            <tr
              className={cn(
                !showBulkBar &&
                  !showToolbar &&
                  !hasColumnGroups &&
                  "[&>th:first-child]:rounded-tl-lg [&>th:last-child]:rounded-tr-lg",
                !showBulkBar &&
                  !showToolbar &&
                  hasColumnGroups &&
                  "[&>th:first-child]:rounded-tl-lg [&>th:last-child]:rounded-tr-lg",
              )}
            >
              {selectable && (
                <th
                  ref={selectionThRef}
                  rowSpan={hasColumnGroups ? 2 : undefined}
                  className={cn(
                    spacing.selectionHeaderCell,
                    spacing.selectionColumn,
                    selectionStickyClassName,
                  )}
                  style={pinSelection ? { left: selectionLeft } : undefined}
                >
                  <AdvancedTableSelectHeader
                    allSelected={rowSelection.allSelected}
                    someSelected={rowSelection.someSelected}
                    onToggleAll={rowSelection.toggleAll}
                    onSelectAll={() => rowSelection.selectMatching(() => true)}
                    onClear={rowSelection.clear}
                    groups={selection?.groups}
                    onSelectGroup={rowSelection.selectMatching}
                    variant={selection?.selectVariant ?? "ghost"}
                  />
                </th>
              )}
              {expandable && (
                <th
                  rowSpan={hasColumnGroups ? 2 : undefined}
                  className={cn(spacing.selectionHeaderCell, "w-8 px-1")}
                />
              )}
              {hasColumnGroups
                ? headerSegments.map((segment) => {
                    if (segment.type === "ungrouped") {
                      const column = columnById.get(segment.columnId);
                      if (!column) return null;
                      return renderLeafHeader(column, { rowSpan: 2 });
                    }
                    const group = segment.group;
                    const firstId = segment.columnIds[0]!;
                    const lastId = segment.columnIds[segment.columnIds.length - 1]!;
                    const firstChrome = columnChrome.get(firstId);
                    const lastChrome = columnChrome.get(lastId);
                    return (
                      <th
                        key={`group-${group.id}`}
                        colSpan={segment.columnIds.length}
                        className={cn(
                          spacing.headerCell,
                          "text-center",
                          group.headerClassName,
                          dividerClassNames(
                            !!firstChrome?.dividerBefore,
                            !!lastChrome?.dividerAfter,
                          ),
                        )}
                      >
                        {group.header}
                      </th>
                    );
                  })
                : displayColumns.map((column) => renderLeafHeader(column))}
            </tr>
            {hasColumnGroups ? (
              <tr>
                {headerSegments.flatMap((segment) => {
                  if (segment.type === "ungrouped") return [];
                  return segment.columnIds.map((columnId) => {
                    const column = columnById.get(columnId);
                    if (!column) return null;
                    return renderLeafHeader(column);
                  });
                })}
              </tr>
            ) : null}
          </thead>
          <tbody>
            {summaryRow && (
              <tr
                className={cn(
                  "group border-b-2 border-slate-200 bg-slate-50/70 font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100",
                  summaryRowClassName,
                )}
              >
                {selectable && (
                  <td
                    className={cn(
                      spacing.selectionBodyCell,
                      spacing.selectionColumn,
                      selectionBodyStickyClassName(false, true),
                    )}
                    style={pinSelection ? { left: selectionLeft } : undefined}
                  />
                )}
                {expandable && (
                  <td className={cn(spacing.selectionBodyCell, "w-8 px-1")} />
                )}
                {displayColumns.map((column) =>
                  renderDataCell(summaryRow, column, -1, {
                    summary: true,
                    truncate: false,
                  }),
                )}
              </tr>
            )}
            {loading && rows.length === 0 ? (
              <tr>
                <td
                  className={cn(
                    spacing.loadingCell,
                    "text-center text-sm text-slate-500 dark:text-slate-400",
                  )}
                  colSpan={colSpan}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Spinner variant="brand" className="h-5 w-7" />
                    {loadingMessage}
                  </div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td
                  className={cn(
                    spacing.emptyCell,
                    "text-center text-sm text-slate-500 dark:text-slate-400",
                  )}
                  colSpan={colSpan}
                >
                  {emptyState}
                </td>
              </tr>
            ) : (
              visibleRows.map((entry) => {
                const { row, id, index } = entry;
                const isSelected = rowSelection.selected.has(id);
                const isExpanded = expandable && expandedIds.has(id);
                const rowClickable = expandable || !!onRowClick;

                return (
                  <Fragment key={id}>
                    <tr
                      className={cn(
                        "group",
                        tableRowDividerClassName,
                        "text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900/40",
                        rowClickable && "cursor-pointer",
                        isSelected && "bg-blue-50/50 dark:bg-blue-950/20",
                        rowClassName?.(row),
                      )}
                      style={rowStyle?.(row)}
                      onClick={
                        expandable
                          ? (event) => {
                              if (isNestedControlClick(event)) return;
                              toggleExpanded(id);
                            }
                          : onRowClick
                            ? () => onRowClick(row)
                            : undefined
                      }
                      aria-expanded={expandable ? isExpanded : undefined}
                    >
                      {selectable && (
                        <td
                          className={cn(
                            spacing.selectionBodyCell,
                            "align-middle",
                            spacing.selectionColumn,
                            selectionBodyStickyClassName(isSelected, false),
                          )}
                          style={pinSelection ? { left: selectionLeft } : undefined}
                          onClick={(event) => event.stopPropagation()}
                        >
                          {(entry.topLevel || selectNested) &&
                          (selection?.isRowSelectable?.(row) ?? true) ? (
                            <AdvancedTableSelectCell
                              checked={isSelected}
                              onToggle={() => rowSelection.toggleRow(id)}
                            />
                          ) : null}
                        </td>
                      )}
                      {expandable && (
                        <td
                          className={cn(
                            spacing.selectionBodyCell,
                            "w-8 px-1 align-middle",
                            isSelected
                              ? stickyBodySelectedBgClassName
                              : bodyRowHoverBgClassName,
                          )}
                        >
                          <ChevronDownIcon
                            className={cn(
                              "mx-auto h-4 w-4 text-slate-400 transition-transform",
                              isExpanded && "rotate-180",
                            )}
                          />
                        </td>
                      )}
                      {displayColumns.map((column, columnIndex) =>
                        renderDataCell(row, column, index, {
                          selected: isSelected,
                          truncate: true,
                          tree:
                            isTree && columnIndex === treeColumnIndex
                              ? {
                                  depth: entry.depth,
                                  hasChildren: entry.hasChildren,
                                  expanded: entry.expanded,
                                  onToggle: () => toggleExpanded(id),
                                }
                              : undefined,
                        }),
                      )}
                    </tr>
                    {isExpanded && renderExpanded && (
                      <tr className={tableRowDividerClassName}>
                        <td
                          colSpan={colSpan}
                          className={cn(
                            spacing.bodyCell,
                            "bg-slate-50 dark:bg-slate-950/40",
                          )}
                          onClick={(event) => event.stopPropagation()}
                        >
                          {renderExpanded(row)}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 z-30 h-[2px] overflow-hidden transition-opacity duration-300",
            toolbarBusy ? "opacity-100" : "opacity-0",
          )}
          style={{ top: Math.max(0, progressTop - 2) }}
          aria-hidden={!toolbarBusy}
        >
          <div
            className="absolute inset-y-0 w-1/2 bg-blue-500 dark:bg-blue-400"
            style={{
              animation: toolbarBusy
                ? "table-indeterminate 1.5s linear infinite"
                : "none",
            }}
          />
        </div>
      </div>
      )}
    </div>
  );
}
