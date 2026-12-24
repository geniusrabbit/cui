'use client';

import { useState } from 'react';
import Link from "../../core/link";
import { useTranslations } from "../../core/i18n";
import { cn } from "../../lib/cn";
import { ChevronRightIcon } from "../../ui/icons";
import type { NavItem } from "./types";
import { NavIcon } from "./nav-icon";

export type NavItemComponentProps = {
  item: NavItem;
  activeHref: string | null;
  collapsed?: boolean;
  onClick?: () => void;
  depth?: number;
};

export function NavItemComponent({
  item,
  activeHref,
  collapsed = false,
  onClick,
  depth = 0,
}: NavItemComponentProps) {
  const t = useTranslations('nav');
  const isActive = activeHref === item.href;
  const hasChildren = !!item.children?.length;
  const isNested = depth > 0;
  const isChildActive =
    hasChildren && item.children!.some((child) => child.href === activeHref);
  const routeOpen = isActive || !!isChildActive;
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const open = userOpen ?? routeOpen;

  const linkClassName = cn(
    'flex items-center rounded-lg transition-colors',
    collapsed && !isNested ? 'justify-center px-2 py-2' : 'gap-3',
    isNested ? 'px-2 py-1.5 text-xs' : collapsed && !isNested ? 'text-sm' : 'px-3 py-2 text-sm',
    isActive || isChildActive
      ? 'bg-blue-50 font-medium text-blue-700 dark:bg-surface-hover dark:text-accent'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-muted dark:hover:bg-surface-hover dark:hover:text-foreground',
  );

  if (collapsed && !isNested && hasChildren) {
    return (
      <li className="group relative">
        <Link
          href={item.href}
          aria-current={isActive ? "page" : undefined}
          onClick={onClick}
          className={linkClassName}
          title={item.label}
          aria-label={item.label}
        >
          {item.icon ? (
            <span
              className={cn(
                'flex-shrink-0',
                isActive || isChildActive
                  ? 'text-blue-600 dark:text-accent'
                  : 'text-slate-400 dark:text-muted',
              )}
            >
              <NavIcon icon={item.icon} />
            </span>
          ) : null}
        </Link>

        <div className="invisible absolute left-full top-0 z-50 ml-2 min-w-44 rounded-lg border border-slate-200 bg-white py-1 opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100 dark:border-slate-800 dark:bg-slate-950">
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
            {item.label}
          </p>
          <ul className="space-y-0.5 px-1 pb-1">
            {item.children!.map((child) => (
              <NavItemComponent
                key={child.href}
                item={child}
                activeHref={activeHref}
                onClick={onClick}
                depth={depth + 1}
              />
            ))}
          </ul>
        </div>
      </li>
    );
  }

  const showToggle = hasChildren && !isNested && !collapsed;

  return (
    <li>
      <div className={showToggle ? 'relative' : undefined}>
        <Link
          href={item.href}
          aria-current={isActive ? "page" : undefined}
          onClick={() => {
            if (showToggle) setUserOpen(true);
            onClick?.();
          }}
          className={cn(linkClassName, showToggle && 'pr-8')}
          title={collapsed && !isNested ? item.label : undefined}
          aria-label={collapsed && !isNested ? item.label : undefined}
        >
          {!isNested && item.icon ? (
            <span
              className={cn(
                'flex-shrink-0',
                isActive || isChildActive
                  ? 'text-blue-600 dark:text-accent'
                  : 'text-slate-400 dark:text-muted',
              )}
            >
              <NavIcon icon={item.icon} />
            </span>
          ) : null}
          {!collapsed || isNested ? <span className="flex-1 truncate">{item.label}</span> : null}
        </Link>
        {showToggle ? (
          <button
            type="button"
            aria-expanded={open}
            aria-label={
              open
                ? t('collapseSection', { section: item.label })
                : t('expandSection', { section: item.label })
            }
            onClick={() => setUserOpen(!open)}
            className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/80 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-white/10 dark:hover:text-foreground"
          >
            <ChevronRightIcon
              className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-90')}
            />
          </button>
        ) : null}
      </div>

      {hasChildren && !collapsed && open ? (
        <ul
          className={cn(
            'mt-1 space-y-0.5 border-l border-slate-200 pl-3 dark:border-slate-800',
            isNested ? 'ml-2' : 'ml-3',
          )}
        >
          {item.children!.map((child) => (
            <NavItemComponent
              key={child.href}
              item={child}
              activeHref={activeHref}
              onClick={onClick}
              depth={depth + 1}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
