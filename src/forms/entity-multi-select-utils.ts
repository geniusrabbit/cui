import type { RefObject } from 'react';

export type EntityMultiSelectOption = {
  value: string;
  label: string;
  icon?: string;
  aliases?: string[];
};

export function normalizeQuery(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function toSelectedValues(value: unknown): string[] {
  const list = Array.isArray(value) ? value : value == null || value === "" ? [] : [value];
  return list
    .filter((item) => item != null && item !== "")
    .map((item) => String(item));
}

function optionSearchTerms(option: EntityMultiSelectOption): string[] {
  return [option.value, option.label, ...(option.aliases ?? [])]
    .map((term) => term.trim().toLowerCase())
    .filter(Boolean);
}

export function findOptionByToken(
  token: string,
  options: EntityMultiSelectOption[],
): EntityMultiSelectOption | undefined {
  const normalized = normalizeQuery(token).toLowerCase();
  if (!normalized) return undefined;

  return options.find((option) => {
    const terms = optionSearchTerms(option);
    return terms.some((term) => term === normalized);
  });
}

export function splitBulkTokens(text: string): string[] {
  return text
    .split(/[, \t\n\r]+/)
    .map((part) => normalizeQuery(part))
    .filter(Boolean);
}

export function resolveBulkSelection(
  text: string,
  options: EntityMultiSelectOption[],
  selected: string[],
  allowCreate: boolean,
): string[] {
  const tokens = splitBulkTokens(text);
  if (!tokens.length) return selected;

  const next = [...selected];
  const selectedLower = new Set(next.map((item) => item.toLowerCase()));

  for (const token of tokens) {
    const match = findOptionByToken(token, options);
    if (match) {
      if (!selectedLower.has(match.value.toLowerCase())) {
        next.push(match.value);
        selectedLower.add(match.value.toLowerCase());
      }
      continue;
    }

    if (allowCreate && !selectedLower.has(token.toLowerCase())) {
      next.push(token);
      selectedLower.add(token.toLowerCase());
    }
  }

  return next;
}

export function filterEntityOptions(
  query: string,
  options: EntityMultiSelectOption[],
  selected: string[],
): EntityMultiSelectOption[] {
  const normalizedQuery = normalizeQuery(query).toLowerCase();
  const selectedLower = new Set(selected.map((item) => item.toLowerCase()));

  return options.filter((option) => {
    if (selectedLower.has(option.value.toLowerCase())) return false;
    if (!normalizedQuery) return true;

    return optionSearchTerms(option).some((term) => term.includes(normalizedQuery));
  });
}

export function canCreateOption(
  query: string,
  selected: string[],
  options: EntityMultiSelectOption[],
): boolean {
  const normalized = normalizeQuery(query);
  if (!normalized) return false;

  const normalizedLower = normalized.toLowerCase();
  if (selected.some((item) => item.toLowerCase() === normalizedLower)) return false;
  if (options.some((option) => optionSearchTerms(option).includes(normalizedLower))) return false;

  return true;
}

export function resolveOption(
  value: string,
  options: EntityMultiSelectOption[],
): EntityMultiSelectOption | undefined {
  return options.find((option) => option.value === value);
}

export function resolveOptionLabel(
  value: string,
  options: EntityMultiSelectOption[],
): string {
  return resolveOption(value, options)?.label ?? value;
}

/** Tree node — `value` must be unique across the whole tree. */
export type EntityMultiSelectTreeOption = EntityMultiSelectOption & {
  children?: EntityMultiSelectTreeOption[];
  /** Chevron before children exist (lazy load). Cleared when the load returns empty. */
  expandable?: boolean;
};

export type VisibleTreeRow = {
  option: EntityMultiSelectTreeOption;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
  /** Set only when selected rows stay in the list (single select). */
  selected?: boolean;
};

/**
 * Append `version` to an OS/Browser name when the last token does not already
 * carry it. Empty version is a no-op. `50` vs `50.0` (token + '.') counts as
 * already present so targeting labels do not become `Chrome 50 50.0`.
 */
export function labelWithVersion(
  name: string,
  version?: string | null,
): string {
  const trimmedName = name.trim();
  const trimmedVersion = version?.trim();
  if (!trimmedVersion) return trimmedName || name;

  const lastToken = trimmedName.split(/\s+/).pop() ?? "";
  if (
    lastToken === trimmedVersion ||
    trimmedVersion.startsWith(`${lastToken}.`)
  ) {
    return trimmedName;
  }

  return `${trimmedName} ${trimmedVersion}`;
}

/** Parent rows with nested `versions[]`. */
export function buildTreeFromVersions(
  items: Array<{
    value: string;
    label: string;
    aliases?: string[];
    versions?: Array<{
      value: string;
      label: string;
      aliases?: string[];
    }> | null;
  }>,
): EntityMultiSelectTreeOption[] {
  return items.map((item) => {
    const children = item.versions?.map((version) => ({
      value: version.value,
      label: version.label,
      ...(version.aliases?.length ? { aliases: version.aliases } : {}),
    }));

    return {
      value: item.value,
      label: item.label,
      ...(item.aliases?.length ? { aliases: item.aliases } : {}),
      ...(children?.length ? { children } : {}),
    };
  });
}

type TreeFromParentIdItem = {
  value: string;
  label: string;
  parentId?: string | null;
  sortKey?: number;
  aliases?: string[];
};

function sortTreeSiblings(nodes: EntityMultiSelectTreeOption[]): void {
  nodes.sort((a, b) => {
    const sortA = (a as EntityMultiSelectTreeOption & { sortKey?: number }).sortKey;
    const sortB = (b as EntityMultiSelectTreeOption & { sortKey?: number }).sortKey;
    if (sortA !== undefined && sortB !== undefined && sortA !== sortB) {
      return sortA - sortB;
    }
    return a.label.localeCompare(b.label);
  });

  for (const node of nodes) {
    if (node.children?.length) {
      sortTreeSiblings(node.children);
    }
  }
}

/** Category: flat list + `parentID` → N-level tree (orphans become roots). */
export function buildTreeFromParentId(
  items: TreeFromParentIdItem[],
): EntityMultiSelectTreeOption[] {
  const nodes = new Map<string, EntityMultiSelectTreeOption & { sortKey?: number }>();
  const roots: EntityMultiSelectTreeOption[] = [];

  for (const item of items) {
    nodes.set(item.value, {
      value: item.value,
      label: item.label,
      sortKey: item.sortKey,
      ...(item.aliases?.length ? { aliases: item.aliases } : {}),
      children: [],
    });
  }

  for (const item of items) {
    const node = nodes.get(item.value);
    if (!node) continue;

    const parentId = item.parentId?.trim();
    const parent =
      parentId && parentId !== item.value ? nodes.get(parentId) : undefined;

    if (parent) {
      parent.children!.push(node);
    } else {
      roots.push(node);
    }
  }

  sortTreeSiblings(roots);

  for (const node of nodes.values()) {
    if (!node.children?.length) {
      delete node.children;
    }
    delete node.sortKey;
  }

  return roots;
}

export function walkTreeOptions(
  options: EntityMultiSelectTreeOption[],
  visitor: (option: EntityMultiSelectTreeOption) => void,
): void {
  for (const option of options) {
    visitor(option);
    if (option.children?.length) {
      walkTreeOptions(option.children, visitor);
    }
  }
}

export function flattenTreeOptions(
  options: EntityMultiSelectTreeOption[],
): EntityMultiSelectTreeOption[] {
  const flat: EntityMultiSelectTreeOption[] = [];
  walkTreeOptions(options, (option) => {
    flat.push(option);
  });
  return flat;
}

export function resolveOptionInTree(
  value: string,
  options: EntityMultiSelectTreeOption[],
): EntityMultiSelectTreeOption | undefined {
  for (const option of options) {
    if (option.value === value) return option;
    if (option.children?.length) {
      const match = resolveOptionInTree(value, option.children);
      if (match) return match;
    }
  }
  return undefined;
}

export function resolveOptionLabelInTree(
  value: string,
  options: EntityMultiSelectTreeOption[],
): string {
  return resolveOptionInTree(value, options)?.label ?? value;
}

export function findOptionByTokenInTree(
  token: string,
  options: EntityMultiSelectTreeOption[],
): EntityMultiSelectTreeOption | undefined {
  const normalized = normalizeQuery(token).toLowerCase();
  if (!normalized) return undefined;

  let match: EntityMultiSelectTreeOption | undefined;
  walkTreeOptions(options, (option) => {
    if (match) return;
    const terms = optionSearchTerms(option);
    if (terms.some((term) => term === normalized)) {
      match = option;
    }
  });
  return match;
}

export function resolveBulkSelectionInTree(
  text: string,
  options: EntityMultiSelectTreeOption[],
  selected: string[],
  allowCreate: boolean,
): string[] {
  return resolveBulkSelection(
    text,
    flattenTreeOptions(options),
    selected,
    allowCreate,
  );
}

export function canCreateTreeOption(
  query: string,
  selected: string[],
  options: EntityMultiSelectTreeOption[],
): boolean {
  return canCreateOption(query, selected, flattenTreeOptions(options));
}

function treeNodeMatchesQuery(
  option: EntityMultiSelectTreeOption,
  normalizedQuery: string,
): boolean {
  if (!normalizedQuery) return true;
  return optionSearchTerms(option).some((term) =>
    term.includes(normalizedQuery),
  );
}

function treeSubtreeHasSelectableMatch(
  option: EntityMultiSelectTreeOption,
  normalizedQuery: string,
  selectedLower: Set<string>,
): boolean {
  if (!selectedLower.has(option.value.toLowerCase())) {
    if (!normalizedQuery || treeNodeMatchesQuery(option, normalizedQuery)) {
      return true;
    }
  }

  return (option.children ?? []).some((child) =>
    treeSubtreeHasSelectableMatch(child, normalizedQuery, selectedLower),
  );
}

function collectSearchExpandIds(
  options: EntityMultiSelectTreeOption[],
  normalizedQuery: string,
  selectedLower: Set<string>,
): Set<string> {
  const expandIds = new Set<string>();

  function visit(nodes: EntityMultiSelectTreeOption[]): boolean {
    let branchHasMatch = false;

    for (const option of nodes) {
      const childHasMatch = option.children?.length
        ? visit(option.children)
        : false;
      const selfMatches =
        !selectedLower.has(option.value.toLowerCase()) &&
        treeNodeMatchesQuery(option, normalizedQuery);

      if (selfMatches || childHasMatch) {
        branchHasMatch = true;
        if (childHasMatch && (option.children?.length ?? 0) > 0) {
          expandIds.add(option.value);
        }
      }
    }

    return branchHasMatch;
  }

  visit(options);
  return expandIds;
}

function isTreeNodeExpanded(
  value: string,
  depth: number,
  hasChildren: boolean,
  normalizedQuery: string,
  expandedIds: Set<string>,
  searchExpandIds: Set<string>,
  defaultExpandedDepth: number,
  selectedAncestorIds: Set<string> = new Set(),
): boolean {
  if (!hasChildren) return false;
  if (normalizedQuery) return searchExpandIds.has(value);
  // A click on the chevron flips the default, so the user can still fold
  // the branch that holds the selected value.
  const byDefault =
    depth < defaultExpandedDepth || selectedAncestorIds.has(value);
  return expandedIds.has(value) ? !byDefault : byDefault;
}

export function toggleTreeExpanded(
  expandedIds: Set<string>,
  value: string,
): Set<string> {
  const next = new Set(expandedIds);
  if (next.has(value)) {
    next.delete(value);
  } else {
    next.add(value);
  }
  return next;
}

/** Values of the nodes above any of the target values. */
function collectAncestorIds(
  options: EntityMultiSelectTreeOption[],
  targetsLower: Set<string>,
): Set<string> {
  const ancestors = new Set<string>();

  function visit(nodes: EntityMultiSelectTreeOption[]): boolean {
    let found = false;
    for (const option of nodes) {
      const childFound = option.children?.length
        ? visit(option.children)
        : false;
      if (childFound) ancestors.add(option.value);
      if (childFound || targetsLower.has(option.value.toLowerCase())) {
        found = true;
      }
    }
    return found;
  }

  if (targetsLower.size > 0) visit(options);
  return ancestors;
}

/**
 * Rows of the tree as the dropdown shows them.
 *
 * By default selected nodes are hidden together with their subtree: in a
 * multi select a selected parent already covers its children. With
 * keepSelected (single select) every node stays, the selected one is marked,
 * and the branch that holds it starts expanded, so a parent pick never hides
 * its children and the current value is shown in place.
 */
export function buildVisibleTreeRows(
  options: EntityMultiSelectTreeOption[],
  expandedIds: Set<string>,
  query: string,
  selected: string[],
  defaultExpandedDepth = 0,
  keepSelected = false,
): VisibleTreeRow[] {
  const normalizedQuery = normalizeQuery(query).toLowerCase();
  const pickedLower = new Set(selected.map((item) => item.toLowerCase()));
  const selectedLower = keepSelected ? new Set<string>() : pickedLower;
  const selectedAncestorIds =
    keepSelected && !normalizedQuery
      ? collectAncestorIds(options, pickedLower)
      : new Set<string>();
  const searchExpandIds = normalizedQuery
    ? collectSearchExpandIds(options, normalizedQuery, selectedLower)
    : new Set<string>();
  const rows: VisibleTreeRow[] = [];

  function appendRows(
    nodes: EntityMultiSelectTreeOption[],
    depth: number,
  ): void {
    for (const option of nodes) {
      if (selectedLower.has(option.value.toLowerCase())) continue;

      const hasChildren =
        (option.children?.length ?? 0) > 0 || option.expandable === true;

      if (
        normalizedQuery &&
        !treeSubtreeHasSelectableMatch(option, normalizedQuery, selectedLower)
      ) {
        continue;
      }

      const expanded = isTreeNodeExpanded(
        option.value,
        depth,
        hasChildren,
        normalizedQuery,
        expandedIds,
        searchExpandIds,
        defaultExpandedDepth,
        selectedAncestorIds,
      );

      rows.push(
        keepSelected
          ? {
              option,
              depth,
              hasChildren,
              expanded,
              selected: pickedLower.has(option.value.toLowerCase()),
            }
          : { option, depth, hasChildren, expanded },
      );

      if (hasChildren && expanded && option.children?.length) {
        appendRows(option.children, depth + 1);
      }
    }
  }

  appendRows(options, 0);
  return rows;
}

export function focusInputOnNextFrame(
  inputRef: RefObject<HTMLInputElement | null>,
  containerRef: RefObject<HTMLElement | null>,
): void {
  requestAnimationFrame(() => {
    const activeElement = document.activeElement;
    const listboxId = inputRef.current?.getAttribute("aria-controls");
    const listbox = listboxId ? document.getElementById(listboxId) : null;
    const sheet = inputRef.current?.closest("[data-multiselect-sheet]");
    const focusMovedOutside =
      activeElement !== null &&
      activeElement !== document.body &&
      !containerRef.current?.contains(activeElement) &&
      !listbox?.contains(activeElement) &&
      !sheet?.contains(activeElement);
    if (focusMovedOutside) {
      return;
    }
    inputRef.current?.focus();
  });
}
