"use client";

import { CloseIcon } from "../ui/icons";
import { Label } from "../ui/label";
import { Tooltip } from "../ui/tooltip";
import { useFieldChromeBorder } from "../ui/field-chrome-context";
import { cn } from "../lib/cn";
import { useTranslations } from "../core/i18n";
import {
  chromeBorderClass,
  chromeBorderErrorClass,
  type ChromeBorder,
} from "../lib/chrome-border";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import type { EntityMultiSelectOption } from "./entity-multi-select-utils";

export type EntityMultiSelectListboxPlacement = "bottom" | "top";

export type EntityMultiSelectListboxOptions = {
  /** List fills the mobile sheet instead of a 192px panel under the field. */
  fill?: boolean;
};

const LISTBOX_MAX_H = 192;
const VIEWPORT_PAD = 8;
const NARROW_QUERY = "(max-width: 767px)";

function useNarrowViewport(): boolean {
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(NARROW_QUERY);
    const sync = () => setNarrow(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return narrow;
}

export type EntityMultiSelectOptionContentProps = {
  option: EntityMultiSelectOption;
};

export function EntityMultiSelectOptionContent({
  option,
}: EntityMultiSelectOptionContentProps) {
  const showValueMeta = option.label !== option.value;

  return (
    <span className="inline-flex w-full min-w-0 items-center gap-2">
      {option.icon ? (
        <span aria-hidden className="shrink-0 text-sm leading-none">
          {option.icon}
        </span>
      ) : null}
      {showValueMeta ? (
        <span
          className={cn(
            "shrink-0 rounded px-1.5 py-0.5 font-mono text-[11px] leading-none tabular-nums",
            "bg-slate-100 text-slate-500 dark:bg-surface-hover dark:text-slate-400",
          )}
          title={option.value}
        >
          {option.value}
        </span>
      ) : null}
      <span className="min-w-0 truncate">{option.label}</span>
    </span>
  );
}

export type EntityMultiSelectChipData = {
  value: string;
  label: string;
  icon?: string;
  showValue: boolean;
};

export type EntityMultiSelectShellProps = {
  label?: string;
  description?: string;
  className?: string;
  error?: string;
  /** Fixed single-line control height (h-8) for toolbars — chips scroll horizontally instead of wrapping. */
  compact?: boolean;
  border?: ChromeBorder;
  /** Rose border and chips. Used by Include | Exclude when the field is excluding. */
  tone?: "exclude";
  /** Frameless trigger (transparent, no rounding / shadow / open ring) for use inside a composite field shell. */
  embedded?: boolean;
  showSelectedCount?: boolean;
  selectedCount: number;
  multiple: boolean;
  isDisabled: boolean;
  showDropdown: boolean;
  listboxId: string;
  containerRef: RefObject<HTMLDivElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  query: string;
  inputPlaceholder: string;
  selected: string[];
  showInput: boolean;
  showClearAll: boolean;
  clearAllTooltip: string;
  singleValueSelected: boolean;
  singleValueLabel: string;
  singleValueIcon?: string;
  getChipData: (value: string) => EntityMultiSelectChipData;
  onContainerClick: () => void;
  onQueryChange: (value: string) => void;
  onInputFocus: () => void;
  onPaste: (event: ClipboardEvent<HTMLInputElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onRemoveValue: (value: string) => void;
  onClearAll: (event: ReactMouseEvent<HTMLButtonElement>) => void;
  onCloseDropdown: () => void;
  renderListbox: (
    placement: EntityMultiSelectListboxPlacement,
    options?: EntityMultiSelectListboxOptions,
  ) => ReactNode;
};

export function EntityMultiSelectShell({
  label,
  description,
  className,
  error,
  compact = false,
  border,
  tone,
  embedded = false,
  showSelectedCount,
  selectedCount,
  multiple,
  isDisabled,
  showDropdown,
  listboxId,
  containerRef,
  inputRef,
  query,
  inputPlaceholder,
  selected,
  showInput,
  showClearAll,
  clearAllTooltip,
  singleValueSelected,
  singleValueLabel,
  singleValueIcon,
  getChipData,
  onContainerClick,
  onQueryChange,
  onInputFocus,
  onPaste,
  onKeyDown,
  onRemoveValue,
  onClearAll,
  onCloseDropdown,
  renderListbox,
}: EntityMultiSelectShellProps) {
  const resolvedBorder = useFieldChromeBorder(border);
  const translate = useTranslations("common");
  const narrow = useNarrowViewport();
  const sheet = narrow && showDropdown;
  const attached = showDropdown && !sheet;
  const listboxRef = useRef<HTMLDivElement>(null);
  const sheetWasOpen = useRef(false);
  const [placement, setPlacement] =
    useState<EntityMultiSelectListboxPlacement>("bottom");
  const [listboxPosition, setListboxPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });

  const updateListboxPosition = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const height = listboxRef.current?.offsetHeight ?? 0;
    const needed = height || LISTBOX_MAX_H;
    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_PAD;
    const spaceAbove = rect.top - VIEWPORT_PAD;
    const placeBottom = spaceBelow >= needed || spaceBelow >= spaceAbove;
    const nextPlacement: EntityMultiSelectListboxPlacement = placeBottom
      ? "bottom"
      : "top";
    const nextPosition = {
      top: placeBottom
        ? rect.bottom
        : Math.max(VIEWPORT_PAD, rect.top - needed),
      left: rect.left,
      width: rect.width,
    };
    setPlacement((current) =>
      current === nextPlacement ? current : nextPlacement,
    );
    setListboxPosition((current) =>
      current.top === nextPosition.top &&
      current.left === nextPosition.left &&
      current.width === nextPosition.width
        ? current
        : nextPosition,
    );
  }, [containerRef]);

  useLayoutEffect(() => {
    if (!showDropdown || narrow) return;
    updateListboxPosition();
    const panel = listboxRef.current;
    const observer =
      panel && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => updateListboxPosition())
        : null;
    if (panel) observer?.observe(panel);
    window.addEventListener("scroll", updateListboxPosition, true);
    window.addEventListener("resize", updateListboxPosition);
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", updateListboxPosition, true);
      window.removeEventListener("resize", updateListboxPosition);
    };
  }, [narrow, query, selected, showDropdown, updateListboxPosition]);

  useEffect(() => {
    if (!sheet) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [sheet]);

  useLayoutEffect(() => {
    if (!showDropdown) {
      sheetWasOpen.current = false;
      return;
    }
    if (sheetWasOpen.current !== sheet) {
      inputRef.current?.focus();
    }
    sheetWasOpen.current = sheet;
  }, [inputRef, sheet, showDropdown]);

  useEffect(() => {
    if (!showDropdown) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (containerRef.current?.contains(target)) return;
      if (listboxRef.current?.contains(target)) return;
      onCloseDropdown();
    };

    const timer = window.setTimeout(() => {
      document.addEventListener("mousedown", handleClickOutside);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [containerRef, onCloseDropdown, showDropdown]);

  const field = (
    <div
      className={cn(
        embedded ? "bg-transparent" : "bg-white dark:bg-surface",
        chromeBorderClass(
          resolvedBorder,
          tone === "exclude"
            ? { light: "border-rose-300", dark: "dark:border-rose-700" }
            : undefined,
        ),
        compact
          ? "flex h-8 items-center py-0"
          : embedded
            ? "flex min-h-9 items-center py-0"
            : "py-2",
        multiple ? (compact ? "px-1.5" : "px-2") : "px-3",
        embedded
          ? undefined
          : attached
          ? cn(
              placement === "bottom" ? "rounded-t-lg" : "rounded-b-lg",
              resolvedBorder &&
                (placement === "bottom" ? "border-b-0" : "border-t-0"),
            )
          : cn(
              "rounded-lg shadow-sm",
              resolvedBorder &&
                (tone === "exclude"
                  ? "focus-within:border-rose-400 focus-within:ring-2 focus-within:ring-rose-200 dark:focus-within:border-rose-500 dark:focus-within:ring-rose-900"
                  : "focus-within:border-slate-400 focus-within:ring-2 focus-within:ring-slate-200 dark:focus-within:border-slate-500 dark:focus-within:ring-slate-800"),
            ),
        error && chromeBorderErrorClass(resolvedBorder),
        error &&
          resolvedBorder &&
          !attached &&
          "focus-within:border-red-400 focus-within:ring-red-200",
        isDisabled && "cursor-not-allowed opacity-50",
      )}
      onClick={onContainerClick}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 gap-1",
          compact || embedded || !multiple ? "items-center" : "items-start",
        )}
      >
        <div
          className={cn(
            "flex min-w-0 flex-1 items-center",
            multiple &&
              (compact
                ? "flex-nowrap gap-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                : "flex-wrap gap-1.5"),
          )}
        >
          {multiple &&
            selected.map((item) => {
              const chip = getChipData(item);

              return (
                <span
                  key={item}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 px-2 text-xs font-medium ring-1 ring-inset",
                    chip.showValue
                      ? compact
                        ? "h-6 rounded-md"
                        : "min-h-7 rounded-md py-0.5"
                      : compact
                        ? "h-6 rounded"
                        : "h-7 rounded",
                    tone === "exclude"
                      ? "bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-950/40 dark:text-rose-200 dark:ring-rose-800"
                      : "bg-slate-100 text-slate-800 ring-slate-500/10 dark:bg-surface-hover dark:text-foreground dark:ring-border-strong",
                  )}
                >
                  {chip.icon ? (
                    <span aria-hidden className="text-sm leading-none">
                      {chip.icon}
                    </span>
                  ) : null}
                  <span className="inline-flex min-w-0 items-center gap-1 leading-none">
                    {chip.showValue ? (
                      <span className="shrink-0 text-[10px] font-normal text-slate-500 dark:text-slate-400">
                        {item}
                      </span>
                    ) : null}
                    <span className="truncate">{chip.label}</span>
                  </span>
                  {!isDisabled && (
                    <button
                      type="button"
                      className={cn(
                        "rounded-full p-0.5 transition-colors",
                        tone === "exclude"
                          ? "text-rose-600 hover:bg-rose-100 hover:text-rose-900 dark:text-rose-300 dark:hover:bg-rose-900/50 dark:hover:text-rose-100"
                          : "text-slate-500 hover:bg-slate-200 hover:text-slate-800 dark:text-muted dark:hover:bg-border-strong dark:hover:text-foreground",
                      )}
                      aria-label={`Remove ${chip.label}${chip.showValue ? ` (${item})` : ""}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onRemoveValue(item);
                      }}
                    >
                      <CloseIcon className="h-3 w-3" />
                    </button>
                  )}
                </span>
              );
            })}

          {singleValueSelected ? (
            <span className="flex flex-1 items-center gap-2 text-sm text-slate-900 dark:text-slate-100">
              {singleValueIcon ? (
                <span aria-hidden className="text-sm leading-none">
                  {singleValueIcon}
                </span>
              ) : null}
              <span className="flex-1 truncate">{singleValueLabel}</span>
            </span>
          ) : null}

          {(showInput || !multiple) && (
            <input
              ref={inputRef}
              type="text"
              value={query}
              disabled={isDisabled}
              placeholder={
                selected.length === 0 ? inputPlaceholder : undefined
              }
              role="combobox"
              aria-expanded={showDropdown}
              aria-controls={listboxId}
              aria-autocomplete="list"
              className={cn(
                "flex-1 border-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500",
                multiple
                  ? compact
                    ? "h-6 min-w-[120px] px-1 py-0 leading-6"
                    : "h-7 min-w-[120px] px-1 py-0 leading-7"
                  : "min-w-0 px-0 py-0",
                singleValueSelected && "h-5 w-0 flex-none overflow-hidden",
              )}
              onChange={(event) => onQueryChange(event.target.value)}
              onFocus={onInputFocus}
              onPaste={onPaste}
              onKeyDown={onKeyDown}
            />
          )}
        </div>

        {singleValueSelected && !isDisabled && !showClearAll ? (
          <button
            type="button"
            className={cn(
              "shrink-0 rounded p-0.5 transition-colors",
              "text-slate-400 hover:bg-slate-100 hover:text-slate-600",
              "dark:text-muted dark:hover:bg-surface-hover dark:hover:text-foreground",
            )}
            aria-label={`Clear ${singleValueLabel}`}
            onClick={(event) => {
              event.stopPropagation();
              onRemoveValue(selected[0]);
            }}
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        ) : null}

        {showClearAll ? (
          <Tooltip content={clearAllTooltip}>
            <button
              type="button"
              className={cn(
                "shrink-0 rounded-md p-1 transition-colors",
                !compact && "mt-0.5",
                "text-slate-400 hover:bg-slate-100 hover:text-slate-700",
                "dark:text-muted dark:hover:bg-surface-hover dark:hover:text-foreground",
              )}
              aria-label={clearAllTooltip}
              onClick={onClearAll}
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </Tooltip>
        ) : null}
      </div>
    </div>
  );

  const listbox =
    showDropdown && typeof document !== "undefined"
      ? createPortal(
          sheet ? (
            <div
              ref={listboxRef}
              className="fixed inset-0 z-[400] flex flex-col bg-white dark:bg-slate-900"
              data-multiselect-sheet=""
              onPointerDown={(event) => event.stopPropagation()}
            >
              <div className="flex shrink-0 items-start gap-2 border-b border-slate-200 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 dark:border-border">
                <div className="max-h-[40dvh] min-w-0 flex-1 overflow-y-auto overscroll-contain">
                  {field}
                </div>
                <button
                  type="button"
                  className="shrink-0 rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  aria-label={translate("close")}
                  onClick={(event) => {
                    event.stopPropagation();
                    onCloseDropdown();
                  }}
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]">
                {renderListbox("bottom", { fill: true })}
              </div>
            </div>
          ) : (
            <div
              ref={listboxRef}
              style={{
                top: listboxPosition.top,
                left: listboxPosition.left,
                width: listboxPosition.width,
              }}
              className={cn(
                "fixed z-[400]",
                placement === "bottom" ? "rounded-b-lg" : "rounded-t-lg",
              )}
              onPointerDown={(event) => event.stopPropagation()}
            >
              {renderListbox(placement)}
            </div>
          ),
          document.body,
        )
      : null;

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <Label>
          {label}
          {showSelectedCount && selectedCount > 0 ? (
            <span className="ml-1.5 font-normal text-slate-500 dark:text-slate-400">
              ({selectedCount})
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
        ref={containerRef}
        className={cn(
          "relative",
          attached && "z-50",
          attached &&
            !embedded &&
            cn(
              tone === "exclude"
                ? "ring-2 ring-rose-200 dark:ring-rose-900"
                : "ring-2 ring-slate-200 dark:ring-slate-800",
              placement === "bottom" ? "rounded-t-lg" : "rounded-b-lg",
            ),
          error && attached && "ring-red-200 dark:ring-red-500/40",
        )}
      >
        {sheet ? null : field}
        {listbox}
      </div>

      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}


export function entityMultiSelectListboxClassName(
  error?: string,
  border?: ChromeBorder,
  placement: EntityMultiSelectListboxPlacement = "bottom",
  fill = false,
) {
  return cn(
    "w-full overflow-auto overscroll-contain bg-white py-1 dark:bg-slate-900",
    fill ? "min-h-0 flex-1 max-h-none" : "max-h-48 shadow-lg",
    !fill && (placement === "bottom" ? "rounded-b-lg" : "rounded-t-lg"),
    !fill && chromeBorderClass(border),
    !fill && border && (placement === "bottom" ? "border-t-0" : "border-b-0"),
    !fill && error && chromeBorderErrorClass(border),
  );
}
