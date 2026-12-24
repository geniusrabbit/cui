import { EntityInlineListField } from "@geniusrabbit/cui";
import { useState } from "react";

const devices = [
  { value: "desktop", label: "Desktop" },
  { value: "phone", label: "Phone" },
  { value: "tablet", label: "Tablet" },
  { value: "tv", label: "TV" },
];

export default function Devices() {
  const [value, setValue] = useState<string | string[]>(["phone"]);

  return (
    <div className="max-w-sm">
      <EntityInlineListField
        label="Devices"
        options={devices}
        value={value}
        onChange={setValue}
        searchable={false}
        showSelectedCount
      />
    </div>
  );
}
