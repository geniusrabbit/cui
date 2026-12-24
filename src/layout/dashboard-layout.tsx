"use client";

import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { GeneralLayout, type GeneralLayoutProps } from "./general-layout";
import { PageBody } from "./page-body";

export type DashboardLayoutProps = Omit<GeneralLayoutProps, "children" | "className"> & {
  description?: ReactNode;
  action?: ReactNode;
  /** Load error. Cards below stay mounted with `unavailable`. */
  error?: ReactNode;
  /** Refresh and period, shared by every card on the page. */
  toolbar?: ReactNode;
  /** `StatGrid` first, then full-width charts, then `ChartGrid`. */
  children: ReactNode;
};

/** Overview page: one filter row, figures, charts. */
export function DashboardLayout({
  description,
  action,
  error,
  toolbar,
  children,
  ...page
}: DashboardLayoutProps) {
  return (
    <GeneralLayout {...page}>
      <PageBody description={description} action={action} error={error}>
        {toolbar ? (
          <div className="flex flex-wrap items-center gap-2">{toolbar}</div>
        ) : null}
        {children}
      </PageBody>
    </GeneralLayout>
  );
}

export type GridProps = {
  children: ReactNode;
  className?: string;
};

/** Row of `StatCard`: one, two, then four columns. */
export function StatGrid({ children, className }: GridProps) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>
      {children}
    </div>
  );
}

/** Pairs of `ChartCard` or `Card` from the `lg` breakpoint. */
export function ChartGrid({ children, className }: GridProps) {
  return <div className={cn("grid grid-cols-1 gap-4 lg:grid-cols-2", className)}>{children}</div>;
}
