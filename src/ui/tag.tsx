import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

type TagVariant = "solid" | "ghost";

export type TagProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  children: ReactNode;
  variant?: TagVariant;
};

function formatGhostLabel(children: ReactNode): ReactNode {
  if (typeof children !== "string" && typeof children !== "number") {
    return children;
  }
  const text = String(children);
  return text.startsWith("#") ? text : `#${text}`;
}

const solidClasses =
  "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400";

export function Tag({
  children,
  variant = "solid",
  className,
  ...props
}: TagProps) {
  const isGhost = variant === "ghost";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 text-xs font-medium transition-colors",
        isGhost
          ? cn(
              "bg-transparent text-slate-500 dark:text-muted",
              "hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-400",
            )
          : solidClasses,
        className,
      )}
      {...props}
    >
      {isGhost ? formatGhostLabel(children) : children}
    </span>
  );
}
