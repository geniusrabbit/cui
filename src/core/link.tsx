"use client";

import type { AnchorHTMLAttributes, Ref } from "react";
import { useCui } from "./context";

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
};

/** Renders `linkComponent` from `CuiProvider`, or a plain `<a>` without one. */
export default function Link(props: LinkProps) {
  const { linkComponent: Component } = useCui();
  return <Component {...props} />;
}

export { Link };
