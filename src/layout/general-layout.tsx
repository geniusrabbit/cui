'use client';

import { useAppLayout } from "./app-layout-context";
import { HeaderBreadcrumbs, type HeaderCrumb } from "./header-breadcrumbs";
import type { ReactNode } from 'react';
import { useTranslations } from "../core/i18n";
import { cn } from "../lib/cn";
import { InlineEdit } from "../ui/inline-edit";
import { SidebarToggle } from "./sidebar-toggle";
import { ThemeToggle } from "./theme-toggle";
import { UtcClock } from "./utc-clock";
import {
  PageActionsMenu,
  type PageAction,
} from "./page-actions-menu";

export type GeneralLayoutTitleEdit = {
  onCommit: (next: string) => void | Promise<void>;
  disabled?: boolean;
  ariaLabel?: string;
};

export type GeneralLayoutProps = {
  title: string;
  /** Replaces the title `h1` with any node. For a path use `breadcrumbs`. */
  heading?: ReactNode;
  /** Path to this page. The last crumb is the page itself; replaces the title. */
  breadcrumbs?: HeaderCrumb[];
  /** Same visual size as the title row (e.g. section icon or EntityStatusIndicator). */
  icon?: ReactNode;
  /** When set, title renders as inline-editable. Omit = static title. */
  titleEdit?: GeneralLayoutTitleEdit;
  actions?: PageAction[];
  /** Right side of the header. Default: `headerTrailing` of `AppLayout`, or the UTC clock and theme switch. */
  trailing?: ReactNode;
  children: ReactNode;
  className?: string;
};

export type { PageAction };

export function GeneralLayout({
  title,
  heading: headingProp,
  breadcrumbs,
  icon,
  titleEdit,
  actions,
  trailing,
  children,
  className,
}: GeneralLayoutProps) {
  const t = useTranslations('common');
  const { headerTrailing } = useAppLayout();
  const heading =
    headingProp ?? (breadcrumbs?.length ? <HeaderBreadcrumbs crumbs={breadcrumbs} /> : null);
  const showActions = (actions?.length ?? 0) > 0;

  const defaultTrailing = (
    <div className="flex h-7 items-center gap-1">
      <UtcClock />
      <ThemeToggle />
    </div>
  );

  return (
    <div className={cn('flex flex-col', className)}>
      <header
        className={cn(
          'sticky top-0 z-40 flex items-center justify-between gap-2 px-4 pb-1.5 pt-1.5 lg:px-6',
          'bg-gradient-to-b from-slate-50/90 via-slate-50/70 to-slate-50/0',
          'backdrop-blur-md backdrop-saturate-150',
          'dark:from-background/90 dark:via-background/65 dark:to-background/0',
        )}
      >
        <div
          className={cn(
            'flex h-7 min-w-0 items-center gap-1.5',
            !!heading && 'flex-1 overflow-hidden',
          )}
        >
          <SidebarToggle className="shrink-0 border-0 lg:hidden" />

          {icon ? (
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center self-center overflow-visible text-slate-600 dark:text-slate-200 [&_svg]:h-4 [&_svg]:w-4">
              {icon}
            </span>
          ) : null}

          {heading ? (
            heading
          ) : titleEdit ? (
            <InlineEdit
              value={title}
              onSave={titleEdit.onCommit}
              disabled={titleEdit.disabled}
              aria-label={titleEdit.ariaLabel ?? title}
              className="h-7 min-w-0 py-0 text-sm font-medium leading-none text-slate-900 dark:text-foreground"
            />
          ) : (
            <h1 className="flex h-7 min-w-0 items-center truncate text-sm font-medium leading-none text-slate-900 dark:text-foreground">
              {title}
            </h1>
          )}

          {showActions ? (
            <span className="inline-flex h-7 shrink-0 items-center self-center">
              <PageActionsMenu
                actions={actions!}
                ariaLabel={t("pageActions")}
              />
            </span>
          ) : null}
        </div>

        <div className="flex h-7 shrink-0 items-center">{trailing ?? headerTrailing ?? defaultTrailing}</div>
      </header>

      <div className="px-4 pb-4 lg:px-6 lg:pb-6">{children}</div>
    </div>
  );
}
