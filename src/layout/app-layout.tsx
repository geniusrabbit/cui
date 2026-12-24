"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { FloatingRefreshProvider } from "../ui/floating-refresh";
import { AppLayoutContext } from "./app-layout-context";
import { ScrollToTop } from "./scroll-to-top";
import { Sidebar, type NavSection } from "./sidebar";
import { SidebarProvider, useSidebar } from "./sidebar/sidebar-context";

export type AppLayoutProps = {
  /** Menu. Filter it by permissions before passing it in. */
  sections: NavSection[];
  children: ReactNode;
  /** Logo or product name at the top of the menu. */
  brand?: ReactNode;
  /** Build version under the menu. */
  version?: ReactNode;
  /** Bottom of the menu, usually `UserMenu`. */
  sidebarFooter?: ReactNode;
  /** Right side of every page header (clock, theme switch, balance). */
  headerTrailing?: ReactNode;
  /** Overlay slot next to the content: the Next.js `@modal` slot or a routed `RightDrawer`. */
  modal?: ReactNode;
};

function MobileOverlay() {
  const { mobileOpen, closeMobile, isDesktop } = useSidebar();

  if (isDesktop) {
    return null;
  }

  return (
    <div
      className={cn(
        "fixed inset-0 z-20 bg-slate-950/40 transition-opacity lg:hidden",
        mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
      )}
      onClick={closeMobile}
      aria-hidden="true"
    />
  );
}

function AppLayoutInner({
  sections,
  children,
  brand,
  version,
  sidebarFooter,
  headerTrailing,
  modal,
}: AppLayoutProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const context = useMemo(() => ({ headerTrailing }), [headerTrailing]);

  return (
    <AppLayoutContext.Provider value={context}>
      <FloatingRefreshProvider scrollerRef={scrollerRef}>
        <div className="flex h-dvh bg-slate-50 dark:bg-background">
          <MobileOverlay />
          <Sidebar sections={sections} brand={brand} version={version} footer={sidebarFooter} />
          {/* `isolate` keeps sticky headers under the mobile menu; `relative` anchors `sr-only` nodes. */}
          <div ref={scrollerRef} className="isolate relative min-h-0 min-w-0 flex-1 overflow-y-auto">
            <main className="pb-10">{children}</main>
          </div>
          <ScrollToTop scrollerRef={scrollerRef} />
          {modal}
        </div>
      </FloatingRefreshProvider>
    </AppLayoutContext.Provider>
  );
}

/** Application shell: menu, scrolling content column and overlay slot. Mount once, above the routes. */
export function AppLayout(props: AppLayoutProps) {
  return (
    <SidebarProvider>
      <AppLayoutInner {...props} />
    </SidebarProvider>
  );
}
