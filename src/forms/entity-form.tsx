"use client";

import type { FormEvent, ReactNode } from "react";
import { useTranslations } from "../core/i18n";
import { cn } from "../lib/cn";
import { Button } from "../ui/button";
import { Callout } from "../ui/callout";
import { FormFieldsLocked } from "../ui/form-section";
import { useRightDrawerClose } from "../ui/right-drawer";

export type EntityFormProps = {
  /** `FormSection` blocks. */
  children: ReactNode;
  /** The browser submit is already prevented. Pass Formik's `handleSubmit` as is. */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  /** Leaves the form. Inside `RightDrawer` the drawer slides out and calls its own `onClose` instead. */
  onCancel?: () => void;
  /** Default "Save changes". On create pass the action, e.g. "New source". */
  submitLabel?: string;
  submitting?: boolean;
  /** Blocks the submit button, e.g. until something changes. */
  submitDisabled?: boolean;
  /** Error of the whole request. Field errors go to the fields. */
  error?: ReactNode;
  /** Locks every field and hides the submit button. Sections can still be expanded. */
  readOnly?: boolean;
  /** Left side of the button row: delete, "reset to defaults". */
  actionsStart?: ReactNode;
  className?: string;
};

/** Create or edit form: error, sections, buttons. The same component works on a page and in a drawer. */
export function EntityForm({
  children,
  onSubmit,
  onCancel,
  submitLabel,
  submitting = false,
  submitDisabled = false,
  error,
  readOnly = false,
  actionsStart,
  className,
}: EntityFormProps) {
  const t = useTranslations("common");
  const closeDrawer = useRightDrawerClose();
  const cancel = closeDrawer ?? onCancel;

  return (
    <form
      noValidate
      className={cn("space-y-6", className)}
      onSubmit={(event) => {
        event.preventDefault();
        if (submitting || submitDisabled || readOnly) return;
        onSubmit?.(event);
      }}
    >
      {error ? <Callout variant="error">{error}</Callout> : null}
      <FormFieldsLocked locked={readOnly}>{children}</FormFieldsLocked>
      {readOnly ? null : (
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          {actionsStart ? <div className="mr-auto flex items-center gap-3">{actionsStart}</div> : null}
          {cancel ? (
            <Button variant="secondary" onClick={cancel}>
              {t("cancel")}
            </Button>
          ) : null}
          <Button type="submit" loading={submitting} disabled={submitDisabled}>
            {submitLabel ?? t("save")}
          </Button>
        </div>
      )}
    </form>
  );
}

export type FormGridProps = {
  children: ReactNode;
  /** Columns from the `md` breakpoint. */
  columns?: 2 | 3;
  className?: string;
};

/** Short related fields side by side. One column on phones. */
export function FormGrid({ children, columns = 2, className }: FormGridProps) {
  return (
    <div className={cn("grid gap-6", columns === 3 ? "md:grid-cols-3" : "md:grid-cols-2", className)}>
      {children}
    </div>
  );
}
