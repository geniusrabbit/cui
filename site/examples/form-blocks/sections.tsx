import { FormSection, Input, Select } from "@geniusrabbit/cui";
import { useState } from "react";

export default function Sections() {
  const [type, setType] = useState("");

  return (
    <div className="space-y-6">
      <FormSection title="Type">
        <Select
          label="Source type"
          placeholder="Choose a type"
          options={[
            { value: "web", label: "Website" },
            { value: "app", label: "Mobile app" },
          ]}
          value={type}
          onChange={(event) => setType(event.target.value)}
        />
      </FormSection>
      <FormSection title="Placement" disabled={!type} disabledMessage="Choose a type first">
        <Input label="Placement name" />
      </FormSection>
      <FormSection title="Advanced" collapsible defaultCollapsed>
        <Input label="Request timeout" suffix="ms" defaultValue="250" />
      </FormSection>
    </div>
  );
}
