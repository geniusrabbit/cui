'use client';

import { useTranslations } from "../core/i18n";
import { cn } from "../lib/cn";
import { MenuIcon, SidebarCollapseIcon } from "../ui/icons";
import { useSidebar } from "./sidebar/sidebar-context";

export type SidebarToggleProps = {
  className?: string;
};

export function SidebarToggle({ className }: SidebarToggleProps) {
  const t = useTranslations("nav");
  const { toggle, collapsed, isDesktop, mobileOpen } = useSidebar();
  const expanded = isDesktop ? !collapsed : mobileOpen;

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn(
        'inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800',
        className,
      )}
      aria-label={t(expanded ? "collapseMenu" : "expandMenu")}
      aria-expanded={expanded}
    >
      {expanded ? <SidebarCollapseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
    </button>
  );
}
