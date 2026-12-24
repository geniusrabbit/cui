import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { CheckIcon, ClockIcon, CloseIcon } from "../ui/icons";

export type AuthMessageProps = {
  variant?: "success" | "warning" | "error";
  title: string;
  description?: ReactNode;
  action?: ReactNode;
};

const looks = {
  success: {
    Icon: CheckIcon,
    className: "bg-success/15 text-success-600",
  },
  warning: {
    Icon: ClockIcon,
    className: "bg-warning/15 text-warning-600",
  },
  error: {
    Icon: CloseIcon,
    className: "bg-destructive/15 text-destructive-600",
  },
};

/** Replaces the form in `AuthLayout` once there is nothing left to fill in: a sent letter, an expired link. */
export function AuthMessage({ variant = "success", title, description, action }: AuthMessageProps) {
  const { Icon, className } = looks[variant];
  return (
    <div className="text-center" role="status">
      <div
        className={cn(
          "mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full",
          className,
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
