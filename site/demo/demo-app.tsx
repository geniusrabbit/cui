import {
  AppLayout,
  CuiProvider,
  UserMenu,
  type NavSection,
} from "@geniusrabbit/cui";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router";
import { DashboardPage } from "./pages/dashboard-page";
import { SettingsPage } from "./pages/settings-page";
import { SourceDetailPage } from "./pages/source-detail-page";
import {
  SourceCreateDrawer,
  SourceCreatePage,
  SourceEditDrawer,
  SourceEditPage,
} from "./pages/source-form-pages";
import { SourceListPage } from "./pages/source-list-page";
import { RouterLink, type DrawerState } from "./router-link";

const sections: NavSection[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", href: "/demo/dashboard", icon: "dashboard" }],
  },
  {
    title: "Traffic",
    items: [{ label: "Sources", href: "/demo/sources", icon: "rtb-source" }],
  },
  {
    title: "Account",
    items: [{ label: "Settings", href: "/demo/settings", icon: "settings" }],
  },
];

export function DemoApp() {
  const location = useLocation();
  const background = (location.state as DrawerState)?.background;
  const page = background ?? location;

  return (
    <CuiProvider linkComponent={RouterLink} pathname={page.pathname}>
      <AppLayout
        sections={sections}
        brand={<span className="text-sm font-semibold text-foreground">Traffic Desk</span>}
        version="demo"
        sidebarFooter={
          <UserMenu
            name="Alex Morgan"
            subtitle="Manager"
            actions={[{ id: "settings", label: "Settings", href: "/demo/settings" }]}
          />
        }
        modal={
          background ? (
            <Routes>
              <Route path="demo/sources/new" element={<SourceCreateDrawer />} />
              <Route path="demo/sources/:id/edit" element={<SourceEditDrawer />} />
            </Routes>
          ) : null
        }
      >
        <Routes location={page}>
          <Route path="demo/dashboard" element={<DashboardPage />} />
          <Route path="demo/sources" element={<SourceListPage />} />
          <Route path="demo/sources/new" element={<SourceCreatePage />} />
          <Route path="demo/sources/:id/edit" element={<SourceEditPage />} />
          <Route path="demo/sources/:id" element={<SourceDetailPage tab="overview" />} />
          <Route path="demo/sources/:id/statistics" element={<SourceDetailPage tab="statistics" />} />
          <Route path="demo/settings" element={<SettingsPage />} />
          <Route path="demo/drawer/:id" element={<OpenInDrawer />} />
          <Route path="*" element={<Navigate to="/demo/dashboard" replace />} />
        </Routes>
      </AppLayout>
    </CuiProvider>
  );
}

/** Opens the list with a drawer from a plain URL. Only this documentation needs it. */
function OpenInDrawer() {
  const { id } = useParams();
  const background = { pathname: "/demo/sources", search: "", hash: "", key: "drawer", state: null };
  return <Navigate to={`/demo/sources/${id}/edit`} state={{ background }} replace />;
}
