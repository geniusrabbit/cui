"use client";

import type { ReactNode } from "react";
import { LinkTabs, type LinkTab } from "../ui/tabs";
import { GeneralLayout, type GeneralLayoutProps } from "./general-layout";

export type DetailLayoutProps = Omit<GeneralLayoutProps, "children" | "className"> & {
  description?: ReactNode;
  /** One URL per tab. The active one follows `pathname` of `CuiProvider`. */
  tabs?: LinkTab[];
  /** Content of the current tab. A list inside a tab uses `<ListLayout bare>`. */
  children: ReactNode;
};

/** One entity or a settings area split into tabs with their own URLs. */
export function DetailLayout({ description, tabs, children, ...page }: DetailLayoutProps) {
  return (
    <GeneralLayout {...page}>
      <div className="space-y-4">
        {description ? (
          <p className="text-sm text-slate-500 dark:text-muted">{description}</p>
        ) : null}
        {tabs?.length ? <LinkTabs label={page.title} tabs={tabs} /> : null}
        {children}
      </div>
    </GeneralLayout>
  );
}
