"use client";

import { useTranslations } from "../../core/i18n";
import { PencilIcon } from "../icons";
import { cn } from "../../lib/cn";
import { useRef, useState } from "react";

export interface InlineEditProps {
  /** Current saved value */
  value: string;
  /** Called when the user commits a new value (blur or Enter). May be async. */
  onSave: (value: string) => Promise<void> | void;
  /** Extra className applied to both the display container and the input */
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  "aria-label"?: string;
}

export function InlineEdit({
  value,
  onSave,
  className,
  disabled = false,
  placeholder: placeholderProp,
  "aria-label": ariaLabel,
}: InlineEditProps) {
  const t = useTranslations("common");
  const placeholder = placeholderProp ?? t("clickToEdit");
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync external value when not editing
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue && !isEditing) {
    setPrevValue(value);
    setDraft(value);
  }

  function startEditing() {
    if (disabled || isEditing) return;
    setDraft(value);
    setIsEditing(true);
  }

  async function commit() {
    const trimmed = draft.trim();
    if (!trimmed || trimmed === value) {
      cancel();
      return;
    }
    setIsSaving(true);
    try {
      await onSave(trimmed);
    } finally {
      setIsSaving(false);
      setIsEditing(false);
    }
  }

  function cancel() {
    setDraft(value);
    setIsEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      commit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancel();
    }
  }

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        autoFocus
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        disabled={isSaving}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={cn(
          "block w-full min-w-0 rounded-md border border-info-400 bg-transparent px-2 py-0.5 outline-none ring-2 ring-info-100 transition-colors",
          "dark:border-info-500 dark:ring-info-950",
          isSaving && "opacity-60",
          className,
        )}
      />
    );
  }

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel ?? t("editValue", { value: value || placeholder })}
      onClick={startEditing}
      onKeyDown={(e) => e.key === "Enter" && startEditing()}
      className={cn(
        "group/ie inline-flex cursor-text items-center gap-1 rounded-md px-2 py-0.5 transition-all select-none",
        "ring-0 hover:ring-1 hover:ring-border-strong dark:hover:ring-ink-600",
        "hover:bg-background/50 dark:hover:bg-surface-hover/40",
        disabled && "pointer-events-none opacity-60",
        className,
      )}
    >
      {value ? (
        <span className="min-w-0 truncate">{value}</span>
      ) : (
        <span className="min-w-0 truncate text-subtle">{placeholder}</span>
      )}
      <PencilIcon
        className="h-3.5 w-3.5 shrink-0 text-subtle opacity-0 transition-opacity group-hover/ie:opacity-100"
        aria-hidden="true"
      />
    </div>
  );
}
