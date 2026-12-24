"use client";

import { UploadIcon } from "../icons";
import { useTranslations } from "../../core/i18n";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

export type WindowFileDropRegistration = {
  elementRef: RefObject<HTMLElement | null>;
  enabledRef: RefObject<boolean>;
  onFilesRef: RefObject<(files: File[]) => void>;
};

type WindowFileDropRegistry = {
  register: (registration: WindowFileDropRegistration) => () => void;
};

export const WindowFileDropContext =
  createContext<WindowFileDropRegistry | null>(null);

const dialogSelector = '[aria-modal="true"]';
const dragOverWatchdogMilliseconds = 600;

function isFileDrag(event: DragEvent): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}

function isOutsideViewport(event: DragEvent): boolean {
  const isOutsideHorizontally =
    event.clientX < 0 || event.clientX > window.innerWidth;
  const isOutsideVertically =
    event.clientY < 0 || event.clientY > window.innerHeight;
  return isOutsideHorizontally || isOutsideVertically;
}

function isOnScreen(element: Element): boolean {
  const rectangle = element.getBoundingClientRect();
  const hasSize = rectangle.width > 0 && rectangle.height > 0;
  const intersectsViewport =
    rectangle.right > 0 &&
    rectangle.bottom > 0 &&
    rectangle.left < window.innerWidth &&
    rectangle.top < window.innerHeight;
  return hasSize && intersectsViewport;
}

function isRendered(registration: WindowFileDropRegistration): boolean {
  const element = registration.elementRef.current;
  if (!element?.isConnected) return false;
  return element.getClientRects().length > 0;
}

function findTopDialog(): Element | null {
  const openDialogs = Array.from(
    document.querySelectorAll(dialogSelector),
  ).filter(isOnScreen);
  return openDialogs.at(-1) ?? null;
}

function resolveDropTarget(
  registrations: Iterable<WindowFileDropRegistration>,
): WindowFileDropRegistration | null {
  const enabledRegistrations = Array.from(registrations).filter(
    (registration) => registration.enabledRef.current && isRendered(registration),
  );
  const topDialog = findTopDialog();
  const candidates = topDialog
    ? enabledRegistrations.filter((registration) =>
        topDialog.contains(registration.elementRef.current),
      )
    : enabledRegistrations;
  return candidates.length === 1 ? candidates[0] : null;
}

export function WindowFileDropProvider({ children }: { children: ReactNode }) {
  const t = useTranslations("common");
  const registrationsRef = useRef(new Set<WindowFileDropRegistration>());
  const activeTargetRef = useRef<WindowFileDropRegistration | null>(null);
  const dragDepthRef = useRef(0);
  const isInPageDragRef = useRef(false);
  const watchdogTimerRef = useRef<number | null>(null);
  const [isOverlayVisible, setIsOverlayVisible] = useState(false);

  const clearWatchdog = useCallback(() => {
    if (watchdogTimerRef.current === null) return;
    window.clearTimeout(watchdogTimerRef.current);
    watchdogTimerRef.current = null;
  }, []);

  const reset = useCallback(() => {
    clearWatchdog();
    activeTargetRef.current = null;
    dragDepthRef.current = 0;
    setIsOverlayVisible(false);
  }, [clearWatchdog]);

  const register = useCallback(
    (registration: WindowFileDropRegistration) => {
      registrationsRef.current.add(registration);
      return () => {
        registrationsRef.current.delete(registration);
        if (activeTargetRef.current === registration) reset();
      };
    },
    [reset],
  );

  useEffect(() => {
    function isHandledFileDrag(event: DragEvent): boolean {
      if (isInPageDragRef.current) return false;
      if (registrationsRef.current.size === 0) return false;
      return isFileDrag(event);
    }

    function armWatchdog() {
      clearWatchdog();
      watchdogTimerRef.current = window.setTimeout(
        reset,
        dragOverWatchdogMilliseconds,
      );
    }

    function activate() {
      const target = resolveDropTarget(registrationsRef.current);
      activeTargetRef.current = target;
      setIsOverlayVisible(target !== null);
    }

    function handleDragStart() {
      isInPageDragRef.current = true;
    }

    function handleDragEnd() {
      isInPageDragRef.current = false;
    }

    function handleDragEnter(event: DragEvent) {
      if (!isHandledFileDrag(event)) return;
      if (dragDepthRef.current === 0) activate();
      dragDepthRef.current += 1;
      armWatchdog();
    }

    function handleDragOver(event: DragEvent) {
      if (!isHandledFileDrag(event)) return;
      if (dragDepthRef.current === 0) {
        dragDepthRef.current = 1;
        activate();
      }
      armWatchdog();
      if (event.defaultPrevented) return;
      event.preventDefault();
      if (event.dataTransfer) {
        const dropEffect = activeTargetRef.current ? "copy" : "none";
        event.dataTransfer.dropEffect = dropEffect;
      }
    }

    function handleDragLeave(event: DragEvent) {
      if (!isHandledFileDrag(event)) return;
      dragDepthRef.current -= 1;
      if (dragDepthRef.current <= 0 || isOutsideViewport(event)) reset();
    }

    function handleDrop(event: DragEvent) {
      if (isInPageDragRef.current) {
        isInPageDragRef.current = false;
        return;
      }
      if (!isHandledFileDrag(event)) return;
      reset();
      if (event.defaultPrevented) return;
      event.preventDefault();
      const target = resolveDropTarget(registrationsRef.current);
      const files = Array.from(event.dataTransfer?.files ?? []);
      if (target && files.length > 0) target.onFilesRef.current(files);
    }

    function handlePointerActivity() {
      isInPageDragRef.current = false;
      if (dragDepthRef.current > 0) reset();
    }

    function handleBlur() {
      if (dragDepthRef.current > 0) reset();
    }

    window.addEventListener("dragstart", handleDragStart);
    window.addEventListener("dragend", handleDragEnd);
    window.addEventListener("dragenter", handleDragEnter);
    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("drop", handleDrop);
    window.addEventListener("pointermove", handlePointerActivity);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("dragstart", handleDragStart);
      window.removeEventListener("dragend", handleDragEnd);
      window.removeEventListener("dragenter", handleDragEnter);
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("drop", handleDrop);
      window.removeEventListener("pointermove", handlePointerActivity);
      window.removeEventListener("blur", handleBlur);
      clearWatchdog();
    };
  }, [clearWatchdog, reset]);

  const registry = useMemo(() => ({ register }), [register]);

  return (
    <WindowFileDropContext.Provider value={registry}>
      {children}
      {isOverlayVisible &&
        createPortal(
          <div
            className="pointer-events-none fixed inset-0 z-[500] bg-slate-950/30 p-4"
            data-testid="window-file-drop-overlay"
            aria-hidden="true"
          >
            <div className="flex h-full w-full items-center justify-center rounded-2xl border-2 border-dashed border-white/90">
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-slate-950/80 px-8 py-6 text-white shadow-2xl">
                <UploadIcon className="h-10 w-10" />
                <span className="text-lg font-semibold">
                  {t("windowDropHint")}
                </span>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </WindowFileDropContext.Provider>
  );
}
