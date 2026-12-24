"use client";

import type { ReactNode } from "react";
import { GeneralLayout, type GeneralLayoutProps } from "./general-layout";

export type FormLayoutProps = Omit<GeneralLayoutProps, "children" | "className"> & {
  /** `EntityForm`, usually in a shared `*-content` component the drawer reuses. */
  children: ReactNode;
};

/** Full page for one create or edit form. The form column is capped at `max-w-4xl`. */
export function FormLayout({ children, ...page }: FormLayoutProps) {
  return (
    <GeneralLayout {...page}>
      <div className="max-w-4xl">{children}</div>
    </GeneralLayout>
  );
}
