"use client";

import { useState } from "react";
import { useTranslations } from "../core/i18n";
import { cn } from "../lib/cn";
import { Dropdown, DropdownItem, withDropdownOpenHover } from "../ui/dropdown";
import { CheckIcon, LogOutIcon } from "../ui/icons";
import { PageActionItems, type PageAction } from "./page-actions-menu";
import { useSidebar } from "./sidebar/sidebar-context";

export type UserMenuAccount = {
  id: string;
  name: string;
  avatarUrl?: string | null;
};

export type UserMenuProps = {
  name: string;
  /** Account or role under the name. */
  subtitle?: string;
  avatarUrl?: string | null;
  /** Other accounts of the user, without the current one. */
  accounts?: UserMenuAccount[];
  /** Switches to one of `accounts`. */
  onAccountSelect?: (id: string) => void;
  /** Rows between the accounts and "Sign out": settings, install. Give each an icon. */
  actions?: PageAction[];
  /** Adds the "Sign out" row. */
  onSignOut?: () => void;
  /** Fires after the menu opens or closes. Load `accounts` here if they are not known yet. */
  onOpenChange?: (open: boolean) => void;
};

function Avatar({ name, url, size }: { name: string; url?: string | null; size: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (url && url !== failedUrl) {
    return (
      <img
        src={url}
        alt=""
        className={cn("shrink-0 rounded-full object-cover", size)}
        onError={() => setFailedUrl(url)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-border text-xs font-semibold text-ink-700 dark:bg-border-strong dark:text-foreground",
        size,
      )}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

/** User block for `sidebarFooter` of `AppLayout`. Shrinks to the avatar with a collapsed menu. */
export function UserMenu({
  name,
  subtitle,
  avatarUrl,
  accounts = [],
  onAccountSelect,
  actions = [],
  onSignOut,
  onOpenChange,
}: UserMenuProps) {
  const t = useTranslations("nav");
  const { collapsed, isDesktop } = useSidebar();
  const compact = collapsed && isDesktop;

  return (
    <Dropdown
      align="left"
      matchWidth
      onOpenChange={onOpenChange}
      className={compact ? undefined : "w-full"}
      trigger={
        <button
          type="button"
          aria-label={name}
          aria-haspopup="menu"
          className={cn(
            withDropdownOpenHover(
              "flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-surface-hover",
            ),
            !compact && "w-full",
          )}
        >
          <Avatar name={name} url={avatarUrl} size="h-8 w-8" />
          {compact ? null : (
            <span className="min-w-0 text-left">
              <span className="block truncate text-xs font-medium leading-none text-foreground">
                {name}
              </span>
              {subtitle ? (
                <span className="mt-1 block truncate text-xs leading-none text-muted">
                  {subtitle}
                </span>
              ) : null}
            </span>
          )}
        </button>
      }
    >
      {/* One child: the menu itself adds a gap between its children. */}
      <div>
        <div
          className="-mx-1 mb-1 flex cursor-default items-center gap-2 border-b border-border px-4 py-2"
          aria-current="true"
          aria-label={t("currentAccount")}
          onClick={(event) => event.stopPropagation()}
        >
          <Avatar name={name} url={avatarUrl} size="h-6 w-6" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-foreground">{name}</p>
            {subtitle ? <p className="truncate text-xs text-muted">{subtitle}</p> : null}
          </div>
          <CheckIcon className="h-4 w-4 shrink-0 text-accent" />
        </div>
        {accounts.length > 0 ? (
          <div className="-mx-1 mb-1 max-h-60 overflow-y-auto border-b border-border px-1 pb-1">
            {accounts.map((account) => (
              <DropdownItem
                key={account.id}
                type="button"
                aria-label={t("switchAccount", { name: account.name })}
                onClick={() => onAccountSelect?.(account.id)}
              >
                <Avatar name={account.name} url={account.avatarUrl} size="h-6 w-6" />
                <span className="min-w-0 flex-1 truncate text-left">{account.name}</span>
              </DropdownItem>
            ))}
          </div>
        ) : null}
        <PageActionItems actions={actions} />
        {onSignOut ? (
          <DropdownItem
            type="button"
            destructive
            icon={<LogOutIcon className="h-4 w-4" />}
            onClick={onSignOut}
          >
            {t("signOut")}
          </DropdownItem>
        ) : null}
      </div>
    </Dropdown>
  );
}
