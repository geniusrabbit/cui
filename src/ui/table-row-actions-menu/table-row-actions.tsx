"use client";

import type { ReactNode, Ref } from "react";
import { useTranslations } from "../../core/i18n";
import { TableRowActionsMenu, type TableRowAction } from "./table-row-actions-menu";

export type TableRowActionsProps = {
  /** Visible controls (Edit and other primary buttons). The overflow menu follows them. */
  children?: ReactNode;
  actions: TableRowAction[];
  /** Defaults to `common.actions`. */
  menuLabel?: string;
  /** Anchor for a popover that opens from an overflow item, e.g. `ApproveRejectMenu`. */
  menuRef?: Ref<HTMLDivElement>;
};

export function TableRowActions({
  children,
  actions,
  menuLabel,
  menuRef,
}: TableRowActionsProps) {
  const tc = useTranslations("common");
  if (!children && actions.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center justify-end gap-1">
      {children}
      {actions.length > 0 ? (
        <div ref={menuRef} className="inline-flex">
          <TableRowActionsMenu
            ariaLabel={menuLabel ?? tc("actions")}
            actions={actions}
          />
        </div>
      ) : null}
    </div>
  );
}
