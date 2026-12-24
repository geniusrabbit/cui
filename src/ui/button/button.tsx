"use client";

import { FieldChromeContext } from "../field-chrome-context";
import { cn } from "../../lib/cn";
import { withDropdownOpenHover } from "../dropdown/dropdown";
import { chromeBorderClass, type ChromeBorder } from "../../lib/chrome-border";
import Link from "../../core/link";
import type {
    AnchorHTMLAttributes,
    ButtonHTMLAttributes,
    ReactNode,
} from "react";
import { useContext } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "success" | "warn" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export type BaseProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  iconOnly?: boolean;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  /** Outer stroke. Default off. Inside FormSection, secondary uses both themes (fill matches the section). */
  border?: ChromeBorder;
};

type ButtonAsButton = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type ButtonAsLink = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const variants: Record<ButtonVariant, string> = {
  primary: withDropdownOpenHover(
    "bg-primary text-primary-foreground hover:bg-primary-hover",
  ),
  secondary: withDropdownOpenHover(
    "bg-white text-slate-700 hover:bg-slate-50 dark:bg-surface dark:text-foreground dark:hover:bg-surface-hover",
  ),
  ghost: withDropdownOpenHover(
    "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-muted dark:hover:text-foreground dark:hover:bg-surface-hover",
  ),
  success: withDropdownOpenHover(
    "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-success dark:text-white dark:hover:bg-emerald-400",
  ),
  warn: withDropdownOpenHover(
    "bg-amber-500 text-white hover:bg-amber-600 dark:bg-warning dark:text-accent-foreground dark:hover:bg-accent-hover",
  ),
  danger: withDropdownOpenHover(
    "bg-red-600 text-white hover:bg-red-700 dark:bg-destructive dark:text-white dark:hover:bg-red-500",
  ),
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-7 px-3 text-xs rounded-md",
  md: "h-9 px-4 text-sm rounded-lg",
  lg: "h-11 px-5 text-base rounded-xl",
};

const iconOnlySizes: Record<ButtonSize, string> = {
  sm: "w-7 px-0",
  md: "w-9 px-0",
  lg: "w-11 px-0",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  startIcon,
  endIcon,
  iconOnly = false,
  disabled = false,
  loading = false,
  border,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const chromeCtx = useContext(FieldChromeContext);
  const resolvedBorder =
    border ??
    (variant === "secondary" && chromeCtx === "light" ? true : chromeCtx);

  const content = (
    <>
      {loading ? (
        <span className="inline-flex h-4 w-4 items-center justify-center">
          <svg className="h-4 w-4 shrink-0 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        </span>
      ) : startIcon ? (
        <span className="inline-flex h-4 w-4 items-center justify-center">
          {startIcon}
        </span>
      ) : null}
      {!iconOnly && children ? <span>{children}</span> : null}
      {endIcon && !loading ? (
        <span className="inline-flex h-4 w-4 items-center justify-center">
          {endIcon}
        </span>
      ) : null}
    </>
  );

  const sharedClassName = cn(
    "inline-flex items-center justify-center gap-2 font-medium transition-colors cursor-pointer",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "dark:focus-visible:ring-accent/40 dark:focus-visible:ring-offset-background",
    variants[variant],
    variant === "secondary" && chromeBorderClass(resolvedBorder),
    sizes[size],
    iconOnly && iconOnlySizes[size],
    className,
  );

  if ("href" in props && props.href) {
    const { href, ...anchorProps } = props as ButtonAsLink;
    return (
      <Link
        href={href}
        className={sharedClassName}
        aria-disabled={isDisabled}
        {...anchorProps}
      >
        {content}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = props as ButtonAsButton;
  return (
    <button
      type={type}
      className={sharedClassName}
      disabled={isDisabled}
      {...buttonProps}
    >
      {content}
    </button>
  );
}
