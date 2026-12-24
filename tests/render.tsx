import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { CuiProvider, type CuiProviderProps } from "@geniusrabbit/cui";

export function renderCui(ui: ReactNode, props: Omit<CuiProviderProps, "children"> = {}) {
  const user = userEvent.setup();
  return { user, ...render(<CuiProvider {...props}>{ui}</CuiProvider>) };
}
