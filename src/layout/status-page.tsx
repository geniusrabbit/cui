"use client";

import type { ReactNode } from "react";
import { useTranslations } from "../core/i18n";
import { Button } from "../ui/button";
import { useAppLayout } from "./app-layout-context";
import { GeneralLayout } from "./general-layout";

export type StatusPageKind = 404 | 500 | 502 | 503 | 504 | "maintenance";

export type StatusPageProps = {
  /** Picks the built-in text. */
  kind: StatusPageKind;
  /** Logo with the product name. Not shown inside `AppLayout`. */
  brand?: ReactNode;
  title?: string;
  description?: ReactNode;
  /** "Go to the main page" link. Leave it out when that page is down too. */
  homeHref?: string;
  /** "Try again" button: `reset` of a Next.js `error.tsx` or a page reload. */
  onRetry?: () => void;
  /** Extra links, e.g. a status page or support. */
  actions?: ReactNode;
  /** Request ID or time of the error. The user sends it to support. */
  details?: ReactNode;
};

/**
 * Not found, server error or maintenance. Fills the window on its own; inside `AppLayout` it keeps the menu.
 * Renders without `CuiProvider` too, for static files of a web server.
 */
export function StatusPage({
  kind,
  brand,
  title: titleProp,
  description,
  homeHref,
  onRetry,
  actions,
  details,
}: StatusPageProps) {
  const t = useTranslations(`statusPage.${kind}`);
  const tCommon = useTranslations("statusPage");
  const { insideApp } = useAppLayout();
  const title = titleProp ?? t("title");
  const Title = insideApp ? "p" : "h1";

  const content = (
    <div className="mx-auto max-w-md text-center">
      {kind === "maintenance" ? null : (
        <p className="font-mono text-6xl font-semibold tracking-tight text-border-strong" aria-hidden="true">
          {kind}
        </p>
      )}
      <Title className="mt-4 text-2xl font-semibold tracking-tight text-foreground">{title}</Title>
      <p className="mt-2 text-sm text-muted">{description ?? t("description")}</p>
      {homeHref || onRetry || actions ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onRetry ? <Button onClick={onRetry}>{tCommon("retry")}</Button> : null}
          {homeHref ? (
            <Button href={homeHref} variant={onRetry ? "secondary" : "primary"}>
              {tCommon("home")}
            </Button>
          ) : null}
          {actions}
        </div>
      ) : null}
      {details ? <p className="mt-8 break-all font-mono text-xs text-subtle">{details}</p> : null}
    </div>
  );

  if (insideApp) {
    return (
      <GeneralLayout title={title}>
        <div className="py-24">{content}</div>
      </GeneralLayout>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background px-4 py-6">
      {brand ? (
        <div className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-foreground [&_svg]:h-7 [&_svg]:w-7">
          {brand}
        </div>
      ) : null}
      <main className="flex flex-1 items-center justify-center py-12">{content}</main>
    </div>
  );
}
