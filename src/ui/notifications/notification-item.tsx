"use client";

import { useTranslations } from "../../core/i18n";
import {
  CloseIcon,
  ErrorCircleIcon,
  InfoCircleIcon,
  SuccessCircleIcon,
  WarningTriangleIcon,
} from "../icons";
import { cn } from "../../lib/cn";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { NotificationData, NotificationVariant } from "./types";

type ItemStyleConfig = {
  wrapper: string;
  iconColor: string;
  linkColor: string;
};

const variantStyles: Record<NotificationVariant, ItemStyleConfig> = {
  info: {
    wrapper:
      "border-info-200 bg-surface dark:border-info-800/60",
    iconColor: "text-info-500 dark:text-info-400",
    linkColor:
      "text-info-600 hover:text-info-700 dark:text-info-400 dark:hover:text-info-300",
  },
  warning: {
    wrapper:
      "border-warning-200 bg-surface dark:border-warning-700/60",
    iconColor: "text-warning-500 dark:text-warning-400",
    linkColor:
      "text-warning-600 hover:text-warning-700 dark:text-warning-400 dark:hover:text-warning-300",
  },
  error: {
    wrapper: "border-destructive-200 bg-surface dark:border-destructive-800/60",
    iconColor: "text-destructive-500 dark:text-destructive-400",
    linkColor:
      "text-destructive-600 hover:text-destructive-700 dark:text-destructive-400 dark:hover:text-destructive-300",
  },
  accent: {
    wrapper:
      "border-accent/50 bg-surface dark:border-accent/40",
    iconColor: "text-accent",
    linkColor: "text-accent hover:text-accent-hover",
  },
  primary: {
    wrapper:
      "border-indigo-200 bg-indigo-50/60 dark:border-indigo-800/60 dark:bg-indigo-950/30",
    iconColor: "text-indigo-600 dark:text-indigo-400",
    linkColor:
      "text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300",
  },
};

const defaultIcons: Record<NotificationVariant, ReactNode> = {
  info: <InfoCircleIcon className="h-5 w-5" />,
  warning: <WarningTriangleIcon className="h-5 w-5" />,
  error: <ErrorCircleIcon className="h-5 w-5" />,
  accent: <SuccessCircleIcon className="h-5 w-5" />,
  primary: <InfoCircleIcon className="h-5 w-5" />,
};

export type NotificationItemProps = NotificationData & {
  onDismiss: (id: string) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  exiting?: boolean;
};

export function NotificationItem({
  id,
  variant = "info",
  title,
  body,
  icon,
  image,
  video,
  link,
  dismissible = true,
  onDismiss,
  onMouseEnter,
  onMouseLeave,
  exiting = false,
}: NotificationItemProps) {
  const t = useTranslations("common");
  const [visible, setVisible] = useState(false);
  const styles = variantStyles[variant];
  const iconNode = icon ?? defaultIcons[variant];

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      className={cn(
        "pointer-events-auto w-full max-w-sm overflow-hidden rounded-xl border shadow-popover",
        "transition-all duration-300 ease-out",
        visible && !exiting
          ? "translate-x-0 opacity-100"
          : "translate-x-8 opacity-0",
        styles.wrapper,
      )}
      role="alert"
      aria-live="polite"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Header */}
      <div className="flex items-start gap-3 p-4">
        <span className={cn("mt-0.5 flex-shrink-0", styles.iconColor)}>
          {iconNode}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground leading-snug">
            {title}
          </p>
          {body && (
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {body}
            </p>
          )}
        </div>
        {dismissible && (
          <button
            type="button"
            onClick={() => onDismiss(id)}
            className="flex-shrink-0 rounded-md p-1 text-subtle transition-colors hover:bg-surface-hover hover:text-ink-600 dark:hover:text-ink-300"
            aria-label={t("dismissNotification")}
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Image */}
      {image && (
        <div className="px-4 pb-3">
          <img
            src={image}
            alt=""
            className="h-auto w-full rounded-lg object-cover"
          />
        </div>
      )}

      {/* Video */}
      {video && (
        <div className="px-4 pb-3">
          <video src={video} controls className="h-auto w-full rounded-lg" />
        </div>
      )}

      {/* Link */}
      {link && (
        <div className="border-t border-surface-hover px-4 py-2.5 dark:border-border">
          <a
            href={link.href}
            className={cn(
              "text-xs font-medium transition-colors",
              styles.linkColor,
            )}
          >
            {link.label} →
          </a>
        </div>
      )}
    </div>
  );
}
