"use client";

import { Button } from "../button";
import { Modal } from "../modal";
import { useTranslations } from "../../core/i18n";

export type ConfirmDialogOptions = {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
};

export type ConfirmDialogProps = ConfirmDialogOptions & {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = "danger",
}: ConfirmDialogProps) {
  const t = useTranslations("common");

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            {cancelLabel ?? t("cancel")}
          </Button>
          <Button type="button" variant={variant} onClick={onConfirm}>
            {confirmLabel ?? t("delete")}
          </Button>
        </div>
      }
    >
      {description ? (
        <p className="text-sm text-slate-600 dark:text-slate-400">{description}</p>
      ) : null}
    </Modal>
  );
}
