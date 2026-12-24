'use client';

import { useTranslations } from "../../core/i18n";
import type { ReactNode } from 'react';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from "../icons";
import { chromeBorderClass, type ChromeBorder } from "../../lib/chrome-border";
import { cn } from "../../lib/cn";

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  /** Sits immediately before the title, e.g. a status dot. */
  titleLeading?: ReactNode;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '3xl' | 'full';
  border?: ChromeBorder;
  className?: string;
  /** Inner body wrapper. Default `overflow-y-auto p-6`. Pass `p-0` + overflow for a custom scroll layout. */
  bodyClassName?: string;
};

const openModalStack: object[] = [];

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
  '3xl': 'max-w-3xl',
  full: 'h-full max-h-none max-w-none',
};

export function Modal({
  open,
  onClose,
  title,
  titleLeading,
  description,
  children,
  footer,
  size = 'md',
  border,
  className,
  bodyClassName,
}: ModalProps) {
  const t = useTranslations("common");
  const titleId = useId();
  const labelledBy = title ? titleId : undefined;
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const stackEntry = {};
    const handleKey = (event: KeyboardEvent) => {
      const isTopModal = openModalStack[openModalStack.length - 1] === stackEntry;
      if (event.key === 'Escape' && !event.defaultPrevented && isTopModal) {
        event.preventDefault();
        onCloseRef.current();
      }
    };
    openModalStack.push(stackEntry);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      openModalStack.splice(openModalStack.indexOf(stackEntry), 1);
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const isFull = size === 'full';

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center',
        isFull ? 'p-0 sm:p-4' : 'p-4',
      )}
    >
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          'relative z-10 flex min-h-0 w-full flex-col overflow-hidden bg-white shadow-2xl dark:bg-slate-900',
          'animate-in fade-in-0 zoom-in-95 duration-200',
          isFull
            ? 'h-full rounded-none sm:rounded-2xl'
            : 'max-h-[calc(100dvh-2rem)] rounded-2xl',
          sizes[size],
          chromeBorderClass(border),
          className,
        )}
        role="dialog"
        aria-labelledby={labelledBy}
        aria-modal="true"
      >
        {title && (
          <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <div className="flex min-w-0 items-center gap-2 pr-3">
              {titleLeading}
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="truncate text-lg font-semibold text-slate-900 dark:text-slate-100"
                  title={title}
                >
                  {title}
                </h2>
                {description && (
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{description}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              aria-label={t("close")}
              onClick={onClose}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className={cn('min-h-0 flex-1', bodyClassName ?? 'overflow-y-auto p-6')}>
          {children}
        </div>
        {footer && (
          <div className="shrink-0 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
