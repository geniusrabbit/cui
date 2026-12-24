import type { ReactNode } from "react";
import { navigationIcons, type NavigationIconName } from "../../ui/icons";

export type NavIconProps = {
  icon: NavigationIconName | ReactNode;
  className?: string;
};

export function NavIcon({ icon, className = "h-4 w-4" }: NavIconProps) {
  if (typeof icon !== "string") return <>{icon}</>;
  const Icon = navigationIcons[icon as NavigationIconName];
  return Icon ? <Icon className={className} /> : null;
}
