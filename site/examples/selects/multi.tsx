import { EntityMultiSelectField } from "@geniusrabbit/cui";
import { useState } from "react";

const countries = [
  { value: "DE", label: "Germany" },
  { value: "ES", label: "Spain" },
  { value: "FR", label: "France" },
  { value: "IT", label: "Italy" },
  { value: "PL", label: "Poland" },
  { value: "PT", label: "Portugal" },
];

export default function Countries() {
  const [value, setValue] = useState<string | string[]>(["ES", "PT"]);

  return (
    <div className="max-w-xl">
      <EntityMultiSelectField
        multiple
        label="Countries"
        description="Paste a list such as DE, FR, IT to add them all"
        options={countries}
        value={value}
        onChange={setValue}
        enableClearAll
      />
    </div>
  );
}
