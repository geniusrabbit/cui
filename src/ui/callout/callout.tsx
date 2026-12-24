import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { chromeBorderClass, type ChromeBorder } from "../../lib/chrome-border";

export type CalloutVariant = "error" | "warning" | "success";

export type CalloutProps = {
  variant?: CalloutVariant;
  border?: ChromeBorder;
  className?: string;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, "children">;

const variantFill: Record<CalloutVariant, string> = {
  error:
    "bg-red-50 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400",
  warning:
    "bg-amber-50 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  success:
    "bg-emerald-50 text-sm text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-400",
};

const variantBorder: Record<CalloutVariant, { light: string; dark: string }> = {
  error: { light: "border-red-200", dark: "dark:border-red-800" },
  warning: { light: "border-amber-200", dark: "dark:border-amber-900/50" },
  success: { light: "border-emerald-200", dark: "dark:border-emerald-800" },
};

export function Callout({
  variant = "error",
  border,
  className,
  children,
  ...props
}: CalloutProps) {
  return (
    <div
      {...props}
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg px-4 py-3",
        variantFill[variant],
        chromeBorderClass(border, variantBorder[variant]),
        className,
      )}
    >
      {children}
    </div>
  );
}
