import type { AnchorHTMLAttributes, Ref } from "react";
import { Link, useLocation, type Location } from "react-router";

type RouterLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
};

/** Page that stays visible under a drawer. A reload drops it, and the form opens full page. */
export type DrawerState = { background?: Location } | null;

const opensInDrawer = (href: string) => /\/(new|edit)$/.test(href);

/**
 * `linkComponent` for React Router. cui passes `href`, the router wants `to`.
 * Links to forms remember the current page, so the form opens in a drawer over it.
 */
export function RouterLink({ href, ...props }: RouterLinkProps) {
  const location = useLocation();
  const background = (location.state as DrawerState)?.background ?? location;

  return <Link to={href} state={opensInDrawer(href) ? { background } : undefined} {...props} />;
}
