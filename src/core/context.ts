"use client";

import { createContext, useContext, type ElementType, type ReactNode } from "react";
import { en, type CuiMessages } from "./messages";

export type CuiContextValue = {
  /** Component rendered for every internal link. Receives `href` and anchor props. */
  linkComponent: ElementType;
  /** Current path without the query string. Marks active menu items and tabs. */
  pathname: string;
  /** BCP 47 tag used for month and weekday names. */
  locale: string;
  messages: CuiMessages;
  /** Replaces the round spinner in empty loading tables. */
  brandSpinner?: ReactNode;
};

export const CuiContext = createContext<CuiContextValue>({
  linkComponent: "a",
  pathname: "",
  locale: "en",
  messages: en,
});

export function useCui(): CuiContextValue {
  return useContext(CuiContext);
}
