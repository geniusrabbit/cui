"use client";

import type { ReactNode } from "react";
import { Button } from "../button";
import { Dropdown, DropdownItem } from "../dropdown";
import { ChevronDownIcon } from "../icons";

export type SelectionAction = {
  id: string;
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  destructive?: boolean;
};

export type SelectionActionsMenuProps = {
  cancelLabel: string;
  actionsLabel: string;
  onCancel: () => void;
  cancelDisabled?: boolean;
  actionsDisabled?: boolean;
  actions: SelectionAction[];
};

export function SelectionActionsMenu({
  cancelLabel,
  actionsLabel,
  onCancel,
  cancelDisabled = false,
  actionsDisabled = false,
  actions,
}: SelectionActionsMenuProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        type="button"
        onClick={onCancel}
        disabled={cancelDisabled}
      >
        {cancelLabel}
      </Button>
      {actions.length > 0 ? (
        <Dropdown
          align="right"
          disabled={actionsDisabled}
          trigger={
            <Button
              variant="secondary"
              size="sm"
              type="button"
              disabled={actionsDisabled}
              aria-label={actionsLabel}
              endIcon={<ChevronDownIcon className="h-3.5 w-3.5" />}
            >
              {actionsLabel}
            </Button>
          }
        >
          {actions.map((action) => (
            <DropdownItem
              key={action.id}
              icon={action.icon}
              destructive={action.destructive}
              disabled={actionsDisabled}
              onClick={action.onClick}
            >
              {action.label}
            </DropdownItem>
          ))}
        </Dropdown>
      ) : null}
    </div>
  );
}
