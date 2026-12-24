"use client";

import { useCallback } from "react";
import { useCui } from "./context";

export type TranslateParams = Record<string, string | number>;
export type Translate = (key: string, params?: TranslateParams) => string;

function lookup(messages: unknown, path: string): string {
  let node: unknown = messages;
  for (const part of path.split(".")) {
    if (typeof node !== "object" || node === null) return path;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : path;
}

/** Reads cui's own copy. Application strings stay in the application's i18n library. */
export function useTranslations(namespace: string): Translate {
  const { messages } = useCui();
  return useCallback(
    (key, params) => {
      const text = lookup(messages, `${namespace}.${key}`);
      if (!params) return text;
      return text.replace(/\{(\w+)\}/g, (match, name: string) =>
        name in params ? String(params[name]) : match,
      );
    },
    [messages, namespace],
  );
}
