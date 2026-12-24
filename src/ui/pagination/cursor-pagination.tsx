"use client";

import { useTranslations } from "../../core/i18n";
import { Button } from "../button";

export type CursorPaginationProps = {
  page: number;
  hasNextPage: boolean;
  onPrevious: () => void;
  onNext: () => void;
  disabled?: boolean;
};

export function CursorPagination({
  page,
  hasNextPage,
  onPrevious,
  onNext,
  disabled = false,
}: CursorPaginationProps) {
  const t = useTranslations("common.pagination");
  const isFirstPage = page <= 1;
  const isPreviousDisabled = disabled || isFirstPage;
  const isNextDisabled = disabled || !hasNextPage;

  if (isFirstPage && !hasNextPage) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <p className="text-slate-500 dark:text-slate-400">{t("page", { page })}</p>
      <div className="flex items-center gap-1">
        <Button variant="secondary" size="sm" disabled={isPreviousDisabled} onClick={onPrevious}>
          {t("previous")}
        </Button>
        <Button variant="secondary" size="sm" disabled={isNextDisabled} onClick={onNext}>
          {t("next")}
        </Button>
      </div>
    </div>
  );
}
