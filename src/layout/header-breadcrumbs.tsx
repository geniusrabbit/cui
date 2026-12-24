'use client';

import { useTranslations } from "../core/i18n";
import Link from "../core/link";
import { ChevronRightIcon } from "../ui/icons";

export type HeaderCrumb = {
  label: string;
  href?: string;
};

export type HeaderBreadcrumbsProps = {
  crumbs: HeaderCrumb[];
  /** Accessible name of the `nav`. */
  ariaLabel?: string;
};

/** Breadcrumb row for `GeneralLayout` `heading`. The last crumb is the current page. */
export function HeaderBreadcrumbs({ crumbs, ariaLabel }: HeaderBreadcrumbsProps) {
  const t = useTranslations("common");
  return (
    <nav
      aria-label={ariaLabel ?? t("breadcrumbs")}
      className="flex h-7 min-w-0 flex-1 items-center gap-1.5 text-sm font-medium leading-none"
    >
      {crumbs.map((crumb, index) => {
        const last = index === crumbs.length - 1;
        const className =
          'block h-7 min-w-0 truncate leading-7 ' +
          (last
            ? 'text-slate-900 dark:text-foreground'
            : 'text-slate-500 transition-colors hover:text-slate-900 dark:text-muted dark:hover:text-foreground');
        return (
          <span key={`${crumb.href ?? 'current'}-${index}`} className="contents">
            {index > 0 ? (
              <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-muted" />
            ) : null}
            {last || !crumb.href ? (
              <span title={crumb.label} className={className} aria-current={last ? 'page' : undefined}>
                {crumb.label}
              </span>
            ) : (
              <Link href={crumb.href} title={crumb.label} className={className}>
                {crumb.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
