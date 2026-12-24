"use client";

import { cn } from "../lib/cn";
import { Dropdown, withDropdownOpenHover } from "../ui/dropdown";
import { PageActionItems, type PageAction } from "./page-actions-menu";
import { useSidebar } from "./sidebar/sidebar-context";

export type UserMenuProps = {
  name: string;
  /** Account or role under the name. */
  subtitle?: string;
  avatarUrl?: string | null;
  /** Menu rows: settings, account switch, sign out. */
  actions: PageAction[];
};

function Avatar({ name, url }: { name: string; url?: string | null }) {
  if (url) {
    return <img src={url} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />;
  }
  return (
    <span
      aria-hidden="true"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-100"
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

/** User block for `sidebarFooter` of `AppLayout`. Shrinks to the avatar with a collapsed menu. */
export function UserMenu({ name, subtitle, avatarUrl, actions }: UserMenuProps) {
  const { collapsed, isDesktop } = useSidebar();
  const compact = collapsed && isDesktop;

  return (
    <Dropdown
      align="left"
      className={compact ? undefined : "w-full"}
      trigger={
        <button
          type="button"
          aria-label={name}
          aria-haspopup="menu"
          className={cn(
            withDropdownOpenHover(
              "flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-slate-100 dark:hover:bg-surface-hover",
            ),
            !compact && "w-full",
          )}
        >
          <Avatar name={name} url={avatarUrl} />
          {compact ? null : (
            <span className="min-w-0 text-left">
              <span className="block truncate text-xs font-medium leading-none text-slate-900 dark:text-slate-100">
                {name}
              </span>
              {subtitle ? (
                <span className="mt-1 block truncate text-xs leading-none text-slate-500 dark:text-muted">
                  {subtitle}
                </span>
              ) : null}
            </span>
          )}
        </button>
      }
    >
      <PageActionItems actions={actions} />
    </Dropdown>
  );
}
