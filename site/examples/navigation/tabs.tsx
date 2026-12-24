import { Tabs } from "@geniusrabbit/cui";

export default function LocalTabs() {
  return (
    <Tabs
      tabs={[
        { id: "html", label: "HTML", content: <p className="text-sm">Code for a page.</p> },
        { id: "api", label: "API", content: <p className="text-sm">Request format.</p> },
        { id: "sdk", label: "SDK", disabled: true },
      ]}
      contentClassName="pt-4"
    />
  );
}
