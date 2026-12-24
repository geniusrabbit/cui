'use client';

import Link from "../../core/link";
import { usePathname } from "../../core/navigation";
import { useLayoutEffect, useRef } from 'react';
import { cn } from "../../lib/cn";

export type LinkTab = {
  href: string;
  label: string;
  /** Match only the exact pathname. Default matches href and href/… */
  exact?: boolean;
};

export type LinkTabsProps = {
  label: string;
  tabs: LinkTab[];
  className?: string;
};

function isLinkTabActive(pathname: string, tab: LinkTab) {
  if (tab.exact) return pathname === tab.href;
  return pathname === tab.href || pathname.startsWith(`${tab.href}/`);
}

export function LinkTabs({ label, tabs, className }: LinkTabsProps) {
  const pathname = usePathname();
  const listRef = useRef<HTMLElement>(null);
  const activeRef = useRef<HTMLAnchorElement>(null);
  const activeHref = tabs.find((tab) => isLinkTabActive(pathname, tab))?.href;

  useLayoutEffect(() => {
    const list = listRef.current;
    const link = activeRef.current;
    if (!list || !link) return;
    const left = link.offsetLeft;
    const right = left + link.offsetWidth;
    const viewLeft = list.scrollLeft;
    const viewRight = viewLeft + list.clientWidth;
    if (left < viewLeft) {
      list.scrollLeft = left;
    } else if (right > viewRight) {
      list.scrollLeft = right - list.clientWidth;
    }
  }, [activeHref]);

  return (
    <div className={cn('border-b border-slate-200 dark:border-border', className)}>
      <nav
        ref={listRef}
        aria-label={label}
        className="flex flex-nowrap gap-1 overflow-x-auto overflow-y-hidden overscroll-x-contain [touch-action:pan-x] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab) => {
          const active = isLinkTabActive(pathname, tab);
          const ariaCurrent = active ? 'page' : undefined;
          return (
            <Link
              key={tab.href}
              ref={active ? activeRef : undefined}
              href={tab.href}
              aria-current={ariaCurrent}
              className={cn(
                'group shrink-0 whitespace-nowrap border-b-2 px-1 py-1 text-sm font-medium -mb-px transition-colors',
                active
                  ? 'border-slate-900 text-slate-900 dark:border-slate-100 dark:text-slate-100'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-foreground',
              )}
            >
              <span className="block rounded-lg px-3 py-1 group-hover:bg-slate-100 dark:group-hover:bg-surface-hover">
                {tab.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
