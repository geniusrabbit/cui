import { Select } from "@geniusrabbit/cui";
import { useState } from "react";

const types = [
  { value: "web", label: "Website" },
  { value: "app", label: "Mobile app" },
  { value: "email", label: "Newsletter" },
];

export default function SelectField() {
  const [type, setType] = useState("");

  return (
    <div className="max-w-sm">
      <Select
        label="Type"
        required
        placeholder="Choose a type"
        options={types}
        value={type}
        onChange={(event) => setType(event.target.value)}
      />
    </div>
  );
}
