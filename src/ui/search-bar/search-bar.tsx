'use client';

import { useTranslations } from "../../core/i18n";
import { useEffect, useRef, useState } from 'react';
import { SearchIcon } from "../icons";
import { useFieldChromeBorder } from "../field-chrome-context";
import { cn } from "../../lib/cn";
import { chromeBorderClass, type ChromeBorder } from "../../lib/chrome-border";

export type SearchBarProps = {
  value?: string;
  onSearch: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
  border?: ChromeBorder;
};

export function SearchBar({
  value: initialValue = '',
  onSearch,
  placeholder: placeholderProp,
  debounceMs = 300,
  className,
  border,
}: SearchBarProps) {
  const t = useTranslations("common");
  const placeholder = placeholderProp ?? t("search");
  const resolvedBorder = useFieldChromeBorder(border);
  const [value, setValue] = useState(initialValue);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Latest callback in a ref: callers pass inline arrows, and re-arming the
  // debounce on every new identity re-sent the unchanged value after each
  // parent render (e.g. it reset list pages back to 1).
  const onSearchRef = useRef(onSearch);
  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onSearchRef.current(value), debounceMs);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [value, debounceMs]);

  return (
    <div className={cn('relative', className)}>
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <SearchIcon className="h-4 w-4 text-slate-400" />
      </div>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(
          'h-9 w-full rounded-lg bg-white pl-9 pr-3 text-sm text-slate-900 shadow-sm',
          'placeholder:text-slate-400',
          'focus:outline-none focus:ring-2 focus:ring-slate-200',
          'dark:bg-muted-bg dark:text-foreground dark:placeholder:text-muted',
          'dark:focus:ring-accent/20',
          chromeBorderClass(resolvedBorder),
          resolvedBorder &&
            'focus:border-slate-400 dark:focus:border-accent',
        )}
      />
    </div>
  );
}
