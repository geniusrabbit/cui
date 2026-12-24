"use client";

import { Button } from "../button";
import {
  ChevronLeftIcon,
  CloseIcon,
  DrawerLayoutIcon,
  FullscreenLayoutIcon,
  ModalLayoutIcon,
} from "../icons";
import { Tooltip } from "../tooltip";
import { cn } from "../../lib/cn";
import { useTranslations } from "../../core/i18n";
import type { ReactNode, RefObject } from "react";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useId,
    useState,
} from "react";

const DRAWER_MODE_STORAGE_KEY = "cui-drawer-mode";

type DrawerPresentation = "drawer" | "fullscreen" | "modal";

const DRAWER_PRESENTATIONS: {
  mode: DrawerPresentation;
  labelKey: "drawerModeDrawer" | "drawerModeFullscreen" | "drawerModeModal";
  icon: typeof DrawerLayoutIcon;
}[] = [
  { mode: "drawer", labelKey: "drawerModeDrawer", icon: DrawerLayoutIcon },
  { mode: "fullscreen", labelKey: "drawerModeFullscreen", icon: FullscreenLayoutIcon },
  { mode: "modal", labelKey: "drawerModeModal", icon: ModalLayoutIcon },
];

function readDrawerPresentation(): DrawerPresentation {
  try {
    const stored = window.localStorage.getItem(DRAWER_MODE_STORAGE_KEY);
    if (stored === "fullscreen" || stored === "modal") {
      return stored;
    }
  } catch {
    // Private mode can throw. The drawer layout stays the default.
  }
  return "drawer";
}

function storeDrawerPresentation(mode: DrawerPresentation) {
  try {
    window.localStorage.setItem(DRAWER_MODE_STORAGE_KEY, mode);
  } catch {
    // The choice still applies for this open window.
  }
}

export type RightDrawerProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  /** `form` is the create/edit width. `narrow` is a side checklist. */
  width?: "form" | "narrow";
};

type RightDrawerNestedScreen = {
  nestedTitle: string;
  onBack: () => void;
};

export type RightDrawerScreen = {
  confirmClose: () => boolean | Promise<boolean>;
  title?: string;
} & (RightDrawerNestedScreen | { nestedTitle?: never; onBack?: never });

type RightDrawerScreenHeader = {
  title?: string;
  nestedTitle?: string;
};

type NestedScreenHistoryGuard = {
  active: boolean;
};

const NESTED_SCREEN_HISTORY_KEY = "__rightDrawerNestedScreen";

function isNestedScreenHistoryEntry(state: unknown): boolean {
  return (
    typeof state === "object" &&
    state !== null &&
    NESTED_SCREEN_HISTORY_KEY in state
  );
}

function pushNestedScreenHistoryEntry() {
  const currentState: unknown = window.history.state;
  const baseState =
    typeof currentState === "object" && currentState !== null
      ? currentState
      : {};
  window.history.pushState(
    { ...baseState, [NESTED_SCREEN_HISTORY_KEY]: true },
    "",
    window.location.href,
  );
}

function releaseNestedScreenHistoryGuard(guard: NestedScreenHistoryGuard) {
  if (!guard.active) {
    return;
  }
  guard.active = false;
  if (isNestedScreenHistoryEntry(window.history.state)) {
    window.history.back();
  }
}

type RightDrawerScreenRegistry = {
  screenRef: RefObject<RightDrawerScreen | null>;
  ownerRef: RefObject<symbol | null>;
  setScreenHeader: (header: RightDrawerScreenHeader | null) => void;
};

const RightDrawerCloseContext = createContext<(() => void) | null>(null);
const RightDrawerScreenContext =
  createContext<RightDrawerScreenRegistry | null>(null);

/** Triggers the drawer slide-out animation, then calls `onClose`. No-op outside RightDrawer. */
export function useRightDrawerClose() {
  return useContext(RightDrawerCloseContext);
}

export function useRightDrawerScreen(screen: RightDrawerScreen) {
  const registry = useContext(RightDrawerScreenContext);
  const nestedTitle = screen.nestedTitle;
  const title = screen.title;

  const ownerToken = useMemo(() => Symbol("rightDrawerScreen"), []);

  useEffect(() => {
    if (!registry) {
      return;
    }
    if (registry.ownerRef.current && process.env.NODE_ENV !== "production") {
      console.warn("useRightDrawerScreen: a second screen replaced the drawer's only slot.");
    }
    registry.ownerRef.current = ownerToken;
    return () => {
      if (registry.ownerRef.current !== ownerToken) {
        return;
      }
      registry.ownerRef.current = null;
      registry.screenRef.current = null;
      registry.setScreenHeader(null);
    };
  }, [registry, ownerToken]);

  useEffect(() => {
    if (registry?.ownerRef.current === ownerToken) {
      registry.screenRef.current = screen;
    }
  });

  useEffect(() => {
    if (registry?.ownerRef.current === ownerToken) {
      registry.setScreenHeader({ title, nestedTitle });
    }
  }, [registry, ownerToken, title, nestedTitle]);
}

