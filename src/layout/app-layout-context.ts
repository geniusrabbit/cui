"use client";

import { createContext, useContext, type ReactNode } from "react";

type AppLayoutContextValue = {
  headerTrailing?: ReactNode;
  insideApp?: boolean;
};

export const AppLayoutContext = createContext<AppLayoutContextValue>({});

export function useAppLayout(): AppLayoutContextValue {
  return useContext(AppLayoutContext);
}
