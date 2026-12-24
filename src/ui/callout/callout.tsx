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
    "bg-destructive-50 text-sm text-destructive-700 dark:bg-destructive-900/20 dark:text-destructive-400",
  warning:
    "bg-warning-50 text-sm text-warning-900 dark:bg-warning-950/40 dark:text-warning-200",
  success:
    "bg-success-50 text-sm text-success-800 dark:bg-success-900/20 dark:text-success-400",
};

const variantBorder: Record<CalloutVariant, { light: string; dark: string }> = {
  error: { light: "border-destructive-200", dark: "dark:border-destructive-800" },
  warning: { light: "border-warning-200", dark: "dark:border-warning-900/50" },
  success: { light: "border-success-200", dark: "dark:border-success-800" },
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
