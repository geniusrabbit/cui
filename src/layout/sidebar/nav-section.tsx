'use client';

import { usePathname } from "../../core/navigation";
import type { NavSection } from "./types";
import { NavItemComponent } from "./nav-item";
import { resolveActiveHref } from "./nav-utils";

export type NavSectionComponentProps = {
  section: NavSection;
  allSections: NavSection[];
  collapsed?: boolean;
  showDivider?: boolean;
  onItemClick?: () => void;
};

export function NavSectionComponent({
  section,
  allSections,
  collapsed = false,
  showDivider = false,
  onItemClick,
}: NavSectionComponentProps) {
  const pathname = usePathname();
  const activeHref = resolveActiveHref(pathname, allSections);

  return (
    <div>
      {showDivider ? (
        <hr className="mx-2 mb-2 border-slate-200 dark:border-slate-800" />
      ) : null}
      {!collapsed ? (
        <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
          {section.title}
        </p>
      ) : null}
      <ul className="space-y-0.5">
        {section.items.map((item) => (
          <NavItemComponent
            key={item.href}
            item={item}
            activeHref={activeHref}
            collapsed={collapsed}
            onClick={onItemClick}
          />
        ))}
      </ul>
    </div>
  );
}
