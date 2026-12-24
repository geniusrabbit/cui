'use client';

import { useTranslations } from "../../core/i18n";
import { PauseIcon, PlayIcon } from "../icons";
import { Tooltip } from "../tooltip";

export type RunPauseButtonProps = {
  /** `"ACTIVE"` shows Pause, anything else shows Run. */
  active: string;
  /** Colors the Pause icon red: the item runs but hit a limit. */
  danger?: boolean;
  /** Colors both icons red: the item is rejected. */
  rejected?: boolean;
  /** Colors both icons gray: the item waits for approval. */
  pending?: boolean;
  onRun?: () => void;
  onPause?: () => void;
};

const runPauseDangerClass =
  'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-destructive transition-colors hover:bg-red-50 dark:hover:bg-red-900/20';

const runPausePendingClass =
  'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800';

export function RunPauseButton({
  active,
  danger,
  rejected,
  pending,
  onRun,
  onPause,
}: RunPauseButtonProps) {
  const isActive = active === 'ACTIVE';
  const t = useTranslations("status");
  const stateLabel = t(isActive ? "ACTIVE" : "PAUSED");

  return (
    <Tooltip content={stateLabel}>
      <button
        type="button"
        aria-label={stateLabel}
        onClick={() => (isActive ? onPause?.() : onRun?.())}
        className={
          rejected
            ? runPauseDangerClass
            : pending
              ? runPausePendingClass
              : isActive && danger
                ? runPauseDangerClass
                : isActive
                  ? 'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-amber-500 transition-colors hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-900/20'
                  : 'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-emerald-600 transition-colors hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/20'
        }
      >
        {isActive ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
      </button>
    </Tooltip>
  );
}
