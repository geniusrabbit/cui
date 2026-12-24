"use client";

import { useTranslations } from "../core/i18n";
import { AccountPicker, type AccountPickerOption } from "../forms/account-picker";
import { Avatar } from "../ui/avatar";
import { Button } from "../ui/button";
import { Callout } from "../ui/callout";
import { CheckIcon } from "../ui/icons";
import type { ReactNode } from "react";

export type ConnectAppFormProps = {
  /** Who asks for access. The name comes from the application itself, so it proves nothing. */
  app: { name: string; logoUrl?: string | null };
  /** Where the access goes. Its host is always shown: this is what the user can check. */
  redirectUri: string;
  /** Signed-in user. */
  user: { name: string; avatarUrl?: string | null };
  /** Signs out and returns to the same request. */
  onUserChange?: () => void;
  accounts: AccountPickerOption[];
  accountId: string | null;
  onAccountChange: (id: string) => void;
  /** What the application will be able to do, in plain words rather than scope names. */
  permissions?: string[];
  onAllow: () => void;
  onDeny: () => void;
  submitting?: boolean;
  error?: ReactNode;
};

function redirectTarget(uri: string) {
  try {
    const { protocol, host } = new URL(uri);
    return protocol === "https:" ? host : `${protocol}//${host}`;
  } catch {
    return uri;
  }
}

/** Access of an external application (MCP client, OAuth) to one account. Goes into `AuthLayout`. */
export function ConnectAppForm({
  app,
  redirectUri,
  user,
  onUserChange,
  accounts,
  accountId,
  onAccountChange,
  permissions = [],
  onAllow,
  onDeny,
  submitting = false,
  error,
}: ConnectAppFormProps) {
  const t = useTranslations("connect");
  const canAllow = accounts.some((account) => account.id === accountId && !account.disabled);

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (canAllow && !submitting) onAllow();
      }}
    >
      {error ? <Callout variant="error">{error}</Callout> : null}

      <div className="flex items-center gap-3">
        <Avatar name={app.name} url={app.logoUrl} className="h-10 w-10" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{app.name}</p>
          <p className="break-all text-xs text-muted">
            {t("redirect", { target: redirectTarget(redirectUri) })}
          </p>
        </div>
      </div>

      <AccountPicker
        label={t("chooseAccount")}
        accounts={accounts}
        value={accountId}
        onChange={onAccountChange}
      />

      {permissions.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm font-medium text-ink-700 dark:text-ink-300">{t("permissions")}</p>
          <ul className="space-y-1.5">
            {permissions.map((permission) => (
              <li key={permission} className="flex items-start gap-2 text-sm text-foreground">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-success-600" />
                {permission}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" size="lg" disabled={submitting} onClick={onDeny}>
          {t("deny")}
        </Button>
        <Button type="submit" size="lg" loading={submitting} disabled={!canAllow}>
          {t("allow")}
        </Button>
      </div>

      <div className="flex items-center gap-2 border-t border-border pt-4 text-xs text-muted">
        <Avatar name={user.name} url={user.avatarUrl} className="h-6 w-6" />
        <span className="min-w-0 flex-1 truncate">{t("signedInAs", { name: user.name })}</span>
        {onUserChange ? (
          <button
            type="button"
            onClick={onUserChange}
            className="shrink-0 font-medium text-info-600 hover:text-info-700 dark:text-accent dark:hover:text-accent-hover"
          >
            {t("changeUser")}
          </button>
        ) : null}
      </div>
    </form>
  );
}
