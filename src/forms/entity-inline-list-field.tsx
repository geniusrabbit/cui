"use client";

import { useTranslations } from "../core/i18n";
import { Label } from "../ui/label";
import { cn } from "../lib/cn";
import { useId, useMemo, useState, type KeyboardEvent } from "react";
import {
    filterEntityOptions,
    toSelectedValues,
    type EntityMultiSelectOption,
} from "./entity-multi-select-utils";

export type EntityInlineListFieldProps = {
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
  /** Allow selecting multiple values. Defaults to true. */
  multiple?: boolean;
  /** Max height of the scrollable list. Defaults to 'max-h-64'. */
  maxHeight?: string;
  /** Show the count of selected items next to the label. */
  showSelectedCount?: boolean;
  /** Show a search input inside the list. Defaults to true. */
  searchable?: boolean;
};

export function EntityInlineListField(props: EntityInlineListFieldProps) {
  const t = useTranslations("common");
  const {
    label,
    description,
    options = [],
    placeholder = t("search"),
    disabled,
    loading,
    error,
    className,
    maxHeight = "max-h-64",
    showSelectedCount = false,
    searchable = true,
  } = props;

  const multiple = props.multiple !== false;
  const selected = useMemo(() => toSelectedValues(props.value), [props.value]);
  const listboxId = useId();
  const [query, setQuery] = useState("");

  const isDisabled = disabled || loading;

  const filteredOptions = useMemo(
    () => (query.trim() ? filterEntityOptions(query, options, []) : options),
    [query, options],
  );

  function emitChange(next: string[]) {
    if (multiple) {
      props.onChange(next);
    } else {
      props.onChange(next[0] ?? "");
    }
  }

  function toggleValue(value: string) {
    if (isDisabled) return;
    const isSelected = selected.includes(value);
    if (isSelected) {
      emitChange(selected.filter((v) => v !== value));
    } else if (multiple) {
      emitChange([...selected, value]);
    } else {
      emitChange([value]);
    }
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    value: string,
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleValue(value);
    }
  }

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <Label>
          {label}
          {showSelectedCount && selected.length > 0 ? (
            <span className="ml-1.5 font-normal text-slate-500 dark:text-slate-400">
              ({selected.length})
            </span>
          ) : null}
        </Label>
      )}
      {description && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      )}

      <div
        className={cn(
          "rounded-lg border bg-white dark:bg-slate-900",
          error
            ? "border-red-400 dark:border-red-500"
            : "border-slate-200 dark:border-slate-700",
          isDisabled && "opacity-50",
        )}
      >
        {searchable && (
          <div className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
            <input
              type="text"
              value={query}
              disabled={isDisabled}
              placeholder={loading ? t("loading") : placeholder}
              className="w-full border-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        )}

        <ul
          id={listboxId}
          role="listbox"
          aria-multiselectable={multiple}
          className={cn("overflow-y-auto py-1", maxHeight)}
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => {
              const isSelected = selected.includes(option.value);
              return (
                <li key={option.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    disabled={isDisabled}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm transition-colors",
                      isSelected
                        ? "bg-accent/10 font-medium text-amber-700 dark:bg-accent/15 dark:text-amber-400"
                        : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60",
                      isDisabled && "cursor-not-allowed",
                    )}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => toggleValue(option.value)}
                    onKeyDown={(e) => handleKeyDown(e, option.value)}
                  >
                    {option.icon ? (
                      <span
                        aria-hidden
                        className="shrink-0 text-sm leading-none"
                      >
                        {option.icon}
                      </span>
                    ) : null}
                    <span className="flex-1 truncate">{option.label}</span>
                    {isSelected && (
                      <span
                        aria-hidden
                        className="ml-auto shrink-0 text-amber-500 dark:text-amber-400"
                      >
                        ✓
                      </span>
                    )}
                  </button>
                </li>
              );
            })
          ) : (
            <li className="px-3 py-2 text-sm text-slate-400 dark:text-slate-500">
              {loading ? t("loading") : t("noOptions")}
            </li>
          )}
        </ul>
      </div>

      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