export function RightDrawer({
  open,
  title,
  onClose,
  children,
  className,
  width = "form",
}: RightDrawerProps) {
  const translate = useTranslations("common");
  const [presentation, setPresentation] = useState<DrawerPresentation>("drawer");
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [screenHeader, setScreenHeader] =
    useState<RightDrawerScreenHeader | null>(null);
  const screenRef = useRef<RightDrawerScreen | null>(null);
  const screenOwnerRef = useRef<symbol | null>(null);
  const headerTitleId = useId();
  const historyGuardRef = useRef<NestedScreenHistoryGuard | null>(null);
  const isClosingRef = useRef(false);
  const screenRegistry = useMemo<RightDrawerScreenRegistry>(
    () => ({ screenRef, ownerRef: screenOwnerRef, setScreenHeader }),
    [],
  );

  useEffect(() => {
    setPresentation(readDrawerPresentation());
  }, []);

  useEffect(() => {
    if (open) {
      const frame = requestAnimationFrame(() => setIsVisible(true));
      return () => cancelAnimationFrame(frame);
    }
    setIsVisible(false);
  }, [open]);

  function selectPresentation(mode: DrawerPresentation) {
    setPresentation(mode);
    storeDrawerPresentation(mode);
  }

  const handleClose = useCallback(() => {
    if (isClosing) {
      return;
    }
    isClosingRef.current = true;
    setIsClosing(true);
    setIsVisible(false);
    const historyGuard = historyGuardRef.current;
    if (historyGuard) {
      releaseNestedScreenHistoryGuard(historyGuard);
    }
    window.setTimeout(() => {
      isClosingRef.current = false;
      setIsClosing(false);
      onClose();
    }, 300);
  }, [isClosing, onClose]);

  const confirmAndClose = useCallback(async () => {
    if (isClosingRef.current) {
      return;
    }
    const confirmClose = screenRef.current?.confirmClose;
    if (!confirmClose) {
      handleClose();
      return;
    }
    const confirmed = await Promise.resolve()
      .then(confirmClose)
      .catch(() => false);
    if (confirmed && !isClosingRef.current) {
      handleClose();
    }
  }, [handleClose]);

  const dismissManagedScreen = useCallback(
    (screen: RightDrawerScreen) => {
      if (isClosingRef.current) {
        return;
      }
      if (screen.onBack) {
        screen.onBack();
        return;
      }
      void confirmAndClose();
    },
    [confirmAndClose],
  );

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleWindowKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) {
        return;
      }
      const screen = screenRef.current;
      if (!screen) {
        handleClose();
        return;
      }
      if (event.repeat) {
        return;
      }
      dismissManagedScreen(screen);
    };
    window.addEventListener("keydown", handleWindowKeyDown);
    return () => window.removeEventListener("keydown", handleWindowKeyDown);
  }, [open, handleClose, dismissManagedScreen]);

  const isNestedScreenOpen = screenHeader?.nestedTitle !== undefined;

  useEffect(() => {
    if (!open || isNestedScreenOpen) {
      return;
    }
    const skipStaleNestedScreenEntry = (event: PopStateEvent) => {
      if (isNestedScreenHistoryEntry(event.state)) {
        window.history.back();
      }
    };
    window.addEventListener("popstate", skipStaleNestedScreenEntry);
    return () =>
      window.removeEventListener("popstate", skipStaleNestedScreenEntry);
  }, [open, isNestedScreenOpen]);

  useEffect(() => {
    if (!open || !isNestedScreenOpen) {
      return;
    }
    const guard: NestedScreenHistoryGuard = { active: true };
    historyGuardRef.current = guard;
    const guardUrl = window.location.href;
    pushNestedScreenHistoryEntry();
    const handlePopState = (event: PopStateEvent) => {
      if (!guard.active || isNestedScreenHistoryEntry(event.state)) {
        return;
      }
      if (window.location.href !== guardUrl) {
        guard.active = false;
        return;
      }
      pushNestedScreenHistoryEntry();
      screenRef.current?.onBack?.();
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      releaseNestedScreenHistoryGuard(guard);
      if (historyGuardRef.current === guard) {
        historyGuardRef.current = null;
      }
    };
  }, [open, isNestedScreenOpen]);

  useEffect(() => {
    if (!open && !isClosing) {
      return;
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, isClosing]);

  if (!open && !isClosing) {
    return null;
  }

  function handleBackdropMouseDown() {
    const screen = screenRef.current;
    if (!screen) {
      handleClose();
      return;
    }
    dismissManagedScreen(screen);
  }

  function handleCloseButtonClick() {
    if (!screenRef.current) {
      handleClose();
      return;
    }
    void confirmAndClose();
  }

  function handleBackButtonClick() {
    screenRef.current?.onBack?.();
  }

  const nestedTitle = screenHeader?.nestedTitle;
  const headerClassName = screenHeader
    ? "flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800"
    : "flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800";
  const headerTitleClassName = screenHeader
    ? "truncate text-lg font-semibold text-slate-900 dark:text-slate-100"
    : "text-lg font-semibold text-slate-900 dark:text-slate-100";
  const headerTitle = nestedTitle ?? screenHeader?.title ?? title;
  const headerTitleElement = (
    <h2 id={headerTitleId} className={headerTitleClassName}>
      {headerTitle}
    </h2>
  );
  const isModal = presentation === "modal";
  const isFullscreen = presentation === "fullscreen";
  const panel = (
    <div
      className={cn(
        "flex flex-col bg-white shadow-2xl dark:bg-slate-950",
        isModal
          ? cn(
              "pointer-events-auto relative max-h-[calc(100%-3rem)] w-full rounded-xl border border-slate-200 transition-opacity dark:border-slate-800",
              width === "narrow" ? "max-w-md" : "max-w-[1024px]",
              isVisible ? "opacity-100 duration-300 ease-out" : "opacity-0 duration-300 ease-in",
            )
          : cn(
              "absolute top-0 border-slate-200 transition-transform dark:border-slate-800",
              isFullscreen
                ? "inset-0 h-full w-full"
                : cn(
                    "right-0 h-full border-l",
                    width === "narrow" ? "w-full sm:w-96" : "w-full lg:min-w-[1024px] lg:w-[1024px]",
                  ),
              isVisible
                ? "translate-x-0 duration-300 ease-out"
                : "translate-x-full duration-300 ease-in",
            ),
        className,
      )}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headerTitleId}
    >
      <div className={headerClassName}>
        {screenHeader ? (
          <div className="flex min-w-0 items-center gap-2">
            {nestedTitle !== undefined && (
              <Button
                variant="ghost"
                className="h-9 w-9 px-0"
                onClick={handleBackButtonClick}
                aria-label={translate("back")}
                iconOnly
                startIcon={<ChevronLeftIcon className="h-4 w-4" />}
              />
            )}
            {headerTitleElement}
          </div>
        ) : (
          headerTitleElement
        )}
        <div className="flex shrink-0 items-center gap-1">
          <div className="flex items-center gap-1" role="group" aria-label={translate("drawerMode")}>
            {DRAWER_PRESENTATIONS.map(({ mode, labelKey, icon: Icon }) => (
              <Tooltip key={mode} content={translate(labelKey)}>
                <Button
                  variant="ghost"
                  className="h-9 w-9 px-0 aria-pressed:bg-slate-100 aria-pressed:text-slate-900 dark:aria-pressed:bg-surface-hover dark:aria-pressed:text-foreground"
                  onClick={() => selectPresentation(mode)}
                  aria-label={translate(labelKey)}
                  aria-pressed={presentation === mode}
                  iconOnly
                  startIcon={<Icon className="h-4 w-4" />}
                />
              </Tooltip>
            ))}
          </div>
          <Button
            variant="ghost"
            className="h-9 w-9 px-0"
            onClick={handleCloseButtonClick}
            aria-label={translate("close")}
            iconOnly
            startIcon={<CloseIcon className="h-4 w-4" />}
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6">{children}</div>
    </div>
  );

  return (
    <RightDrawerCloseContext.Provider value={handleClose}>
      <RightDrawerScreenContext.Provider value={screenRegistry}>
        <div className="fixed inset-0 z-50">
          <div
            className={cn(
              "absolute inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity duration-300",
              isVisible ? "opacity-100" : "opacity-0",
            )}
            onMouseDown={handleBackdropMouseDown}
            aria-hidden="true"
          />
          {isModal ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
              {panel}
            </div>
          ) : (
            panel
          )}
        </div>
      </RightDrawerScreenContext.Provider>
    </RightDrawerCloseContext.Provider>
  );
}
