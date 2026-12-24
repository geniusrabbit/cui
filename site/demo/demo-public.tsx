import { CuiProvider } from "@geniusrabbit/cui";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { ForgotPasswordPage, NewPasswordPage, SignInPage, SignUpPage } from "./pages/auth-pages";
import { ConnectExpiredPage, ConnectPage } from "./pages/connect-page";
import {
  MaintenancePage,
  NotFoundPage,
  ServerErrorPage,
  UnavailablePage,
} from "./pages/status-pages";
import { RouterLink } from "./router-link";

/** Pages outside `AppLayout`: no session or no working server. */
export function DemoPublic() {
  const { pathname } = useLocation();

  return (
    <CuiProvider linkComponent={RouterLink} pathname={pathname}>
      <Routes>
        <Route path="demo/auth/sign-in" element={<SignInPage />} />
        <Route path="demo/auth/sign-up" element={<SignUpPage />} />
        <Route path="demo/auth/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="demo/auth/new-password" element={<NewPasswordPage />} />
        <Route path="demo/connect" element={<ConnectPage key="signed-out" />} />
        <Route path="demo/connect/signed-in" element={<ConnectPage key="signed-in" signedIn />} />
        <Route path="demo/connect/expired" element={<ConnectExpiredPage />} />
        <Route path="demo/status/404" element={<NotFoundPage />} />
        <Route path="demo/status/500" element={<ServerErrorPage />} />
        <Route path="demo/status/503" element={<UnavailablePage />} />
        <Route path="demo/status/maintenance" element={<MaintenancePage />} />
        <Route path="*" element={<Navigate to="/demo/auth/sign-in" replace />} />
      </Routes>
    </CuiProvider>
  );
}
