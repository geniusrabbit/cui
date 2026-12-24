"use client";

import { useTranslations } from "../core/i18n";
import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "../ui/icons";
import { cn } from "../lib/cn";
import {
  applyTheme,
  getPreferredTheme,
  persistTheme,
  type ThemeMode,
} from "../lib/theme";

export type ThemeToggleProps = { className?: string };

export function ThemeToggle({ className }: ThemeToggleProps) {
  const t = useTranslations("header");
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("light");

  useEffect(() => {
    const preferred = getPreferredTheme();
    setTheme(preferred);
    applyTheme(preferred);
    setMounted(true);
  }, []);

  const handleToggle = () => {
    const nextTheme: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    applyTheme(nextTheme);
    persistTheme(nextTheme);
  };

  if (!mounted) {
    return (
      <div
        className={cn(
          "h-7 w-7 rounded-md border border-slate-200 dark:border-border",
          className,
        )}
      />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={t(isDark ? "lightTheme" : "darkTheme")}
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-border dark:text-muted dark:hover:bg-surface-hover",
        className,
      )}
    >
      {isDark ? (
        <SunIcon className="h-4 w-4" />
      ) : (
        <MoonIcon className="h-4 w-4" />
      )}
    </button>
  );
}
