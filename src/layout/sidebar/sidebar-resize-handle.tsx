'use client';

import { useTranslations } from "../../core/i18n";
import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from "../../lib/cn";
import { SIDEBAR_WIDTH_DEFAULT, useSidebar } from "./sidebar-context";

export type SidebarResizeHandleProps = {
  edgeActive: boolean;
  onEdgeActiveChange: (active: boolean) => void;
};

export function SidebarResizeHandle({
  edgeActive,
  onEdgeActiveChange,
}: SidebarResizeHandleProps) {
  const t = useTranslations("nav");
  const { setWidth, setIsResizing, isResizing } = useSidebar();
  const [hovered, setHovered] = useState(false);
  const draggingRef = useRef(false);

  const stopDrag = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsResizing(false);
    document.body.style.removeProperty('user-select');
    document.body.style.removeProperty('cursor');
  }, [setIsResizing]);

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      if (!draggingRef.current) return;
      setWidth(event.clientX);
    };

    const onPointerUp = () => {
      stopDrag();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [setWidth, stopDrag]);

  useEffect(() => {
    onEdgeActiveChange(hovered || isResizing);
  }, [hovered, isResizing, onEdgeActiveChange]);

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={t("resizeMenu")}
      className={cn(
        'absolute inset-y-0 right-0 z-40 w-1.5 cursor-col-resize touch-none',
        'after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-transparent after:transition-colors',
        edgeActive && 'after:bg-slate-400 dark:after:bg-muted',
      )}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        if (!draggingRef.current) setHovered(false);
      }}
      onPointerDown={(event) => {
        if (event.detail >= 2) {
          event.preventDefault();
          return;
        }
        event.preventDefault();
        draggingRef.current = true;
        setIsResizing(true);
        setHovered(true);
        document.body.style.userSelect = 'none';
        document.body.style.cursor = 'col-resize';
        setWidth(event.clientX);
      }}
      onDoubleClick={(event) => {
        event.preventDefault();
        stopDrag();
        setWidth(SIDEBAR_WIDTH_DEFAULT);
      }}
    />
  );
}
