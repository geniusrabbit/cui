"use client";

import { useTranslations } from "../../core/i18n";
import { cn } from "../../lib/cn";
import type { ReactNode } from "react";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
import { NotificationItem } from "./notification-item";
import type {
    NotificationData,
    NotificationPosition,
    NotifyOptions,
} from "./types";

// ─── Context ────────────────────────────────────────────────────────────────

type NotificationContextType = {
  notify: (options: NotifyOptions) => string;
  dismiss: (id: string) => void;
};

const NotificationContext = createContext<NotificationContextType | null>(null);

export function useNotification(): NotificationContextType {
  const ctx = useContext(NotificationContext);
  if (!ctx)
    throw new Error(
      "useNotification must be used within <NotificationProvider>",
    );
  return ctx;
}

// ─── Position styles ─────────────────────────────────────────────────────────

const positionClass: Record<NotificationPosition, string> = {
  "top-left": "top-4 left-4 items-start",
  "top-right": "top-4 right-4 items-end",
  "bottom-left": "bottom-4 left-4 items-start",
  "bottom-right": "bottom-4 right-4 items-end",
};

// ─── Provider ────────────────────────────────────────────────────────────────

export type NotificationProviderProps = {
  children: ReactNode;
  /** Corner where the stack appears. Default: `bottom-right` */
  position?: NotificationPosition;
  /** Auto-dismiss delay in ms. 0 = sticky. Default: 5000 */
  duration?: number;
  /** z-index class for the stack container. Default: `z-[200]` */
  zClass?: string;
};

type InternalNotification = NotificationData & { exiting: boolean };

const EXIT_DURATION = 300;

export function NotificationProvider({
  children,
  position = "bottom-right",
  duration: defaultDuration = 5000,
  zClass = "z-[200]",
}: NotificationProviderProps) {
  const t = useTranslations("common");
  const [items, setItems] = useState<InternalNotification[]>([]);

  type TimerMeta = {
    timerId: ReturnType<typeof setTimeout> | null;
    remaining: number;
    startedAt: number;
  };
  const timersRef = useRef<Map<string, TimerMeta>>(new Map());

  // Start exit animation then remove
  const dismiss = useCallback((id: string) => {
    // Clear auto-dismiss timer if still pending
    const meta = timersRef.current.get(id);
    if (meta?.timerId) {
      clearTimeout(meta.timerId);
      timersRef.current.delete(id);
    }
    // Mark as exiting to trigger CSS transition
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, exiting: true } : item)),
    );
    // Remove after animation completes
    setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, EXIT_DURATION);
  }, []);

  const notify = useCallback(
    (options: NotifyOptions): string => {
      const id = crypto.randomUUID();
      const itemDuration = options.duration ?? defaultDuration;

      setItems((prev) => [
        ...prev,
        {
          ...options,
          id,
          dismissible: options.dismissible ?? true,
          exiting: false,
        },
      ]);

      if (itemDuration > 0) {
        const timerId = setTimeout(() => dismiss(id), itemDuration);
        timersRef.current.set(id, {
          timerId,
          remaining: itemDuration,
          startedAt: Date.now(),
        });
      }

      return id;
    },
    [defaultDuration, dismiss],
  );

  const pauseTimer = useCallback((id: string) => {
    const meta = timersRef.current.get(id);
    if (!meta?.timerId) return;
    clearTimeout(meta.timerId);
    const elapsed = Date.now() - meta.startedAt;
    timersRef.current.set(id, {
      timerId: null,
      remaining: Math.max(0, meta.remaining - elapsed),
      startedAt: meta.startedAt,
    });
  }, []);

  const resumeTimer = useCallback(
    (id: string) => {
      const meta = timersRef.current.get(id);
      if (!meta || meta.timerId !== null || meta.remaining <= 0) return;
      const timerId = setTimeout(() => dismiss(id), meta.remaining);
      timersRef.current.set(id, {
        timerId,
        remaining: meta.remaining,
        startedAt: Date.now(),
      });
    },
    [dismiss],
  );

  // Clean up all timers on unmount
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((meta) => {
        if (meta.timerId) clearTimeout(meta.timerId);
      });
    };
  }, []);

  const isBottom = position === "bottom-left" || position === "bottom-right";

  // For bottom positions: render newest at bottom (reversed) so stack grows up
  const displayItems = isBottom ? [...items].reverse() : items;

  return (
    <NotificationContext.Provider value={{ notify, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-label={t("notifications")}
        className={cn(
          "pointer-events-none fixed flex flex-col gap-2",
          positionClass[position],
          zClass,
          isBottom ? "flex-col-reverse" : "flex-col",
        )}
        style={{ maxWidth: "24rem", width: "calc(100vw - 2rem)" }}
      >
        {displayItems.map((item) => (
          <NotificationItem
            key={item.id}
            {...item}
            onDismiss={dismiss}
            onMouseEnter={() => pauseTimer(item.id)}
            onMouseLeave={() => resumeTimer(item.id)}
          />
        ))}
      </div>
    </NotificationContext.Provider>
  );
}
