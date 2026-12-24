import { InlineEdit } from "@geniusrabbit/cui";
import { useState } from "react";

export default function RenameInPlace() {
  const [name, setName] = useState("Morning Digest");

  return (
    <div className="max-w-sm text-sm">
      <InlineEdit value={name} onSave={setName} aria-label="Source name" />
    </div>
  );
}
