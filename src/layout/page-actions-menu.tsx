'use client';

import { useTranslations } from "../core/i18n";
import Link from "../core/link";
import { Fragment, type ReactNode } from 'react';
import { EllipsisIcon } from "../ui/icons";
import { Dropdown, DropdownItem, withDropdownOpenHover } from "../ui/dropdown";
import { cn } from "../lib/cn";

export type PageAction = {
  id: string;
  label: string;
  onClick?: () => void;
  href?: string;
  icon?: ReactNode;
  destructive?: boolean;
  shortcut?: string;
  /** Draws a full-width rule above this item. */
  separated?: boolean;
};

/** Rows of a `Dropdown` built from `PageAction`. */
export function PageActionItems({ actions }: { actions: PageAction[] }) {
  return (
    <>
      {actions.map((action) => {
        const label = (
          <span className="flex w-full items-center justify-between gap-3">
            <span>{action.label}</span>
            {action.shortcut ? (
              <span className="text-xs text-slate-400 dark:text-muted">{action.shortcut}</span>
            ) : null}
          </span>
        );
        const separator = action.separated ? (
          <div
            role="separator"
            className="-mx-1 border-t border-slate-100 dark:border-border"
          />
        ) : null;

        if (action.href) {
          return (
            <Fragment key={action.id}>
              {separator}
              <Link
                href={action.href}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                  action.destructive
                    ? 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-foreground dark:hover:bg-surface-hover',
                )}
              >
                {action.icon ? <span className="h-4 w-4">{action.icon}</span> : null}
                {label}
              </Link>
            </Fragment>
          );
        }

        return (
          <Fragment key={action.id}>
            {separator}
            <DropdownItem
              icon={action.icon}
              destructive={action.destructive}
              onClick={action.onClick}
            >
              {label}
            </DropdownItem>
          </Fragment>
        );
      })}
    </>
  );
}

export type PageActionsMenuProps = {
  actions: PageAction[];
  ariaLabel?: string;
  className?: string;
};

export function PageActionsMenu({
  actions,
  ariaLabel: ariaLabelProp,
  className,
}: PageActionsMenuProps) {
  const t = useTranslations("common");
  const ariaLabel = ariaLabelProp ?? t("pageActions");
  if (actions.length === 0) {
    return null;
  }

  return (
    <Dropdown
      align="left"
      className={cn('shrink-0', className)}
      trigger={
        <button
          type="button"
          className={withDropdownOpenHover(
            'inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-muted dark:hover:bg-surface-hover dark:hover:text-foreground',
          )}
          aria-label={ariaLabel}
        >
          <EllipsisIcon className="h-4 w-4" />
        </button>
      }
    >
      <PageActionItems actions={actions} />
    </Dropdown>
  );
}
