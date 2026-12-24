"use client";

import { useTranslations } from "../core/i18n";
import { ToggleGroup } from "../ui/toggle-group";

export type ListDateSort = "createdAt" | "updatedAt";

export type DateSortToggleProps = {
  value: ListDateSort;
  onChange: (value: ListDateSort) => void;
};

/** Newest-first sort switch for list toolbars: Created at / Updated at. */
export function DateSortToggle({ value, onChange }: DateSortToggleProps) {
  const t = useTranslations("common.dateSort");
  return (
    <div role="group" aria-label={t("label")} className="flex items-center gap-2">
      <span aria-hidden className="text-xs text-slate-500 dark:text-muted">
        {t("label")}
      </span>
      <ToggleGroup
        size="sm"
        value={value}
        onChange={onChange}
        options={[
          { value: "createdAt", label: t("createdAt") },
          { value: "updatedAt", label: t("updatedAt") },
        ]}
      />
    </div>
  );
}
