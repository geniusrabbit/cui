import { LinkTabs } from "@geniusrabbit/cui";

export default function SettingsTabs() {
  return (
    <LinkTabs
      label="Navigation examples"
      tabs={[
        { label: "Navigation", href: "/components/navigation" },
        { label: "Cards", href: "/components/cards" },
      ]}
    />
  );
}
