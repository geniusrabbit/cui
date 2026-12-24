import { HeaderBreadcrumbs } from "@geniusrabbit/cui";

export default function Path() {
  return (
    <HeaderBreadcrumbs
      crumbs={[{ label: "Layouts", href: "/layouts/list" }, { label: "Navigation" }]}
    />
  );
}
