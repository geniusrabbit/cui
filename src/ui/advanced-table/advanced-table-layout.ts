export type AdvancedTableDivider = "before" | "after" | "both";

export type AdvancedTableColumnGroup = {
  id: string;
  /** Label in the spanning header cell. Empty string = blank span. */
  header: string;
  /** Contiguous leaf column ids from `columns` (table order). */
  columnIds: string[];
  /** Vertical rule on the group edge; mirrored onto body cells of edge columns. */
  divider?: AdvancedTableDivider;
  headerClassName?: string;
};

export type ColumnSticky = "left" | "right";

type ColumnLike = {
  id: string;
  sticky?: ColumnSticky;
  divider?: AdvancedTableDivider;
};

export type HeaderSegment =
  | { type: "ungrouped"; columnId: string }
  | { type: "group"; group: AdvancedTableColumnGroup; columnIds: string[] };

export type ResolvedColumnChrome = {
  sticky?: ColumnSticky;
  /** Merged leaf + group edge dividers. */
  dividerBefore: boolean;
  dividerAfter: boolean;
  /** Last sticky-left / first sticky-right — freeze-edge line + shadow. */
  stickyEdge: boolean;
};

/**
 * Walk columns left→right and emit ungrouped leaves vs contiguous groups.
 * Invalid (non-contiguous / unknown id) groups are skipped with a dev warning.
 */
export function resolveHeaderSegments<T extends ColumnLike>(
  columns: T[],
  columnGroups: AdvancedTableColumnGroup[] | undefined,
): HeaderSegment[] {
  if (!columnGroups?.length) {
    return columns.map((column) => ({ type: "ungrouped", columnId: column.id }));
  }

  const columnIndex = new Map(columns.map((column, index) => [column.id, index]));
  const validGroups: AdvancedTableColumnGroup[] = [];

  for (const group of columnGroups) {
    if (group.columnIds.length === 0) continue;
    const indexes = group.columnIds.map((id) => columnIndex.get(id));
    if (indexes.some((index) => index === undefined)) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          `[AdvancedTable] columnGroup "${group.id}" references unknown column id(s); skipped.`,
        );
      }
      continue;
    }
    const sorted = [...(indexes as number[])].sort((a, b) => a - b);
    const contiguous = sorted.every((index, i) => i === 0 || index === sorted[i - 1]! + 1);
    if (!contiguous) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          `[AdvancedTable] columnGroup "${group.id}" columnIds must be contiguous; skipped.`,
        );
      }
      continue;
    }
    // Normalize to display order
    validGroups.push({
      ...group,
      columnIds: sorted.map((index) => columns[index]!.id),
    });
  }

  const groupByFirstId = new Map(
    validGroups.map((group) => [group.columnIds[0]!, group] as const),
  );
  const covered = new Set(validGroups.flatMap((group) => group.columnIds));

  const segments: HeaderSegment[] = [];
  let i = 0;
  while (i < columns.length) {
    const column = columns[i]!;
    const group = groupByFirstId.get(column.id);
    if (group) {
      segments.push({ type: "group", group, columnIds: group.columnIds });
      i += group.columnIds.length;
      continue;
    }
    if (covered.has(column.id)) {
      // Interior of a group that somehow wasn't consumed — skip
      i += 1;
      continue;
    }
    segments.push({ type: "ungrouped", columnId: column.id });
    i += 1;
  }

  return segments;
}

/** Merge leaf dividers with group-edge dividers for each column id. */
export function resolveColumnChrome<T extends ColumnLike>(
  columns: T[],
  columnGroups: AdvancedTableColumnGroup[] | undefined,
): Map<string, ResolvedColumnChrome> {
  const result = new Map<string, ResolvedColumnChrome>();
  const groupByColId = new Map<string, AdvancedTableColumnGroup>();

  for (const group of columnGroups ?? []) {
    for (const id of group.columnIds) {
      groupByColId.set(id, group);
    }
  }

  const leftStickyIds = columns.filter((c) => c.sticky === "left").map((c) => c.id);
  const rightStickyIds = columns.filter((c) => c.sticky === "right").map((c) => c.id);
  const lastLeftSticky = leftStickyIds[leftStickyIds.length - 1];
  const firstRightSticky = rightStickyIds[0];

  for (const column of columns) {
    const group = groupByColId.get(column.id);
    const isGroupFirst = group?.columnIds[0] === column.id;
    const isGroupLast = group?.columnIds[group.columnIds.length - 1] === column.id;

    const isLastLeftSticky =
      column.sticky === "left" && column.id === lastLeftSticky;
    const isFirstRightSticky =
      column.sticky === "right" && column.id === firstRightSticky;

    const dividerBefore =
      column.divider === "before" ||
      column.divider === "both" ||
      (isGroupFirst && (group?.divider === "before" || group?.divider === "both"));
    const dividerAfter =
      column.divider === "after" ||
      column.divider === "both" ||
      (isGroupLast && (group?.divider === "after" || group?.divider === "both"));

    result.set(column.id, {
      sticky: column.sticky,
      dividerBefore,
      dividerAfter,
      stickyEdge: isLastLeftSticky || isFirstRightSticky,
    });
  }

  return result;
}

export const columnDividerBeforeClassName =
  "border-l border-slate-300/80 dark:border-slate-600/80";
export const columnDividerAfterClassName =
  "border-r border-slate-300/80 dark:border-slate-600/80";

/**
 * Freeze-edge 1px rule painted on the sticky cell (`::after`).
 * CSS `border-*` on sticky cells disappears under `border-collapse`.
 */
export const stickyLeftEdgeLineClassName =
  "after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:z-[1] after:w-px after:bg-slate-300/80 dark:after:bg-slate-600/80";
export const stickyRightEdgeLineClassName =
  "after:pointer-events-none after:absolute after:inset-y-0 after:left-0 after:z-[1] after:w-px after:bg-slate-300/80 dark:after:bg-slate-600/80";

export const stickyLeftEdgeShadowClassName =
  "shadow-[2px_0_4px_-2px_rgba(15,23,42,0.12)] dark:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.45)]";
export const stickyRightEdgeShadowClassName =
  "shadow-[-2px_0_4px_-2px_rgba(15,23,42,0.12)] dark:shadow-[-2px_0_4px_-2px_rgba(0,0,0,0.45)]";

/** Sticky cells must use fully opaque backgrounds — alpha lets scrolled cells show through. */
export const stickyHeaderBgClassName = "bg-slate-100 dark:bg-slate-800";
/**
 * Row hover on every body `td`. A background on `tr` does not paint the other
 * cells when a column is `position: sticky` under `border-collapse`.
 */
export const bodyRowHoverBgClassName =
  "group-hover:bg-slate-50 dark:group-hover:bg-slate-800";
export const stickyBodyBgClassName =
  "bg-white group-hover:bg-slate-50 dark:bg-slate-900 dark:group-hover:bg-slate-800";
export const stickyBodySelectedBgClassName =
  "bg-blue-50 group-hover:bg-blue-50 dark:bg-blue-950 dark:group-hover:bg-blue-950";
export const stickySummaryBgClassName = "bg-slate-100 dark:bg-slate-950";
