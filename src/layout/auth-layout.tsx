"use client";

import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { FieldChromeContext } from "../ui/field-chrome-context";
import { ThemeToggle } from "./theme-toggle";

export type AuthPromo = {
  title: string;
  description?: ReactNode;
  points?: { title: string; description?: ReactNode; icon?: ReactNode }[];
};

export type AuthLayoutProps = {
  /** Heading above the card. */
  title: string;
  description?: ReactNode;
  /** Logo with the product name. */
  brand?: ReactNode;
  /** What the product does, in a left column from the `lg` width. Without it the card is centered. */
  promo?: AuthPromo;
  /** Card content: `AuthForm`, `ConnectAppForm` or `AuthMessage`. */
  children: ReactNode;
  /** Line under the card: a link to registration or back to sign-in. */
  footer?: ReactNode;
};

/** Pages without a session: sign-in, registration, password reset, access for an application. */
export function AuthLayout({ title, description, brand, promo, children, footer }: AuthLayoutProps) {
  return (
    <div className="relative isolate flex min-h-dvh overflow-hidden bg-(--auth-background)">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_-8%,var(--auth-glow-start),transparent_58%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_92%_6%,var(--auth-glow-end),transparent_54%)]" />
      </div>
      <ThemeToggle className="absolute right-4 top-4 z-10" />

      {promo ? (
        <aside className="hidden w-[46%] flex-col justify-center px-12 py-16 lg:flex xl:px-20">
          <div className="mx-auto w-full max-w-md">
            <h2 className="text-4xl font-semibold tracking-tight text-foreground xl:text-5xl">
              {promo.title}
            </h2>
            {promo.description ? (
              <p className="mt-4 text-base text-muted dark:text-ink-300">{promo.description}</p>
            ) : null}
            {promo.points?.length ? (
              <ul className="mt-12 space-y-6">
                {promo.points.map((point) => (
                  <li key={point.title} className="flex items-start gap-3">
                    {point.icon ? (
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-hover text-ink-700 dark:text-foreground [&_svg]:h-5 [&_svg]:w-5">
                        {point.icon}
                      </span>
                    ) : null}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{point.title}</p>
                      {point.description ? (
                        <p className="mt-0.5 text-sm text-muted dark:text-ink-300">{point.description}</p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </aside>
      ) : null}

      <main className="flex min-w-0 flex-1 flex-col items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-[400px]">
          {brand ? (
            <div className="mb-8 flex items-center gap-2.5 text-lg font-semibold tracking-tight text-foreground [&_svg]:h-7 [&_svg]:w-7">
              {brand}
            </div>
          ) : null}
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          {description ? <p className="mt-2 text-sm text-muted dark:text-ink-300">{description}</p> : null}
          <div className="mt-8 rounded-2xl bg-surface p-6 shadow-card dark:shadow-none">
            <FieldChromeContext.Provider value={true}>{children}</FieldChromeContext.Provider>
          </div>
          {footer ? (
            <div className={cn("mt-6 text-center text-sm text-muted dark:text-ink-300 [&_a]:font-medium", authLinkClassName)}>
              {footer}
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}

/** Colors plain links inside auth pages. */
export const authLinkClassName =
  "[&_a]:text-info-600 [&_a:hover]:text-info-700 dark:[&_a]:text-accent dark:[&_a:hover]:text-accent-hover";
