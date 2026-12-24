'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

const STORAGE_KEY_COLLAPSED = 'cui-sidebar-collapsed';
const STORAGE_KEY_WIDTH = 'cui-sidebar-width';
const LG_QUERY = '(min-width: 1024px)';

export const SIDEBAR_WIDTH_DEFAULT = 240;
export const SIDEBAR_WIDTH_MIN = 220;
export const SIDEBAR_WIDTH_MAX = 420;
export const SIDEBAR_WIDTH_COLLAPSED = 64;

function clampWidth(value: number): number {
  return Math.min(SIDEBAR_WIDTH_MAX, Math.max(SIDEBAR_WIDTH_MIN, Math.round(value)));
}

type SidebarContextValue = {
  mobileOpen: boolean;
  collapsed: boolean;
  isDesktop: boolean;
  width: number;
  setWidth: (width: number) => void;
  isResizing: boolean;
  setIsResizing: (value: boolean) => void;
  toggle: () => void;
  closeMobile: () => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(true);
  const [isDesktop, setIsDesktop] = useState(false);
  const [width, setWidthState] = useState(SIDEBAR_WIDTH_DEFAULT);
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    const storedCollapsed = localStorage.getItem(STORAGE_KEY_COLLAPSED);
    if (storedCollapsed !== null) {
      setCollapsed(storedCollapsed === 'true');
    }

    const storedWidth = localStorage.getItem(STORAGE_KEY_WIDTH);
    if (storedWidth !== null) {
      const parsed = Number(storedWidth);
      if (Number.isFinite(parsed)) {
        setWidthState(clampWidth(parsed));
      }
    }

    const mq = window.matchMedia(LG_QUERY);
    const updateDesktop = () => {
      setIsDesktop(mq.matches);
      if (mq.matches) {
        setMobileOpen(false);
      }
    };

    updateDesktop();
    mq.addEventListener('change', updateDesktop);
    return () => mq.removeEventListener('change', updateDesktop);
  }, []);

  const setWidth = useCallback((next: number) => {
    const clamped = clampWidth(next);
    setWidthState(clamped);
    localStorage.setItem(STORAGE_KEY_WIDTH, String(clamped));
  }, []);

  const toggle = useCallback(() => {
    if (isDesktop) {
      setCollapsed((prev) => {
        const next = !prev;
        localStorage.setItem(STORAGE_KEY_COLLAPSED, String(next));
        return next;
      });
      return;
    }

    setMobileOpen((prev) => !prev);
  }, [isDesktop]);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  return (
    <SidebarContext.Provider
      value={{
        mobileOpen,
        collapsed,
        isDesktop,
        width,
        setWidth,
        isResizing,
        setIsResizing,
        toggle,
        closeMobile,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error('useSidebar must be used within SidebarProvider');
  }
  return ctx;
}
