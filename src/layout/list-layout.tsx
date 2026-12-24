"use client";

import type { ReactNode } from "react";
import { GeneralLayout, type GeneralLayoutProps } from "./general-layout";
import { PageBody } from "./page-body";

export type ListLayoutProps = Omit<GeneralLayoutProps, "children" | "className"> & {
  description?: ReactNode;
  /** Create button and other primary buttons above the list, aligned right. */
  action?: ReactNode;
  /** Load error. Shown as a red callout; keep the table mounted below it. */
  error?: ReactNode;
  /** `Pagination` or `CursorPagination` under the list. */
  pagination?: ReactNode;
  /** `AdvancedTable` or a card grid. Filters go in the table's `toolbarActions`. */
  children: ReactNode;
  /** Skips the page header. For a list inside a tab of another page. */
  bare?: boolean;
};

/** Page with one list. */
export function ListLayout({
  description,
  action,
  error,
  pagination,
  children,
  bare = false,
  ...page
}: ListLayoutProps) {
  const body = (
    <PageBody description={description} action={action} error={error}>
      {children}
      {pagination}
    </PageBody>
  );

  return bare ? body : <GeneralLayout {...page}>{body}</GeneralLayout>;
}
