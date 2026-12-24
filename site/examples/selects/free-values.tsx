import { EntityMultiSelectField } from "@geniusrabbit/cui";
import { useState } from "react";

export default function BlockedDomains() {
  const [value, setValue] = useState<string | string[]>(["ads.example.com"]);

  return (
    <div className="max-w-xl">
      <EntityMultiSelectField
        multiple
        allowCreate
        hideDropdown
        label="Blocked domains"
        placeholder="Type a domain and press Enter"
        value={value}
        onChange={setValue}
      />
    </div>
  );
}
