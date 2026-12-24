import type { NavItem, NavSection } from "./types";

export function matchNavPath(pathname: string, href: string): boolean {
  if (href === '/') return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Longest prefix match wins — e.g. /catalog/products highlights Products, not its Catalog parent. */
export function resolveActiveHref(pathname: string, sections: NavSection[]): string | null {
  let best: string | null = null;
  let bestLen = -1;

  function visit(items: NavItem[]) {
    for (const item of items) {
      if (matchNavPath(pathname, item.href) && item.href.length > bestLen) {
        best = item.href;
        bestLen = item.href.length;
      }
      if (item.children?.length) visit(item.children);
    }
  }

  for (const section of sections) {
    visit(section.items);
  }

  return best;
}
