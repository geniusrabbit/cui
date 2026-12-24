"use client";

import { useState } from "react";
import { cn } from "../lib/cn";

export type AvatarProps = {
  /** Its first letter replaces a missing or broken picture. */
  name: string;
  url?: string | null;
  /** Size. Default `h-8 w-8`. */
  className?: string;
};

/** Round picture of a user or an account. The name must stand next to it: the picture is decorative. */
export function Avatar({ name, url, className = "h-8 w-8" }: AvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (url && url !== failedUrl) {
    return (
      <img
        src={url}
        alt=""
        className={cn("shrink-0 rounded-full object-cover", className)}
        onError={() => setFailedUrl(url)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-border text-xs font-semibold text-ink-700 dark:bg-border-strong dark:text-foreground",
        className,
      )}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
