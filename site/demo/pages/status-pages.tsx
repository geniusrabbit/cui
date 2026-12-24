import { StatusPage } from "@geniusrabbit/cui";
import { brand } from "./auth-pages";

export function NotFoundPage() {
  return <StatusPage kind={404} brand={brand} homeHref="/demo/dashboard" />;
}

export function ServerErrorPage() {
  return (
    <StatusPage
      kind={500}
      brand={brand}
      homeHref="/demo/dashboard"
      onRetry={() => window.location.reload()}
      details="Request 7f3a9c21"
    />
  );
}

export function UnavailablePage() {
  return <StatusPage kind={503} brand={brand} onRetry={() => window.location.reload()} />;
}

export function MaintenancePage() {
  return (
    <StatusPage
      kind="maintenance"
      brand={brand}
      description="We are updating the service until 14:00 UTC. Traffic keeps running, only the panel is closed."
      onRetry={() => window.location.reload()}
    />
  );
}

/** Same component as the route `*` inside `AppLayout`: the menu stays. */
export function PanelNotFoundPage() {
  return <StatusPage kind={404} homeHref="/demo/dashboard" />;
}
