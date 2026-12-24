import type { ReactNode } from "react";

export type NotificationVariant =
  | "info"
  | "warning"
  | "error"
  | "accent"
  | "primary";
export type NotificationPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export type NotificationLink = {
  href: string;
  label: string;
};

export type NotificationData = {
  id: string;
  variant?: NotificationVariant;
  title: string;
  body?: string;
  /** Custom icon node — overrides the default variant icon */
  icon?: ReactNode;
  /** URL of an image shown below the text */
  image?: string;
  /** URL of a video shown below the text */
  video?: string;
  /** Optional CTA link rendered at the bottom */
  link?: NotificationLink;
  /** Show the dismiss ✕ button. Defaults to true */
  dismissible?: boolean;
  /** Auto-dismiss after N ms. 0 = sticky. Falls back to provider default */
  duration?: number;
};

export type NotifyOptions = Omit<NotificationData, "id">;
