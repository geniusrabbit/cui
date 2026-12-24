"use client";

import { useTranslations } from "../core/i18n";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
} from "../ui/icons";
import { useFieldChromeBorder } from "../ui/field-chrome-context";
import { cn } from "../lib/cn";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import type { EntityMultiSelectFieldProps } from "./entity-multi-select-field";
import {
  EntityMultiSelectOptionContent,
  EntityMultiSelectShell,
  entityMultiSelectListboxClassName,
} from "./entity-multi-select-shared";
import {
  buildVisibleTreeRows,
  canCreateTreeOption,
  findOptionByTokenInTree,
  normalizeQuery,
  resolveBulkSelectionInTree,
  resolveOptionInTree,
  resolveOptionLabelInTree,
  toSelectedValues,
  toggleTreeExpanded,
  type EntityMultiSelectTreeOption,
  type VisibleTreeRow,
  focusInputOnNextFrame,
} from "./entity-multi-select-utils";

export type EntityTreeMultiSelectFieldProps = Omit<
  EntityMultiSelectFieldProps,
  "options"
> & {
  options?: EntityMultiSelectTreeOption[];
  /** Depth expanded by default when query is empty. Default: 0 (only roots). */
  defaultExpandedDepth?: number;
};

function TreeOptionRow({
  row,
  highlighted,
  onHighlight,
  onSelect,
  onToggleExpand,
}: {
  row: VisibleTreeRow;
  highlighted: boolean;
  onHighlight: () => void;
  onSelect: () => void;
  onToggleExpand: () => void;
}) {
  const t = useTranslations("common");
  const { option, depth, hasChildren, expanded, selected } = row;

  return (
    <li
      role="option"
      aria-selected={highlighted}
      data-selected={selected || undefined}
    >
      <div
        className={cn(
          "flex w-full items-center text-left text-sm",
          selected && "font-medium",
          highlighted
            ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100"
            : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60",
        )}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onMouseEnter={onHighlight}
      >
        {hasChildren ? (
          <button
            type="button"
            className={cn(
              "mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded transition-colors",
              "text-slate-400 hover:bg-slate-200/70 hover:text-slate-700",
              "dark:text-muted dark:hover:bg-surface-hover dark:hover:text-foreground",
            )}
            aria-label={t(expanded ? "collapseRow" : "expandRow")}
            aria-expanded={expanded}
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation();
              onToggleExpand();
            }}
          >
            {expanded ? (
              <ChevronDownIcon className="h-3.5 w-3.5" />
            ) : (
              <ChevronRightIcon className="h-3.5 w-3.5" />
            )}
          </button>
        ) : (
          <span className="mr-1 h-7 w-7 shrink-0" aria-hidden />
        )}
        <button
          type="button"
          className="flex min-w-0 flex-1 cursor-pointer items-center py-2 pr-3"
          onMouseDown={(event) => event.preventDefault()}
          onClick={onSelect}
        >
          <EntityMultiSelectOptionContent option={option} />
          {selected ? (
            <CheckIcon
              aria-label={t("selected")}
              className="ml-2 h-4 w-4 shrink-0 text-accent"
            />
          ) : null}
        </button>
      </div>
    </li>
  );
}

