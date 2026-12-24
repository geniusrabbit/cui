"use client";

import { useTranslations } from "../../core/i18n";
import { useEffect, useState, type ComponentProps } from "react";
import { CheckIcon, CopyIcon } from "../icons";
import { Input } from "../input";

export type CopyInputProps = Omit<
  ComponentProps<typeof Input>,
  "value" | "readOnly" | "suffix" | "suffixInteractive" | "onChange"
> & {
  value: string;
  /** Accessible label of the copy button. */
  copyLabel?: string;
  /** Accessible label shown for 2 s after a successful copy. */
  copiedLabel?: string;
};

/** Read-only `Input` with a built-in copy-to-clipboard button. */
export function CopyInput({
  value,
  copyLabel,
  copiedLabel,
  suffixInsetClassName = "pr-10",
  ...props
}: CopyInputProps) {
  const t = useTranslations("common");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [value]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Input
      {...props}
      value={value}
      readOnly
      onFocus={(event) => event.currentTarget.select()}
      suffixInteractive
      suffixInsetClassName={suffixInsetClassName}
      suffix={
        <button
          type="button"
          aria-label={copied ? (copiedLabel ?? t("copied")) : (copyLabel ?? t("copy"))}
          onClick={() => void handleCopy()}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 dark:text-muted dark:hover:bg-slate-800"
        >
          {copied ? (
            <CheckIcon className="h-4 w-4 text-emerald-600 dark:text-success" />
          ) : (
            <CopyIcon className="h-4 w-4" />
          )}
        </button>
      }
    />
  );
}
