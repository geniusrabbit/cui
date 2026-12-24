"use client";

import { useMemo, type ElementType, type ReactNode } from "react";
import { ConfirmProvider } from "../ui/confirm-dialog";
import { NotificationProvider, type NotificationPosition } from "../ui/notifications";
import { WindowFileDropProvider } from "../ui/window-file-drop";
import { CuiContext, type CuiContextValue } from "./context";
import { en, ru, type CuiMessages, type CuiMessagesOverride } from "./messages";

export type CuiProviderProps = {
  children: ReactNode;
  /** Router link (`next/link`, a React Router wrapper). Must accept `href`. Default `<a>`. */
  linkComponent?: ElementType;
  /** Current path without the query string, from the router. */
  pathname?: string;
  /** `ru…` picks the built-in Russian copy, anything else English. Also names months and weekdays. */
  locale?: string;
  /** Overrides for single strings, or a whole translation. */
  messages?: CuiMessagesOverride;
  /** Replaces the round spinner in empty loading tables, e.g. an animated logo. */
  brandSpinner?: ReactNode;
  notificationPosition?: NotificationPosition;
  /** Auto-dismiss of notifications, ms. */
  notificationDuration?: number;
};

function mergeMessages<T extends object>(base: T, override: object | undefined): T {
  if (!override) return base;
  const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(override)) {
    if (value === undefined) continue;
    const current = result[key];
    result[key] =
      typeof value === "object" && value !== null && typeof current === "object" && current !== null
        ? mergeMessages(current, value)
        : value;
  }
  return result as T;
}

function builtInMessages(locale: string): CuiMessages {
  return locale.toLowerCase().split("-")[0] === "ru" ? ru : en;
}

/**
 * Mount once at the application root. Connects cui to the router and the language,
 * and mounts notifications, confirm dialogs and window-wide file drop.
 */
export function CuiProvider({
  children,
  linkComponent = "a",
  pathname = "",
  locale = "en",
  messages,
  brandSpinner,
  notificationPosition = "bottom-right",
  notificationDuration = 5000,
}: CuiProviderProps) {
  const value = useMemo<CuiContextValue>(
    () => ({
      linkComponent,
      pathname,
      locale,
      messages: mergeMessages(builtInMessages(locale), messages),
      brandSpinner,
    }),
    [linkComponent, pathname, locale, messages, brandSpinner],
  );

  return (
    <CuiContext.Provider value={value}>
      <NotificationProvider position={notificationPosition} duration={notificationDuration}>
        <ConfirmProvider>
          <WindowFileDropProvider>{children}</WindowFileDropProvider>
        </ConfirmProvider>
      </NotificationProvider>
    </CuiContext.Provider>
  );
}
