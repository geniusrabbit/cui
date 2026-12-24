"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

export type FloatingRefreshEntry = {
  onRefresh: () => void;
  loading: boolean;
};

type FloatingRefreshContextValue = {
  /** The page scroller. Only refresh buttons inside it float. */
  scrollerRef: RefObject<HTMLElement | null>;
  set: (id: string, entry: FloatingRefreshEntry | null) => void;
  /** The most recently hidden refresh button, or null. */
  active: FloatingRefreshEntry | null;
};

const FloatingRefreshContext = createContext<FloatingRefreshContextValue | null>(null);

/**
 * Lets a table refresh button that scrolled under the sticky page header show a
 * floating copy next to the scroll-to-top button. Mounted by `ControlLayout`.
 */
export function FloatingRefreshProvider({
  scrollerRef,
  children,
}: {
  scrollerRef: RefObject<HTMLElement | null>;
  children: ReactNode;
}) {
  const [entries, setEntries] = useState<ReadonlyMap<string, FloatingRefreshEntry>>(new Map());

  const set = useCallback((id: string, entry: FloatingRefreshEntry | null) => {
    setEntries((current) => {
      const prev = current.get(id);
      if (!entry) {
        if (!prev) return current;
        const next = new Map(current);
        next.delete(id);
        return next;
      }
      if (prev && prev.onRefresh === entry.onRefresh && prev.loading === entry.loading) return current;
      const next = new Map(current);
      next.set(id, entry);
      return next;
    });
  }, []);

  const active = useMemo(() => {
    let last: FloatingRefreshEntry | null = null;
    for (const entry of entries.values()) last = entry;
    return last;
  }, [entries]);

  const value = useMemo(() => ({ scrollerRef, set, active }), [scrollerRef, set, active]);
  return <FloatingRefreshContext.Provider value={value}>{children}</FloatingRefreshContext.Provider>;
}

/** The refresh to float, for the layout's bottom-right buttons. */
export function useFloatingRefresh(): FloatingRefreshEntry | null {
  return useContext(FloatingRefreshContext)?.active ?? null;
}

/**
 * Watches `ref` (a refresh button). While it sits above the bottom edge of the
 * sticky page header (`header.sticky` in the scroller), it registers a floating
 * copy. No-op outside `FloatingRefreshProvider` or outside the page scroller.
 */
export function useFloatRefreshWhenHidden(
  ref: RefObject<HTMLElement | null>,
  onRefresh: () => void,
  loading: boolean,
) {
  const ctx = useContext(FloatingRefreshContext);
  const id = useId();
  const [hidden, setHidden] = useState(false);
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;
  const stableRefresh = useCallback(() => onRefreshRef.current(), []);

  useEffect(() => {
    const scroller = ctx?.scrollerRef.current;
    const el = ref.current;
    if (!scroller || !el || !scroller.contains(el)) return;
    const update = () => {
      const header = scroller.querySelector("header.sticky");
      const limit = header
        ? header.getBoundingClientRect().bottom
        : scroller.getBoundingClientRect().top;
      const rect = el.getBoundingClientRect();
      // A button with no box (display: none) is not "scrolled away".
      setHidden(rect.height > 0 && rect.bottom <= limit);
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      scroller.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ctx?.scrollerRef, ref]);

  const set = ctx?.set;
  useEffect(() => {
    if (!set) return;
    set(id, hidden ? { onRefresh: stableRefresh, loading } : null);
  }, [set, id, hidden, loading, stableRefresh]);

  useEffect(() => () => set?.(id, null), [set, id]);
}
