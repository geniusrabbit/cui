'use client';

import type { ReactElement } from 'react';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from "../../lib/cn";

const GAP = 6;
const VIEWPORT_MARGIN = 8;

type Placement = 'top' | 'bottom';

type TooltipPosition = {
  top: number;
  left: number;
  placement: Placement;
};

export type TooltipProps = {
  content: string;
  children: ReactElement;
  className?: string;
};

export function Tooltip({ content, children, className }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<TooltipPosition>({
    top: 0,
    left: 0,
    placement: 'top',
  });
  const anchorRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const box = tooltipRef.current?.getBoundingClientRect();
    const height = box?.height ?? 0;
    const width = box?.width ?? 0;
    const half = width / 2;
    const minLeft = VIEWPORT_MARGIN + half;
    const maxLeft = window.innerWidth - VIEWPORT_MARGIN - half;
    const center = rect.left + rect.width / 2;
    const left =
      width <= 0
        ? center
        : minLeft > maxLeft
          ? minLeft
          : Math.min(maxLeft, Math.max(minLeft, center));
    const fitsAbove = rect.top - GAP - height >= VIEWPORT_MARGIN;
    setPosition(
      fitsAbove
        ? { top: rect.top - GAP, left, placement: 'top' }
        : { top: rect.bottom + GAP, left, placement: 'bottom' },
    );
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open, content, updatePosition]);

  const show = () => {
    setOpen(true);
    updatePosition();
  };

  const hide = () => setOpen(false);

  return (
    <>
      <span
        ref={anchorRef}
        className="inline-flex shrink-0"
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {children}
      </span>
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={tooltipRef}
            style={{
              top: position.top,
              left: position.left,
              transform:
                position.placement === 'bottom'
                  ? 'translate(-50%, 0)'
                  : 'translate(-50%, -100%)',
            }}
            className={cn(
              'pointer-events-none fixed z-[300] whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-normal text-white shadow-md dark:bg-slate-100 dark:text-slate-900',
              className,
            )}
            role="tooltip"
          >
            {content}
          </div>,
          document.body,
        )}
    </>
  );
}
