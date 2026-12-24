"use client";

import { cn } from "../../lib/cn";
import { chromeBorderClass, type ChromeBorder } from "../../lib/chrome-border";
import type { ReactNode } from "react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

export type DropdownProps = {
  trigger: ReactNode;
  children: ReactNode;
  align?: "left" | "right";
  className?: string;
  border?: ChromeBorder;
  disabled?: boolean;
  /** Makes the menu as wide as the trigger, but not narrower than 192px. For full-width triggers. */
  matchWidth?: boolean;
  /** Fires after the menu opens or closes. Not called for the initial closed state. */
  onOpenChange?: (open: boolean) => void;
};

/**
 * Pair each `hover:` utility with `dropdown-open:` so an open menu keeps the trigger highlight.
 * The twins below are written out so Tailwind's source scan emits them (the helper builds the same names at runtime).
 * dropdown-open:bg-ink-800 dark:dropdown-open:bg-accent-hover
 * dropdown-open:bg-border dark:dropdown-open:bg-border-strong
 * dropdown-open:bg-background dark:dropdown-open:bg-surface-hover
 * dropdown-open:text-foreground dropdown-open:bg-surface-hover dark:dropdown-open:text-foreground
 * dropdown-open:bg-warning-600 dropdown-open:bg-destructive-700 dark:dropdown-open:bg-destructive-500
 * dropdown-open:text-ink-800 dropdown-open:bg-black/50
 */
export function withDropdownOpenHover(classes: string) {
  return classes
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((token) =>
      token.includes("hover:")
        ? [token, token.replaceAll("hover:", "dropdown-open:")]
        : [token],
    )
    .join(" ");
}

/** Shared glass plaque: 60% fill, 20px blur, 1px stroke at half opacity. */
export const glassPanelClassName =
  "rounded-xl border border-border/50 bg-surface/60 shadow-menu backdrop-blur-[20px]";

/** Menu plaque. A direct child divider keeps 4px before the next row. */
export const dropdownPanelClassName = `${glassPanelClassName} px-1 py-1 [&>.border-b]:mb-1 [&>.border-t]:pt-1`;

const GAP = 4;
const VIEWPORT_PAD = 8;
/** Matches `min-w-40` until the panel has been measured. */
const FALLBACK_WIDTH = 160;
const MATCHED_MIN_WIDTH = 192;

export function Dropdown({
  trigger,
  children,
  align = "right",
  className,
  border,
  disabled = false,
  matchWidth = false,
  onOpenChange,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number; width?: number }>({
    top: 0,
    left: 0,
  });
  const anchorRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const skipOpenNotice = useRef(true);

  const updatePosition = useCallback(() => {
    if (!anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    const panel = panelRef.current;
    const matchedWidth = matchWidth ? Math.max(rect.width, MATCHED_MIN_WIDTH) : undefined;
    const width = matchedWidth ?? (panel?.offsetWidth || FALLBACK_WIDTH);
    const height = panel?.offsetHeight ?? 0;
    let top = rect.bottom + GAP;
    if (height > 0 && top + height > window.innerHeight - VIEWPORT_PAD) {
      top = Math.max(VIEWPORT_PAD, rect.top - height - GAP);
    }
    let left = align === "right" ? rect.right - width : rect.left;
    if (left < VIEWPORT_PAD) left = VIEWPORT_PAD;
    if (left + width > window.innerWidth - VIEWPORT_PAD) {
      left = Math.max(VIEWPORT_PAD, window.innerWidth - width - VIEWPORT_PAD);
    }
    setPosition({ top, left, width: matchedWidth });
  }, [align, matchWidth]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    // Rows can load after opening; a menu above the trigger must grow upwards.
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updatePosition);
    if (panelRef.current) observer?.observe(panelRef.current);
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (anchorRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
    };

    const timer = window.setTimeout(() => {
      document.addEventListener("mousedown", handlePointer);
      document.addEventListener("keydown", handleKey);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (skipOpenNotice.current) {
      skipOpenNotice.current = false;
      return;
    }
    onOpenChangeRef.current?.(open);
  }, [open]);

  const panel =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={panelRef}
            role="menu"
            style={position}
            className={cn(
              "fixed z-[400] flex min-w-40 flex-col gap-1",
              dropdownPanelClassName,
              chromeBorderClass(border),
            )}
            onClick={() => setOpen(false)}
            onPointerDown={(event) => event.stopPropagation()}
          >
            {children}
          </div>,
          document.body,
        )
      : null;

  return (
    <div
      ref={anchorRef}
      data-dropdown-open={open ? "" : undefined}
      className={cn("relative inline-block", className)}
    >
      <div
        onClick={() => {
          if (disabled) return;
          setOpen((current) => !current);
        }}
        onPointerDown={(event) => event.stopPropagation()}
      >
        {trigger}
      </div>
      {panel}
    </div>
  );
}
