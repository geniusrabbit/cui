"use client";

import { useTranslations } from "../core/i18n";
import { cn } from "../lib/cn";
import { useFieldChromeBorder } from "../ui/field-chrome-context";
import type { ChromeBorder } from "../lib/chrome-border";
import {
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  EntityMultiSelectOptionContent,
  EntityMultiSelectShell,
  entityMultiSelectListboxClassName,
} from "./entity-multi-select-shared";
import {
  canCreateOption,
  filterEntityOptions,
  findOptionByToken,
  normalizeQuery,
  resolveBulkSelection,
  resolveOption,
  resolveOptionLabel,
  toSelectedValues,
  type EntityMultiSelectOption,
  focusInputOnNextFrame,
} from "./entity-multi-select-utils";

export type EntityMultiSelectFieldProps = {
  label?: string;
  description?: string;
  options?: EntityMultiSelectOption[];
  value: string | string[];
  onChange: (value: string | string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
  className?: string;
  allowCreate?: boolean;
  multiple?: boolean;
  enableBulkPaste?: boolean;
  showChipValue?: boolean;
  showSelectedCount?: boolean;
  enableClearAll?: boolean;
  clearAllTooltip?: string;
  /** Fixed single-line h-8 control for table toolbars — chips scroll horizontally. */
  compact?: boolean;
  border?: ChromeBorder;
  /** Rose border and chips. Used by Include | Exclude when the field is excluding. */
  tone?: "exclude";
  /** Frameless trigger for a composite field shell (see `EntityMultiSelectShell`). */
  embedded?: boolean;
  /** Fired whenever the typed search query changes, including resets to `""` (after picking an option, clearing, or bulk-pasting). */
  onQueryChange?: (query: string) => void;
  /** Fired once each time the listbox opens. */
  onOpen?: () => void;
  /**
   * Fired when an edit session ends, with the selection just written.
   * A session ends when an open listbox closes (outside click, Escape, Clear all)
   * or a single-select pick closes it. Chip add/remove on a closed listbox or
   * `hideDropdown` also ends immediately. Multi-select clicks and chip removal
   * while the listbox stays open wait until it closes.
   */
  onEditingComplete?: (value: string | string[]) => void;
  /**
   * Chip input only — never open the listbox. Use with `allowCreate` for
   * freeform values. Enter and comma still add chips.
   */
  hideDropdown?: boolean;
};

export function EntityMultiSelectField(props: EntityMultiSelectFieldProps) {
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
    border,
    tone,
    embedded = false,
    hideDropdown = false,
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

  const filteredOptions = useMemo(
    () => filterEntityOptions(query, options, selected),
    [query, options, selected],
  );

  const showCreateOption =
    allowCreate && canCreateOption(query, selected, options);
  const optionCount = filteredOptions.length + (showCreateOption ? 1 : 0);
  const hasDropdownContent = optionCount > 0;
  const isEditing = open && !isDisabled && !hideDropdown;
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
      onOpenRef.current?.();
    }
    setOpen(true);
  }, []);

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
        const match = findOptionByToken(normalized, options);
        if (!match || selected.includes(match.value)) return;
        nextSelected = multiple ? [...selected, match.value] : [match.value];
      }

      emitChange(nextSelected);
      updateQuery("");
      setHighlightIndex(0);

      if (hideDropdown) {
        completeEditing(nextSelected);
        focusInput();
        return;
      }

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
      hideDropdown,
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
      if (hideDropdown) {
        emitChange(nextSelected);
        completeEditing(nextSelected);
      } else {
        openDropdown();
        emitChange(nextSelected);
      }
      focusInput();
    },
    [
      completeEditing,
      emitChange,
      focusInput,
      hideDropdown,
      openDropdown,
      selected,
    ],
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

  const selectOption = useCallback(
    (index: number) => {
      if (index < filteredOptions.length) {
        addValue(filteredOptions[index].value);
        return;
      }
      if (showCreateOption) {
        addValue(query);
      }
    },
    [addValue, filteredOptions, query, showCreateOption],
  );

  const applyBulkSelection = useCallback(
    (text: string) => {
      const nextSelected = resolveBulkSelection(
        text,
        options,
        selected,
        allowCreate,
      );
      if (nextSelected.length === selected.length) return false;

      emitChange(nextSelected);
      updateQuery("");
      setHighlightIndex(0);
      if (hideDropdown) completeEditing(nextSelected);
      else openDropdown();
      focusInput();
      return true;
    },
    [
      allowCreate,
      completeEditing,
      emitChange,
      focusInput,
      hideDropdown,
      openDropdown,
      options,
      selected,
      updateQuery,
    ],
  );

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    if (!enableBulkPaste) return;

    const text = event.clipboardData.getData("text");
    if (!text.trim()) return;

    if (applyBulkSelection(text)) {
      event.preventDefault();
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      if (hideDropdown) return;
      event.preventDefault();
      openDropdown();
      setHighlightIndex((current) =>
        optionCount ? (current + 1) % optionCount : 0,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      if (hideDropdown) return;
      event.preventDefault();
      openDropdown();
      setHighlightIndex((current) =>
        optionCount ? (current - 1 + optionCount) % optionCount : 0,
      );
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
    ? resolveOptionLabel(selected[0], options)
    : "";
  const singleValueOption = singleValueSelected
    ? resolveOption(selected[0], options)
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
      embedded={embedded}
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
        const chipLabel = resolveOptionLabel(value, options);
        return {
          value,
          label: chipLabel,
          icon: resolveOption(value, options)?.icon,
          showValue: showChipValue && chipLabel !== value,
        };
      }}
      onContainerClick={() => !isDisabled && inputRef.current?.focus()}
      onQueryChange={(value) => {
        updateQuery(value);
        if (!hideDropdown) openDropdown();
        setHighlightIndex(0);
      }}
      onInputFocus={() => {
        if (!hideDropdown) openDropdown();
      }}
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
              {filteredOptions.map((option, index) => (
                <li
                  key={option.value}
                  role="option"
                  aria-selected={highlightIndex === index}
                >
                  <button
                    type="button"
                    className={cn(
                      "flex w-full cursor-pointer items-center px-3 py-2 text-left text-sm",
                      highlightIndex === index
                        ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                        : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60",
                    )}
                    onMouseEnter={() => setHighlightIndex(index)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => addValue(option.value)}
                  >
                    <EntityMultiSelectOptionContent option={option} />
                  </button>
                </li>
              ))}

              {showCreateOption && (
                <li
                  role="option"
                  aria-selected={highlightIndex === filteredOptions.length}
                >
                  <button
                    type="button"
                    className={cn(
                      "flex w-full cursor-pointer px-3 py-2 text-left text-sm",
                      highlightIndex === filteredOptions.length
                        ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                        : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/60",
                    )}
                    onMouseEnter={() =>
                      setHighlightIndex(filteredOptions.length)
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
