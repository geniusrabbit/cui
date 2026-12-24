import type { ReactNode } from "react";
import type { NavigationIconName } from "../../ui/icons";

export type NavItem = {
  label: string;
  href: string;
  /** Name from `navigationIcons`, or any node (sized `h-4 w-4`). */
  icon?: NavigationIconName | ReactNode;
  /** One nested level. */
  children?: NavItem[];
};

export type NavSection = {
  title: string;
  items: NavItem[];
};
