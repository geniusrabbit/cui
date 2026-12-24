"use client";

import { useId, useState } from "react";
import { useTranslations } from "../core/i18n";
import { cn } from "../lib/cn";
import { Avatar } from "../ui/avatar";
import { SearchBar } from "../ui/search-bar";

export type AccountPickerOption = {
  id: string;
  name: string;
  /** Second line: role, ID or the reason why the account is disabled. */
  description?: string;
  avatarUrl?: string | null;
  disabled?: boolean;
};

export type AccountPickerProps = {
  accounts: AccountPickerOption[];
  value: string | null;
  onChange: (id: string) => void;
  /** Question above the list. */
  label: string;
};

const SEARCH_FROM = 8;

/** Choice of one account. A search field appears from eight accounts. */
export function AccountPicker({ accounts, value, onChange, label }: AccountPickerProps) {
  const t = useTranslations("common");
  const name = useId();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visible = accounts.filter(
    (account) =>
      account.name.toLowerCase().includes(needle) ||
      account.description?.toLowerCase().includes(needle),
  );

  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="text-sm font-medium text-ink-700 dark:text-ink-300">{label}</legend>
      {accounts.length >= SEARCH_FROM ? (
        <SearchBar value={query} onSearch={setQuery} debounceMs={0} />
      ) : null}
      <div className="max-h-64 overflow-y-auto rounded-lg border border-border">
        {visible.length === 0 ? (
          <p className="px-3 py-4 text-center text-sm text-muted">
            {t(accounts.length === 0 ? "noOptions" : "noMatchingOptions")}
          </p>
        ) : null}
        {visible.map((account) => (
          <label
            key={account.id}
            className={cn(
              "flex items-center gap-3 border-b border-border px-3 py-2.5 transition-colors last:border-b-0 has-focus-visible:ring-2 has-focus-visible:ring-inset has-focus-visible:ring-accent/40",
              account.disabled
                ? "cursor-not-allowed opacity-50"
                : "cursor-pointer hover:bg-surface-hover",
            )}
          >
            <Avatar name={account.name} url={account.avatarUrl} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-foreground">{account.name}</span>
              {account.description ? (
                <span className="block truncate text-xs text-muted">{account.description}</span>
              ) : null}
            </span>
            <input
              type="radio"
              name={name}
              value={account.id}
              checked={account.id === value}
              disabled={account.disabled}
              onChange={() => onChange(account.id)}
              className="h-4 w-4 shrink-0 accent-accent focus:outline-none dark:[color-scheme:dark]"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
