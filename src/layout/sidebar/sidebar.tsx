'use client';

import { useTranslations } from "../../core/i18n";
import { useState, type ReactNode } from 'react';
import { cn } from "../../lib/cn";
import { CloseIcon } from "../../ui/icons";
import { SidebarToggle } from "../sidebar-toggle";
import type { NavSection } from "./types";
import { NavSectionComponent } from "./nav-section";
import {
  SIDEBAR_WIDTH_COLLAPSED,
  useSidebar,
} from "./sidebar-context";
import { SidebarResizeHandle } from "./sidebar-resize-handle";

export type SidebarProps = {
  sections: NavSection[];
  /** Logo or product name beside the collapse button. Hidden while collapsed. */
  brand?: ReactNode;
  /** Build version under the menu. Hidden while collapsed. */
  version?: ReactNode;
  /** Pinned to the bottom, usually `UserMenu`. */
  footer?: ReactNode;
  className?: string;
};

export function Sidebar({ sections, brand, version, footer, className }: SidebarProps) {
  const { mobileOpen, collapsed, isDesktop, width, closeMobile } = useSidebar();
  const t = useTranslations("nav");
  const [edgeActive, setEdgeActive] = useState(false);
  const desktopCollapsed = collapsed && isDesktop;
  const canResize = isDesktop && !collapsed;

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 flex h-full max-h-screen min-h-0 flex-col overflow-hidden border-r bg-white transition-[width,transform,border-color] duration-200',
        'dark:bg-surface',
        edgeActive
          ? 'border-slate-400 dark:border-muted'
          : 'border-slate-200 dark:border-border',
        mobileOpen ? 'translate-x-0' : '-translate-x-full',
        'lg:static lg:translate-x-0',
        className,
      )}
      style={{
        width: isDesktop
          ? desktopCollapsed
            ? SIDEBAR_WIDTH_COLLAPSED
            : width
          : 240,
      }}
    >
      <div
        className={cn(
          'hidden items-center gap-2 pt-1.5 lg:flex',
          desktopCollapsed ? 'justify-center px-2' : 'px-4',
        )}
      >
          <SidebarToggle className="border-0 text-slate-500 hover:bg-slate-100 dark:text-muted dark:hover:bg-surface-hover" />
          {brand && !desktopCollapsed ? <div className="min-w-0 flex-1 truncate">{brand}</div> : null}
      </div>

      <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-border lg:hidden">
        {brand ?? (
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t("menu")}</span>
        )}
        <button
          type="button"
          onClick={closeMobile}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label={t("closeMenu")}
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-2 py-4 lg:overflow-x-hidden">
        <div className={cn('space-y-5', desktopCollapsed && 'space-y-2')}>
          {sections.map((section, index) => (
            <NavSectionComponent
              key={section.title}
              section={section}
              allSections={sections}
              collapsed={desktopCollapsed}
              showDivider={desktopCollapsed && index > 0}
              onItemClick={closeMobile}
            />
          ))}
        </div>
        {version && !desktopCollapsed ? (
          <div className="min-w-0 truncate px-3 pt-4 font-mono text-[11px] leading-4 text-slate-400 dark:text-muted">
            {version}
          </div>
        ) : null}
      </nav>

      {footer ? (
        <div
          className={cn(
            'border-t border-slate-200 p-2 dark:border-border',
            desktopCollapsed && 'flex justify-center',
          )}
        >
          {footer}
        </div>
      ) : null}

      {canResize ? (
        <SidebarResizeHandle
          edgeActive={edgeActive}
          onEdgeActiveChange={setEdgeActive}
        />
      ) : null}
    </aside>
  );
}
