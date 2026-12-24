import { KeyValueList } from "@geniusrabbit/cui";

export default function Properties() {
  return (
    <div className="max-w-md">
      <KeyValueList
        entries={[
          { key: "ID", value: "101" },
          { key: "Owner", value: "Traffic Desk" },
          { key: "Updated", value: "2026-12-24" },
        ]}
      />
    </div>
  );
}
