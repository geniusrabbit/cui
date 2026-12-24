"use client";

import { Fragment, type ReactNode } from "react";
import Link from "../../core/link";
import { Dropdown, DropdownItem } from "../dropdown";
import { Button } from "../button";
import { EllipsisIcon } from "../icons";
import { Tooltip } from "../tooltip";
import { cn } from "../../lib/cn";

export type TableRowAction = {
  id: string;
  label: string;
  onClick?: () => void;
  /** Soft navigation. Opens a drawer intercept the same way as an Edit `Link`. */
  href?: string;
  icon?: ReactNode;
  destructive?: boolean;
  disabled?: boolean;
};

export type TableRowActionsMenuProps = {
  actions: TableRowAction[];
  ariaLabel: string;
};

export function TableRowActionsMenu({
  actions,
  ariaLabel,
}: TableRowActionsMenuProps) {
  if (actions.length === 0) {
    return null;
  }

  // A line sets destructive actions (Delete) apart when other actions come first.
  const firstDestructive = actions.findIndex((action) => action.destructive);
  const separatorBefore = firstDestructive > 0 ? firstDestructive : -1;

  return (
    <Dropdown
      align="right"
      trigger={
        <Tooltip content={ariaLabel}>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            type="button"
            aria-label={ariaLabel}
            startIcon={
              <EllipsisIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            }
          />
        </Tooltip>
      }
    >
      {actions.map((action, index) => {
        const separator =
          index === separatorBefore ? (
            <div
              role="separator"
              className="-mx-1 my-1 border-t border-slate-100 dark:border-border"
            />
          ) : null;
        if (action.href) {
          return (
            <Fragment key={action.id}>
              {separator}
              <Link
                href={action.href}
                aria-disabled={action.disabled || undefined}
                className={cn(
                  "flex w-full items-center gap-2 px-4 py-2 text-sm transition-colors",
                  action.destructive
                    ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                    : "text-slate-700 hover:bg-slate-100 dark:text-foreground dark:hover:bg-surface-hover",
                  action.disabled && "pointer-events-none opacity-50",
                )}
              >
                {action.icon ? (
                  <span className="h-4 w-4">{action.icon}</span>
                ) : null}
                {action.label}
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
              disabled={action.disabled}
              onClick={action.onClick}
            >
              {action.label}
            </DropdownItem>
          </Fragment>
        );
      })}
    </Dropdown>
  );
}
