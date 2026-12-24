import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { chromeBorderClass, type ChromeBorder } from "../../lib/chrome-border";

export type CardProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  header?: ReactNode;
  footer?: ReactNode;
  padding?: "none" | "sm" | "md" | "lg";
  border?: ChromeBorder;
};

export function Card({
  as: Component = "div",
  header,
  footer,
  padding = "md",
  border,
  className,
  children,
  ...props
}: CardProps) {
  const paddingStyles = {
    none: "",
    sm: "p-3",
    md: "p-4",
    lg: "p-6",
  };

  return (
    <Component
      className={cn(
        "rounded-xl bg-white shadow-sm dark:bg-surface dark:shadow-none",
        chromeBorderClass(border),
        className,
      )}
      {...props}
    >
      {header && (
        <div className="border-b border-slate-200 px-4 py-3 dark:border-border">
          {header}
        </div>
      )}
      <div className={paddingStyles[padding]}>{children}</div>
      {footer && (
        <div className="border-t border-slate-200 px-4 py-3 dark:border-border">
          {footer}
        </div>
      )}
    </Component>
  );
}
