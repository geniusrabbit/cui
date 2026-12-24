"use client";

import { createContext, useContext } from "react";
import type { ChromeBorder } from "../lib/chrome-border";

export const FieldChromeContext = createContext<ChromeBorder | undefined>(
  undefined,
);

export function useFieldChromeBorder(
  border?: ChromeBorder,
): ChromeBorder | undefined {
  const ctx = useContext(FieldChromeContext);
  return border ?? ctx;
}
