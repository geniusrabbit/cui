"use client";

import { FieldChromeContext } from "../field-chrome-context";
import { ChevronDownIcon } from "../icons";
import { cn } from "../../lib/cn";
import { chromeBorderClass, type ChromeBorder } from "../../lib/chrome-border";
import { createContext, useContext, useState, type ReactNode } from "react";

/**
 * Read-only forms wrap their sections in this provider.
 * Each `FormSection` body becomes `inert` (fields stay non-editable, full
 * opacity). The header stays outside that subtree so a collapsed section can
 * still be expanded. The wrapper itself is not `inert` — that blocked the
 * header click — and it carries `space-y-6` because `Form`'s spacing only
 * applies to direct children.
 */
const FormFieldsLockedContext = createContext(false);

export function FormFieldsLocked({
  locked = false,
  children,
}: {
  locked?: boolean;
  children: ReactNode;
}) {
  return (
    <FormFieldsLockedContext.Provider value={locked}>
      <div className="space-y-6">{children}</div>
    </FormFieldsLockedContext.Provider>
  );
}

export type FormSectionProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  /** Dims the section and blocks all interaction (pointer + keyboard) with its fields via `inert`. */
  disabled?: boolean;
  /** Short badge shown next to the title while `disabled` (e.g. "Select ad format first"). */
  disabledMessage?: string;
  border?: ChromeBorder;
  /** Sits on the right of a non-collapsible title row. */
  trailing?: ReactNode;
  expandKey?: number;
};

export function FormSection({
  title,
  description,
  icon,
  children,
  className,
  bodyClassName,
  collapsible = false,
  defaultCollapsed = false,
  disabled = false,
  disabledMessage,
  border,
  trailing,
  expandKey = 0,
}: FormSectionProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [handledExpandKey, setHandledExpandKey] = useState(expandKey);
  if (expandKey !== handledExpandKey) {
    setHandledExpandKey(expandKey);
    if (expandKey !== 0) {
      setCollapsed(false);
    }
  }
  const toggle = () => setCollapsed((v) => !v);
  const fieldsLocked = useContext(FormFieldsLockedContext);
  const lockFields = disabled || fieldsLocked;

  const headerContent = (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </h2>
        {disabled && disabledMessage ? (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {disabledMessage}
          </span>
        ) : null}
      </div>
      {description && !collapsed ? (
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {description}
        </p>
      ) : null}
    </>
  );

  const header = icon ? (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 shrink-0 text-slate-400 dark:text-slate-500">
        {icon}
      </div>
      <div className="min-w-0 flex-1">{headerContent}</div>
    </div>
  ) : (
    headerContent
  );

  return (
    <FieldChromeContext.Provider value={true}>
      <section
        className={cn(
          "rounded-lg bg-white p-6 shadow-sm transition-colors dark:bg-surface",
          chromeBorderClass(border),
          collapsed &&
            collapsible &&
            "cursor-pointer hover:bg-slate-50 dark:hover:bg-surface-hover",
          className,
        )}
        onClick={collapsed && collapsible ? toggle : undefined}
      >
        {collapsible ? (
          <button
            type="button"
            className="flex w-full cursor-pointer items-start justify-between gap-3 text-left"
            aria-expanded={!collapsed}
            onClick={(e) => {
              if (collapsed) e.stopPropagation();
              toggle();
            }}
          >
            <div className="min-w-0 flex-1">{header}</div>
            <ChevronDownIcon
              className={cn(
                "mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform dark:text-slate-500",
                !collapsed && "rotate-180",
              )}
            />
          </button>
        ) : trailing ? (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">{header}</div>
            <div className="shrink-0">{trailing}</div>
          </div>
        ) : (
          <div>{header}</div>
        )}

        {!collapsed ? (
          <div
            inert={lockFields ? true : undefined}
            className={cn(
              "mt-6 space-y-4",
              disabled && "pointer-events-none opacity-50",
              bodyClassName,
            )}
          >
            {children}
          </div>
        ) : null}
      </section>
    </FieldChromeContext.Provider>
  );
}
