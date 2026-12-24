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
      "border-blue-200 bg-white dark:border-blue-800/60 dark:bg-slate-900",
    iconColor: "text-blue-500 dark:text-blue-400",
    linkColor:
      "text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300",
  },
  warning: {
    wrapper:
      "border-amber-200 bg-white dark:border-amber-700/60 dark:bg-slate-900",
    iconColor: "text-amber-500 dark:text-amber-400",
    linkColor:
      "text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300",
  },
  error: {
    wrapper: "border-red-200 bg-white dark:border-red-800/60 dark:bg-slate-900",
    iconColor: "text-red-500 dark:text-red-400",
    linkColor:
      "text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300",
  },
  accent: {
    wrapper:
      "border-accent/50 bg-white dark:border-accent/40 dark:bg-slate-900",
    iconColor: "text-accent dark:text-accent",
    linkColor: "text-accent hover:text-accent-hover dark:hover:text-yellow-300",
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
        "pointer-events-auto w-full max-w-sm overflow-hidden rounded-xl border shadow-lg",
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
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
            {title}
          </p>
          {body && (
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {body}
            </p>
          )}
        </div>
        {dismissible && (
          <button
            type="button"
            onClick={() => onDismiss(id)}
            className="flex-shrink-0 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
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
        <div className="border-t border-slate-100 px-4 py-2.5 dark:border-slate-800">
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
