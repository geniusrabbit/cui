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
  "bg-surface-hover text-ink-600 dark:text-muted";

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
        "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium transition-colors",
        isGhost
          ? cn(
              "bg-transparent text-muted",
              "hover:bg-surface-hover hover:text-ink-600 dark:hover:text-muted",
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
