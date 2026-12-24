"use client";

import { useCui } from "./context";

export function usePathname(): string {
  return useCui().pathname;
}
