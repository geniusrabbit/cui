'use client';

import { useEffect, useState, type RefObject, type WheelEvent } from 'react';
import { useTranslations } from "../core/i18n";
import { RefreshIcon, ScrollTopIcon } from "../ui/icons";
import { useFloatingRefresh } from "../ui/floating-refresh";
import { useSidebar } from "./sidebar/sidebar-context";
import { cn } from "../lib/cn";

export type ScrollToTopProps = {
  scrollerRef: RefObject<HTMLElement | null>;
};

const FLOATING_BUTTON =
  'pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-floating text-floating-foreground shadow-popover transition-colors hover:bg-floating-hover disabled:cursor-default disabled:hover:bg-floating';

/**
 * Bottom-right floating buttons: scroll to top, and to its left the refresh of
 * a table whose own refresh button scrolled under the page header.
 */
export function ScrollToTop({ scrollerRef }: ScrollToTopProps) {
  const t = useTranslations('common');
  const { mobileOpen, isDesktop } = useSidebar();
  const [visible, setVisible] = useState(false);
  const refresh = useFloatingRefresh();

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const update = () => {
      setVisible(el.scrollTop >= el.clientHeight / 2);
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [scrollerRef]);

  if ((!visible && !refresh) || (mobileOpen && !isDesktop)) return null;

  // Wheel over a floating button still scrolls the page.
  const forwardWheel = (event: WheelEvent<HTMLButtonElement>) => {
    const el = scrollerRef.current;
    if (!el) return;
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientHeight : 1;
    el.scrollTop += event.deltaY * scale;
  };

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-40 flex items-center gap-2">
      {refresh ? (
        <button
          type="button"
          aria-label={t('refresh')}
          aria-busy={refresh.loading || undefined}
          disabled={refresh.loading}
          onClick={refresh.onRefresh}
          onWheel={forwardWheel}
          className={FLOATING_BUTTON}
        >
          <RefreshIcon className={cn('h-4 w-4', refresh.loading && 'animate-spin')} />
        </button>
      ) : null}
      {visible ? (
        <button
          type="button"
          aria-label={t('scrollToTop')}
          onClick={() => scrollerRef.current?.scrollTo({ top: 0 })}
          onWheel={forwardWheel}
          className={FLOATING_BUTTON}
        >
          <ScrollTopIcon className="h-5 w-5" />
        </button>
      ) : (
        // Holds the slot so refresh does not jump when scroll-to-top appears.
        <span className="h-9 w-9" aria-hidden="true" />
      )}
    </div>
  );
}
