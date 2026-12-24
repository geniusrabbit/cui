import {
  AppLayout,
  CuiProvider,
  navigationIcons,
  type NavigationIconName,
  type NavSection,
} from "@geniusrabbit/cui";
import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { DemoApp } from "./demo/demo-app";
import { DemoPublic } from "./demo/demo-public";
import { RouterLink } from "./demo/router-link";
import { ComponentsPage } from "./pages/components-page";
import { GuidePage } from "./pages/guide-page";
import { LayoutPage } from "./pages/layout-page";
import { groups, guides, layouts } from "./registry";

const icon = (name: string) => (name in navigationIcons ? (name as NavigationIconName) : undefined);

const sections: NavSection[] = [
  {
    title: "Guides",
    items: guides.map((guide) => ({
      label: guide.title,
      href: `/guides/${guide.id}`,
      icon: icon(guide.icon),
    })),
  },
  {
    title: "Layouts",
    items: layouts.map((layout) => ({
      label: layout.title,
      href: `/layouts/${layout.id}`,
      icon: icon(layout.icon),
    })),
  },
  {
    title: "Components",
    items: groups.map((group) => ({
      label: group.title,
      href: `/components/${group.id}`,
      icon: icon(group.icon),
    })),
  },
];

function Docs() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.querySelector("main")?.parentElement?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <CuiProvider linkComponent={RouterLink} pathname={pathname}>
      <AppLayout
        sections={sections}
        brand={<span className="text-sm font-semibold text-foreground">cui</span>}
        version="0.1.0"
      >
        <Routes>
          <Route path="guides/:id" element={<GuidePage key={pathname} />} />
          <Route path="layouts/:id" element={<LayoutPage key={pathname} />} />
          <Route path="components/:id" element={<ComponentsPage key={pathname} />} />
          <Route path="*" element={<Navigate to={`/guides/${guides[0].id}`} replace />} />
        </Routes>
      </AppLayout>
    </CuiProvider>
  );
}

export function App() {
  const { pathname } = useLocation();
  const [menuReady, setMenuReady] = useState(false);

  // cui starts with a collapsed menu. A documentation site is about its menu, so open it once.
  useEffect(() => {
    if (localStorage.getItem("cui-sidebar-collapsed") === null) {
      localStorage.setItem("cui-sidebar-collapsed", "false");
    }
    setMenuReady(true);
  }, []);

  if (!menuReady) return null;

  if (/^\/demo\/(auth|connect|status)(\/|$)/.test(pathname)) return <DemoPublic />;
  return pathname.startsWith("/demo") ? <DemoApp /> : <Docs />;
}