export function EntityTreeMultiSelectField(props: EntityTreeMultiSelectFieldProps) {
  const t = useTranslations("common");
  const {
    label,
    description,
    options = [],
    placeholder = t("searchAndSelect"),
    disabled,
    loading,
    error,
    className,
    allowCreate = false,
    enableBulkPaste = !allowCreate,
    showChipValue = false,
    showSelectedCount = false,
    enableClearAll = false,
    clearAllTooltip = t("clearAll"),
    compact = false,
    defaultExpandedDepth = 0,
    border,
    tone,
  } = props;
  const resolvedBorder = useFieldChromeBorder(border);

  const multiple = props.multiple !== false;
  const selected = useMemo(() => toSelectedValues(props.value), [props.value]);

  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const openRef = useRef(false);
  const selectedRef = useRef(selected);
  const onOpenRef = useRef(props.onOpen);
  const onEditingCompleteRef = useRef(props.onEditingComplete);
  onOpenRef.current = props.onOpen;
  onEditingCompleteRef.current = props.onEditingComplete;
  selectedRef.current = selected;

  const isDisabled = disabled;
  const inputPlaceholder = loading ? t("loading") : placeholder;

  const updateQuery = useCallback(
    (next: string) => {
      setQuery(next);
      props.onQueryChange?.(next);
    },
    [props],
  );

  const visibleRows = useMemo(
    () =>
      buildVisibleTreeRows(
        options,
        expandedIds,
        query,
        selected,
        defaultExpandedDepth,
        !multiple,
      ),
    [defaultExpandedDepth, expandedIds, multiple, options, query, selected],
  );

  const showCreateOption =
    allowCreate && canCreateTreeOption(query, selected, options);
  const optionCount = visibleRows.length + (showCreateOption ? 1 : 0);
  const hasDropdownContent = optionCount > 0;
  const isEditing = open && !isDisabled;
  const showDropdown = isEditing;

  const focusInput = useCallback(() => {
    focusInputOnNextFrame(inputRef, containerRef);
  }, []);

  const completeEditing = useCallback(
    (nextSelected: string[]) => {
      onEditingCompleteRef.current?.(
        multiple ? nextSelected : (nextSelected[0] ?? ""),
      );
    },
    [multiple],
  );

  const closeDropdown = useCallback(
    (completed?: string[]) => {
      const wasOpen = openRef.current;
      openRef.current = false;
      setOpen(false);
      setHighlightIndex(0);
      if (wasOpen) completeEditing(completed ?? selectedRef.current);
    },
    [completeEditing],
  );

  const openDropdown = useCallback(() => {
    if (!openRef.current) {
      openRef.current = true;
      // Single select opens on the branch of its current value: chevron
      // toggles are relative to that default, so start each open fresh.
      if (!multiple) setExpandedIds(new Set());
      onOpenRef.current?.();
    }
    setOpen(true);
  }, [multiple]);

  const emitChange = useCallback(
    (nextSelected: string[]) => {
      if (multiple) {
        props.onChange(nextSelected);
        return;
      }

      props.onChange(nextSelected[0] ?? "");
    },
    [multiple, props],
  );

  const addValue = useCallback(
    (raw: string) => {
      const normalized = normalizeQuery(raw);
      if (!normalized) return;

      let nextSelected: string[];
      if (allowCreate) {
        if (
          selected.some(
            (item) => item.toLowerCase() === normalized.toLowerCase(),
          )
        )
          return;
        nextSelected = multiple ? [...selected, normalized] : [normalized];
      } else {
        const match = findOptionByTokenInTree(normalized, options);
        if (!match) return;
        if (selected.includes(match.value)) {
          // Single select keeps its value in the list: picking it again
          // just closes the dropdown.
          if (!multiple) {
            updateQuery("");
            closeDropdown();
          }
          return;
        }
        nextSelected = multiple ? [...selected, match.value] : [match.value];
      }

      emitChange(nextSelected);
      updateQuery("");
      setHighlightIndex(0);

      if (multiple) {
        openDropdown();
        focusInput();
        return;
      }

      const wasOpen = openRef.current;
      closeDropdown(nextSelected);
      if (!wasOpen) completeEditing(nextSelected);
    },
    [
      allowCreate,
      closeDropdown,
      completeEditing,
      emitChange,
      focusInput,
      multiple,
      openDropdown,
      options,
      selected,
      updateQuery,
    ],
  );

  const removeValue = useCallback(
    (valueToRemove: string) => {
      const nextSelected = selected.filter((item) => item !== valueToRemove);
      openDropdown();
      emitChange(nextSelected);
      focusInput();
    },
    [emitChange, focusInput, openDropdown, selected],
  );

  const clearAll = useCallback(
    (event: ReactMouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      const wasOpen = openRef.current;
      emitChange([]);
      updateQuery("");
      setHighlightIndex(0);
      if (wasOpen) closeDropdown([]);
      else completeEditing([]);
      focusInput();
    },
    [closeDropdown, completeEditing, emitChange, focusInput, updateQuery],
  );

  const toggleExpand = useCallback((value: string) => {
    setExpandedIds((current) => toggleTreeExpanded(current, value));
  }, []);

  const selectOption = useCallback(
    (index: number) => {
      if (index < visibleRows.length) {
        addValue(visibleRows[index].option.value);
        return;
      }
      if (showCreateOption) {
        addValue(query);
      }
    },
    [addValue, query, showCreateOption, visibleRows],
  );

  const applyBulkSelection = useCallback(
    (text: string) => {
      const nextSelected = resolveBulkSelectionInTree(
        text,
        options,
        selected,
        allowCreate,
      );
      if (nextSelected.length === selected.length) return false;

      emitChange(nextSelected);
      updateQuery("");
      setHighlightIndex(0);
      openDropdown();
      focusInput();
      return true;
    },
    [
      allowCreate,
      emitChange,
      focusInput,
      openDropdown,
      options,
      selected,
      updateQuery,
    ],
  );

  useEffect(() => {
    if (highlightIndex >= optionCount && optionCount > 0) {
      setHighlightIndex(optionCount - 1);
    }
  }, [highlightIndex, optionCount]);

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    if (!enableBulkPaste) return;

    const text = event.clipboardData.getData("text");
    if (!text.trim()) return;

    if (applyBulkSelection(text)) {
      event.preventDefault();
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const highlightedRow = visibleRows[highlightIndex];

    if (event.key === "ArrowDown") {
      event.preventDefault();
      openDropdown();
      setHighlightIndex((current) =>
        optionCount ? (current + 1) % optionCount : 0,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      openDropdown();
      setHighlightIndex((current) =>
        optionCount ? (current - 1 + optionCount) % optionCount : 0,
      );
      return;
    }

    if (event.key === "ArrowRight" && highlightedRow?.hasChildren) {
      event.preventDefault();
      openDropdown();
      if (!highlightedRow.expanded) {
        toggleExpand(highlightedRow.option.value);
      }
      return;
    }

    if (event.key === "ArrowLeft" && highlightedRow?.hasChildren) {
      event.preventDefault();
      if (highlightedRow.expanded) {
        toggleExpand(highlightedRow.option.value);
      }
      return;
    }

    if (event.key === "Enter" || (allowCreate && event.key === ",")) {
      event.preventDefault();
      if (open && optionCount > 0) {
        selectOption(highlightIndex);
        return;
      }
      if (query.trim()) {
        addValue(query);
      }
      return;
    }

    if (event.key === "Escape") {
      if (!open) return;
      event.preventDefault();
      event.stopPropagation();
      closeDropdown();
      return;
    }

    if (event.key === "Backspace" && !query && selected.length > 0) {
      removeValue(selected[selected.length - 1]);
    }
  }

  const showInput = multiple || selected.length === 0;
  const showClearAll = enableClearAll && selected.length > 0 && !isDisabled;

  const singleValueSelected = !multiple && selected.length > 0;
  const singleValueLabel = singleValueSelected
    ? resolveOptionLabelInTree(selected[0], options)
    : "";
  const singleValueOption = singleValueSelected
    ? resolveOptionInTree(selected[0], options)
    : null;

  return (
    <EntityMultiSelectShell
      label={label}
      description={description}
      className={className}
      error={error}
      compact={compact}
      border={border}
      tone={tone}
      showSelectedCount={showSelectedCount}
      selectedCount={selected.length}
      multiple={multiple}
      isDisabled={!!isDisabled}
      showDropdown={showDropdown}
      listboxId={listboxId}
      containerRef={containerRef}
      inputRef={inputRef}
      query={query}
      inputPlaceholder={inputPlaceholder}
      selected={selected}
      showInput={showInput}
      showClearAll={showClearAll}
      clearAllTooltip={clearAllTooltip}
      singleValueSelected={singleValueSelected}
      singleValueLabel={singleValueLabel}
      singleValueIcon={singleValueOption?.icon}
      getChipData={(value) => {
        const chipLabel = resolveOptionLabelInTree(value, options);
        return {
          value,
          label: chipLabel,
          icon: resolveOptionInTree(value, options)?.icon,
          showValue: showChipValue && chipLabel !== value,
        };
      }}
      onContainerClick={() => !isDisabled && inputRef.current?.focus()}
      onQueryChange={(value) => {
        updateQuery(value);
        openDropdown();
        setHighlightIndex(0);
      }}
      onInputFocus={() => openDropdown()}
      onPaste={handlePaste}
      onKeyDown={handleKeyDown}
      onRemoveValue={removeValue}
      onClearAll={clearAll}
      onCloseDropdown={closeDropdown}
      renderListbox={(placement, options) => (
        <ul
          id={listboxId}
          role="listbox"
          className={entityMultiSelectListboxClassName(
            error,
            resolvedBorder,
            placement,
            options?.fill,
          )}
        >
          {hasDropdownContent ? (
            <>
              {visibleRows.map((row, index) => (
                <TreeOptionRow
                  key={row.option.value}
                  row={row}
                  highlighted={highlightIndex === index}
                  onHighlight={() => setHighlightIndex(index)}
                  onSelect={() => addValue(row.option.value)}
                  onToggleExpand={() => toggleExpand(row.option.value)}
                />
              ))}

              {showCreateOption && (
                <li
                  role="option"
                  aria-selected={highlightIndex === visibleRows.length}
                >
                  <button
                    type="button"
                    className={cn(
                      "flex w-full cursor-pointer px-3 py-2 text-left text-sm",
                      highlightIndex === visibleRows.length
                        ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                        : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/60",
                    )}
                    onMouseEnter={() =>
                      setHighlightIndex(visibleRows.length)
                    }
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => addValue(query)}
                  >
                    Add &ldquo;{normalizeQuery(query)}&rdquo;
                  </button>
                </li>
              )}
            </>
          ) : (
            <li className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">
              {loading ? t("searching") : t("noMatchingOptions")}
            </li>
          )}
        </ul>
      )}
    />
  );
}
