'use client';

import type { KeyboardEvent, ReactNode } from 'react';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { cn } from "../../lib/cn";

export type Tab = {
  id: string;
  label: string;
  content?: ReactNode;
  disabled?: boolean;
};

export type TabsProps = {
  tabs: Tab[];
  defaultTab?: string;
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  className?: string;
  contentClassName?: string;
  variant?: 'underline' | 'pills';
};

function tabButtonDomId(idBase: string, tabId: string): string {
  return `${idBase}-tab-${tabId}`;
}

function tabPanelDomId(idBase: string, tabId: string): string {
  return `${idBase}-panel-${tabId}`;
}

export function Tabs({
  tabs,
  defaultTab,
  activeTab: controlledTab,
  onTabChange,
  className,
  contentClassName,
  variant = 'underline',
}: TabsProps) {
  const [localTab, setLocalTab] = useState(defaultTab || tabs[0]?.id || '');
  const activeTab = controlledTab !== undefined ? controlledTab : localTab;
  const listRef = useRef<HTMLDivElement>(null);
  const activeButtonRef = useRef<HTMLButtonElement>(null);
  const tabsId = useId();
  const tabButtonId = (tabId: string) => tabButtonDomId(tabsId, tabId);
  const tabPanelId = tabPanelDomId(tabsId, activeTab);

  const handleTabChange = (tabId: string) => {
    if (!controlledTab) setLocalTab(tabId);
    onTabChange?.(tabId);
  };

  useLayoutEffect(() => {
    const list = listRef.current;
    const button = activeButtonRef.current;
    if (!list || !button) {
      return;
    }
    const left = button.offsetLeft;
    const right = left + button.offsetWidth;
    const viewLeft = list.scrollLeft;
    const viewRight = viewLeft + list.clientWidth;
    if (left < viewLeft) {
      list.scrollLeft = left;
    } else if (right > viewRight) {
      list.scrollLeft = right - list.clientWidth;
    }
  }, [activeTab]);

  const activeTabContent = tabs.find((t) => t.id === activeTab)?.content;
  const hasTabPanel = activeTabContent !== undefined;
  const firstEnabledTabId = tabs.find((tab) => !tab.disabled)?.id;
  const hasActiveTab = tabs.some((tab) => tab.id === activeTab);
  const focusableTabId = hasActiveTab ? activeTab : firstEnabledTabId;

  function tabPanelControls(tabId: string): string | undefined {
    return hasTabPanel && tabId === activeTab ? tabPanelId : undefined;
  }

  function handleTabListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const enabledTabs = tabs.filter((tab) => !tab.disabled);
    const focusedTabId = document.activeElement?.id;
    const currentIndex = Math.max(
      enabledTabs.findIndex((tab) => tabButtonId(tab.id) === focusedTabId),
      0,
    );
    if (enabledTabs.length === 0) {
      return;
    }
    let nextIndex = currentIndex;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % enabledTabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + enabledTabs.length) % enabledTabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = enabledTabs.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const nextTab = enabledTabs[nextIndex];
    document.getElementById(tabButtonId(nextTab.id))?.focus();
  }

  return (
    <div className={cn('min-w-0', className)}>
      <div
        ref={listRef}
        role="tablist"
        onKeyDown={handleTabListKeyDown}
        className={cn(
          'flex min-w-0 flex-nowrap overflow-x-auto overflow-y-hidden overscroll-x-contain [touch-action:pan-x]',
          '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
          variant === 'underline'
            ? 'border-b border-slate-200 dark:border-slate-800'
            : 'gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800',
        )}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            ref={tab.id === activeTab ? activeButtonRef : undefined}
            type="button"
            id={tabButtonId(tab.id)}
            role="tab"
            aria-selected={tab.id === activeTab}
            aria-controls={tabPanelControls(tab.id)}
            tabIndex={tab.id === focusableTabId ? 0 : -1}
            onClick={() => !tab.disabled && handleTabChange(tab.id)}
            disabled={tab.disabled}
            className={cn(
              'shrink-0 whitespace-nowrap transition-colors',
              variant === 'underline'
                ? cn(
                    'border-b-2 px-4 py-2 text-sm font-medium -mb-px',
                    tab.id === activeTab
                      ? 'border-slate-900 text-slate-900 dark:border-slate-100 dark:text-slate-100'
                      : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200',
                    tab.disabled && 'cursor-not-allowed opacity-50',
                  )
                : cn(
                    'rounded-md px-3 py-1.5 text-sm font-medium',
                    tab.id === activeTab
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200',
                    tab.disabled && 'cursor-not-allowed opacity-50',
                  ),
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {hasTabPanel && (
        <div
          id={tabPanelId}
          role="tabpanel"
          aria-labelledby={tabButtonId(activeTab)}
          className={cn('mt-4', contentClassName)}
        >
          {activeTabContent}
        </div>
      )}
    </div>
  );
}
