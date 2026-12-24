"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "../core/i18n";
import { ClockIcon } from "../ui/icons";
import { cn } from "../lib/cn";

function formatUtc(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  const ss = String(date.getUTCSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

export function UtcClock() {
  const t = useTranslations("header");
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(formatUtc(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span
      className="inline-flex h-7 items-center gap-1 px-1.5 text-xs tabular-nums text-slate-600 dark:text-muted"
      aria-label={t("utcTime")}
    >
      <ClockIcon className="h-3.5 w-3.5 shrink-0" />
      <span
        className={cn("min-w-[8ch]", time == null && "invisible")}
        aria-hidden="true"
      >
        {time ?? "00:00:00"}
      </span>
    </span>
  );
}
