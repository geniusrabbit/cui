"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "../button";
import { cn } from "../../lib/cn";

export type ApproveRejectMenuLabels = {
  triggerAria: string;
  commentLabel: string;
  commentPlaceholder: string;
  submit: string;
};

export type ApproveRejectMenuProps = {
  variant: "approve" | "reject";
  /** When set, the trigger still opens the panel but submit is hidden. */
  blockedReason?: string;
  submitting?: boolean;
  labels: ApproveRejectMenuLabels;
  startIcon: ReactNode;
  onSubmit: (comment: string) => void | Promise<void>;
  /** Open the comment panel on mount (row overflow hands off to this popover). */
  defaultOpen?: boolean;
  /** Position the panel against this element. With `hideTrigger`, the icon button is omitted. */
  anchorRef?: RefObject<HTMLElement | null>;
  hideTrigger?: boolean;
  /** Fired when the panel closes (outside click, Escape, or a successful submit). */
  onClose?: () => void;
};

const PANEL_WIDTH = 288;

export function ApproveRejectMenu({
  variant,
  blockedReason,
  submitting,
  labels,
  startIcon,
  onSubmit,
  defaultOpen = false,
  anchorRef: externalAnchorRef,
  hideTrigger = false,
  onClose,
}: ApproveRejectMenuProps) {
  const panelId = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [comment, setComment] = useState("");
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setComment("");
    onClose?.();
  }, [onClose]);

  const updatePosition = useCallback(() => {
    const anchor = externalAnchorRef?.current ?? triggerRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const height = panelRef.current?.offsetHeight ?? 200;
    const gap = 4;
    let top = rect.bottom + gap;
    if (top + height > window.innerHeight - 8) {
      top = Math.max(8, rect.top - height - gap);
    }
    let left = rect.right - PANEL_WIDTH;
    if (left < 8) left = 8;
    if (left + PANEL_WIDTH > window.innerWidth - 8) {
      left = window.innerWidth - PANEL_WIDTH - 8;
    }
    setPosition({ top, left });
  }, [externalAnchorRef]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointer = (event: PointerEvent) => {
      const target = event.target as Node;
      const anchor = externalAnchorRef?.current ?? triggerRef.current;
      if (!hideTrigger && anchor?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      close();
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };

    const timer = window.setTimeout(() => {
      document.addEventListener("pointerdown", handlePointer);
      document.addEventListener("keydown", handleKey);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [close, externalAnchorRef, hideTrigger, open]);

  const handleTriggerClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setOpen((current) => !current);
  };

  const handleSubmit = async () => {
    if (blockedReason) return;
    try {
      await onSubmit(comment.trim());
      close();
    } catch {
      // Caller shows the error toast; keep the popover open.
    }
  };

  const panel =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-label={labels.triggerAria}
            style={{ top: position.top, left: position.left, width: PANEL_WIDTH }}
            className="fixed z-[400] rounded-xl bg-white p-3 shadow-lg dark:bg-surface dark:shadow-black/40"
            onPointerDown={(event) => event.stopPropagation()}
          >
            {blockedReason ? (
              <p className="text-sm text-slate-600 dark:text-muted">{blockedReason}</p>
            ) : (
              <label className="block space-y-1.5">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-muted">
                  {labels.commentLabel}
                </span>
                <textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder={labels.commentPlaceholder}
                  rows={3}
                  disabled={submitting}
                  autoFocus
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 disabled:opacity-50 dark:border-border dark:bg-background dark:text-foreground dark:placeholder:text-muted"
                />
              </label>
            )}
            {!blockedReason ? (
              <div className="mt-3 flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  variant={variant === "reject" ? "danger" : "primary"}
                  loading={submitting}
                  disabled={submitting}
                  onClick={() => void handleSubmit()}
                >
                  {labels.submit}
                </Button>
              </div>
            ) : null}
          </div>,
          document.body,
        )
      : null;

  if (hideTrigger) {
    return panel;
  }

  return (
    <div ref={triggerRef} className="relative inline-flex">
      <button
        type="button"
        aria-label={labels.triggerAria}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? panelId : undefined}
        onClick={handleTriggerClick}
        onPointerDown={(event) => event.stopPropagation()}
        className={cn(
          "inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400",
          variant === "approve"
            ? "hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
            : "hover:bg-amber-50 dark:hover:bg-amber-900/20",
        )}
      >
        {startIcon}
      </button>
      {panel}
    </div>
  );
}
